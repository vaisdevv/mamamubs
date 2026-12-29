import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MoveRight } from 'lucide-react';
import { useSite, Share, Empty } from './ui';
import { TopicRoute, TopicSketch } from './Topics';
import { PrioritiesPoster } from './PrioritiesPoster';
import { topics } from './contracts';
const prompts = [
  'Reliable Wi-Fi where you study',
  'Affordable mobile data',
  'Knowing what lunch costs before you order',
  'A wider choice of affordable meals',
  'Finding internships in your field',
  'Getting help with job applications',
  'Staying connected between lectures',
  'Finding lunch within your budget',
  'Hearing about jobs before deadlines',
  'Clear updates about campus activities',
];
const categories = [0, 0, 1, 1, 2, 2, 0, 1, 2, 3];
export default function Quiz() {
  const { s, busy, send } = useSite();
  const [answers, set] = useState<number[]>([]),
    [shared, done] = useState(false);
  const [chosen, choose] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const i = answers.length;
  useEffect(() => {
    if (previous.current !== i) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'nearest' });
    }
    previous.current = i;
  }, [i]);
  useEffect(() => {
    if (i !== prompts.length || !s.writable || !document.documentElement.classList.contains('analytics'))
      return;
    void fetch('/api/action', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-csrf': s.csrf },
      body: JSON.stringify({
        action: 'count',
        event: 'complete',
        key: crypto.randomUUID(),
        consent: true,
        source: 'direct',
      }),
    }).catch(() => {});
  }, [i]);
  if (!s.flags.quiz)
    return (
      <>
        <h1>Quiz closed</h1>
        <Empty>
          Explore the latest on <a href="/voice">Campus Voice</a>.
        </Empty>
      </>
    );
  const scores = topics.map(
    (_, n) => answers.reduce((sum, a, j) => sum + (categories[j] === n ? a : 0), 0) / (n === 3 ? 1 : 3),
  );
  const picks = topics.filter((_, j) => scores[j] > 0 && scores[j] === Math.max(...scores));
  const choice = picks.length === 1 ? picks[0] : picks.find((topic) => topic === chosen);
  const next = (a: number) => set([...answers, a]);
  function reset() {
    set([]);
    done(false);
    choose('');
  }
  return (
    <div className="narrow quiz">
      {i === prompts.length ? (
        <>
          <div>
            <h1 tabIndex={-1} ref={heading}>
              Your{' '}
              <span className="marked">
                interests
                <svg
                  className="ink-circle"
                  viewBox="0 0 220 80"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path pathLength="1" d="M162 10C95 -3 4 8 5 42S197 89 214 45C225 11 126 1 60 15" />
                </svg>
              </span>
            </h1>
          </div>
          {s.editorial?.answers && (
            <p>
              You and Hadilah agree on {answers.filter((v, j) => s.editorial?.answers?.[j] === v).length} of{' '}
              {prompts.length}.
            </p>
          )}
          {picks.length ? (
            <div>
              <p>
                {picks.length > 1
                  ? 'These topics tied for your top priority.'
                  : 'This was your top priority.'}{' '}
                Choose a topic to explore.
              </p>
              <TopicRoute results={picks} />
              <PrioritiesPoster picks={picks} />
            </div>
          ) : (
            <p>No strong preference. Explore all the topics.</p>
          )}
          <div className="interest">
            <p>
              Your answers stay on this device.
              {!!picks.length &&
                s.writable &&
                !shared &&
                ' You can send one interest to the team anonymously.'}
            </p>
            {!!picks.length && s.writable && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (choice && !busy && !shared && (await send({ action: 'interest', topic: choice })))
                    done(true);
                }}
              >
                {picks.length > 1 && !shared && (
                  <label>
                    Which interest would you like to send?
                    <select required value={chosen} disabled={busy} onChange={(e) => choose(e.target.value)}>
                      <option value="">Choose one topic</option>
                      {picks.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button className="btn" disabled={!choice || busy || shared}>
                  {shared
                    ? 'Interest shared'
                    : busy
                      ? 'Sending…'
                      : choice
                        ? 'Send interest · ' + choice
                        : 'Send interest'}
                </button>
                {shared && (
                  <p role="status">
                    The team received your interest in {choice}. Your quiz answers were not included.
                  </p>
                )}
              </form>
            )}
          </div>
          <div className="row">
            <a className="textlink" href="/agenda">
              Explore the agenda <MoveRight />
            </a>
            <Share label="What matters to you on campus?" href="/quiz" />
            <button disabled={busy} onClick={reset}>
              Start over
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="between">
            <button disabled={!i} onClick={() => set(answers.slice(0, -1))}>
              <ArrowLeft /> Back
            </button>
            <strong>
              Question {i + 1} of {prompts.length}
            </strong>
          </div>
          <div
            className="quiz-progress"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuenow={i}
            aria-valuemax={prompts.length}
            aria-valuetext={i + ' of ' + prompts.length + ' answered'}
          >
            {prompts.map((prompt, index) => (
              <span key={prompt} className={index === i ? 'current' : index < i ? 'complete' : ''}>
                {index < i && <TopicSketch index={categories[index]} />}
              </span>
            ))}
          </div>
          <article
            className="question"
            onTouchStart={(e) => {
              const { clientX: x, clientY: y } = e.touches[0];
              touch.current = e.touches.length === 1 ? { x, y } : null;
            }}
            onTouchCancel={() => {
              touch.current = null;
            }}
            onTouchEnd={(e) => {
              const start = touch.current;
              touch.current = null;
              if (!start || e.touches.length) return;
              const { clientX, clientY } = e.changedTouches[0];
              const dx = clientX - start.x;
              if (Math.abs(dx) > 90 && Math.abs(dx) > 2 * Math.abs(clientY - start.y)) {
                e.preventDefault();
                next(dx > 0 ? 2 : 0);
              }
            }}
          >
            <div className="question-title">
              <p id="importance">How important is this to you?</p>
              <h1 tabIndex={-1} ref={heading} aria-describedby="importance">
                {prompts[i]}
              </h1>
              <TopicSketch key={i} index={categories[i]} />
            </div>
            <div className="stack">
              {['Very important', 'Somewhat important', 'Not a priority'].map((v, j) => (
                <button className="answer" key={v} onClick={() => next(2 - j)}>
                  {v}
                  <MoveRight aria-hidden="true" />
                </button>
              ))}
            </div>
          </article>
          <small>Choose an answer, or swipe right for very important and left for not a priority.</small>
        </>
      )}
    </div>
  );
}
