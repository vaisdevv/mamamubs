import {
  permissions,
  visible,
  type Team,
  type Action,
  type Item,
  type Snapshot,
  type Post,
  type Season,
} from '../contracts';
import { type Transaction, transaction, pollId } from './db';
import { references, type Message } from '../community';
import { updateProfile, react } from './community';
import { check, config, sign } from './env';
import { baseline, cacheProjection, snapshot, roomSnapshot } from './providers';

export async function dashboard(actor: string): Promise<Team> {
  return transaction(actor, async (db) => {
    const role = await db.role(),
      p = permissions(role);
    if (p.people) await db.audit('open_people');
    return {
      role,
      inbox: p.edit
        ? await db.rows<Item>(
            `select id,kind,topic,body,private,state,answer,alias,reference,0 as votes from
             ((select * from submission where state='pending' order by created_at asc limit 100)
              union all (select * from submission where state='published' order by created_at desc limit 60)) q
             order by state,case when state='pending' then created_at end asc,created_at desc`,
          )
        : [],
      profiles: p.people
        ? await db.rows<{ details: import('../community').Profile }>(
            'select details from room_profile where expires_at>now() order by created_at desc limit 100',
          )
        : [],
      people: p.people
        ? await db.rows<Team['people'][number]>(
            'select name,phone,volunteer from supporter order by created_at desc limit 100',
          )
        : [],
      metrics: p.edit
        ? await db.rows<
            Team['metrics'][number]
          >(`select 'Interest / '||topic as name,count(*)::int total from quiz_response group by topic
 union all select event||' / '||source,count(*)::int from analytics_event group by event,source
 union all select 'Issues / '||topic,count(*)::int from submission where kind='issue' and state<>'declined' group by topic
 union all select 'Rating / '||location,round(avg(score),1)::float from rating group by location`)
        : [],
      audit: p.manage
        ? await db.rows<Team['audit'][number]>(
            'select action,created_at from audit_log order by created_at desc limit 30',
          )
        : [],
      feedback: p.manage
        ? await db.rows<Team['feedback'][number]>(
            'select page,season,comment from feedback order by created_at desc limit 50',
          )
        : [],
    };
  });
}

async function settings(db: Transaction) {
  const c = (await db.rows<Pick<Snapshot, 'season' | 'flags'>>('select season,flags from settings'))[0];
  return { season: c.season, flags: { ...baseline().flags, ...c.flags } };
}
async function projection(db: Transaction): Promise<Snapshot> {
  const items = await db.rows<Item>(
    `select s.id,s.kind,s.topic,s.body,s.answer,count(r.id)::int votes from submission s left join reaction r on r.target=s.id where s.state='published' and s.kind in ('issue','question') and not s.private group by s.id order by votes desc,s.created_at desc limit 60`,
  );
  const posts = await db.rows<Post>(
    'select id,title,body,category,season from post where published order by created_at desc limit 40',
  );
  const tally = await db.rows<{ tally: number[] }>('select tally from poll where id=$1', [pollId]);
  const poll = tally[0]?.tally ?? [0, 0, 0];
  const messages = await db.rows<Message>(
    "select id,alias,topic,body,reference,answer,created_at from submission where kind='chat' and state='published' and not private and created_at>now()-interval '7 days' order by created_at desc,id desc limit 40",
  );
  return { ...(await settings(db)), items, posts, poll, messages };
}

