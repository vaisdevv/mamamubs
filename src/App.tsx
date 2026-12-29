import { Install } from './Install';
import { lazy, Suspense, useEffect, useState, useRef } from 'react';
import {
  ArrowUpRight,
  Home,
  BookOpen,
  MessageCircle,
  HandHeart,
  Menu,
  X,
  SlidersHorizontal,
  MoveRight,
  MessagesSquare,
  Zap,
} from 'lucide-react';
import { initial, visible, type Path, type State, seasons, type Season } from './contracts';
import { Context, Fields, title, type Command } from './ui';
import { Public } from './Public';
const Chat = lazy(() => import('./Chat'));
const Quiz = lazy(() => import('./Quiz'));
const Staff = lazy(() => import('./Staff'));
const Kit = lazy(() => import('./Kit'));
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      remove: (id: string) => void;
    };
  }
}
const placeholder: State = {
  ...initial(),
  csrf: '',
  preview: false,
  local: false,
  contacts: false,
  locked: false,
  writable: false,
};
function Wordmark() {
  return (
    <a className="logo" aria-label="Mama MUBS home" href="/">
      <span className="symbol">
        <MessagesSquare />
      </span>
      <span>
        Mama <b>MUBS</b>
      </span>
    </a>
  );
}
function Preferences() {
  const [prefs, set] = useState<string[]>([]);
  useEffect(() => {
    set(
      ['dark', 'large', 'contrast', 'low', 'analytics'].filter((k) =>
        document.documentElement.classList.contains(k),
      ),
    );
  }, []);
  return (
    <fieldset>
      <legend>Accessibility &amp; data</legend>
      {Object.entries({
        dark: 'Dark mode',
        large: 'Larger text',
        contrast: 'High contrast',
        low: 'Low data',
        analytics: 'Share anonymous usage counts',
      }).map(([k, name]) => (
        <label className="choice" key={k}>
          <input
            type="checkbox"
            checked={prefs.includes(k)}
            onChange={(e) => {
              document.documentElement.classList.toggle(k, e.target.checked);
              const next = e.target.checked ? [...prefs, k] : prefs.filter((v) => v !== k);
              set(next);
              try {
                localStorage.setItem('prefs', JSON.stringify(next));
              } catch {
                /* Preferences are optional on shared devices. */
              }
            }}
          />
          {name}
        </label>
      ))}
    </fieldset>
  );
}
function Navigation({ s, path }: { s: State; path: Path }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const quiz = s.flags.quiz,
    poll = s.flags.polling && (s.preview || !!s.editorial?.polling);
  const links: [Path, string][] = [
    ['/', 'Home'],
    ['/meet', 'Meet Hadilah'],
    ['/agenda', 'Agenda'],
  ];
  if (poll) links.push(['/vote-day', 'Vote Day']);
  else if (quiz) links.push(['/quiz', 'Quiz']);
  links.push(['/voice', 'Campus Voice']);
  if (s.flags.chat || s.broadcast) links.push(['/chat', s.broadcast ? 'Live chat' : 'Chat']);
  if (s.flags.events && (s.preview || s.editorial?.sessions.length)) links.push(['/events', 'Events']);
  const nav = ([href, label]: [string, string]) => (
    <a key={href} href={href} aria-current={path === href ? 'page' : undefined}>
      {label}
    </a>
  );
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mast">
        <div className="wrap">
          <Wordmark />
          <nav className="desktop" aria-label="Main">
            {links.map(nav)}
          </nav>
          <div className="right">
            <a className="btn black join" href="/join" aria-current={path === '/join' ? 'page' : undefined}>
              Join in <ArrowUpRight />
            </a>
            <button
              className="icon"
              aria-label="Menu and accessibility"
              onClick={() => dialog.current?.showModal()}
            >
              <Menu className="mobile" />
              <SlidersHorizontal className="desk" />
            </button>
          </div>
        </div>
      </header>
      <dialog id="site-menu" ref={dialog} aria-label="Site menu">
        <div className="between">
          <strong>Menu</strong>
          <button aria-label="Close menu" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <nav className="stack" aria-label="More">
          {links.map(nav)}
          {poll && quiz && nav(['/quiz', 'Quiz'])}
          {nav(['/join', 'Join in'])}
          {nav(['/privacy', 'Privacy & terms'])}
        </nav>
        <Install />
        <Preferences />
      </dialog>
      <nav className="bottom" aria-label="Phone">
        {[
          ['/', 'Home', Home],
          ['/agenda', 'Agenda', BookOpen],
          ...(poll ? [['/vote-day', 'Vote Day', Zap]] : quiz ? [['/quiz', 'Quiz', Zap]] : []),
          ['/voice', 'Voice', MessageCircle],
          ['/join', 'Join', HandHeart],
        ].map((entry) => {
          const [href, label, Icon] = entry as [string, string, typeof Home];
          return (
            <a
              key={label}
              className={Icon === Zap ? 'lift' : ''}
              aria-current={path === href ? 'page' : undefined}
              href={href}
            >
              <Icon />
              {label}
            </a>
          );
        })}
      </nav>
    </>
  );
}

