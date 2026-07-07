'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { timeAgo } from '@/lib/format';
import type { StrategyNote } from '@/lib/types';

const INPUT = 'rounded-md border border-surface-border bg-surface px-2.5 py-1.5 text-sm text-ink tnum focus:border-accent focus:outline-none';

export function SettingsForm({
  targetRoas,
  dailyBudgetCeilingDollars,
}: {
  targetRoas: number;
  dailyBudgetCeilingDollars: number;
}) {
  const router = useRouter();
  const [roas, setRoas] = useState(String(targetRoas));
  const [ceiling, setCeiling] = useState(String(dailyBudgetCeilingDollars));
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  async function save() {
    setState('saving');
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        targetRoas: Number(roas),
        dailyBudgetCeilingDollars: Number(ceiling),
      }),
    });
    setState((await res.json()).ok ? 'saved' : 'error');
    router.refresh();
    setTimeout(() => setState('idle'), 2500);
  }

  return (
    <div className="flex items-end gap-4">
      <label className="block text-2xs font-medium uppercase tracking-wider text-ink-faint">
        Target ROAS
        <input className={`${INPUT} mt-1 block w-28`} type="number" step="0.1" min="0.1"
          value={roas} onChange={(e) => setRoas(e.target.value)} />
      </label>
      <label className="block text-2xs font-medium uppercase tracking-wider text-ink-faint">
        Daily budget ceiling ($)
        <input className={`${INPUT} mt-1 block w-36`} type="number" step="10" min="1"
          value={ceiling} onChange={(e) => setCeiling(e.target.value)} />
      </label>
      <button
        onClick={save}
        disabled={state === 'saving'}
        className="rounded-md border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/20 disabled:opacity-50"
      >
        {state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved ✓' : 'Save'}
      </button>
      {state === 'error' && <span className="text-2xs text-neg">Save failed</span>}
    </div>
  );
}

export function StrategyNotes({ notes }: { notes: StrategyNote[] }) {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);

  async function add() {
    if (!content.trim()) return;
    setBusy(true);
    await fetch('/api/notes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ content: content.trim() }),
    });
    setContent('');
    setBusy(false);
    router.refresh();
  }

  async function toggle(note: StrategyNote) {
    await fetch('/api/notes', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: note.id, isActive: !note.isActive }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={2}
          placeholder='e.g. "Do not scale prospecting past $250/day until the new creative batch lands."'
          className="flex-1 rounded-md border border-surface-border bg-surface px-2.5 py-1.5 text-[13px] text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />
        <button
          onClick={add}
          disabled={busy || !content.trim()}
          className="self-start rounded-md border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/20 disabled:opacity-50"
        >
          Add
        </button>
      </div>
      <ul className="space-y-2">
        {notes.map((n) => (
          <li key={n.id} className={`flex items-start justify-between gap-3 rounded-md border border-surface-border/70 bg-surface px-3 py-2 ${n.isActive ? '' : 'opacity-50'}`}>
            <div>
              <p className="text-[13px] leading-relaxed text-ink-muted">{n.content}</p>
              <span className="text-2xs text-ink-faint">{timeAgo(n.createdAt)}{n.isActive ? '' : ' · inactive'}</span>
            </div>
            <button onClick={() => toggle(n)} className="shrink-0 text-2xs text-ink-faint hover:text-ink">
              {n.isActive ? 'deactivate' : 'activate'}
            </button>
          </li>
        ))}
        {notes.length === 0 && <li className="text-xs text-ink-faint">No notes yet.</li>}
      </ul>
    </div>
  );
}
