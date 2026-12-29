import { Redis } from '@upstash/redis';

const shared = globalThis as typeof globalThis & { mamaMubsRedis?: Redis };

// Initialise on first use so builds and local rehearsals need no remote credentials.
export function getRedis(): Redis {
  if (typeof window !== 'undefined') throw Error('Redis is server-only.');
  if (
    !process.env.UPSTASH_REDIS_REST_URL?.startsWith('https://') ||
    !process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  ) {
    throw Error('Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN on the server.');
  }
  // Retrying a lost response can double-count a rate-limit increment.
  return (shared.mamaMubsRedis ??= Redis.fromEnv({ retry: false, enableTelemetry: false }));
}
