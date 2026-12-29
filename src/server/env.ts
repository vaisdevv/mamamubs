import { z } from 'zod';
import { randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { deploymentMode } from './deployment.mjs';
const random = globalThis as typeof globalThis & { devSecret?: string };
const required = z.string().min(1);
const https = z.url({ protocol: /^https$/ });
const providers = z.object({
  SITE_ORIGIN: https,
  NEXT_PUBLIC_SUPABASE_URL: https,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: required,
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine(
      (x) => !new URL(x).search && !['postgres', 'service_role'].includes(new URL(x).username.split('.')[0]),
    ),
  UPSTASH_REDIS_REST_URL: https,
  UPSTASH_REDIS_REST_TOKEN: required,
  TURNSTILE_SITE_KEY: required,
  TURNSTILE_SECRET_KEY: required,
  SENTRY_DSN: https,
});
const serviceKeys = [...providers.keyof().options, 'SESSION_SECRET'];
export function missingServices() {
  return serviceKeys.filter((key) => !process.env[key]?.trim());
}

// Only the public handlers may use the bundled site without server credentials.
// Never trust a request header to supply the expected host.
export function publicOnly(req: Request) {
  const env = process.env;
  if (env.VERCEL_ENV !== 'production' || deploymentMode() !== 'production' || !missingServices().length)
    return false;
  const hosts = env.SITE_ORIGIN
    ? [new URL(https.parse(env.SITE_ORIGIN)).host]
    : [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_URL];
  const host = req.headers.get('host');
  check(host && hosts.includes(host));
  return true;
}

export function config() {
  const env = process.env;
  const mode = deploymentMode();
  const local = !env.VERCEL && !env.VERCEL_ENV && !env.SITE_ORIGIN && mode !== 'production';
  if (!local && mode === 'local') throw Error('unsafe environment');
  if (!local && missingServices().length) throw new Denied(503);
  const preview = mode === 'preview';
  const remote = local ? null : providers.parse(env);
  return {
    local,
    remote,
    preview,
    origin: remote ? new URL(remote.SITE_ORIGIN).origin : '',
    writable: local || env.ALLOW_SUBMISSIONS === 'true',
    campaign: local || preview || env.ALLOW_CAMPAIGN === 'true',
    contacts: local && mode === 'local' && env.LOCAL_CONTACT_DEMO === 'true',
    code: preview ? z.string().min(16).max(128).parse(env.PREVIEW_CODE) : '',
    secret: local
      ? (random.devSecret ??= randomBytes(32).toString('hex'))
      : z.string().min(32).parse(env.SESSION_SECRET),
  };
}
export function sign(v: string) {
  return createHmac('sha256', config().secret).update(v).digest('base64url');
}
export function equal(a: string, b: string) {
  return timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));
}
export class Denied extends Error {
  constructor(public status = 403) {
    super('Request denied');
  }
}
export function check(ok: unknown, status = 403): asserts ok {
  if (!ok) throw new Denied(status);
}
export function trusted(req: Request) {
  const c = config(),
    host = req.headers.get('host') || '';
  if (c.local) {
    check(/^(127\.0\.0\.1|localhost)(:\d{1,5})?$/.test(host));
    return 'http://' + host;
  }
  check(new URL(c.origin).host === host);
  return c.origin;
}
