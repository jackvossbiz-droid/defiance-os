'use client';

import { createBrowserClient } from '@supabase/ssr';

/** Anon-key client for the browser; all reads are RLS-scoped to account members. */
export function browserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
