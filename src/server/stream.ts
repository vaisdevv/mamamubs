import { z } from 'zod';
import { permissions, visible, type Snapshot, type Season } from '../contracts';
import { visibleMessages, type Broadcast } from '../community';
import { get, limit, redis, localValue, roomSnapshot } from './providers';
import { check, config, Denied } from './env';
import { transaction } from './db';

const sdp = z
  .string()
  .min(20)
  .max(28000)
  .startsWith('v=0')
  .refine((x) => x.includes('m=video') || x.includes('m=audio'));
const id = z.uuid();
const control = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('start'),
    title: z
      .string()
      .trim()
      .min(3)
      .max(80)
      .regex(/^[\p{L}\p{N}\p{Zs}!?&.,'’–-]+$/u)
      .refine((t) => !/(?:\d[ .-]*){8}/.test(t)),
    offer: sdp.optional(),
  }),
  z.strictObject({ type: z.literal('watch'), id, offer: sdp }),
  z.strictObject({ type: z.literal('beat'), id }),
  z.strictObject({ type: z.literal('focus'), id, message: id.nullable() }),
  z.strictObject({ type: z.literal('stop'), id }),
  z.strictObject({ type: z.literal('pending'), id }),
  z.strictObject({ type: z.literal('answer'), id, peer: id, answer: sdp }),
]);
const endpoint = (raw: string | undefined, operation: 'publish' | 'play') => {
  if (!raw) return;
  try {
    const u = new URL(raw);
    if (
      /^https:\/\/customer-[a-z0-9-]+\.cloudflarestream\.com$/.test(u.origin) &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      new RegExp('^/[A-Za-z0-9_-]+/webRTC/' + operation + '$').test(u.pathname)
    )
      return u;
  } catch {
    return;
  }
};
export function streams() {
  const send = endpoint(process.env.STREAM_WHIP_URL, 'publish');
  const receive = endpoint(process.env.STREAM_WHEP_URL, 'play');
  if (send && receive && send.origin === receive.origin) return { send, receive };
}
export const videoReady = () => config().local || !!streams();
type Lease = Broadcast & { owner: string; session: string; active: boolean; release?: string };
const ttl = 50;
const liveKey = 'on-air';
const localState = () => localValue<{ current?: Lease; until: number }>(liveKey, { until: 0 }, 86400);
async function current(): Promise<Lease | null> {
  if (!config().local) return get<Lease>(liveKey);
  const l = localState();
  return l.until > Date.now() ? (l.current ?? null) : null;
}
// One expiring publishing lease. Stale tabs cannot replace or stop a newer broadcast.
async function reserve(l: Lease) {
  const r = redis();
  if (r) {
    check(await r.set('mubs:' + liveKey, l, { nx: true, ex: ttl }), 409);
    return;
  }
  const local = localState();
  check(!local.current || local.until <= Date.now(), 409);
  local.current = l;
  local.until = Date.now() + ttl * 1000;
}
async function revise(id: string, change: Partial<Lease> | null) {
  const r = redis();
  if (r) {
    const ok = await r.eval(
      `
 local value=redis.call("GET",KEYS[1])
 if not value then return 0 end
 local state=cjson.decode(value)
 if state.id~=ARGV[1] then return 0 end
 if ARGV[2]=="stop" then redis.call("DEL",KEYS[1])
 else
 for k,v in pairs(cjson.decode(ARGV[2])) do state[k]=v end
 redis.call("SET",KEYS[1],cjson.encode(state),"EX",ARGV[3])
 end
 return 1`,
      ['mubs:' + liveKey],
      [id, change ? JSON.stringify(change) : 'stop', ttl],
    );
    check(ok === 1, 409);
  } else {
    const local = localState();
    check(local.current?.id === id && local.until > Date.now(), 409);
    if (!change) {
      delete local.current;
      local.until = 0;
    } else {
      Object.assign(local.current, change);
      local.until = Date.now() + ttl * 1000;
    }
  }
}
export async function onAir(s: Snapshot, season: Season) {
  if (!visible(season, s.flags).live || !videoReady()) return null;
  const l = await current();
  if (!l?.active) return null;
  const { id, title, started, focus } = l;
  return {
    id,
    title,
    started,
    focus: visibleMessages(s, Date.now()).some((m) => m.id === focus) ? focus : null,
  };
}
async function exchange(url: URL, offer: string) {
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/sdp', Accept: 'application/sdp' },
      body: offer,
      signal: AbortSignal.timeout(12000),
      redirect: 'error',
      cache: 'no-store',
    });
    check(r.ok, 502);
    const location = r.headers.get('location');
    const target = location ? new URL(location, url) : null;
    const release = target?.origin === url.origin ? target.href : undefined;
    return { answer: sdp.parse(await r.text()), release };
  } catch {
    throw new Denied(502);
  }
}
async function disconnect(l: Lease) {
  const origin = streams()?.send.origin;
  if (!config().local && l.release && origin && new URL(l.release).origin === origin)
    await fetch(l.release, { method: 'DELETE', redirect: 'error', signal: AbortSignal.timeout(4000) }).catch(
      () => {},
    );
}
// Local transport exchanges connection descriptions only. No media or relay credentials in storage.
type Pending = { id: string; offer: string; issued: boolean; resolve: (answer: string) => void };
const waiting = () => localValue('local-viewers', new Map<string, Pending>(), 3600);
async function localWatch(id: string, offer: string) {
  const jobs = waiting(),
    peer = crypto.randomUUID();
  check(jobs.size < 4, 429);
  const answer = await new Promise<string>((resolve, reject) => {
    const timeout = setTimeout(() => {
      jobs.delete(peer);
      reject(new Denied(504));
    }, 14000);
    jobs.set(peer, {
      id,
      offer,
      issued: false,
      resolve: (value) => {
        clearTimeout(timeout);
        resolve(value);
      },
    });
  });
  return { answer };
}
export async function liveCommand(
  payload: unknown,
  device: string,
  session: string | undefined,
  season: Season | undefined,
  authenticate: () => Promise<string | null>,
) {
  const result = control.safeParse(payload);
  check(result.success, 400);
  const a = result.data,
    c = config();
  await limit('live:' + a.type + ':' + device, a.type === 'pending' ? 90 : a.type === 'beat' ? 12 : 8, 60);
  const s = await roomSnapshot();
  const resolved = c.campaign ? (c.preview && season ? season : s.season) : 'pre-campaign';
  const enabled = visible(resolved, s.flags).live && videoReady();
  if (a.type === 'watch') {
    check(enabled && (await onAir(s, resolved))?.id === a.id, 404);
    if (c.local) return localWatch(a.id, a.offer);
    const { answer } = await exchange(streams()!.receive, a.offer);
    return { answer };
  }
  const actor = await authenticate();
  check(actor && session, 401);
  const l = await current();
  if (a.type !== 'start') {
    check(l && l.id === a.id, 409);
    if (a.type !== 'stop') check(l.owner === actor && l.session === session);
  }
  if (a.type === 'pending' || a.type === 'answer') {
    check(c.local && enabled);
    if (a.type === 'pending') {
      const available = Array.from(waiting()).find(([, p]) => p.id === a.id && !p.issued);
      if (!available) return {};
      const [peer, job] = available;
      job.issued = true;
      return { peer, offer: job.offer };
    }
    const job = waiting().get(a.peer);
    check(job && job.id === a.id, 404);
    waiting().delete(a.peer);
    job.resolve(a.answer);
    return {};
  }
  const target = a.type === 'start' ? crypto.randomUUID() : a.id;
  await transaction(actor, async (db) => {
    check(permissions(await db.role()).manage);
    if (a.type !== 'beat') await db.audit('live_' + a.type, target);
  });
  if (a.type === 'stop') {
    check(l);
    await revise(target, null);
    await disconnect(l);
    return {};
  }
  check(enabled);
  if (a.type === 'beat') {
    await revise(target, { active: true });
    return {};
  }
  if (a.type === 'focus') {
    check(
      a.message === null ||
        visibleMessages(s, Date.now()).some((m) => m.id === a.message && m.topic === 'Q&A'),
      404,
    );
    await revise(target, { focus: a.message });
    return {};
  }
  const lease: Lease = {
    id: target,
    title: a.title,
    session,
    owner: actor,
    active: false,
    focus: null,
    started: Date.now(),
  };
  await reserve(lease);
  if (c.local) return { id: target };
  try {
    check(a.offer, 400);
    const { answer, release } = await exchange(streams()!.send, a.offer);
    if (release) await revise(target, { release });
    return { id: target, answer };
  } catch (error) {
    await revise(target, null).catch(() => {});
    throw error;
  }
}
