import { cookies } from 'next/headers';
import { createClient, isStaffCookie, routeClient } from '../../utils/supabase/server';
import { login, identity } from './auth';
import { read } from './session';
import { editorial } from './editorial';
import { requestSchema } from '../schema';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { seasons, type Season, visible, permissions } from '../contracts';
import { config, sign, equal, trusted, Denied, check } from './env';
import { challenge, limit, snapshot, get, put, report } from './providers';
import { dashboard, act } from './service';
import { fixtureId } from './db';
export const privateHeaders = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: privateHeaders });
const deviceLifetime = 30 * 86400;
function write(res: NextResponse, name: string, value: string, ttl = 900) {
  const expiry = Date.now() + ttl * 1000;
  res.cookies.set(name, value + '.' + expiry + '.' + sign(name + ':' + value + ':' + expiry), {
    path: '/',
    httpOnly: true,
    sameSite: 'strict',
    maxAge: ttl,
    secure: !config().local,
  });
}
export function access(req: NextRequest) {
  const c = config();
  return !c.preview || read(req, 'review') === sign(c.code);
}
function simulation(req: NextRequest): Season | undefined {
  return config().preview ? z.enum(seasons).optional().parse(read(req, 'season')) : undefined;
}
async function who(req: NextRequest) {
  const id = read(req, 'staff');
  if (!id) return null;
  const session = await get<{ actor?: string; binding?: string; fixture?: string }>('session:' + id);
  if (!session) return null;
  if (config().local && session.fixture) return session.fixture;
  check(session.actor && session.binding, 401);
  const current = await identity(createClient(await cookies()));
  check(current.actor === session.actor && current.binding === session.binding, 401);
  return current.actor;
}
async function failure(error: unknown) {
  if (error instanceof Denied) return json({ error: 'denied' }, error.status);
  await report().catch(() => {});
  return json({ error: 'unavailable' }, 503);
}
export async function state(req: NextRequest) {
  try {
    trusted(req);
    const c = config(),
      device = read(req, 'device') || crypto.randomUUID();
    const base = {
      csrf: sign('csrf:' + device),
      local: c.local,
      preview: c.preview,
      locked: !access(req),
      contacts: c.contacts,
      writable: c.writable,
      challenge: c.remote?.TURNSTILE_SITE_KEY,
    };
    let body: unknown = base;
    if (!base.locked) {
      const s = await snapshot();

      const season = c.campaign ? (simulation(req) ?? s.season) : 'pre-campaign';
      const f = visible(season, s.flags);
      const actor = req.nextUrl.searchParams.get('team') === '1' ? await who(req) : null;
      const team = actor ? await dashboard(actor) : undefined;
      body = {
        ...base,
        ...s,
        season,
        team,
        editorial: editorial(season, s.flags),
        poll: f.play ? s.poll : [0, 0, 0],
        flags: team && permissions(team.role).manage ? s.flags : f,
        items: s.items.filter((i) => (i.kind === 'issue' ? f.issues : f.ask)),
        posts: s.posts.filter(
          (p) => p.season === season && (p.category === 'journal' ? f.journal : f.opportunities),
        ),
      };
    }
    const result = json(body);
    if (!read(req, 'device')) write(result, 'device', device, deviceLifetime);
    return result;
  } catch (error) {
    return failure(error);
  }
}
async function parse(req: NextRequest) {
  check(req.headers.get('content-type')?.split(';')[0] === 'application/json', 415);
  check(Number(req.headers.get('content-length')) <= 8192, 413);
  const reader = req.body?.getReader();
  check(reader, 400);
  let bytes = 0;
  const parts = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    check(bytes <= 8192, 413);
    parts.push(value);
  }
  try {
    return requestSchema.parse(JSON.parse(Buffer.concat(parts).toString('utf8')));
  } catch {
    throw new Denied(400);
  }
}
export async function action(req: NextRequest) {
  try {
    const origin = trusted(req);
    check(req.headers.get('origin') === origin);
    const device = read(req, 'device');
    check(device && equal(req.headers.get('x-csrf') || '', sign('csrf:' + device)));
    const a = await parse(req),
      c = config(),
      ok = json({ ok: true }),
      id = sign('device:' + device);
    const ip = req.headers.get('x-vercel-forwarded-for') || 'local';
    if (!c.local && ip !== 'local') await limit('net:' + sign(ip), 600, 60);
    const label = a.action === 'submit' ? a.kind : a.action;
    const loginAction = a.action === 'login' || a.action === 'unlock';
    await limit(
      id + ':' + label,
      a.action === 'submit' ? 3 : loginAction ? 5 : 30,
      a.action === 'submit' ? 600 : loginAction ? 900 : 60,
    );
    if (a.action === 'unlock') {
      check(c.preview);
      await challenge(req.headers.get('x-challenge') || '');
      check(equal(a.code, c.code), 401);
      write(ok, 'review', sign(c.code), 8 * 3600);
      return ok;
    }
    check(access(req), 401);
    if (a.action === 'simulate') {
      check(c.preview);
      write(ok, 'season', a.season, 8 * 3600);
    } else if (a.action === 'logout') {
      const session = read(req, 'staff');
      if (session) await put('session:' + session, null, 1);
      if (session && !c.local) {
        await routeClient(req, ok)
          .auth.signOut({ scope: 'local' })
          .catch(() => {});
        for (const cookie of req.cookies.getAll())
          if (isStaffCookie(cookie.name))
            ok.cookies.set(cookie.name, '', {
              path: '/',
              secure: true,
              httpOnly: true,
              sameSite: 'strict',
              maxAge: 0,
            });
      }
      write(ok, 'staff', '', 0);
    } else if (a.action === 'login' || a.action === 'fixture') {
      const session = crypto.randomUUID();
      if (a.action === 'fixture') {
        check(c.local && permissions(a.role).views.length > 0);
        await put('session:' + session, { fixture: fixtureId(a.role) }, 900);
      } else {
        check(!c.local);
        await limit('account:' + sign(a.email.toLowerCase()), 5, 900);
        await challenge(req.headers.get('x-challenge') || '');
        const verified = await login(routeClient(req, ok), a.email, a.password, a.otp);
        await dashboard(verified.actor);
        await put('session:' + session, verified, 900);
      }
      write(ok, 'staff', session);
    } else {
      const privileged = ['review', 'publish', 'configure', 'withdraw'].includes(a.action);
      const actor = privileged ? await who(req) : null;
      if (privileged) check(actor, 401);
      else if (!['count'].includes(a.action)) await challenge(req.headers.get('x-challenge') || '');
      await act(a, id, actor, simulation(req));
    }
    return ok;
  } catch (error) {
    return failure(error);
  }
}
export async function page(req: NextRequest, html: string, gate: string, staff: boolean) {
  try {
    trusted(req);
    const c = config();
    const content = access(req) ? html : gate;
    return new Response(content, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        ...(c.preview || staff || c.local
          ? privateHeaders
          : { 'Cache-Control': 'public, max-age=0, s-maxage=600, stale-while-revalidate=120' }),
      },
    });
  } catch {
    return new Response('Site unavailable', { status: 503, headers: privateHeaders });
  }
}
