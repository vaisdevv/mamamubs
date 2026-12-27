import { NextResponse, type NextRequest } from 'next/server';
import { isStaffCookie, staffClient } from './server';
import { read } from '../../src/server/session';
import { config, trusted } from '../../src/server/env';

// Limit refresh to authenticated staff traffic. A refresh never grants a dashboard capability.
export async function updateSession(request: NextRequest) {
  const pass = () => NextResponse.next({ request: { headers: request.headers } });
  const path = request.nextUrl.pathname;
  if (path === '/api/state' && request.nextUrl.searchParams.get('team') !== '1') return pass();
  if (!request.cookies.has('staff') || !request.cookies.getAll().some((c) => isStaffCookie(c.name)))
    return pass();
  try {
    if (config().local || !read(request, 'staff')) return pass();
    const origin = trusted(request);
    if (request.method === 'POST' && request.headers.get('origin') !== origin) return pass();
    let response = pass();
    const client = staffClient(
      () => request.cookies.getAll(),
      (updates, headers) => {
        for (const { name, value } of updates) request.cookies.set(name, value);
        const next = pass();
        for (const cookie of response.cookies.getAll()) next.cookies.set(cookie);
        for (const { name, value, options } of updates) next.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) next.headers.set(key, value);
        response = next;
      },
    );
    await client.auth.getClaims();
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  } catch {
    // The route still enforces identity, MFA and the active staff record.
    return pass();
  }
}
export { updateSession as createClient };
