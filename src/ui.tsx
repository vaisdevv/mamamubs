import { createContext, useContext, useRef, useState, type FormEvent } from 'react';
import type { Action, Path, State } from './contracts';
import { ArrowUpRight, Share2, Copy, Check } from './icons';
export type Command = Action extends infer T ? (T extends { key: string } ? Omit<T, 'key'> : T) : never;
export const Context = createContext<{
  s: State;
  path: Path;
  busy: boolean;
  ready: boolean;
  send: (a: Command) => Promise<boolean>;
  refresh: () => Promise<void>;
}>(null!);
export const useSite = () => useContext(Context);
export function Fields(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const d = new FormData(e.currentTarget);
  return (key: string) => String(d.get(key) || '').trim();
}
export const title = (s: string) => s.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
export function Share({ href, label }: { href: string; label: string }) {
  const { s } = useSite();
  const input = useRef<HTMLInputElement>(null);
  const [manual, setManual] = useState(false);
  const [open, set] = useState(false),
    [copied, copy] = useState(false);
  const url = typeof window === 'undefined' ? '' : new URL(href, location.origin).href;
  return (
    <div className="share">
      <button
        className="soft"
        aria-expanded={open}
        onClick={() => {
          set(!open);
          copy(false);
          setManual(false);
        }}
      >
        <Share2 /> Share
      </button>
      {open && (
        <div className="shareBox">
          {s.flags.chat && !s.publicOnly && href !== '/chat' && (
            <a className="textlink" href={'/chat?ref=' + encodeURIComponent(href)}>
              Discuss in chat
            </a>
          )}
          <input
            ref={input}
            aria-label="Public link"
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
          />
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setManual(false);
                copy(true);
              } catch {
                input.current?.focus();
                input.current?.select();
                setManual(true);
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
          {manual && <small role="status">Use your device’s Copy command on the selected link.</small>}
          <a
            rel="noreferrer"
            target="_blank"
            href={'https://wa.me/?text=' + encodeURIComponent(label + ' ' + url)}
          >
            WhatsApp <ArrowUpRight size={16} />
          </a>
        </div>
      )}
    </div>
  );
}
export function Heading({
  eyebrow,
  children,
  sub,
}: {
  eyebrow: string;
  children: React.ReactNode;
  sub?: string;
}) {
  return (
    <header className="intro">
      <p className="kicker">{eyebrow}</p>
      <h1>
        {children}
        <span className="accent">.</span>
      </h1>
      {sub && <p>{sub}</p>}
    </header>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>;
}