export function App({ path, gate }: { path: Path; gate: boolean }) {
  const [s, set] = useState({ ...placeholder, locked: gate }),
    [busy, work] = useState(false),
    [ready, loaded] = useState(false),
    [message, say] = useState(''),
    [feedback, show] = useState(false),
    [source, attribute] = useState('');
  const retry = useRef({ body: '', key: '' }),
    challenge = useRef<HTMLDialogElement>(null),
    box = useRef<HTMLDivElement>(null);
  async function refresh() {
    try {
      const res = await fetch('/api/state' + (path === '/staff' ? '?team=1' : ''), { cache: 'no-store' });
      if ((res.status === 401 || res.status === 403) && path === '/staff') {
        set({ ...placeholder, local: s.local });
        say('Session ended. Sign in again.');
        return;
      }
      if (!res.ok) throw Error();
      const b = await res.json();
      if (location.hash)
        requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
      if (b.locked && !gate) {
        location.reload();
        return;
      }
      set({ ...placeholder, ...b });
    } catch {
      set((prev) => ({ ...prev, offline: true }));
    } finally {
      loaded(true);
    }
  }
  useEffect(() => {
    try {
      for (const k of ['dark', 'large', 'contrast', 'low', 'analytics'])
        if (JSON.parse(localStorage.getItem('prefs') || '[]').includes(k))
          document.documentElement.classList.add(k);
    } catch {
      /* Preferences are optional on shared devices. */
    }
    const src = new URLSearchParams(location.search).get('src');
    if (src === 'lecture' || src === 'canteen') attribute(src);
    void refresh();
    const timer = path === '/staff' ? setInterval(() => void refresh(), 60000) : undefined;
    const off = () => set((prev) => ({ ...prev, offline: true }));
    window.addEventListener('offline', off);
    window.addEventListener('online', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('offline', off);
      window.removeEventListener('online', refresh);
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => say(''), 6500);
    return () => clearTimeout(t);
  }, [message]);
  async function verify() {
    if (!s.challenge) return '';
    if (!window.turnstile)
      await new Promise<void>((done, fail) => {
        const js = document.createElement('script');
        js.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        js.onload = () => done();
        js.onerror = fail;
        document.head.appendChild(js);
      });
    return new Promise<string>((resolve, reject) => {
      const d = challenge.current!;
      d.showModal();
      const finish = (v?: string) => {
        d.close();
        window.turnstile?.remove(widget);
        if (v) resolve(v);
        else reject(Error());
      };
      const widget = window.turnstile!.render(box.current!, {
        sitekey: s.challenge,
        callback: finish,
        'error-callback': () => finish(),
      });
      d.oncancel = () => finish();
    });
  }
  async function send(a: Command) {
    if (busy || !s.csrf || s.offline) {
      say('Check your connection and try again.');
      return false;
    }
    work(true);
    say('');
    try {
      const simple = ['logout', 'login', 'fixture', 'unlock', 'simulate'].includes(a.action);
      let body = JSON.stringify(a);
      if (!simple) {
        if (retry.current.body !== body) retry.current = { body, key: crypto.randomUUID() };
        body = JSON.stringify({ ...a, key: retry.current.key });
      }
      const token = [
        'login',
        'unlock',
        'submit',
        'chat',
        'profile',
        'vote',
        'feedback',
        'interest',
        'join',
        'poll',
        'rate',
      ].includes(a.action)
        ? await verify()
        : '';
      const res = await fetch('/api/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf': s.csrf, 'x-challenge': token },
        body,
      });
      if (!res.ok) {
        say(
          res.status === 429
            ? 'Too many attempts. Wait before trying again.'
            : res.status === 401
              ? 'Sign-in failed or expired. Please try again.'
              : res.status === 400
                ? 'Check your entries. Please leave out contact details.'
                : 'That action is unavailable. Refresh and try again.',
        );
        return false;
      }
      retry.current = { body: '', key: '' };
      if (gate) {
        location.reload();
        return true;
      }
      if (a.action === 'react') return true;
      if (!['chat', 'profile', 'eraseProfile'].includes(a.action)) await refresh();
      say(
        (
          {
            submit: 'Sent for review.',
            chat: 'Sent for review.',
            profile: 'Private details saved.',
            eraseProfile: 'Private details removed.',
            vote: 'Upvote saved.',
            feedback: 'Thank you for your feedback.',
            interest: 'Interest shared anonymously.',
          } as Record<string, string>
        )[a.action] || 'Saved.',
      );
      return true;
    } catch {
      say('Could not confirm. Check your connection and retry.');
      return false;
    } finally {
      work(false);
    }
  }
  useEffect(() => {
    if (!s.csrf || !s.writable || gate || !document.documentElement.classList.contains('analytics')) return;
    const event = path === '/quiz' ? 'start' : 'arrival';
    void fetch('/api/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-csrf': s.csrf },
      body: JSON.stringify({
        action: 'count',
        event,
        key: crypto.randomUUID(),
        consent: true,
        source: source || 'direct',
      }),
    }).catch(() => {});
  }, [s.csrf, source]);
  const f = visible(s.season, s.flags);
  return (
    <Context.Provider value={{ s, path, busy, ready, send, refresh }}>
      {s.preview && !gate && (
        <aside className="preview">
          <b>Preview, sample content</b>
          <select
            aria-label="Preview season"
            value={s.season}
            onChange={(e) => send({ action: 'simulate', season: e.target.value as Season })}
          >
            {seasons.map((k) => (
              <option key={k} value={k}>
                {title(k)}
              </option>
            ))}
          </select>
          <button onClick={() => show(!feedback)}>Feedback</button>
          {feedback && (
            <form
              onSubmit={async (e) => {
                const v = Fields(e);
                if (await send({ action: 'feedback', comment: v('comment'), page: path })) show(false);
              }}
            >
              <label>
                Comment
                <textarea required minLength={3} maxLength={500} name="comment" />
              </label>
              <button className="btn" disabled={busy}>
                Send feedback
              </button>
            </form>
          )}
        </aside>
      )}
      {s.offline && (
        <aside className="notice">
          Offline or service unavailable. Keep this tab open to retain your draft.{' '}
          <button onClick={() => refresh()}>Retry</button>
        </aside>
      )}
      {gate ? (
        <main className="narrow">
          <Wordmark />
          <h1>Private preview</h1>
          <form
            onSubmit={(e) => {
              const v = Fields(e);
              void send({ action: 'unlock', code: v('code') });
            }}
          >
            <label>
              Access code
              <input type="password" name="code" required maxLength={128} />
            </label>
            <button className="btn" disabled={!ready || busy}>
              Open preview <MoveRight />
            </button>
          </form>
        </main>
      ) : (
        <>
          <Navigation path={path} s={{ ...s, flags: f }} />
          {source && (
            <aside className="notice">
              Welcome from the {source === 'lecture' ? 'lecture rooms' : 'canteen'}.
            </aside>
          )}
          {s.broadcast && path !== '/staff' && path !== '/chat' && (
            <a href="/chat" className="live-link">
              Live now · {s.broadcast.title} <MoveRight />
            </a>
          )}
          <main id="main" className={path === '/' ? 'home-page' : 'wrap'} tabIndex={-1}>
            <Suspense fallback={<p role="status">Loading…</p>}>
              {['/staff', '/quiz', '/kit', '/chat'].includes(path) ? (
                !ready ? (
                  <p role="status">Loading…</p>
                ) : path === '/chat' ? (
                  <Chat />
                ) : path === '/staff' ? (
                  <Staff />
                ) : path === '/kit' ? (
                  <Kit />
                ) : (
                  <Quiz />
                )
              ) : (
                <Public />
              )}
            </Suspense>
          </main>
          <footer>
            <div className="wrap between">
              <Wordmark />
              <p>Independent student campaign · Nakawa</p>
              <button
                type="button"
                className="textlink"
                onClick={() => {
                  const menu = document.querySelector<HTMLDialogElement>('#site-menu');
                  if (menu) {
                    menu.showModal();
                    const section = menu.querySelector<HTMLDetailsElement>('.install');
                    if (section) {
                      section.open = true;
                      section.scrollIntoView({ block: 'center' });
                    }
                  }
                }}
              >
                Install app
              </button>
              <a href="/privacy">Privacy &amp; terms</a>
            </div>
          </footer>
        </>
      )}
      <div className={message || busy ? 'toast' : 'sr-only'} role="status">
        {busy ? 'Working…' : message}
      </div>
      <dialog aria-label="Security check" ref={challenge}>
        <div ref={box} />
      </dialog>
    </Context.Provider>
  );
}
