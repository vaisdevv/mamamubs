import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { routeClient, staffCookie } from '../../utils/supabase/server';
import { project } from '../../utils/supabase/config';
import { updateSession } from '../../utils/supabase/middleware';
import { identity } from '../../src/server/auth';
import { sign } from '../../src/server/env';

const host = 'https://staff.invalid';
beforeEach(() => {
  for (const [key, value] of Object.entries({
    APP_MODE: 'production',
    SITE_ORIGIN: host,
    SESSION_SECRET: crypto.randomUUID(),
    NEXT_PUBLIC_SUPABASE_URL: 'https://test.invalid',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_' + crypto.randomUUID(),
    UPSTASH_REDIS_REST_URL: 'https://cache.invalid',
    UPSTASH_REDIS_REST_TOKEN: crypto.randomUUID(),
    TURNSTILE_SITE_KEY: crypto.randomUUID(),
    TURNSTILE_SECRET_KEY: crypto.randomUUID(),
    SENTRY_DSN: 'https://report.invalid',
    DATABASE_URL: 'postgresql://runtime@db.invalid/campaign',
  }))
    vi.stubEnv(key, value);
  vi.stubGlobal(
    'fetch',
    vi.fn(() => {
      throw Error('External transport disabled');
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('rejects a non-publishable browser key', () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', crypto.randomUUID());
  expect(() => project()).toThrow('public configuration');
});
it('does not ask the auth provider about visitors or unsigned local sessions', async () => {
  for (const url of ['/api/state', '/staff', '/api/action']) {
    const req = new NextRequest(host + url, { headers: { host: 'staff.invalid' } });
    req.cookies.set('staff', 'invalid');
    req.cookies.set(staffCookie, 'invalid');
    await updateSession(req);
  }
  expect(fetch).not.toHaveBeenCalled();
});
it('writes private session cookies and propagates a refresh to both sides of Proxy', async () => {
  const req = new NextRequest(host + '/staff', { headers: { host: 'staff.invalid' } });
  const response = NextResponse.next();
  const actor = crypto.randomUUID();
  const fakeSession = () => ({
    access_token: crypto.randomUUID(),
    refresh_token: crypto.randomUUID(),
    expires_in: 1,
    token_type: 'bearer',
    user: { id: actor, email: 'member@example.invalid' },
  });
  const replies = vi.fn(async (input: string | Request) => {
    const url = new URL(String(input));
    if (url.origin !== 'https://test.invalid' || url.pathname !== '/auth/v1/token')
      throw Error('No outbound requests');
    return Response.json(fakeSession());
  });
  vi.stubGlobal('fetch', replies);
  const client = routeClient(req, response);
  const result = await client.auth.signInWithPassword({
    email: 'member@example.invalid',
    password: crypto.randomUUID(),
  });
  expect(result.error).toBeNull();
  const cookie = response.cookies.get(staffCookie);
  expect(cookie).toMatchObject({ secure: true, httpOnly: true, sameSite: 'strict', maxAge: 900 });
  expect(response.headers.get('cache-control')).toContain('no-store');
  const expiry = Date.now() + 60000;
  req.cookies.set('staff', 'test.' + expiry + '.' + sign('staff:test:' + expiry));
  const refreshed = await updateSession(req);
  expect(replies.mock.calls.some(([url]) => String(url).includes('grant_type=refresh_token'))).toBe(true);
  const replacement = refreshed.cookies.get(staffCookie);
  expect(replacement?.httpOnly).toBe(true);
  expect(replacement?.value).not.toBe(cookie?.value);
  expect(req.cookies.get(staffCookie)?.value).toBe(replacement?.value);
  expect(refreshed.headers.get('Cache-Control')).toContain('no-store');
});
it('requires verified, unexpired AAL2 claims for the same active account', async () => {
  const actor = crypto.randomUUID(),
    binding = crypto.randomUUID();
  const claims = { sub: actor, session_id: binding, aal: 'aal2', exp: Date.now() / 1000 + 100 };
  const user = { id: actor };
  const client = {
    auth: { getClaims: async () => ({ data: { claims } }), getUser: async () => ({ data: { user } }) },
  } as unknown as SupabaseClient;
  await expect(identity(client)).resolves.toEqual({ actor, binding });
  claims.aal = 'aal1';
  await expect(identity(client)).rejects.toMatchObject({ status: 401 });
  claims.aal = 'aal2';
  user.id = crypto.randomUUID();
  await expect(identity(client)).rejects.toMatchObject({ status: 401 });
  user.id = actor;
  claims.exp = 0;
  await expect(identity(client)).rejects.toMatchObject({ status: 401 });
});
