import { Voices, Commitments } from './Later';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  MoveRight,
  LockKeyhole,
  ThumbsUp,
  MessagesSquare,
  ChevronRight,
  MapPin,
  Check,
  PenLine,
} from 'lucide-react';
import { topics, visible, type Item } from './contracts';
import { Heading, useSite, Share, Fields, Empty } from './ui';
import { Activity } from './activity';
import { TopicRoute, TopicSketch } from './Topics';
const details = [
  'Where is getting online hardest?',
  'What would make lunch more affordable?',
  'What would help you get started?',
];
export function useQuery(k: string) {
  const [v, set] = useState('');
  useEffect(() => {
    set(new URLSearchParams(location.search).get(k) || '');
  }, [k]);
  return v;
}
function Article({ item }: { item: Item }) {
  const { s, send, busy } = useSite();
  const [voted, set] = useState(false);
  useEffect(() => {
    try {
      set(localStorage.getItem('vote:' + item.id) === '1');
    } catch {
      /* The server still enforces one vote. */
    }
  }, [item.id]);
  return (
    <article className="panel campus-post" id={'item-' + item.id}>
      <strong className="label">{item.topic}</strong>
      <h3>{item.body}</h3>
      {item.answer && (
        <p>
          <strong>Team response</strong>
          <br />
          {item.answer}
        </p>
      )}
      <div className="row">
        {s.writable && (
          <button
            className="soft"
            aria-pressed={voted}
            disabled={busy || voted}
            onClick={async () => {
              if (await send({ action: 'vote', id: item.id })) {
                set(true);
                try {
                  localStorage.setItem('vote:' + item.id, '1');
                } catch {
                  /* The server still enforces one vote. */
                }
              }
            }}
          >
            {voted ? <Check /> : <ThumbsUp />}
            {voted ? 'Upvoted' : 'Upvote'} {item.votes}
          </button>
        )}
        <Share
          href={'/voice?tab=' + (item.kind === 'issue' ? 'issues' : 'ask') + '#item-' + item.id}
          label={item.topic}
        />
      </div>
    </article>
  );
}
function Journal({ home = false }: { home?: boolean }) {
  const { s } = useSite();
  const posts = s.posts.filter((p) => p.category === 'journal');
  if (!posts.length && home) return null;
  return (
    <section id="journal">
      <h2>{home ? 'Latest updates' : 'Journal'}</h2>
      {!posts.length && (
        <Empty>
          There are no journal updates yet.{' '}
          <a className="textlink" href="/agenda">
            Explore the agenda <MoveRight />
          </a>
        </Empty>
      )}
      <div className="tiles">
        {posts.slice(0, home ? 2 : 40).map((p) => (
          <article className="panel" key={p.id} id={'post-' + p.id}>
            <PenLine />
            <h3>{p.title}</h3>
            <p>{p.body}</p>
            <Share href={'/meet#post-' + p.id} label={p.title} />
          </article>
        ))}
      </div>
    </section>
  );
}
function Home() {
  const { s } = useSite();
  const f = visible(s.season, s.flags),
    after = s.season === 'after',
    polling = f.polling && (s.preview || !!s.editorial?.polling);
  const top = s.items.filter((x) => x.kind === 'issue').slice(0, 3),
    answer = s.items.find((x) => x.kind === 'question' && x.answer);
  return (
    <>
      <section className="hero">
        <div className="opening">
          <div className="byline">
            <a href="/meet">
              Hadilah Nanganda <ArrowUpRight aria-hidden="true" />
            </a>
            <span>MUBS Guild President candidate</span>
          </div>
          <h1 className="poster-heading">
            {after ? (
              'Thank you, '
            ) : polling ? (
              'Vote Day '
            ) : (
              <>
                What would
                <br /> you change
                <br /> at{' '}
              </>
            )}
            <span className="marked">
              {polling ? 'guide' : after ? 'MUBS' : 'MUBS?'}
              <svg viewBox="0 0 263 23" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 16Q89 -4 259 6Q264 8 259 10Q108 7 4 21Q0 20 2 16M54 19Q147 7 219 13Q220 16 217 16Q153 14 55 22Z" />
              </svg>
            </span>
          </h1>
          <div className="hero-art" aria-hidden="true">
            <img src="/voice.svg" alt="" width="600" height="490" />
          </div>
          <p className="lead">
            {after
              ? 'Thank you for sharing your ideas and experiences.'
              : polling
                ? s.preview
                  ? 'Sample polling information for review.'
                  : 'Check your polling information and get ready.'
                : f.quiz
                  ? 'Find your priorities in 10 questions.'
                  : 'Explore the issues that matter to you.'}
          </p>
          <div className="actions">
            <a
              className="btn main"
              href={polling ? '/vote-day' : f.quiz ? '/quiz' : f.issues || f.ask ? '/voice' : '/agenda'}
            >
              {polling
                ? 'Open Vote Day'
                : f.quiz
                  ? 'Take the quiz'
                  : f.issues || f.ask
                    ? 'Campus Voice'
                    : 'Explore the agenda'}{' '}
              <MoveRight aria-hidden="true" />
            </a>
            {f.quiz && !polling && (
              <span className="quiz-note">
                <LockKeyhole aria-hidden="true" />{' '}
                <span>
                  No sign-up. <br />
                  Answers stay on your device.
                </span>
              </span>
            )}
          </div>
        </div>
      </section>
      <section className="day">
        <div className="between">
          <h2>
            <svg
              className="sun"
              viewBox="0 0 72 42"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            >
              <path className="wash" d="M18 31a18 17 0 0 1 36-2Z" />
              <path d="M20 30a16 15 0 0 1 32-1M6 32q30-3 60-2M17 38l25-1m6 0 7-.5M35 9V3m13 8 4-7m5 14 6-5m-3 11 9-1M23 12l-4-7m-6 14-6-4m4 11-8-1" />
            </svg>
            A day in Nakawa
          </h2>
          <a className="textlink" href="/agenda">
            Explore the agenda <MoveRight aria-hidden="true" />
          </a>
        </div>
        <TopicRoute />
      </section>
      {top.length > 0 && (
        <section>
          <h2>Top campus issues</h2>
          <div className="tiles">
            {top.map((item) => (
              <Article key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
      {(f.issues || f.ask || f.chat) && (
        <section className="voice-index">
          <div className="voice-title">
            <MessagesSquare aria-hidden="true" />
            <h2>Campus Voice</h2>
          </div>
          <div className="voice-links">
            {f.issues && (
              <a href="/voice">
                <div>
                  <h3>Fix My Campus</h3>
                  <p>
                    {s.writable
                      ? 'Report a problem or support an existing issue.'
                      : 'Browse issues raised by students.'}
                  </p>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
            {f.ask && (
              <a href={'/voice?tab=ask' + (answer ? '#item-' + answer.id : '')}>
                <div>
                  <h3>Ask Hadilah</h3>
                  <p>
                    {answer?.body ||
                      (s.writable ? 'Send a question to the team.' : 'Read reviewed questions and answers.')}
                  </p>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
            {f.chat && (
              <a href="/chat">
                <div>
                  <h3>Campus chat</h3>
                  <p>Join the conversation or play Campus pairs.</p>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
        </section>
      )}
      <Journal home />
      {s.posts.some((p) => p.category === 'opportunity') && (
        <a className="btn" href="/opportunities">
          See opportunities <ChevronRight />
        </a>
      )}
      {f.events && (s.preview || !!s.editorial?.sessions.length) && (
        <p>
          <a className="textlink" href="/events">
            {s.editorial?.sessions[0]?.title || 'Sample events'} <MoveRight />
          </a>
        </p>
      )}
      <section className="joinstrip between">
        <h2>{f.quiz && !polling ? 'What matters to you?' : 'Get involved'}</h2>
        <div className="row">
          {f.quiz && !polling && (
            <a href="/quiz" className="btn">
              Find my priorities <MoveRight />
            </a>
          )}
          <a href="/join" className="textlink">
            Join in <ArrowUpRight />
          </a>
        </div>
      </section>
    </>
  );
}
function Agenda() {
  const { s } = useSite();
  const [selected, set] = useState(-1);
  useEffect(() => {
    const readTopic = () => {
      const value = new URLSearchParams(location.search).get('topic') || '';
      set(/^[012]$/.test(value) ? Number(value) : -1);
    };
    readTopic();
    window.addEventListener('popstate', readTopic);
    return () => window.removeEventListener('popstate', readTopic);
  }, []);
  function choose(index: number) {
    if (selected === index) return;
    const url = new URL(location.href);
    url.hash = '';
    if (index >= 0) url.searchParams.set('topic', String(index));
    else url.searchParams.delete('topic');
    history.pushState(null, '', url);
    set(index);
  }
  return (
    <>
      <Heading
        eyebrow="Agenda"
        sub="These are questions Hadilah is asking students. Choose a topic to explore it."
      >
        What matters on campus
      </Heading>
      <div className="row filters" role="group" aria-label="Filter the agenda">
        {['All topics', ...topics.slice(0, 3)].map((t, i) => (
          <button key={t} className="soft" aria-pressed={selected === i - 1} onClick={() => choose(i - 1)}>
            {t}
          </button>
        ))}
      </div>
      <div className="agenda-content">
        {selected < 0 ? (
          <TopicRoute />
        ) : (
          <article className="panel subject" key={selected}>
            <div className="between">
              <h2>{topics[selected]}</h2>
              <TopicSketch index={selected} />
            </div>
            <p>{details[selected]}</p>
            <div className="row">
              {s.flags.issues && s.writable && (
                <a className="btn" href={'/voice?topic=' + selected}>
                  Share an issue <MoveRight />
                </a>
              )}
              {s.flags.ask && s.writable && (
                <a className="textlink" href={'/voice?tab=ask&topic=' + selected}>
                  Ask Hadilah <ArrowUpRight />
                </a>
              )}
              <Share label={topics[selected]} href={'/agenda?topic=' + selected} />
            </div>
          </article>
        )}
        {s.flags.quiz && (
          <a className="textlink" href="/quiz">
            Take the quiz <MoveRight />
          </a>
        )}
      </div>
      <Commitments topic={selected} />
      <details>
        <summary>What can a Guild President do?</summary>
        <p>
          When reviewing any proposal, ask who has authority, who pays and how progress will be reported.
          Specific powers need confirmation against the Guild rules.
        </p>
      </details>
    </>
  );
}
export function Submission({ kind }: { kind: 'issue' | 'question' | 'visit' }) {
  const { busy, send, s, ready } = useSite(),
    v = useQuery('topic');
  const [done, finish] = useState(false);
  const [error, setError] = useState('');
  const message = useRef<HTMLTextAreaElement>(null);
  if (!ready) return <p role="status">Loading form…</p>;
  if (!s.writable) return <Empty>Submissions are currently closed. You can still explore the agenda.</Empty>;
  const visit = kind === 'visit',
    question = kind === 'question';
  if (done)
    return (
      <div className="panel">
        <h2>Sent for review</h2>
        <p>The team will review your message. Private messages stay with the team.</p>
        <button className="soft" onClick={() => finish(false)}>
          Send another
        </button>
      </div>
    );
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        const data = Fields(e);
        const body = data('body');
        if (body.length < 3 || /(?:\d[ .()+-]*){8}/.test(body)) {
          setError(
            body.length < 3 ? 'Enter at least three characters.' : 'Remove phone numbers and try again.',
          );
          message.current?.focus();
          return;
        }
        const ok = await send({
          action: 'submit',
          kind,
          topic: topics[Number(data('topic'))] || 'Other',
          body,
          private: visit || !!data('private'),
        });
        if (ok) finish(true);
      }}
    >
      <h2>{visit ? 'Invite Hadilah' : question ? 'Ask a question' : 'Report an issue'}</h2>
      {!visit && (
        <label>
          Topic
          <select key={v} name="topic" defaultValue={/^[0-2]$/.test(v) ? v : '3'}>
            {topics.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        {visit ? 'Which class, club or hostel?' : question ? 'Your question' : 'What needs fixing?'}
        <textarea
          name="body"
          ref={message}
          aria-invalid={!!error}
          aria-describedby="message-note message-error"
          onInput={() => setError('')}
          maxLength={500}
          required
          placeholder="Leave out names and contact details."
        />
        <span className="form-error" id="message-error" role="alert">
          {error}
        </span>
      </label>
      {!visit && (
        <label className="choice">
          <input name="private" type="checkbox" />
          Send privately to the team
        </label>
      )}
      <small id="message-note">
        Anonymous · {visit ? 'Private' : 'Reviewed before publishing'} · 500 characters maximum.{' '}
        <a href="/privacy">Privacy</a>
      </small>
      <button disabled={busy} className="btn">
        {busy ? 'Sending…' : visit ? 'Request a visit' : 'Send for review'} <MoveRight />
      </button>
    </form>
  );
}
function Voice() {
  const { s } = useSite(),
    topic = useQuery('topic'),
    ask = useQuery('tab');
  const f = visible(s.season, s.flags);
  const tabs = [...(f.issues ? ['Issues'] : []), ...(f.ask ? ['Ask'] : []), ...(f.play ? ['Play'] : [])];
  const tab = tabs.find((t) => t.toLowerCase() === ask) || tabs[0];
  const kind = tab === 'Ask' ? 'question' : 'issue',
    items = s.items.filter((i) => i.kind === kind);
  return (
    <>
      <Heading eyebrow="Campus Voice" sub="Your space to raise issues and ask questions.">
        {tab === 'Ask' ? 'Ask Hadilah' : tab === 'Play' ? 'Campus play' : 'Fix My Campus'}
      </Heading>
      <nav className="row filters" aria-label="Campus Voice sections">
        {s.flags.chat && (
          <a href="/chat" className="soft">
            <MessagesSquare />
            Chat
          </a>
        )}
        {tabs.map((t) => (
          <a
            key={t}
            href={'/voice?tab=' + t.toLowerCase() + (/^[0-2]$/.test(topic) ? '&topic=' + topic : '')}
            aria-current={tab === t ? 'page' : undefined}
            className="soft"
          >
            {t}
          </a>
        ))}
        {s.posts.some((p) => p.category === 'opportunity') && (
          <a className="textlink" href="/opportunities">
            Opportunities <ArrowUpRight />
          </a>
        )}
      </nav>
      {!tab ? (
        <Empty>Campus Voice is closed.</Empty>
      ) : tab === 'Play' ? (
        <Activity />
      ) : (
        <div className="split">
          <Submission key={kind} kind={kind} />
          <div>
            <h2>{kind === 'issue' ? 'Campus issues' : 'Answered questions'}</h2>
            {items.length ? (
              items.map((item) => <Article key={item.id} item={item} />)
            ) : (
              <Empty>
                No published {kind === 'issue' ? 'issues' : 'answers'} yet. Only reviewed messages appear
                here.
              </Empty>
            )}
          </div>
        </div>
      )}
    </>
  );
}
export function Public() {
  const { path, send, busy } = useSite();
  if (path === '/') return <Home />;
  if (path === '/meet')
    return (
      <>
        <Heading eyebrow="Meet Hadilah" sub="Also known as Mama MUBS">
          Hadilah Nanganda
        </Heading>
        <div className="split">
          <article className="panel">
            <MapPin />
            <h2>About Hadilah</h2>
            <p>Hadilah is a second-year Business Administration student running for MUBS Guild President.</p>
            <p>
              Her reasons for running include developing her leadership skills, making an impact and opening
              up opportunities for women.
            </p>
            <a href="/agenda" className="textlink">
              Explore the agenda <MoveRight />
            </a>
          </article>
          <a href="/voice" className="panel loud">
            <MessagesSquare />
            <h2>Campus Voice</h2>
            <p>What would you like the team to hear?</p>
            <span className="textlink">
              Share your thoughts <MoveRight />
            </span>
          </a>
        </div>
        <Voices />
        <Journal />
      </>
    );
  if (path === '/voice') return <Voice />;
  if (path === '/agenda') return <Agenda />;
  if (path === '/privacy')
    return (
      <>
        <Heading eyebrow="Privacy & terms">Your information</Heading>
        <article className="panel prose">
          <h2>Independent campaign site</h2>
          <p>
            This site does not conduct an election. Reading requires no account. Essential cookies protect
            forms. This browser keeps display settings and upvote markers. Anonymous usage counts are optional
            in the menu.
          </p>
          <h3>Messages</h3>
          <p>
            Leave out names, contact details and sensitive information. Moderators review submissions and may
            publish them unless marked private. We use a device identifier to limit abuse. Please submit only
            respectful material you have permission to share.
          </p>
          <h3>Campus chat and live sessions</h3>
          <p>
            Anyone with site access can read approved messages and team replies. Use your assigned alias and
            leave out personal details. Reactions are counted per device. Optional private profiles are
            separate from chat. Only authorised People staff can use shared details to understand
            participation and follow up on your selected topic. You can remove the profile from this browser
            under My details. Access expires after 30 days.
          </p>
          <p>
            Video starts when you choose to watch. A streaming provider may process network and playback
            information. Watching does not use your camera or microphone. Presenters can choose to save clips
            on their device.
          </p>
          <details>
            <summary>Remove private chat details</summary>
            <p>
              Erase the optional profile submitted from this browser. This keeps anonymous messages and
              reactions intact.
            </p>
            <button className="soft" disabled={busy} onClick={() => send({ action: 'eraseProfile' })}>
              Remove my private details
            </button>
          </details>
          <h3>Review status</h3>
          <p>
            Draft notice awaiting qualified review. Public collection requires approved controller details,
            rights contact, processor and retention terms. Use fictional details only during testing.
          </p>
        </article>
      </>
    );
  return <Activity />;
}
