import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null = null;

/**
 * Service-role client — server only, bypasses RLS. Never import from client
 * components. Browser access goes through lib/db/browser.ts (anon key + RLS).
 */
export function serviceClient(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set (is DEMO_MODE intended?)');
  }
  cached = createClient(url, key, { auth: { persistSession: false } });
  return cached;
}
