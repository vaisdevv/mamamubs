import type { NextRequest } from 'next/server';
import { equal, sign } from './env';
export function read(req: NextRequest, name: string) {
  const [value, expiry, proof] = req.cookies.get(name)?.value.split('.') ?? [];
  if (proof && Number(expiry) > Date.now() && equal(proof, sign(name + ':' + value + ':' + expiry)))
    return value;
}
