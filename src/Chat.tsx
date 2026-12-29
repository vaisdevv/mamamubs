import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Gamepad2,
  Heart,
  Link2,
  LockKeyhole,
  MessageCircle,
  MessagesSquare,
  RefreshCw,
  Send,
  ShieldCheck,
  Smile,
  UserRound,
} from './icons';
import { useSite, Fields, Empty } from './ui';
import { topics } from './contracts';
import { references, symbols, meanings, type Room, type Emoji } from './community';
import { useRoom } from './useRoom';
import { Artwork, type ArtworkName } from './Artwork';
const Viewer = lazy(() => import('./Viewer'));
const Game = lazy(() => import('./Game'));
// Preserve plain-text chat and the existing reaction keys across clients.
const stickers = {
  '❤️': 'Love',
  '😂': 'Funny',
  '🙌': 'Hands up',
  '🔥': 'Fire',
  '🤗': 'Hug',
  '👏': 'Applause',
  '💡': 'Good idea',
  '🎉': 'Celebrate',
  '🤝': 'Handshake',
  '✨': 'Sparkle',
  '🎓': 'Graduation',
  '🫶': 'Heart hands',
} as const satisfies Record<string, ArtworkName>;
function Welcome({ onEnter, editing }: { onEnter: () => void; editing: boolean }) {
  const { s, busy, send } = useSite();
  const demo = s.profilePolicy === 'demo';
  return (
    <section className="panel welcome">
      <span className="pict">
        <MessagesSquare />
      </span>
      <div>
        <h2>{editing ? 'Your private details' : 'Join the conversation'}</h2>
        <p>
          {editing
            ? 'Saving replaces any details from this browser.'
            : 'Use a daily student alias. You don’t need an account or any personal details.'}
        </p>
      </div>
      <button className="btn" onClick={onEnter}>
        {editing ? 'Back to chat' : 'Enter as a guest'} <ArrowRight />
      </button>
      {s.profilePolicy && s.writable && (
        <details open={editing}>
          <summary>
            <LockKeyhole size={17} /> Add optional details
          </summary>
          <form
            onSubmit={async (e) => {
              const v = Fields(e),
                form = e.currentTarget;
              const details = Object.fromEntries(
                ['name', 'course', 'year', 'faculty', 'residence', 'phone', 'email', 'interest']
                  .map((key) => [key, v(key)])
                  .filter(([, value]) => value),
              );
              if (!Object.keys(details).length) {
                onEnter();
                return;
              }
              if (await send({ action: 'profile', details, adult: true, consent: true })) {
                form.reset();
                onEnter();
              }
            }}
          >
            <p>
              Only authorised People staff can use these details to understand participation and contact you
              about your selected topic. They stay separate from chat. Access expires after 30 days.{' '}
              <a href="/privacy">Privacy</a>
            </p>
            {demo && (
              <small>
                Local rehearsal. Use fictional details only, a name starting with Sample, an email ending in
                @example.invalid and a reserved +120255501xx number.
              </small>
            )}
            <div className="profile-grid">
              <label>
                Name
                <input
                  name="name"
                  autoComplete="off"
                  maxLength={80}
                  pattern={demo ? 'Sample .+' : undefined}
                />
              </label>
              <label>
                Course
                <input name="course" maxLength={80} />
              </label>
              <label>
                Faculty
                <input name="faculty" maxLength={80} />
              </label>
              <label>
                Year
                <select name="year">
                  <option value="">Skip</option>
                  {['1', '2', '3', '4', '5+', 'Postgraduate'].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label>
                Hostel or hall
                <input name="residence" maxLength={80} placeholder="No room number" />
              </label>
              <label>
                Topic of interest
                <select name="interest">
                  <option value="">Skip</option>
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  type="tel"
                  placeholder="International format"
                  pattern={demo ? '[+]120255501[0-9]{2}' : '[+][1-9][0-9]{7,14}'}
                  autoComplete="off"
                />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  maxLength={180}
                  autoComplete="off"
                  pattern={demo ? '.+@example[.]invalid' : undefined}
                />
              </label>
            </div>
            <label className="choice">
              <input type="checkbox" required />I am 18 or older.
            </label>
            <label className="choice">
              <input type="checkbox" required />I agree to the private use of the details I chose to share for
              the purposes above.
            </label>
            <button className="btn" disabled={busy}>
              Save and enter
            </button>
          </form>
        </details>
      )}
      {editing && (
        <button
          className="soft"
          disabled={busy}
          onClick={async () => {
            if (await send({ action: 'eraseProfile' })) onEnter();
          }}
        >
          Remove my private details
        </button>
      )}
    </section>
  );
}
function Composer({ initial, links }: { initial: string; links: Map<string, string> }) {
  const { busy, send, s } = useSite();
  const [body, type] = useState(initial),
    [ref, pick] = useState(''),
    [menu, show] = useState(''),
    [question, ask] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('ref') || '';
    if (links.has(requested)) pick(requested);
  }, []);
  if (!s.writable) return <Empty>Reading only. Posting is paused.</Empty>;
  const text = body.trim();
  return (
    <form
      className="panel composer"
      onSubmit={async (e) => {
        e.preventDefault();
        if (text && (await send({ action: 'chat', body: text, reference: ref, question }))) {
          type('');
          pick('');
          show('');
          ask(false);
        }
      }}
    >
      <div className="between">
        <label htmlFor="chat-body">{question ? 'Ask the team' : 'New message'}</label>
        <small>{body.length}/360</small>
      </div>
      <textarea
        ref={textarea}
        id="chat-body"
        placeholder="Share an idea or send some love…"
        required
        maxLength={360}
        value={body}
        onChange={(e) => type(e.target.value)}
      />
      {menu === 'emoji' && (
        <div className="stickers">
          {Object.entries(stickers).map(([v, name]) => (
            <button
              type="button"
              aria-label={name}
              title={name}
              key={v}
              onClick={() => {
                if (body.length + v.length <= 360) type(body + v);
                textarea.current?.focus();
              }}
            >
              <Artwork name={name} />
            </button>
          ))}
        </div>
      )}
      {(menu === 'ref' || ref) && (
        <label>
          Link to a page or post
          <select value={ref} onChange={(e) => pick(e.target.value)}>
            <option value="">No reference</option>
            {Array.from(links, ([url, name]) => (
              <option key={url} value={url}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="row compose-buttons">
        <button
          type="button"
          className="icon"
          aria-label="Add emoji"
          aria-expanded={menu === 'emoji'}
          onClick={() => show(menu === 'emoji' ? '' : 'emoji')}
        >
          <Smile />
        </button>
        <button
          type="button"
          className="icon"
          aria-label="Add reference"
          aria-expanded={menu === 'ref' || !!ref}
          onClick={() => show(menu === 'ref' ? '' : 'ref')}
        >
          <Link2 />
        </button>
        <button type="button" className="soft" aria-pressed={question} onClick={() => ask(!question)}>
          Q&amp;A
        </button>
        <button disabled={!text || busy} className="btn" aria-label="Send to chat">
          <Send /> Send
        </button>
      </div>
      <small>Reviewed before posting. Keep personal details and outside links out of messages.</small>
    </form>
  );
}
function Bubble({ m, links }: { m: Room['messages'][number]; links: Map<string, string> }) {
  const { s, send, busy } = useSite();
  const [pressed, choose] = useState<Partial<Record<Emoji, number>>>({});
  const label = m.reference && links.get(m.reference);
  return (
    <article className="bubble">
      <header className="row">
        <span className="avatar" aria-hidden="true">
          {m.alias.slice(0, 2)}
        </span>
        <b>Student {m.alias}</b>
        {m.topic === 'Q&A' && <strong className="badge">Q&amp;A</strong>}
        <time dateTime={m.created_at}>
          {new Date(m.created_at).toLocaleString('en-GB', {
            timeZone: 'Africa/Kampala',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </header>
      {label && (
        <a className="reference" href={m.reference!}>
          <Link2 size={16} />
          {label}
          <ChevronRight size={16} />
        </a>
      )}
      <p>{m.body}</p>
      {m.answer && (
        <aside>
          <strong>Team reply</strong>
          <p>{m.answer}</p>
        </aside>
      )}
      <div className="reactions">
        {symbols.map((v, i) => {
          const score = m.counts[i];
          return (
            <button
              className="soft"
              key={v}
              aria-label={meanings[i] + ' ' + score}
              title={meanings[i]}
              disabled={!s.writable || busy || !!pressed[v]}
              aria-pressed={!!pressed[v]}
              onClick={async () => {
                if (await send({ action: 'react', id: m.id, emoji: v }))
                  choose((old) => ({ ...old, [v]: 1 }));
              }}
            >
              <Artwork name={stickers[v]} />
              {score || null}
            </button>
          );
        })}
      </div>
    </article>
  );
}
export default function Chat() {
  const { s } = useSite(),
    { data, error, refresh } = useRoom(!s.publicOnly);
  const [joined, join] = useState(() => {
    try {
      return sessionStorage.getItem('room') === 'yes';
    } catch {
      return false;
    }
  });
  const [editing, edit] = useState(false),
    [questions, filter] = useState(false),
    [gaming, play] = useState(false),
    [score, share] = useState('');
  const links = references(s);
  const entries = (data?.messages || []).filter((m) => !questions || m.topic === 'Q&A');
  const live = data ? data.live : s.broadcast;
  const open = !s.publicOnly && (data?.chat ?? s.flags.chat);
  return (
    <div className="room">
      <div className="room-head between">
        <div>
          <p className="kicker">Campus Voice</p>
          <h1>
            Campus chat<span className="accent">.</span>
          </h1>
        </div>
        <div className="row">
          {joined && open && (
            <button
              className="soft"
              onClick={() => {
                edit(true);
                play(false);
              }}
            >
              <UserRound />
              My details
            </button>
          )}
          <button className="soft" aria-pressed={gaming} onClick={() => play(!gaming)}>
            <Gamepad2 />
            Play
          </button>
        </div>
      </div>
      {live && (
        <Suspense fallback={<p>Opening live session…</p>}>
          <Viewer key={live.id} live={live} focus={data?.messages.find((m) => m.id === live.focus)?.body} />
        </Suspense>
      )}
      {gaming && (
        <Suspense fallback={<p>Opening game…</p>}>
          <Game
            onShare={
              open && s.writable
                ? (v) => {
                    share(v);
                    play(false);
                  }
                : undefined
            }
          />
        </Suspense>
      )}
      {!open ? (
        <Empty>Chat is paused.</Empty>
      ) : (
        <div className="chat-grid">
          <div className="room-side">
            {joined && !editing ? (
              <Composer initial={score} key={score} links={links} />
            ) : (
              <Welcome
                editing={editing}
                onEnter={() => {
                  join(true);
                  edit(false);
                  try {
                    sessionStorage.setItem('room', 'yes');
                  } catch {
                    /* A tab can still join. */
                  }
                }}
              />
            )}
            <div className="guide">
              <ShieldCheck />
              <p>
                <b>One shared space</b>
                <br />
                Keep it kind. Names and contact details are private. Messages and reactions stay on the board
                for up to a week.
              </p>
            </div>
          </div>
          <section className="panel discussion">
            <div className="between">
              <div className="row">
                <button className="soft" onClick={() => filter(false)} aria-pressed={!questions}>
                  <MessageCircle />
                  General
                </button>
                <button className="soft" onClick={() => filter(true)} aria-pressed={questions}>
                  Q&amp;A
                </button>
              </div>
              <button className="icon" aria-label="Refresh chat" onClick={refresh}>
                <RefreshCw />
              </button>
            </div>
            {error && <p role="alert">Could not refresh chat. Try again.</p>}
            {!data && !error ? (
              <p role="status">Loading messages…</p>
            ) : entries.length ? (
              entries.map((m) => <Bubble key={m.id} m={m} links={links} />)
            ) : (
              <div className="first-post">
                <Heart />
                <h2>{questions ? 'No questions yet' : 'Start the conversation'}</h2>
                <p>
                  {questions
                    ? 'Use Q&A to send a question.'
                    : 'Say hello, mention a topic or share your game score.'}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
