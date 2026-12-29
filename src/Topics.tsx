import { ArrowUpRight } from 'lucide-react';
import { topics } from './contracts';

const moments = ['Between lectures', 'In the lunch queue', 'After class', 'Around campus'];
export type Topic = (typeof topics)[number];
export const topicLabel = (topic: Topic) => (topic === 'Other' ? 'Campus updates' : topic);
const sketches = [
  <>
    <path className="wash" d="M7 20Q32-3 57 20L34 49Q21 33 7 20" />
    <path d="M4 21Q30-5 59 19M10 29Q30 9 52 27M18 36Q31 24 45 35" />
    <path fill="currentColor" d="M29 45q1-5 6-3 4 4-1 7-6 1-5-4Z" />
    <path d="m48 43 5 2m-8 4 3 4M15 45l-5 3" />
  </>,
  <>
    <path className="wash" d="M6 30q27 3 52-2-4 24-27 23Q9 51 6 30Z" />
    <path d="M5 28q24 4 54-2-4 24-28 24Q10 50 5 28ZM12 53q22 2 42-1M13 34q2 6 8 9M29 20c-7-6 7-8 0-15M19 22c-5-4 4-6 0-10M38 19c-4-3 4-6 1-10M44 27l12-16q4-4 5 0L50 26" />
  </>,
  <>
    <path className="wash" d="M8 23 57 19 59 49 11 52Z" />
    <path d="m9 20 45-4q4 0 4 4l2 27q0 3-3 3L11 54q-4 0-4-3L5 24q0-4 4-4ZM20 18l1-8q8-3 18-2l3 9M26 18l1-4 8-1 1 4M7 33l21 2m10-1 20-6M28 32l9-1 1 8-9 1Z" />
    <path d="m12 43 .5 5 8-.5M50 8l3-5m2 8 5-2" />
  </>,
  <>
    <path className="wash" d="M8 23 51 7v40L8 34Z" />
    <path d="M8 21 50 6v41L8 35Zm10 18 6 15h9l-5-13M42 10v33m14-22 5-4m-4 11h5m-6 6 4 4" />
  </>,
];

export function TopicSketch({ index }: { index: number }) {
  return (
    <svg
      className="topic-sketch"
      viewBox="0 0 64 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {sketches[index]}
    </svg>
  );
}

export function TopicRoute({ results }: { results?: readonly Topic[] }) {
  return (
    <ul className="topic-route">
      {(results ?? topics.slice(0, 3)).map((topic) => {
        const index = topics.indexOf(topic);
        return (
          <li key={topic}>
            <a href={index === 3 ? '/meet#journal' : '/agenda?topic=' + index}>
              <TopicSketch index={index} />
              <span className="topic-title">
                <span>{moments[index]}</span>
                <strong>{topicLabel(topic)}</strong>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
