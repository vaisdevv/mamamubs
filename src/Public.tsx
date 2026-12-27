import { Voices, Commitments } from './Later';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  MoveRight,
  Wifi,
  Utensils,
  BriefcaseBusiness,
  ThumbsUp,
  MessagesSquare,
  ChevronRight,
  MapPin,
  Check,
  MessageCircleQuestion,
  PenLine,
} from 'lucide-react';
import { topics, visible, type Item } from './contracts';
import { Heading, useSite, Share, Fields, Empty } from './ui';
import { Activity } from './activity';
const icons = [Wifi, Utensils, BriefcaseBusiness];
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
function Topics({ single = -1 }: { single?: number }) {
  return (
    <div className="tiles">
      {icons.map(
        (Icon, i) =>
          (single < 0 || single === i) && (
            <a className="topic panel" key={i} href={'/agenda?topic=' + i}>
              <span className="between">
                <span className="pict">
                  <Icon />
                </span>
                <ArrowUpRight />
              </span>
              <h3>{topics[i]}</h3>
              <p>{details[i]}</p>
            </a>
          ),
      )}
    </div>
  );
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
    <article className="panel" id={'item-' + item.id}>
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
  if (!posts.length) return null;
  return (
    <section>
      <h2>{home ? 'Latest updates' : 'Journal'}</h2>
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
        <div>
          <p className="kicker">
            {polling
              ? s.preview
                ? 'Sample · Polling week'
                : 'Polling week'
              : after
                ? 'After polling'
                : 'MUBS Guild President Candidate'}
          </p>
          <h1>
            {after ? 'Thank you,' : polling ? 'Vote Day' : 'Hadilah'}
            <br />
            <span className="nameLine">
              {after ? 'MUBS' : polling ? 'guide' : 'Nanganda'}
              <span className="accent">.</span>
            </span>
          </h1>
          <p className="lead">
            {after
              ? 'Thank you for sharing your ideas and experiences. Campus Voice is still open.'
              : polling
                ? 'Check your polling information and get ready.'
                : 'Meet Mama MUBS, a second-year Business Administration student. What would you change about campus life?'}
          </p>
          <div className="actions">
            <a className="btn main" href={polling ? '/vote-day' : f.quiz ? '/quiz' : '/voice'}>
              {polling ? 'Open Vote Day' : f.quiz ? 'Take the quiz' : 'Campus Voice'} <MoveRight />
            </a>
            <a className="textlink" href="/meet">
              Meet Hadilah <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className="art" aria-hidden="true">
          <img src="/voice.svg" alt="" width="600" height="490" fetchPriority="high" />
        </div>
      </section>
      <section className="priorities">
        <div className="between">
          <div>
            <p className="kicker">The agenda</p>
            <h2>
              What matters on campus<span className="accent">?</span>
            </h2>
          </div>
          <a className="textlink" href="/agenda">
            Explore agenda <MoveRight />
          </a>
        </div>
        <Topics />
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
      <section className="split">
        {f.issues && (
          <a href="/voice" className="panel loud">
            <MessagesSquare />
            <h2>Fix My Campus</h2>
            <p>Tell the team about a problem, or add your voice to a report.</p>
            <span className="textlink">
              Explore issues <MoveRight />
            </span>
          </a>
        )}
        {f.ask && (
          <a className="panel" href="/voice?tab=ask">
            <MessageCircleQuestion />
            <h2>Ask Hadilah</h2>
            <p>{answer?.body || 'Have a question about student life? Send it directly to the team.'}</p>
            <span className="textlink">
              {answer ? 'Read the answer' : 'Ask a question'} <MoveRight />
            </span>
          </a>
        )}
      </section>
      {s.flags.chat && (
        <a href="/chat" className="chat-link between">
          <MessagesSquare />
          <div>
            <h2>Campus chat</h2>
            <p>Join the conversation, react or play a round of Campus pairs.</p>
          </div>
          <ArrowUpRight />
        </a>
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
        <h2>Get involved</h2>
        <a href="/join" className="btn">
          Join In <MoveRight />
        </a>
      </section>
    </>
  );
}
function Agenda() {
  const { s } = useSite();
  const val = useQuery('topic');
  const [selected, set] = useState(-1);
  useEffect(() => {
    set(/^[012]$/.test(val) ? Number(val) : -1);
  }, [val]);
  return (
    <>
      <Heading
        eyebrow="Agenda"
        sub="Explore the three topics Hadilah has identified. These are questions for discussion."
      >
        Ideas we’re listening on
      </Heading>
      <div className="row filters">
        {['All topics', ...topics.slice(0, 3)].map((t, i) => (
          <button
            key={t}
            className="soft"
            aria-pressed={selected === i - 1}
            onClick={() => {
              set(i - 1);
              history.replaceState(null, '', i ? '/agenda?topic=' + (i - 1) : '/agenda');
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {selected < 0 ? (
        <Topics />
      ) : (
        <article className="panel">
          <h2>{topics[selected]}</h2>
          <p>{details[selected]}</p>
          <div className="row">
            {s.flags.issues && (
              <a className="btn" href={'/voice?topic=' + selected}>
                Share an issue <MoveRight />
              </a>
            )}
            <Share label={topics[selected]} href={'/agenda?topic=' + selected} />
          </div>
        </article>
      )}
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
  if (!ready) return <p role="status">Loading form…</p>;
  if (!s.writable) return <Empty>Submissions are currently closed. You can still explore the agenda.</Empty>;
  const visit = kind === 'visit',
    question = kind === 'question';
  if (done)
    return (
      <div className="panel">
        <h3>Sent for review</h3>
        <p>The team will check your message before anything appears publicly.</p>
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
        const ok = await send({
          action: 'submit',
          kind,
          topic: topics[Number(data('topic'))] || 'Other',
          body: data('body'),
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
          minLength={3}
          maxLength={500}
          required
          placeholder="Leave out names and contact details."
        />
      </label>
      {!visit && (
        <label className="choice">
          <input name="private" type="checkbox" />
          Send privately to the team
        </label>
      )}
      <small>
        Anonymous · {visit ? 'Private' : 'Reviewed before publishing'} · 500 characters maximum.{' '}
        <a href="/privacy">Privacy</a>
      </small>
      <button disabled={busy} className="btn">
        {visit ? 'Request a visit' : 'Send for review'} <MoveRight />
      </button>
    </form>
  );
}
function Voice() {
  const { s } = useSite(),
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
            href={'/voice?tab=' + t.toLowerCase()}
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
