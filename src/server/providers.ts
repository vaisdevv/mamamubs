import { Redis } from '@upstash/redis';
import { config, check } from './env';
import { publicSnapshot } from '../community';
import { initial, type Snapshot } from '../contracts';
const g = globalThis as typeof globalThis & {
  cache?: Map<string, { expires: number; value: unknown }>;
  redis?: Redis;
};
const memory = (g.cache ??= new Map());
export function localValue<T>(key: string, init: T, seconds: number): T {
  check(config().local);
  const entry = memory.get(key);
  if (entry && entry.expires > Date.now()) return entry.value as T;
  memory.set(key, { value: init, expires: Date.now() + seconds * 1000 });
  return init;
}
export function redis() {
  const c = config().remote;
  return c
    ? (g.redis ??= new Redis({
        url: c.UPSTASH_REDIS_REST_URL,
        token: c.UPSTASH_REDIS_REST_TOKEN,
        retry: false,
        enableTelemetry: false,
      }))
    : null;
}
export async function get<T>(key: string): Promise<T | null> {
  const r = redis();
  if (r) return r.get<T>('mubs:' + key);
  const entry = memory.get(key);
  if (entry && entry.expires > Date.now()) return entry.value as T;
  return null;
}
export async function put(key: string, value: unknown, ttl = 86400 * 30) {
  const r = redis();
  if (r) {
    await r.set('mubs:' + key, value, { ex: ttl });
    return;
  }
  if (memory.size > 5000) for (const [k, v] of memory) if (v.expires < Date.now()) memory.delete(k);
  memory.set(key, { expires: Date.now() + ttl * 1000, value });
}
export async function limit(key: string, n: number, seconds: number) {
  const r = redis(),
    slot = 'limit:' + key + ':' + Math.floor(Date.now() / 1000 / seconds);
  if (r) {
    const [hits] = await r
      .multi()
      .incr('mubs:' + slot)
      .expire('mubs:' + slot, seconds)
      .exec<[number, number]>();
    check(hits <= n, 429);
  } else {
    const hits = Number(memory.get(slot)?.value ?? 0) + 1;
    memory.set(slot, { expires: Date.now() + seconds * 1000, value: hits });
    check(hits <= n, 429);
  }
}
export function baseline() {
  const blank = initial();
  if (config().local) blank.flags.live = true;
  if (config().preview && process.env.PREVIEW_EXTRAS === 'true')
    Object.assign(blank.flags, { events: true, kit: true, polling: true, play: true });
  return blank;
}
export async function cacheProjection(data: Snapshot, order: number) {
  const site = publicSnapshot(data);
  const room = { season: data.season, flags: data.flags, messages: data.messages ?? [] };
  const remote = redis();
  if (!remote) {
    const revision = Number(memory.get('published-revision')?.value ?? 0);
    if (order >= revision) {
      memory.set('published-revision', { expires: Infinity, value: order });
      await Promise.all([put('public', site), put('room', room)]);
    }
    return;
  }
  // Publish only the newest committed projection, even if HTTP requests finish out of order.
  await remote.eval(
    `local last=tonumber(redis.call('GET',KEYS[1]) or '0')
 if tonumber(ARGV[1])>last then
 redis.call('SET',KEYS[1],ARGV[1])
 redis.call('SET',KEYS[2],ARGV[2])
 redis.call('SET',KEYS[3],ARGV[3])
 return 1 end return 0`,
    ['mubs:published-revision', 'mubs:public', 'mubs:room'],
    [order, JSON.stringify(site), JSON.stringify(room)],
  );
}
export async function roomSnapshot(): Promise<Snapshot> {
  return { ...baseline(), ...(await get<Pick<Snapshot, 'flags' | 'season' | 'messages'>>('room')) };
}
export async function snapshot() {
  return (await get<Snapshot>('public')) ?? baseline();
}
export async function challenge(token: string) {
  const c = config().remote;
  if (!c) return;
  check(token.length > 0 && token.length <= 2048);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: c.TURNSTILE_SECRET_KEY, response: token }),
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  });
  const result = await res.json();
  check(result.success === true && result.hostname === new URL(c.SITE_ORIGIN).hostname);
}
export async function report() {
  console.error(JSON.stringify({ event: 'request_failed' }));
  if (process.env.SENTRY_DSN && process.env.SITE_ORIGIN) {
    const S = await import('@sentry/node');
    if (!S.getClient())
      S.init({
        dsn: process.env.SENTRY_DSN,
        defaultIntegrations: false,
        beforeSend: (e) => ({
          type: e.type,
          event_id: e.event_id,
          message: 'Campaign request failed',
          level: 'error',
        }),
      });
    S.captureMessage('Campaign request failed');
    await S.flush(1500);
  }
}
