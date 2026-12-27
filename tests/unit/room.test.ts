import { it, expect, afterEach, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { initial, permissions, visible } from '../../src/contracts';
import { requestSchema } from '../../src/schema';
import { publicSnapshot, references, symbols, visibleMessages, pollingDelay } from '../../src/community';
import { react, withCounts } from '../../src/server/community';
import { streams } from '../../src/server/stream';
afterEach(() => vi.unstubAllEnvs());
const fresh = () => ({
  id: randomUUID(),
  alias: 'CAMPUS',
  body: 'Test',
  reference: null,
  answer: null,
  topic: 'General',
  created_at: new Date().toISOString(),
});
it('counts distinct device and emoji combinations identically under shuffled delivery', async () => {
  const operations = Array.from({ length: 180 }, (_, i) => [i % 13, (7 * i) % 5] as const);
  const expected = symbols.map((_, n) => new Set(operations.filter(([, i]) => i === n).map(([d]) => d)).size);
  for (const events of [operations, operations.slice().reverse(), operations.concat(operations)]) {
    const m = fresh(),
      s = { ...initial(), messages: [m] };
    await Promise.all(events.map(([d, i]) => react(s, m.id, symbols[i], 'device-' + d)));
    expect((await withCounts(s))[0].counts).toEqual(expected);
  }
});
it('does not put room messages, profile data or owner state in the ordinary public response', () => {
  const m = fresh(),
    s = { ...initial(), messages: [m], profiles: [{ email: 'not-applicable' }], owner: 'private' };
  expect(publicSnapshot(s)).toEqual(initial());
  expect(visibleMessages(s, Date.now() + 7 * 86400000)).toEqual([]);
  expect(visibleMessages({ ...s, flags: { ...s.flags, chat: false } }, Date.now())).toEqual([]);
});
it('accepts emoji only posts, rejects contacts, external URLs, hidden forms of digits and extra profile attributes', () => {
  const post = { action: 'chat', key: randomUUID(), question: false, reference: '' };
  for (const body of ['❤️', '👩🏽‍🎓', 'A']) expect(requestSchema.safeParse({ ...post, body }).success).toBe(true);
  for (const body of [
    '１２３４５６７８９',
    'https://example.invalid',
    'student@example.invalid',
    'a'.repeat(361),
  ])
    expect(requestSchema.safeParse({ ...post, body }).success).toBe(false);
  expect(
    requestSchema.safeParse({
      action: 'profile',
      key: randomUUID(),
      consent: true,
      adult: true,
      details: { unknown: 'test' },
    }).success,
  ).toBe(false);
});
it('only offers links to public, enabled items in the current season', () => {
  const s = initial();
  s.posts.push({ id: randomUUID(), season: 'campaign', title: 'Test', category: 'journal', body: 'Message' });
  expect([...references(s).values()]).not.toContain('Test');
  expect([...references(s, 'campaign').values()]).toContain('Test');
  expect(references(s).has('/staff')).toBe(false);
  expect(references(s, 'after').has('/quiz')).toBe(false);
});
it('keeps control restricted, enforces season and rejects untrusted live endpoints', () => {
  expect(permissions('publicity').manage).toBe(false);
  expect(visible('after', { ...initial().flags, live: true }).live).toBe(false);
  vi.stubEnv('STREAM_WHIP_URL', 'https://customer-demo.cloudflarestream.com/input/webRTC/publish');
  vi.stubEnv('STREAM_WHEP_URL', 'https://customer-demo.cloudflarestream.com/output/webRTC/play');
  expect(streams()).toBeDefined();
  vi.stubEnv('STREAM_WHIP_URL', 'https://example.invalid/webRTC/publish');
  expect(streams()).toBeUndefined();
});
it('balances idle and live refresh with jitter and data saving', () => {
  expect(pollingDelay(false, 50, false, 0.5)).toBe(24000);
  expect(pollingDelay(true, 0, true, 0.5)).toBe(30000);
  expect(pollingDelay(true, 0, false, 0)).toBeLessThan(pollingDelay(true, 0, false, 1));
});

it('keeps feed payloads disjoint and refuses stale updates', async () => {
  const { cacheProjection, snapshot, roomSnapshot } = await import('../../src/server/providers');
  const s = { ...initial(), messages: [fresh()] };
  s.items = [{ id: randomUUID(), kind: 'issue', topic: 'Other', votes: 0, body: 'Board only' }];
  await cacheProjection(s, 10);
  await cacheProjection(initial(), 9);
  expect((await snapshot()).messages).toBeUndefined();
  expect((await snapshot()).items).toEqual(s.items);
  expect((await roomSnapshot()).messages).toEqual(s.messages);
  expect((await roomSnapshot()).items).toEqual([]);
});
