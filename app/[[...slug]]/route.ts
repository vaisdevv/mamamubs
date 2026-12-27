import type { NextRequest } from 'next/server';
import { page } from '../../src/server/http';
import pages from '../../.generated/pages.json';
import { paths } from '../../src/contracts';
import { z } from 'zod';
export async function GET(req: NextRequest) {
  const parsed = z.enum(paths).safeParse(req.nextUrl.pathname);
  if (!parsed.success) return new Response('Page not found', { status: 404 });
  return page(req, pages[parsed.data], pages.gate, parsed.data === '/staff');
}
