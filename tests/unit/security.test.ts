import { requestSchema } from '../../src/schema';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { disposable, scoped, fixtureId, pollId } from '../../src/server/db';
import { roles, permissions, visible, defaults, seasons } from '../../src/contracts';
import { config } from '../../src/server/env';
let db: Awaited<ReturnType<typeof disposable>>;
beforeAll(async () => {
  db = await disposable();
}, 30000);
afterAll(async () => {
  await db?.close();
});
describe('database boundaries', () => {
  it('applies RLS and denies public grants for every base table', async () => {
    const result = await db.query<{ relrowsecurity: boolean }>(
      `select relrowsecurity from pg_class where relnamespace='campaign'::regnamespace and relkind='r'`,
    );
    expect(result.rows).toHaveLength(35);
    expect(result.rows.every((r) => r.relrowsecurity)).toBe(true);
    expect(
      (
        await db.query(
          "select * from information_schema.table_privileges where table_schema='campaign' and grantee in ('PUBLIC','anon','authenticated')",
        )
      ).rows,
    ).toEqual([]);
  });
  it('limits table privileges to the application allowlist', async () => {
    const expected = {
      SELECT:
        'analytics_event audit_log feedback poll_vote post quiz_response rating reaction room_profile settings staff_user submission supporter',
      INSERT:
        'analytics_event audit_log feedback moderation_action poll_vote post quiz_response rating reaction receipt room_profile submission',
      DELETE: 'room_profile',
      TRUNCATE: '',
      UPDATE: '',
    };
    const result = await db.query<{ name: string; operation: keyof typeof expected }>(
      `select c.relname as name,p.operation from pg_class c cross join unnest(array['SELECT','INSERT','DELETE','TRUNCATE','UPDATE']) p(operation) where relnamespace='campaign'::regnamespace and relkind='r' and has_table_privilege('mama_app',c.oid,p.operation)`,
    );
    for (const [op, names] of Object.entries(expected)) {
      expect(
        result.rows
          .filter((r) => r.operation === op)
          .map((r) => r.name)
          .sort()
          .join(' '),
      ).toBe(names);
    }
    const columns = await db.query<{ item: string }>(
      "select table_name||'.'||column_name as item from information_schema.column_privileges where table_schema='campaign' and grantee='mama_app' and privilege_type='UPDATE' order by item",
    );
    expect(columns.rows.map((c) => c.item)).toEqual([
      'post.published',
      'settings.flags',
      'settings.season',
      'submission.answer',
      'submission.state',
    ]);
  });
  it('requires AAL2', async () => {
    await db.transaction(async (tx) => {
      await tx.exec(
        "set local role mama_app; set local app.actor='" +
          fixtureId('manager') +
          "'; set local app.assurance='aal1'",
      );
      expect((await tx.query('select campaign.team_role() as role')).rows).toEqual([{ role: null }]);
    });
  });
  it('counts a new response once and exposes only totals', async () => {
    await db.transaction((tx) =>
      scoped(tx, null, async (q) => {
        for (const choice of [1, 2])
          await q.change(
            "insert into poll_vote(poll_id,choice,device) values($1,$2,'test') on conflict do nothing",
            [pollId, choice],
          );
        expect(await q.rows('select tally from poll')).toEqual([{ tally: [0, 1, 0] }]);
        expect(await q.rows('select device from poll_vote')).toEqual([]);
      }),
    );
    await expect(
      db.transaction((tx) => scoped(tx, null, (q) => q.change('update poll set tally=array[0,0,0]'))),
    ).rejects.toThrow(/permission denied/i);
  });
  for (const role of [...roles, undefined]) {
    const id = role ? fixtureId(role) : null;
    const manage = role === 'manager' || role === 'candidate',
      edit = manage || role === 'publicity',
      people = manage || role === 'mobilisation';
    it('checks records and capabilities for ' + (role ?? 'visitor'), async () => {
      expect(permissions(role)).toMatchObject({ manage, people, edit });
      await db.query(
        "insert into campaign.supporter(name,phone) values('Sample User','+12025550123') on conflict do nothing",
      );
      await db.query(
        "insert into campaign.submission(kind,topic,private,body) values('issue','Other',true,'hidden')",
      );
      await db.transaction((tx) =>
        scoped(tx, id, async (q) => {
          expect((await q.rows('select * from supporter')).length > 0).toBe(people);
          expect((await q.rows('select * from submission')).length > 0).toBe(edit);
          expect(await q.change("update settings set season='campaign'")).toBe(manage ? 1 : 0);
          expect((await q.change("update submission set state='declined'")) > 0).toBe(edit);
        }),
      );
      for (const sql of [
        'delete from audit_log',
        "update audit_log set action='changed'",
        "update staff_user set role='candidate'",
        'select * from consent_record',
        'select * from pledge',
      ]) {
        await expect(db.transaction((tx) => scoped(tx, id, (q) => q.rows(sql)))).rejects.toThrow(
          /permission denied/i,
        );
      }
    });
  }
  it('never publishes private text', async () => {
    await expect(
      db.transaction((tx) =>
        scoped(tx, fixtureId('candidate'), (q) =>
          q.change("update submission set state='published' where private"),
        ),
      ),
    ).rejects.toThrow();
  });
});
it('requires an explicit closed schema', () => {
  expect(requestSchema.safeParse({ action: 'logout', role: 'manager' }).success).toBe(false);
  expect(
    requestSchema.safeParse({
      action: 'submit',
      kind: 'question',
      key: crypto.randomUUID(),
      topic: 'Other',
      private: false,
      body: 'Call +12025550123',
    }).success,
  ).toBe(false);
});
it('locks down hosting without providers', () => {
  const before = process.env.VERCEL;
  process.env.VERCEL = '1';
  try {
    expect(() => config()).toThrow();
  } finally {
    if (before) process.env.VERCEL = before;
    else delete process.env.VERCEL;
  }
});
it.each(seasons)('enforces season independently from flags %s', (season) => {
  const f = visible(season, { ...defaults, pledge: true, match: true, polling: true, tracker: true });
  expect(f.pledge && f.match).toBe(['campaign', 'polling-week'].includes(season));
  expect(f.polling).toBe(season === 'polling-week');
  expect(f.tracker).toBe(season === 'after');
});

it('keeps profile access separate from chat moderation and limits withdrawal to the owner', async () => {
  const write = async (device: string) =>
    db.transaction((tx) =>
      scoped(tx, null, async (q) => {
        await q.rows("select set_config('app.profile',$1,true)", [device]);
        await q.change(
          "insert into room_profile(device_key,details,consent_version) values($1,'{}','test')",
          [device],
        );
      }),
    );
  await write('first');
  await write('second');
  for (const role of [...roles, undefined]) {
    await db.transaction((tx) =>
      scoped(tx, role ? fixtureId(role) : null, async (q) => {
        const count = (await q.rows('select details from room_profile')).length;
        expect(count).toBe(role && ['candidate', 'manager', 'mobilisation'].includes(role) ? 2 : 0);
        expect(await q.change('delete from room_profile')).toBe(0);
      }),
    );
  }
  await db.transaction((tx) =>
    scoped(tx, null, async (q) => {
      await q.rows("select set_config('app.profile','first',true)");
      expect(await q.change("delete from room_profile where device_key='second'")).toBe(0);
      expect(await q.change("delete from room_profile where device_key='first'")).toBe(1);
    }),
  );
});
