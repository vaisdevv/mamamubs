import { useState, useEffect } from 'react';
import { Artwork } from './Artwork';
const cards = ['Orange', 'Megaphone', 'Headphones', 'Campus bus', 'Graduation', 'Books'] as const;
function shuffle() {
  const deck = [...cards, ...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export default function Game({ onShare }: { onShare?: (s: string) => void }) {
  const [deck, deal] = useState(shuffle),
    [seen, set] = useState<number[]>([]),
    [solved, keep] = useState<number[]>([]),
    [turns, count] = useState(0);
  useEffect(() => {
    if (seen.length === 2) {
      const t = setTimeout(() => set([]), 850);
      return () => clearTimeout(t);
    }
  }, [seen]);
  function flip(i: number) {
    if (seen.length > 1 || seen.includes(i) || solved.includes(i)) return;
    if (!seen.length) {
      set([i]);
      return;
    }
    count(turns + 1);
    if (deck[i] === deck[seen[0]]) {
      keep([...solved, ...seen, i]);
      set([]);
    } else set([...seen, i]);
  }
  return (
    <article className="panel game">
      <div className="between">
        <h2>Campus pairs</h2>
        <strong role="status">
          {solved.length / 2}/6 pairs · {turns} turns
        </strong>
      </div>
      <p>Find the matching icons. Pick two cards at a time.</p>
      <div className="deck">
        {deck.map((c, i) => {
          const open = seen.includes(i) || solved.includes(i);
          return (
            <button
              key={i}
              aria-label={'Card ' + (i + 1) + (open ? ' ' + c : '')}
              className={open ? 'flipped' : ''}
              data-matched={solved.includes(i) || undefined}
              aria-pressed={open}
              onClick={() => flip(i)}
            >
              <Artwork name={open ? c : 'Card back'} />
            </button>
          );
        })}
      </div>
      <div className="row">
        {solved.length === 12 && onShare && (
          <button
            className="btn"
            onClick={() => onShare('I matched all six Campus pairs in ' + turns + ' turns!')}
          >
            Share score in chat
          </button>
        )}
        <button
          className="soft"
          onClick={() => {
            deal(shuffle());
            count(0);
            set([]);
            keep([]);
          }}
        >
          New game
        </button>
      </div>
    </article>
  );
}