export async function act(a: Action, device: string, actor: string | null, simulate?: Season) {
  check('key' in a, 400);
  const c = config();
  if (a.action === 'react') return react(await roomSnapshot(), a.id, a.emoji, device);
  const publicActions = ['chat', 'profile', 'submit', 'vote', 'interest', 'count', 'poll', 'rate', 'join'];
  const admin = ['review', 'publish', 'configure', 'withdraw'].includes(a.action);
  if (publicActions.includes(a.action)) check(c.writable, 403);
  const changed = ['vote', 'poll', 'review', 'publish', 'configure', 'withdraw'].includes(a.action);
  let revision = 0;
  const next = await transaction(admin ? actor : null, async (db) => {
    const p = permissions(admin ? await db.role() : undefined);
    if (admin) check(a.action === 'configure' ? p.manage : p.edit);
    if (changed) {
      await db.rows('select pg_advisory_xact_lock(70123)');
      const [stamp] = await db.rows<{ seq: string }>(
        'select (extract(epoch from clock_timestamp())*1000000)::bigint::text as seq',
      );
      revision = Number(stamp.seq);
    }
    const current = await settings(db),
      season = c.preview && simulate ? simulate : current.season;
    check(c.campaign || season === 'pre-campaign' || a.action === 'configure');
    const enabled = visible(season, current.flags);
    if (a.action === 'profile' || a.action === 'eraseProfile')
      await db.rows('select pg_advisory_xact_lock(hashtext($1))', ['profile:' + device]);
    const fresh = await db.change(
      'insert into receipt(id,device,action) values($1,$2,$3) on conflict do nothing',
      [a.key, device, a.action],
    );
    if (!fresh) return changed ? projection(db) : null;
    switch (a.action) {
      case 'chat': {
        check(enabled.chat);
        if (a.reference) check(references(await snapshot(), season).has(a.reference), 400);
        const alias = sign('room:' + Math.floor(Date.now() / 86400000) + ':' + device)
          .replace(/[-_]/g, '')
          .slice(0, 6)
          .toUpperCase();
        await db.change(
          "insert into submission(kind,body,topic,alias,reference,private) values('chat',$1,$2,$3,$4,false)",
          [a.body, a.question ? 'Q&A' : 'General', alias, a.reference || null],
        );
        break;
      }
      case 'profile':
        check(enabled.chat);
        await updateProfile(db, device, a.details);
        break;
      case 'eraseProfile':
        await updateProfile(db, device);
        break;
      case 'feedback':
        check(c.preview);
        await db.change('insert into feedback(page,season,comment) values($1,$2,$3)', [
          a.page,
          season,
          a.comment,
        ]);
        break;
      case 'submit':
        check(a.kind === 'issue' ? enabled.issues : a.kind === 'question' ? enabled.ask : enabled.invites);
        await db.change('insert into submission(kind,topic,body,private) values($1,$2,$3,$4)', [
          a.kind,
          a.topic,
          a.body,
          a.private || a.kind === 'visit',
        ]);
        break;
      case 'vote': {
        const target = (
          await db.rows<{ kind: string }>(
            "select kind from submission where id=$1 and state='published' and kind in ('issue','question') and not private",
            [a.id],
          )
        )[0];
        check(target && (target.kind === 'issue' ? enabled.issues : enabled.ask), 404);
        await db.change('insert into reaction(target,device) values($1,$2) on conflict do nothing', [
          a.id,
          device,
        ]);
        break;
      }
      case 'count':
        await db.change('insert into analytics_event(event,source) values($1,$2)', [a.event, a.source]);
        break;
      case 'interest':
        check(enabled.quiz);
        await db.change('insert into quiz_response(topic) values($1)', [a.topic]);
        break;
      case 'rate':
        check(enabled.play);
        await db.change('insert into rating(location,score,device) values($1,$2,$3) on conflict do nothing', [
          a.location,
          a.score,
          device,
        ]);
        break;
      case 'poll':
        check(enabled.play && c.local);
        await db.change(
          'insert into poll_vote(poll_id,choice,device) values($1,$2,$3) on conflict do nothing',
          [pollId, a.choice, device],
        );
        break;
      case 'review': {
        const ok = await db.change(
          `update submission set state=$1,answer=$2 where id=$3 and (state='pending' or (state='published' and $1='declined')) and ($1='declined' or (not private and (kind<>'question' or length($2)>0)))`,
          [a.decision, a.answer, a.id],
        );
        check(ok, 409);
        await db.change('insert into moderation_action(item,actor,decision) values($1,$2,$3)', [
          a.id,
          actor,
          a.decision,
        ]);
        await db.audit(a.decision, a.id);
        break;
      }
      case 'publish':
        check(a.category === 'journal' ? enabled.journal : enabled.opportunities);
        await db.change('insert into post(title,body,season,category) values($1,$2,$3,$4)', [
          a.title,
          a.body,
          season,
          a.category,
        ]);
        await db.audit('publish', a.key);
        break;
      case 'withdraw':
        check(await db.change('update post set published=false where id=$1 and published', [a.id]), 409);
        await db.audit('withdraw', a.id);
        break;
      case 'configure':
        check(c.campaign || a.season === 'pre-campaign');
        await db.change('update settings set season=$1,flags=$2', [a.season, JSON.stringify(a.flags)]);
        await db.audit('configure', a.key);
        break;
      case 'join': {
        check(
          c.contacts &&
            a.phone.startsWith('+120255501') &&
            a.name.startsWith('Sample ') &&
            (a.purpose === 'follow' ||
              (a.purpose === 'volunteer' && season !== 'after') ||
              (a.purpose === 'pledge' && enabled.pledge)),
        );
        // Local-only fixture using the reserved fictional number range.
        const id = crypto.randomUUID();
        await db.change('insert into supporter(id,name,phone,volunteer) values($1,$2,$3,$4)', [
          id,
          a.name,
          a.phone,
          a.purpose === 'volunteer',
        ]);
        await db.change("insert into consent_record(supporter_id,purpose,version) values($1,$2,'demo')", [
          id,
          a.purpose,
        ]);
        break;
      }
    }
    return changed ? projection(db) : null;
  });
  if (next) await cacheProjection(next, revision);
}
