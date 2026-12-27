import type { NextRequest } from 'next/server';
import { live } from '../../../src/server/http';
export function POST(request: NextRequest) {
  return live(request);
}
