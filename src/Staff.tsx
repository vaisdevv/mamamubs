import { lazy, Suspense, useState } from 'react';
import { useSite, Fields, Heading, title, Empty } from './ui';
import {
  roles,
  permissions,
  defaults,
  seasons,
  type Season,
  type Flags,
  type Team,
  type Item,
} from './contracts';
const Studio = lazy(() => import('./Studio'));
declare const __PRODUCTION__: boolean;
function Login() {
  const { s, busy, send } = useSite();
  return (
    <div className="narrow">
      <Heading eyebrow="Team" sub="Authorised staff only">
        Sign in
      </Heading>
      {typeof __PRODUCTION__ !== 'undefined' && !__PRODUCTION__ && s.local ? (
        <div className="panel stack">
          <h2>Sample · Local roles</h2>
          {roles
            .filter((r) => r !== 'operator')
            .map((role) => (
              <button
                className="soft"
                key={role}
                disabled={busy}
                onClick={() => send({ action: 'fixture', role })}
              >
                {title(role)}
              </button>
            ))}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            const v = Fields(e);
            const password = String(new FormData(e.currentTarget).get('password'));
            void send({ action: 'login', email: v('email'), password, otp: v('otp') });
          }}
        >
          <label>
            Email
            <input required type="email" name="email" autoComplete="username" />
          </label>
          <label>
            Password
            <input type="password" name="password" required autoComplete="current-password" />
          </label>
          <label>
            Authenticator code
            <input name="otp" inputMode="numeric" required pattern="[0-9]{6}" autoComplete="one-time-code" />
          </label>
          <button className="btn" disabled={busy}>
            Sign in
          </button>
        </form>
      )}
    </div>
  );
}
function Review({ item }: { item: Item }) {
  const { send, busy } = useSite();
  const [answer, set] = useState('');
  function decide(decision: 'published' | 'declined') {
    void send({ action: 'review', id: item.id, answer, decision });
  }
  return (
    <article className="panel">
      <strong className="label">
        {item.alias && 'Student ' + item.alias + ' · '}
        {item.kind} · {item.topic} · {item.private ? 'Private' : item.state}
      </strong>
      <h3>{item.body}</h3>
      {item.reference && <small>Reference · {item.reference}</small>}
      {!item.private && item.state === 'pending' && (
        <label>
          Reviewed response
          <textarea maxLength={500} value={answer} onChange={(e) => set(e.target.value)} />
        </label>
      )}
      <div className="row">
        {!item.private && item.state === 'pending' && (
          <button
            disabled={busy || (item.kind === 'question' && answer.trim().length < 3)}
            onClick={() => decide('published')}
            className="btn"
          >
            Approve
          </button>
        )}
        <button className="soft" disabled={busy} onClick={() => decide('declined')}>
          {item.state === 'published' ? 'Remove from public' : item.private ? 'Close privately' : 'Decline'}
        </button>
      </div>
    </article>
  );
}
function Publish({ team }: { team: Team }) {
  const { s, send, busy } = useSite();
  const can = permissions(team.role);
  return (
    <div className="split">
      <div>
        <form
          className="panel"
          onSubmit={async (e) => {
            const form = e.currentTarget,
              v = Fields(e);
            if (
              await send({
                action: 'publish',
                title: v('title'),
                body: v('body'),
                category: v('category') as 'journal' | 'opportunity',
              })
            )
              form.reset();
          }}
        >
          <h2>Publish an update</h2>
          <label>
            Section
            <select name="category">
              <option value="journal">Journal</option>
              {s.flags.opportunities && <option value="opportunity">Opportunity</option>}
            </select>
          </label>
          <label>
            Title
            <input name="title" minLength={3} maxLength={80} required />
          </label>
          <label>
            Text
            <textarea name="body" minLength={3} maxLength={500} required />
          </label>
          <label className="choice">
            <input type="checkbox" required />I have checked permission, accuracy and season.
          </label>
          <button className="btn" disabled={busy}>
            Publish update
          </button>
        </form>
        {s.posts.map((p) => (
          <article key={p.id} className="panel">
            <h3>{p.title}</h3>
            <button className="soft" disabled={busy} onClick={() => send({ action: 'withdraw', id: p.id })}>
              Withdraw
            </button>
          </article>
        ))}
      </div>
      {can.manage && (
        <div>
          <form
            className="panel"
            key={s.season + JSON.stringify(s.flags)}
            onSubmit={(e) => {
              const v = Fields(e);
              void send({
                action: 'configure',
                season: v('season') as Season,
                flags: Object.fromEntries(Object.keys(defaults).map((k) => [k, !!v(k)])) as Flags,
              });
            }}
          >
            <h2>Season & features</h2>
            <label>
              Site season
              <select name="season" defaultValue={s.season}>
                {seasons.map((k) => (
                  <option key={k} value={k}>
                    {title(k)}
                  </option>
                ))}
              </select>
            </label>
            <small>
              Other restrictions still apply. Preview season overrides apply only in your browser.
            </small>
            {Object.keys(defaults)
              .filter((k) => !['buddy', 'merch', 'ambassadors'].includes(k) && (k !== 'pledge' || s.contacts))
              .map((k) => (
                <label key={k} className="choice">
                  <input type="checkbox" name={k} defaultChecked={s.flags[k as keyof Flags]} />
                  {title(k)}
                </label>
              ))}
            <button className="btn" disabled={busy}>
              Save settings
            </button>
          </form>
          <details>
            <summary>Audit history</summary>
            {team.audit.map((log, i) => (
              <p key={i}>
                {log.action} ·{' '}
                {new Date(log.created_at).toLocaleString('en-GB', { timeZone: 'Africa/Kampala' })} EAT
              </p>
            ))}
          </details>
        </div>
      )}
    </div>
  );
}
export default function Staff() {
  const { s, busy, send, refresh } = useSite(),
    t = s.team;
  const [active, select] = useState('');
  const [queue, filter] = useState('All');
  const [studio, open] = useState(false);
  if (s.publicOnly)
    return (
      <div className="narrow">
        <Heading eyebrow="Team" sub="Staff sign-in is temporarily unavailable.">
          Sign in
        </Heading>
        <a className="textlink" href="/">
          Back to Home
        </a>
      </div>
    );
  if (!t) return <Login />;
  const { views } = permissions(t.role),
    current = views.find((v) => v === active) || views[0];
  const pending = t.inbox.filter((i) => i.state === 'pending');
  return (
    <>
      <div className="between">
        <Heading eyebrow={'Team · ' + t.role}>{current}</Heading>
        <div className="row">
          {permissions(t.role).manage && (
            <button className="btn" aria-expanded={studio} onClick={() => open(!studio)}>
              {studio ? 'Close studio' : 'Live studio'}
            </button>
          )}
          <button className="soft" onClick={() => refresh()}>
            Refresh
          </button>
          <button className="soft" onClick={() => send({ action: 'logout' })} disabled={busy}>
            Sign out
          </button>
        </div>
      </div>
      {studio && permissions(t.role).manage && (
        <Suspense fallback={<p>Loading studio…</p>}>
          <Studio />
        </Suspense>
      )}
      <nav className="row filters" aria-label="Team">
        {views.map((v) => (
          <button key={v} className="soft" aria-pressed={current === v} onClick={() => select(v)}>
            {v}
          </button>
        ))}
      </nav>
      {current === 'Today' && (
        <div className="split">
          <div className="panel">
            <h2>{pending.length} awaiting review</h2>
            <p>
              {pending.length >= 5
                ? 'Check the moderation backlog.'
                : 'Review new issues and questions in Inbox.'}
            </p>
            <button className="btn" onClick={() => select('Inbox')}>
              Open inbox
            </button>
          </div>
          <div className="panel">
            <h2>Campus concerns</h2>
            {t.metrics
              .filter((m) => m.name.startsWith('Issues'))
              .map((m) => (
                <p key={m.name}>
                  {m.name} · {m.total}
                </p>
              ))}
            {!t.metrics.some((m) => m.name.startsWith('Issues')) && <Empty>No reports yet.</Empty>}
          </div>
        </div>
      )}
      {current === 'Inbox' && (
        <>
          {!t.inbox.length && <Empty>No messages to review.</Empty>}
          {t.inbox.length > 0 && (
            <div className="row filters" aria-label="Inbox filters">
              {['All', 'Pending', 'Chat', 'Live questions', 'Published'].map((label) => (
                <button
                  key={label}
                  className="soft"
                  aria-pressed={queue === label}
                  onClick={() => filter(label)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {t.inbox
            .filter(
              (item) =>
                queue === 'All' ||
                (queue === 'Chat' && item.kind === 'chat') ||
                (queue === 'Pending' && item.state === 'pending') ||
                (queue === 'Published' && item.state === 'published') ||
                (queue === 'Live questions' && item.kind === 'chat' && item.topic === 'Q&A'),
            )
            .map((item) => (
              <Review key={item.id} item={item} />
            ))}
          {t.feedback.map((v, i) => (
            <article className="panel" key={i}>
              <h3>
                Feedback · {v.page} · {v.season}
              </h3>
              <p>{v.comment}</p>
            </article>
          ))}
        </>
      )}
      {current === 'People' && (
        <>
          {t.profiles.length > 0 && (
            <article className="panel">
              <h2>Optional chat profiles</h2>
              <small>
                Private · Shared voluntarily for participation insight and follow-up only. Up to 100 recent
                entries.
              </small>
              {t.profiles.map(({ details }, i) => (
                <dl key={i}>
                  {Object.entries(details).map(([field, value]) => (
                    <div key={field}>
                      <dt>{title(field)}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ))}
            </article>
          )}
          {t.people.length ? (
            t.people.map((p) => (
              <div key={p.phone} className="panel">
                {p.name} · {p.phone} · {p.volunteer ? 'Volunteer' : 'Supporter'}
              </div>
            ))
          ) : (
            <Empty>No supporter registrations.</Empty>
          )}
        </>
      )}
      {current === 'Publish' && <Publish team={t} />}
      {current === 'Results' && (
        <article className="panel">
          <h2>Anonymous activity</h2>
          {t.metrics.length ? (
            t.metrics.map((m) => (
              <p key={m.name}>
                {m.name} · {m.total}
              </p>
            ))
          ) : (
            <Empty>No recorded activity.</Empty>
          )}
          <button className="soft" onClick={() => window.print()}>
            Print summary
          </button>
        </article>
      )}
    </>
  );
}
