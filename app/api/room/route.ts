import type { NextRequest } from 'next/server';
import { room } from '../../../src/server/http';
export function GET(request: NextRequest) {
  return room(request);
}
