'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function RunAnalysisButton() {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setState('running');
    setMessage(null);
    try {
      const res = await fetch('/api/analysis/run', { method: 'POST' });
      const body = await res.json();
      if (body.ok) {
        setState('done');
        setMessage(body.demo ? body.message : `Run complete — ${body.proposalCount ?? 0} proposal(s) queued.`);
        router.refresh();
      } else {
        setState('error');
        setMessage(body.error ?? 'Run failed');
      }
    } catch (err) {
      setState('error');
      setMessage(String(err));
    }
    setTimeout(() => setState('idle'), 6000);
  }

  return (
    <div className="flex items-center gap-3">
      {message && (
        <span className={`max-w-md truncate text-2xs ${state === 'error' ? 'text-neg' : 'text-ink-faint'}`} title={message}>
          {message}
        </span>
      )}
      <button
        onClick={run}
        disabled={state === 'running'}
        className="rounded-md border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/20 disabled:opacity-50"
      >
        {state === 'running' ? 'Analyzing…' : 'Run Analysis'}
      </button>
    </div>
  );
}
