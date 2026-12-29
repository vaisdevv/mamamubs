// Small cuts for the interface. Silhouettes carry the meaning even without the orange plate.
type IconProps = { size?: number; className?: string };

function glyph(name: string, line: string, spot?: string, ink?: string) {
  return function Glyph({ size = 24, className }: IconProps) {
    return (
      <svg
        aria-hidden="true"
        focusable="false"
        data-glyph={name}
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {spot && <path fill="var(--icon-spot, var(--pop, #ff761c))" stroke="none" d={spot} />}
        <path d={line} fill="none" />
        {ink && <path fill="currentColor" stroke="none" d={ink} />}
      </svg>
    );
  };
}

// Navigation
export const Home = glyph(
  'home',
  'M2 10.5 11.6 2l10.3 8M4 9.2V21h16V9M9.4 21v-7.8l5-.4V21M16.5 5.6V3h2.8v5',
  'M8 13.2 15.6 12l-.5 9H8.6Z',
);
export const BookOpen = glyph(
  'agenda',
  'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15M5 8h3m-3 4h3m8-3 3-1m-3 5 3-1',
  'M13 7q4-3 10-2l-1 12q-5-.3-9 2Z',
);
export const MessageCircle = glyph(
  'voice',
  'M5 16C-2 9 4 3 12.4 3 19 3 22 6 22 10.4c0 5-5 8-11 7.6l-6.7 3Z',
  'M7 5Q21 0 22 10q1 8-11 8l-5 2 1-5q-7-5 0-10Z',
  'M6.5 9h2.4v2.6H6.5zm4.4 0h2.4v2.6h-2.4zm4.4 0h2.4v2.6h-2.4z',
);
export const HandHeart = glyph(
  'join',
  'M13.6 11.2C12 10 7.6 7.5 7.6 5a3 3 0 0 1 5.8-.8A3.1 3.1 0 0 1 19.5 5c0 2.3-3.4 4.8-5.9 6.2ZM2 14h3v7H2m3-7 3-1.5 5 1q2 .6 1 3L10 16m4 .5 5-3q3-1.5 3 1.5l-8 6-9-1',
  'M14 5Q9-1 7 5q-1 3 7 7 9-6 5-9-2-2-5 2Z',
);
export const Zap = glyph(
  'quiz',
  'M13 2 3.5 14l7.5-.4-1 8.5L21 9.4l-8.6.8ZM3 5l2 1m14 12 2 1',
  'M13 2 3.5 14l7.5-.4-1 8.5L21 9.4l-8.6.8Z',
);
export const MessagesSquare = glyph(
  'conversation',
  'M2 17V3h14v10H6Zm7-1v2h8l5 4V9h-3',
  'M9 14h8V9h5v12l-5-3H9Z',
  'M5 6.8h2v2.4H5zm3.1 0h2v2.4h-2zm3.1 0h2v2.4h-2z',
);
export const Menu = glyph('menu', 'M3 5.5h18M3 12h13M3 18.5h18', 'M18.5 10h4v4h-4Z');
export const X = glyph('close', 'M5 5 19 19M19 5 5 19');
export const SlidersHorizontal = glyph(
  'settings',
  'M2 7h4m5 0h11M2 17h11m5 0h4M6 4h5v6H6Zm7 10h5v6h-5Z',
  'M5 5h6v6H5zm8 9h6v6h-6z',
);

// Directions and actions
export const ArrowUpRight = glyph('outward', 'M4 20 19.5 4.5M6 4.5h13.5V18');
export const ArrowRight = glyph('next', 'M3 12h17M13 4l8 8-8 8');
export const ArrowLeft = glyph('back', 'M21 12H4m7-8-8 8 8 8');
export const MoveRight = glyph('forward', 'M2 12h19m-6-6 6.5 6-6.5 6', undefined, 'M2 10.5h17v3H2Z');
export const ChevronRight = glyph('chevron', 'm8 4 8.7 8L8 20');
export const Check = glyph('check', 'm3 12 6 6L21 5', undefined, 'm3 12 5.8 4L21 5 9 19Z');
export const Download = glyph('download', 'M12 2v13m-6-6 6 6 6-6M3 16v5h18v-5', 'M4 18h16v3H4Z');
export const Share2 = glyph(
  'share',
  'M3 18q.5-12 10-11V2l9 8-9 8v-5q-6 0-10 5Z',
  'm14 4 8 7-8 7v-5l-8 .5L14 8Z',
);
export const Copy = glyph('copy', 'M8 7h13v15H8ZM5 17H3V2h12v2', 'M10 9h11v13H10Z');
export const Image = glyph(
  'poster',
  'M4 2h16v20H4Zm0 15 5-6 4 4 3-3 4 4M8 6h4',
  'M5 17 9 12l4 3 3-3 5 4v6H5Z',
  'M14 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
);
export const MapPin = glyph(
  'pin',
  'M12 22C10 19 4 14 4 10a8 8 0 1 1 16 0c0 4-6 10-8 12ZM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  'M12 2c10-1 13 9 0 20l-1-9q7 1 4-5-1-2-4-1Z',
);
export const PenLine = glyph(
  'write',
  'm3 17 1-5L15 2l5 5L9 17l-6 1Zm9-12 5 5M5 12l4 4M3 22h18',
  'm6 13 9-9 5 4-10 9Z',
);
export const ThumbsUp = glyph(
  'vote',
  'M2 10h4v11H2Zm4 1 6-9q4 0 2 7h6q2 0 1 4l-2 7H6',
  'M7 12 13 4v6h8l-2 10H7Z',
);

