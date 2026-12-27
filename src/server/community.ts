import { config, check, sign } from './env';
import { get, localValue, redis } from './providers';
import type { Transaction } from './db';
import { symbols, visibleMessages, type Profile, type Emoji } from '../community';
import type { Snapshot } from '../contracts';

export function profilePolicy() {
  const c = config();
  if (c.local) return c.preview ? null : 'demo';
  if (c.preview || !c.writable) return null;
  const consent = process.env.ROOM_CONSENT_VERSION;
  if (!consent || !/^[A-Za-z0-9.-]{2,40}$/.test(consent) || process.env.ROOM_REGISTRATION_APPROVED !== 'true')
    return null;
  return 'approved';
}
export async function updateProfile(db: Transaction, device: string, details?: Profile) {
  const key = sign('optional-profile:' + device);
  await db.rows("select set_config('app.profile',$1,true)", [key]);
  await db.change('delete from room_profile where device_key=$1', [key]);
  if (!details) return;
  const policy = profilePolicy();
  check(policy);
  if (policy === 'demo') {
    check(!details.name || details.name.startsWith('Sample '), 400);
    check(!details.phone || /^\+120255501\d{2}$/.test(details.phone), 400);
    check(!details.email || details.email.endsWith('@example.invalid'), 400);
  }
  await db.change('insert into room_profile(device_key,details,consent_version) values($1,$2,$3)', [
    key,
    JSON.stringify(details),
    policy === 'demo' ? 'demo' : process.env.ROOM_CONSENT_VERSION,
  ]);
}
export const reactionTTL = 7 * 86400;
export async function react(s: Snapshot, id: string, emoji: Emoji, device: string) {
  check(config().writable && visibleMessages(s, Date.now()).some((m) => m.id === id), 404);
  const index = symbols.indexOf(emoji);
  const key = 'react:' + id;
  const member = sign(key + ':' + index + ':' + device);
  const remote = redis();
  if (remote) {
    await remote.eval(
      `
 if redis.call("SADD",KEYS[1],ARGV[1])==1 then
 redis.call("INCR",KEYS[2])
 redis.call("EXPIRE",KEYS[1],ARGV[3])
 redis.call("EXPIRE",KEYS[2],ARGV[3])
 return 1 end return 0`,
      ['mubs:' + key + ':seen', 'mubs:' + key + ':' + index],
      [member, index, reactionTTL],
    );
    return;
  }
  const data = localValue(key, { seen: new Set<string>(), counts: symbols.map(() => 0) }, reactionTTL);
  if (!data.seen.has(member)) {
    data.seen.add(member);
    data.counts[index]++;
  }
}
export async function withCounts(s: Snapshot) {
  const messages = visibleMessages(s, Date.now());
  const remote = redis();
  if (!remote || !messages.length)
    return Promise.all(
      messages.map(async (m) => ({
        ...m,
        counts: (await get<{ counts: number[] }>('react:' + m.id))?.counts ?? symbols.map(() => 0),
      })),
    );
  const keys = messages.flatMap((m) => symbols.map((_, n) => 'mubs:react:' + m.id + ':' + n));
  const totals = await remote.mget<(number | null)[]>(...keys);
  return messages.map((m, i) => ({
    ...m,
    counts: symbols.map((_, n) => Number(totals[i * symbols.length + n] ?? 0)),
  }));
}
