import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
test('loopback request boundaries and duplicate prevention', async ({ request }) => {
  const host = 'http://127.0.0.1:3171';
  const home = await request.get('/');
  const csp = home.headers()['content-security-policy'];
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain('unsafe-inline');
  const state = await request.get('/api/state');
  expect(state.headers()['cache-control']).toContain('no-store');
  expect(state.headers()['set-cookie']).toMatch(/HttpOnly/i);
  const { csrf } = await state.json();
  const post = async (data: Record<string, unknown>, proof = csrf, origin = host) => {
    const res = await request.post('/api/action', { headers: { origin, 'x-csrf': proof }, data });
    await new Promise((r) => setTimeout(r, 250));
    return res.status();
  };
  const issue = {
    action: 'submit',
    key: randomUUID(),
    kind: 'issue',
    body: 'Sample duplicate test',
    topic: 'Other',
    private: true,
  };
  expect(await post(issue, '')).toBe(403);
  expect(await post(issue, csrf, 'http://localhost:3171')).toBe(403);
  expect(await post({ ...issue, extra: 1 })).toBe(400);
  expect(await post({ ...issue, body: 'A'.repeat(9000) })).toBe(413);
  expect(await post({ action: 'simulate', season: 'campaign' })).toBe(403);
  expect(await post({ action: 'fixture', role: 'operator' })).toBe(403);
  expect(await post({ action: 'withdraw', id: randomUUID(), key: randomUUID() })).toBe(401);
  expect(await post(issue)).toBe(200);
  expect(await post(issue)).toBe(200);
  expect(await post({ ...issue, key: randomUUID(), body: 'Sample second report' })).toBe(200);
  expect(await post({ ...issue, key: randomUUID() })).toBe(429);
  expect(await (await request.get('/api/state')).text()).not.toContain('Sample duplicate test');
  expect(await post({ action: 'fixture', role: 'mobilisation' })).toBe(200);
  const limited = (await (await request.get('/api/state?team=1')).json()).team;
  expect(limited.inbox).toEqual([]);
  expect(
    await post({
      action: 'publish',
      key: randomUUID(),
      title: 'Sample entry',
      body: 'Sample text',
      category: 'journal',
    }),
  ).toBe(403);
  expect(await post({ action: 'fixture', role: 'candidate' })).toBe(200);
  const { team } = await (await request.get('/api/state?team=1')).json();
  const matching = team.inbox.filter((i: { body: string }) => i.body === issue.body);
  expect(matching).toHaveLength(1);
  expect(
    await post({
      action: 'review',
      id: matching[0].id,
      key: randomUUID(),
      decision: 'published',
      answer: '',
    }),
  ).toBe(409);
  expect(await post({ action: 'logout' })).toBe(200);
  expect((await (await request.get('/api/state?team=1')).json()).team).toBeUndefined();
});
test('preview provides no records before access', async ({ request }) => {
  const base = 'http://127.0.0.1:3172';
  const info = await (await request.get(base + '/api/state?team=1')).json();
  expect(info.locked).toBe(true);
  expect(info.team).toBeUndefined();
  expect(info.items).toBeUndefined();
  const r = await request.post(base + '/api/action', {
    headers: { origin: base, 'x-csrf': info.csrf },
    data: { action: 'feedback', key: randomUUID(), page: '/', comment: 'Sample comment' },
  });
  expect(r.status()).toBe(401);
});