// Community
export const Heart = glyph(
  'heart',
  'M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13Z',
  'M12 7C7-1 1 4 3 11l9 10C27 12 23 0 15 4Z',
);
export const LockKeyhole = glyph(
  'lock',
  'M4 10h16v11H4Zm3 0V7a5 5 0 0 1 10 0v3m-5 5v2',
  'M5 15h15v6H5Z',
  'M10.2 14.8a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0',
);
export const UserRound = glyph(
  'account',
  'M7.3 7a4.7 4.7 0 1 0 9.4 0 4.7 4.7 0 1 0-9.4 0ZM3 21c1-9 17-9 18 0Z',
  'M5 21q8-11 16 0Z',
);
export const ShieldCheck = glyph(
  'privacy',
  'M12 2q4 3 9 3 0 13-9 17Q3 18 3 5q5 0 9-3Zm-4 9 3 3 5-6',
  'M12 3q5 4 9 3-1 11-9 16Z',
);
export const Link2 = glyph(
  'link',
  'm10 8 4-4a4.3 4.3 0 0 1 6 6l-4 4M8 10l-4 4a4.3 4.3 0 0 0 6 6l4-4m-6 0 8-8',
);
export const Smile = glyph(
  'stickers',
  'M14 21C7 23 2 18 2 12a10 10 0 0 1 20 0v1l-8 8Zm0 0q-1-8 8-8M7 13q2 3 5 2',
  'M14 21q0-8 8-8Z',
  'M7 8h2.4v3H7zm7 0h2.4v3H14z',
);
export const Gamepad2 = glyph(
  'game',
  'M5 6q7-2 14 0 3 5 3 13-2 3-7-3H9q-5 6-7 3 0-8 3-13ZM6 11h5m-2.5-2.5v5',
  'M13 6h6q3 6 3 13l-7-3Z',
  'M16 9h2.6v2.6H16zm-2.6 3H16v2.4h-2.6Z',
);
export const Send = glyph('send', 'M2 9 22 2l-6 20-5-9Zm9 4L22 2M3 17l3-2m0 6 2-3', 'M11 13 22 2l-6 20Z');
export const RefreshCw = glyph(
  'refresh',
  'M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6m6 5a9 9 0 0 1-16 4l-2-3m0 6v-6h6',
);

// Live controls retain familiar silhouettes, with an explicit slash when off.
export const Radio = glyph(
  'live',
  'M5 4Q-1 12 5 20M19 4q6 8 0 16M8 7q-4 5 0 10m8-10q4 5 0 10',
  'M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
);
export const Mic = glyph(
  'microphone',
  'M8 6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0ZM4 11a8 8 0 0 0 16 0m-8 8v3m-4 0h8',
  'M9 8h7q0 7-4 7T9 8Z',
);
export const MicOff = glyph(
  'mute',
  'M3 2l18 20M9 3q7-3 7 4v3M8 8v3q0 5 6 4m-10-4q1 10 12 7m4-7-1 3m-7 5v3m-4 0h8',
);
export const Video = glyph('video', 'M2 5h13v14H2Zm13 5 7-4v12l-7-4Z', 'M16 10 22 6v12l-6-4Z');
export const VideoOff = glyph('video-off', 'M2 2l20 20M5 5H2v14h13v-4M10 5h5v5l7-4v11');
export const Camera = glyph(
  'camera',
  'M2 7h5l2-4h6l2 4h5v13H2Zm6 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  'M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
);
export const Square = glyph('stop', 'M5 5h14v14H5Z', undefined, 'M5 5h14v14H5Z');
export const Play = glyph('play', 'M6 3v18l15-9Z', 'M6 4v17l15-9Z');
