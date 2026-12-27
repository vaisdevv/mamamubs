import { Day, Schedule } from './Later';
import { lazy, Suspense, useState } from 'react';
import { MoveRight, Check } from 'lucide-react';
import { useSite, Heading, Fields, Empty, Share } from './ui';
import { visible, topics } from './contracts';
import { Submission } from './Public';
declare const __PRODUCTION__: boolean;
const Example =
  typeof __PRODUCTION__ !== 'undefined' && __PRODUCTION__
    ? () => null
    : lazy(async () => ({ default: (await import('./samples/Review')).EventPreview }));
const Demo =
  typeof __PRODUCTION__ !== 'undefined' && __PRODUCTION__
    ? () => null
    : lazy(async () => ({ default: (await import('./samples/Review')).DemoJoin }));
function Join() {
  const { s, busy, send } = useSite();
  const f = visible(s.season, s.flags);
  const [saved, set] = useState(false);
  return (
    <>
      <Heading eyebrow="Join In" sub="Start by sharing a topic or bringing a campus issue to the team.">
        Get involved
      </Heading>
      <div className="split">
        <div>
          <article className="panel">
            <h2>Follow the conversation</h2>
            <p>Bookmark the journal and share this site with a friend.</p>
            <div className="row">
              <a className="textlink" href="/meet">
                Meet Hadilah <MoveRight />
              </a>
              <Share href="/" label="Mama MUBS" />
            </div>
          </article>
          {f.kit && (
            <a className="btn" href="/kit">
              Open Share Kit <MoveRight />
            </a>
          )}
          {typeof __PRODUCTION__ !== 'undefined' && !__PRODUCTION__ && s.contacts && (
            <form
              className="panel"
              onSubmit={async (e) => {
                const v = Fields(e);
                if (
                  await send({
                    action: 'join',
                    name: v('name'),
                    phone: v('phone'),
                    purpose: v('purpose') as 'volunteer' | 'pledge' | 'follow',
                    adult: true,
                    consent: true,
                  })
                )
                  set(true);
              }}
            >
              <h2>Sample · Local rehearsal</h2>
              <p>Fictional entries only. Use a name beginning with Sample and a reserved test number.</p>
              <label>
                Sample name
                <input name="name" required pattern="Sample .+" maxLength={60} />
              </label>
              <label>
                Sample phone
                <input name="phone" type="tel" pattern={'[+]120255501[0-9]{2}'} required />
              </label>
              <label>
                Purpose
                <select name="purpose">
                  {s.season !== 'after' && <option value="volunteer">Volunteer</option>}
                  <option value="follow">Follow</option>
                  {f.pledge && <option value="pledge">Pledge</option>}
                </select>
              </label>
              <label className="choice">
                <input type="checkbox" required />I am at least 18.
              </label>
              <label className="choice">
                <input type="checkbox" required />I agree to storage for this selected purpose only.
              </label>
              <button disabled={busy || saved} className="btn">
                {saved ? 'Registered' : 'Register'}
              </button>
            </form>
          )}
          {typeof __PRODUCTION__ !== 'undefined' && !__PRODUCTION__ && s.preview && (
            <Suspense>
              <Demo />
            </Suspense>
          )}
        </div>
        {f.invites && !(f.events && (s.preview || s.editorial?.sessions.length)) && (
          <Submission kind="visit" />
        )}
      </div>
    </>
  );
}
function Play() {
  const { s, send, busy } = useSite();
  const [trivia, answer] = useState(''),
    [voted, set] = useState(false);
  return (
    <div className="split">
      <div>
        {s.local && (
          <article className="panel">
            <h2>Informal poll</h2>
            <p>Which topic should be discussed first?</p>
            <div className="stack">
              {topics.slice(0, 3).map((t, i) => (
                <button
                  key={t}
                  className="soft"
                  disabled={voted || busy}
                  onClick={async () => {
                    if (await send({ action: 'poll', choice: i })) set(true);
                  }}
                >
                  {t} · {s.poll[i]}
                </button>
              ))}
            </div>
          </article>
        )}
        <article className="panel">
          <h2>Quick trivia</h2>
          <p>Which subject is Hadilah studying?</p>
          {['Business Administration', 'Architecture'].map((t, i) => (
            <button
              className="soft"
              key={t}
              onClick={() => answer(i ? 'Try again' : 'Correct · Business Administration')}
            >
              {t}
            </button>
          ))}
          <p role="status">{trivia}</p>
        </article>
      </div>
      <form
        className="panel"
        onSubmit={(e) => {
          const v = Fields(e);
          void send({ action: 'rate', location: topics[Number(v('where'))], score: Number(v('score')) });
        }}
      >
        <h2>Rate your campus</h2>
        <label>
          Area
          <select name="where">
            {topics.slice(0, 2).map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rating out of five
          <select name="score">
            {[1, 2, 3, 4, 5].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        <button disabled={busy} className="btn">
          Save rating
        </button>
      </form>
    </div>
  );
}
export function Activity() {
  const { s, path } = useSite();
  const f = visible(s.season, s.flags);
  if (path === '/join') return <Join />;
  if (path === '/voice') return <Play />;
  if (path === '/opportunities') {
    const posts = s.posts.filter((p) => p.category === 'opportunity');
    return (
      <>
        <Heading eyebrow="Campus Voice">Opportunities</Heading>
        {posts.length ? (
          posts.map((p) => (
            <article key={p.id} className="panel" id={'post-' + p.id}>
              <h2>{p.title}</h2>
              <p>{p.body}</p>
            </article>
          ))
        ) : (
          <Empty>No opportunities have been published.</Empty>
        )}
      </>
    );
  }
  if (path === '/events' && s.editorial?.sessions.length)
    return (
      <>
        <Schedule events={s.editorial.sessions} />
        {f.invites && <Submission kind="visit" />}
      </>
    );
  if (path === '/events')
    return typeof __PRODUCTION__ !== 'undefined' && !__PRODUCTION__ && s.preview && f.events ? (
      <Suspense>
        <Example />
      </Suspense>
    ) : (
      <>
        <Heading eyebrow="Events">Campus visits</Heading>
        <Empty>
          No confirmed events. <a href="/join">Join In</a>
        </Empty>
      </>
    );
  return (
    <>
      <Heading eyebrow="Events">Polling information</Heading>
      {s.editorial?.polling ? (
        <Day info={s.editorial.polling} />
      ) : f.polling && s.preview ? (
        <article className="panel">
          <h2>Sample checklist</h2>
          {['Check the official date', 'Confirm your polling place', 'Check what to bring'].map((t) => (
            <label className="choice" key={t}>
              <input type="checkbox" />
              {t}
            </label>
          ))}
          <Check />
        </article>
      ) : (
        <Empty>No verified polling information has been supplied.</Empty>
      )}
    </>
  );
}
