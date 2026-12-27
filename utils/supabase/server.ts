import { createServerClient, type CookieOptions, type SetAllCookies } from '@supabase/ssr';
import type { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';
import { project } from './config';

export const staffCookie = 'mama-sb';
export const isStaffCookie = (name: string) => name === staffCookie || /^mama-sb\.\d+$/.test(name);
type CookieStore = Awaited<ReturnType<typeof cookies>>;
const protectedOptions = (options: CookieOptions) => ({
  ...options,
  httpOnly: true,
  secure: true,
  sameSite: 'strict' as const,
  path: '/',
  maxAge: options.maxAge === 0 ? 0 : 900,
});
export function staffClient(getAll: () => { name: string; value: string }[], setAll: SetAllCookies) {
  const { url, key } = project();
  return createServerClient(url, key, {
    cookieOptions: { name: staffCookie },
    cookies: {
      getAll,
      encode: 'tokens-only',
      setAll: (updates, headers) =>
        setAll(
          updates.map((c) => ({ ...c, options: protectedOptions(c.options) })),
          headers,
        ),
    },
  });
}
// Use in App Router server code with await cookies(). Proxy handles refresh for read-only views.
export function createClient(store: CookieStore) {
  return staffClient(
    () => store.getAll(),
    (updates) => {
      for (const { name, value, options } of updates) store.set(name, value, options);
    },
  );
}
// Write to a staged response, discarded on failed identity or second factor checks.
export function routeClient(request: NextRequest, response: NextResponse) {
  return staffClient(
    () => request.cookies.getAll(),
    (updates, headers) => {
      for (const { name, value, options } of updates) {
        request.cookies.set(name, value);
        response.cookies.set(name, value, options);
      }
      for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      response.headers.set('Cache-Control', 'private, no-store');
    },
  );
}
