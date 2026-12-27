import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { check } from './env';
export async function identity(client: SupabaseClient) {
  const { data, error } = await client.auth.getClaims();
  const claims = z
    .object({ aal: z.literal('aal2'), sub: z.uuid(), session_id: z.uuid(), exp: z.number() })
    .safeParse(data?.claims);
  check(!error && claims.success && claims.data.exp > Date.now() / 1000, 401);
  const user = await client.auth.getUser();
  check(!user.error && user.data.user?.id === claims.data.sub, 401);
  return { actor: claims.data.sub, binding: claims.data.session_id };
}
export async function login(client: SupabaseClient, email: string, password: string, otp: string) {
  const result = await client.auth.signInWithPassword({ email, password });
  const factor = result.data.user?.factors?.find((f) => f.status === 'verified' && f.factor_type === 'totp');
  check(!result.error && factor, 401);
  const verified = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: otp });
  check(!verified.error && verified.data?.access_token, 401);
  return identity(client);
}
