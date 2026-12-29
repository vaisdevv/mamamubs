import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { getRedis } from '../../lib/redis';
import { deploymentMode } from '../../src/server/deployment.mjs';
import { config, publicOnly, trusted } from '../../src/server/env';
import { redis } from '../../src/server/providers';

const host = 'site.invalid';
const request = (name = host) => new NextRequest('https://' + name, { headers: { host: name } });

beforeEach(() => {
  for (const key of [
    'APP_MODE',
    'PREVIEW_CODE',
    'PREVIEW_EXTRAS',
    'LOCAL_CONTACT_DEMO',
    'SITE_ORIGIN',
    'SESSION_SECRET',
  ])
    vi.stubEnv(key, undefined);
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_ENV', 'production');
  vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', host);
  vi.stubEnv('VERCEL_URL', 'build.invalid');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

it('uses the same production mode with or without an explicit APP_MODE', () => {
  expect(deploymentMode()).toBe('production');
  expect(publicOnly(request())).toBe(true);
  vi.stubEnv('APP_MODE', 'production');
  expect(deploymentMode()).toBe('production');
  expect(publicOnly(request('build.invalid'))).toBe(true);
  expect(() => config()).toThrow();
});

it.each([
  ['APP_MODE', 'local'],
  ['APP_MODE', 'preview'],
  ['APP_MODE', 'unexpected'],
  ['PREVIEW_CODE', crypto.randomUUID()],
  ['PREVIEW_EXTRAS', 'true'],
  ['LOCAL_CONTACT_DEMO', 'true'],
])('rejects a production conflict in %s without printing the setting value', (key, value) => {
  vi.stubEnv(key, value);
  expect(deploymentMode).toThrow(key);
  expect(deploymentMode).not.toThrow(value);
  expect(() => publicOnly(request())).toThrow(key);
});

it('never trusts arbitrary hosts or replaces the configured origin', () => {
  expect(() => publicOnly(request('other.invalid'))).toThrow();
  vi.stubEnv('SITE_ORIGIN', 'https://campaign.invalid');
  expect(() => publicOnly(request())).toThrow();
  expect(publicOnly(request('campaign.invalid'))).toBe(true);
});

it('keeps preview private and refuses to use local services on a host', () => {
  vi.stubEnv('VERCEL_ENV', 'preview');
  expect(deploymentMode()).toBe('preview');
  expect(publicOnly(request())).toBe(false);
  expect(() => config()).toThrow();
  vi.stubEnv('APP_MODE', 'production');
  expect(deploymentMode).toThrow('APP_MODE');
  vi.stubEnv('VERCEL_ENV', undefined);
  vi.stubEnv('APP_MODE', undefined);
  expect(() => config()).toThrow();
  vi.stubEnv('VERCEL', undefined);
  expect(config().local).toBe(true);
});

it('keeps local requests in memory even with Upstash configured', () => {
  vi.stubEnv('VERCEL', undefined);
  vi.stubEnv('VERCEL_ENV', undefined);
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://cache.invalid');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', crypto.randomUUID());
  expect(redis()).toBeNull();
});

it('requires an explicit HTTPS endpoint and token for the Redis client', () => {
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'http://cache.invalid');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', crypto.randomUUID());
  expect(getRedis).toThrow('UPSTASH_REDIS_REST_URL');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://cache.invalid');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', undefined);
  expect(getRedis).toThrow('UPSTASH_REDIS_REST_TOKEN');
});

it('uses the normal hosted services and exact origin when fully configured', () => {
  for (const [key, value] of Object.entries({
    SITE_ORIGIN: 'https://' + host,
    NEXT_PUBLIC_SUPABASE_URL: 'https://auth.invalid',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_' + crypto.randomUUID(),
    DATABASE_URL: 'postgresql://mama_runtime@db.invalid/campaign',
    UPSTASH_REDIS_REST_URL: 'https://cache.invalid',
    UPSTASH_REDIS_REST_TOKEN: crypto.randomUUID(),
    TURNSTILE_SITE_KEY: crypto.randomUUID(),
    TURNSTILE_SECRET_KEY: crypto.randomUUID(),
    SENTRY_DSN: 'https://report.invalid',
    SESSION_SECRET: crypto.randomUUID(),
    ALLOW_CAMPAIGN: 'false',
    ALLOW_SUBMISSIONS: 'false',
  }))
    vi.stubEnv(key, value);
  expect(publicOnly(request())).toBe(false);
  expect(config()).toMatchObject({ local: false, preview: false, writable: false, campaign: false });
  expect(redis() === getRedis()).toBe(true);
  expect(trusted(request())).toBe('https://' + host);
  expect(() => trusted(request('other.invalid'))).toThrow();
  vi.stubEnv('VERCEL_ENV', 'preview');
  expect(() => config()).toThrow();
  vi.stubEnv('PREVIEW_CODE', crypto.randomUUID());
  expect(config().preview).toBe(true);
});
