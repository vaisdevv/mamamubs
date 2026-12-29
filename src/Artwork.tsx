// The palette and hand-drawn shapes are shared by the composer, reactions and Campus pairs.
const paper = '#fff9ec';
const ink = '#16100c';
const orange = '#ff761c';
const sun = '#ffbd63';

const pieces = {
  Love: (
    <>
      <path fill={ink} d="M25 44C-10 25 9 2 24 15 42-3 60 23 25 44Z" />
      <path d="M23 40C-12 21 9-2 23 13 39-6 59 17 23 40Z" />
      <path stroke={paper} strokeWidth="3" d="M10 19q-1-7 6-7" />
      <path d="m36 32 5 2M32 36l3 5" />
    </>
  ),
  Funny: (
    <>
      <circle cx="24" cy="24" r="19" fill={sun} />
      <path fill="none" d="m12 15 7 4-7 2m23-7-7 5 7 1" />
      <path fill={ink} d="M12 26q11 2 24-2-7 26-24 2Z" />
      <path d="M18 34q6-6 12-1-5 8-12 1Z" />
      <path fill={paper} d="M9 22Q7 32 3 29q-4-4 6-7Zm30-1q2 10 6 7 4-4-6-7Z" />
    </>
  ),
  'Hands up': (
    <>
      <path d="M23 8V2m-5 8-4-5m14 5 4-5" />
      {[false, true].map((right) => (
        <g key={String(right)} transform={right ? 'translate(48 0) scale(-1 1)' : undefined}>
          <path
            fill={paper}
            d="M9 37 4 26 3 15q0-4 4-2l1 7-1-10q2-3 4 0l1 9V9q3-3 4 1l1 15 3-5q4-2 3 3l-5 13Z"
          />
          <path d="m7 35 12-2 1 10-11 1Z" />
        </g>
      ))}
    </>
  ),
  Fire: (
    <>
      <path d="M25 45C6 45 1 27 11 15l4 7Q24 14 20 2q13 5 13 20l6-7c8 14 2 30-14 30Z" />
      <path fill={paper} d="M25 45q-14-5-5-16l2 4 5-10q12 15-2 22Z" />
      <path d="m7 11-3-4m30 1 4-5" />
    </>
  ),
  Hug: (
    <>
      <circle cx="24" cy="22" r="18" fill={sun} />
      <path fill="none" d="M12 19q3-6 7 0m10 0q3-6 7 0M19 23q5 6 10 0" />
      <path d="M23 37 35 27l4-6q4-2 4 2 2 17-13 20Z" />
      <path d="M25 33 34 29q5 1 2 6L25 42Q5 44 3 26q1-7 6-3l4 6Z" />
      <path fill="none" d="m25 33-7 4m11-4 4 4" />
    </>
  ),
  Applause: (
    <>
      <path fill={sun} d="m17 24 6-13q2-4 5-1l-1 4 5-5q4 0 3 4l-4 6 6-4q4 1 1 6l-9 11Z" />
      <path
        fill={paper}
        d="M8 34 5 23q1-4 4-2l4 4 4-12q3-3 5 0l-2 9 6-9q4-2 4 2l-6 11 8-7q4-1 3 4l-8 8 6-2q5 1 1 5l-12 7Z"
      />
      <path d="m4 36 6-6 14 9-5 6Z" />
      <path d="M10 13 6 9m10-1-2-5m25 23 6-1m-6 7 4 3" />
    </>
  ),
  'Good idea': (
    <>
      <path d="M17 33c-1-7-7-7-6-16C13 1 35 1 37 17c1 8-6 11-6 16Z" fill={sun} />
      <path fill="none" d="M21 33 18 20l6 4 6-4-4 13M4 18h3M9 8 6 5m33 3 3-3m-1 14h4" />
      <path d="m17 33 14-1-1 9-4 4h-5l-3-4Z" fill={paper} />
      <path d="m18 37 12-1m-11 5 10-1" />
    </>
  ),
  Celebrate: (
    <>
      <path d="M4 44 13 15l19 19Z" />
      <path fill={paper} d="M8 30 10 23l15 14-7 2Z" />
      <ellipse cx="23" cy="24" rx="14" ry="5" transform="rotate(45 23 24)" fill={ink} />
      <path
        fill="none"
        d="M16 16Q14 8 20 8q4 0 1-5m8 15q12-1 6-6-4-3-2 3m1 12q8-4 11 0M7 10 4 7m34 28 3 5M26 10l3-6"
      />
      <path d="m36 6 5-4 3 5-5 3Zm-2 14 9-5" />
    </>
  ),
  Handshake: (
    <>
      <path fill={paper} d="m5 19 11-8 11 4 12 12-9 10-8 4L8 30Z" />
      <path fill={sun} d="m39 29-11-9-6 5q-5 2-6-2l10-12 9 2 8 8Z" />
      <path d="m2 16 8-8 6 5L6 27l-4-3Zm44 0-8-8-5 5 9 14 4-3Z" />
      <path fill="none" d="m14 34 4-4m1 8 4-4m2-5 7 6m-3-10 7 6" />
    </>
  ),
  Sparkle: (
    <>
      <path d="M20 3Q23 22 38 24 22 26 19 45 16 28 3 26 17 22 20 3Z" />
      <path d="M36 2q1 7 8 8-7 1-8 8-2-7-8-8 7-1 8-8Z" fill={sun} />
      <path d="M38 32v10m-5-5h10M6 12l5 4" />
    </>
  ),
  Graduation: (
    <>
      <path fill={ink} d="m11 19 2 15q12 9 25-2l-2-15Z" />
      <path d="m2 18 21-11 23 9-21 12Z" />
      <path fill="none" d="M24 17 7 22v10" />
      <path fill={paper} d="m4 38 3-9 4 8Z" />
      <path stroke={paper} strokeWidth="1.8" d="m18 32 4 2" />
    </>
  ),
  'Heart hands': (
    <>
      <path d="M24 32Q5 18 16 15q5-1 8 3 4-6 9-3 8 6-9 17Z" />
      {[false, true].map((right) => (
        <g key={String(right)} transform={right ? 'translate(48 0) scale(-1 1)' : undefined}>
          <path fill={paper} d="M2 32 5 15l9-7 7 2q3 3-1 4h-5l-4 6 4 7 9 6v4h-8l-8-4-6 5Z" />
          <path d="m2 29 9 5-3 6-6-3Z" />
        </g>
      ))}
    </>
  ),
  Orange: (
    <>
      <path d="M24 12C-2 7 1 45 23 44c24 2 27-36 1-32Z" />
      <path fill={ink} d="M23 13Q24 0 40 4q-4 10-17 9Zm0 1-5-10" />
      <path fill="none" stroke={paper} strokeWidth="3.5" d="M12 25q1-6 6-7" />
      <path d="m32 30 .1 0m-4 5h.1m7-1h.1" strokeWidth="3" />
    </>
  ),
  Headphones: (
    <>
      <path fill={ink} d="M5 31C-4-4 49-7 43 31l-5-3C39 1 7 3 10 28Z" />
      <path d="M13 21q-13 1-8 15 2 6 11 5Zm22 0q13 1 8 15-2 6-11 5Z" />
      <path fill={paper} d="M10 19h7l3 22-7 2Zm28 0h-7l-3 22 7 2Z" />
    </>
  ),
  'Campus bus': (
    <>
      <path fill={ink} d="M8 35h7v9H8Zm25 0h7v9h-7Z" />
      <path d="M7 38V11q0-7 7-7h20q7 0 7 7v27Z" />
      <path fill={paper} d="M11 12h26v13H11Z" />
      <path d="M24 12v13M18 8h12M3 16v7m42-7v7M11 31h4m18 0h4m-16 2h6" />
    </>
  ),
  Books: (
    <>
      <path d="M6 31h36v12H6q-4-6 0-12Z" />
      <path fill={paper} d="M11 20h30q4 5 0 11H11Z" />
      <path d="m7 10 31-7 3 11-31 7Q4 17 7 10Z" />
      <path d="m13 9 2 10m1 6h16M10 36h28" fill="none" />
      <path d="M18 25h5v11l-3-2-2 2Z" fill={ink} />
    </>
  ),
  Megaphone: (
    <g transform="rotate(-16 24 24)">
      <path fill={ink} d="m10 26 3 15h8l-3-15Z" />
      <path fill={paper} d="M14 14q13 0 21-7v28q-9-8-21-8Z" />
      <path d="M15 13H8q-8 8 0 15h7Zm18-7h5v30h-5Z" />
      <path d="m42 15 3-2m-3 8h4m-4 6 3 2" />
    </g>
  ),
  'Card back': (
    <>
      <path fill={paper} d="M6 11 38 7l3 25-19 2-9 8-.6-7-4 .5Z" />
      <path fill="none" strokeWidth="4" d="M17 18c0-7 13-8 11-2-1 4-6 3-5 8m.5 4h.1" />
      <path d="m36 3 2 4 5 1-4 3-1 5-3-4-5-1 5-3Z" />
    </>
  ),
};

export type ArtworkName = keyof typeof pieces;
export function Artwork({ name }: { name: ArtworkName }) {
  return (
    <svg
      className="artwork"
      data-art={name}
      aria-hidden="true"
      focusable="false"
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill={orange}
      stroke={ink}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {pieces[name]}
    </svg>
  );
}
