'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { browserClient } from '@/lib/db/browser';
import { APP_NAME } from '@/lib/config';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const supabase = browserClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else router.push('/');
    } catch (err) {
      setError(String((err as Error)?.message ?? err));
    }
    setBusy(false);
  }

  const input =
    'w-full rounded-md border border-surface-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form onSubmit={signIn} className="w-80 space-y-3 rounded-lg border border-surface-border bg-surface-raised p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-accent/20 text-sm font-bold text-accent">A</div>
          <span className="text-base font-semibold">{APP_NAME}</span>
        </div>
        <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-2xs text-neg">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-accent px-3 py-2 text-sm font-medium text-surface hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="text-2xs leading-relaxed text-ink-faint">
          v1 is single-tenant: create your user in the Supabase dashboard and add a row to account_members.
          {/* TODO(v2): org signup + per-user Meta OAuth onboarding flow hooks in here. */}
        </p>
      </form>
    </div>
  );
}
