'use client';
import { createBrowserClient } from '@supabase/ssr';
import { project } from './config';
// Optional browser client. Public pages do not instantiate this or query Supabase.
export function createClient() {
  const { url, key } = project();
  return createBrowserClient(url, key, { auth: { detectSessionInUrl: false } });
}
