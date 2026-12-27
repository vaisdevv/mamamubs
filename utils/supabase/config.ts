import { z } from 'zod';
// The only two values permitted in a browser client. Never fall back to an admin key.
export function project() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const result = z
    .strictObject({
      url: z.url({ protocol: /^https$/ }).refine((raw) => new URL(raw).origin === raw),
      key: z.string().regex(/^sb_publishable_[a-zA-Z0-9_-]+$/),
    })
    .safeParse({ url, key });
  if (!result.success) throw new Error('Missing or invalid Supabase public configuration');
  return result.data;
}
