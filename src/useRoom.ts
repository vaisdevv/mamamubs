import { useEffect, useState, useRef, useCallback } from 'react';
import { pollingDelay, type Room } from './community';
export function useRoom(enabled = true) {
  const [data, set] = useState<Room>(),
    [error, fail] = useState(false);
  const tag = useRef(''),
    active = useRef(false),
    quiet = useRef(0),
    live = useRef(false);
  const refresh = useCallback(async () => {
    if (active.current || document.hidden || !navigator.onLine) return;
    active.current = true;
    try {
      const r = await fetch('/api/room', {
        headers: tag.current ? { 'If-None-Match': tag.current } : {},
        signal: AbortSignal.timeout(8000),
      });
      if (r.status === 304) quiet.current++;
      else {
        if (r.status === 401) {
          set(undefined);
          location.reload();
          return;
        }
        if (!r.ok) throw Error();
        const value: Room = await r.json();
        tag.current = r.headers.get('etag') || '';
        live.current = !!value.live;
        quiet.current = 0;
        set(value);
      }
      fail(false);
    } catch {
      fail(true);
      quiet.current++;
    } finally {
      active.current = false;
    }
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let stopped = false,
      timer: ReturnType<typeof setTimeout>;
    async function tick() {
      clearTimeout(timer);
      if (stopped || document.hidden || !navigator.onLine) return;
      await refresh();
      if (!stopped)
        timer = setTimeout(
          tick,
          pollingDelay(
            live.current,
            quiet.current,
            document.documentElement.classList.contains('low'),
            Math.random(),
          ),
        );
    }
    void tick();
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('online', tick);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('online', tick);
    };
  }, [enabled, refresh]);
  return { data, error, refresh };
}
