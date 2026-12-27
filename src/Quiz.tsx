import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MoveRight } from 'lucide-react';
import { useSite, Share, Empty } from './ui';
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
  const touch = useRef<number | null>(null);
  const i = answers.length;
  useEffect(() => {
    if (i !== 10 || !s.writable || !document.documentElement.classList.contains('analytics')) return;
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
  const next = (a: number) => set([...answers, a]);
  function reset() {
    set([]);
    done(false);
  }
  return (
    <div className="narrow quiz">
      <p className="kicker">What matters to you?</p>
      {i === 10 ? (
        <>
          <h1>Your interests</h1>
          {s.editorial?.answers && (
            <p>
              You and Hadilah agree on {answers.filter((v, i) => s.editorial?.answers?.[i] === v).length} of
              10.
            </p>
          )}
          <p>{picks.length ? picks.join(' · ') : 'No strong preference. Explore all the topics.'}</p>
          <p>Your answers stay on this device. You can choose to send one interest anonymously.</p>
          {picks[0] && s.writable && (
            <button
              className="btn"
              disabled={busy || shared}
              onClick={async () => {
                if (await send({ action: 'interest', topic: picks[0] })) done(true);
              }}
            >
              {shared ? 'Interest shared' : 'Send interest · ' + picks[0]}
            </button>
          )}
          <div className="row">
            <a className="textlink" href="/agenda">
              Explore the agenda <MoveRight />
            </a>
            <Share label="What matters to you on campus?" href="/quiz" />
            <button onClick={reset}>Start over</button>
          </div>
        </>
      ) : (
        <>
          <div className="between">
            <span>Question {i + 1} of 10</span>
            <button disabled={!i} onClick={() => set(answers.slice(0, -1))}>
              <ArrowLeft /> Back
            </button>
          </div>
          <progress value={i + 1} max={10} />
          <article
            className="panel"
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touch.current === null) return;
              const delta = e.changedTouches[0].clientX - touch.current;
              touch.current = null;
              if (Math.abs(delta) > 90) next(delta > 0 ? 2 : 0);
            }}
          >
            <p>How important is this to you?</p>
            <h1 aria-live="polite">{prompts[i]}</h1>
            <div className="stack">
              {['Very important', 'Somewhat important', 'Not a priority'].map((v, j) => (
                <button className={j === 0 ? 'btn' : 'soft'} key={v} onClick={() => next(2 - j)}>
                  {v}
                </button>
              ))}
            </div>
          </article>
          <small>Tap an answer or swipe right for very important and left for not a priority.</small>
        </>
      )}
    </div>
  );
}
