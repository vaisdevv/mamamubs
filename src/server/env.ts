import { z } from 'zod';
import { randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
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
export function config() {
  const env = process.env;
  const mode = z.enum(['local', 'preview', 'production']).parse(env.APP_MODE || 'local');
  const local = !env.VERCEL && !env.SITE_ORIGIN && mode !== 'production';
  if ((!local && mode === 'local') || (env.VERCEL_ENV === 'production' && mode !== 'production'))
    throw Error('unsafe environment');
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
