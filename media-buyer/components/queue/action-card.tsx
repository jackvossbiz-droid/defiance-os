'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Sparkline } from '../charts/sparkline';
import { Badge, ConfidenceBadge } from '../ui/badge';
import { timeAgo } from '@/lib/format';
import type { QueueItem } from '@/lib/types';

const TYPE_LABEL: Record<string, string> = {
  pause_ad: 'Pause ad',
  pause_ad_set: 'Pause ad set',
  increase_budget: 'Increase budget',
  decrease_budget: 'Decrease budget',
  flag_creative_fatigue: 'Creative fatigue',
  recommend_new_creative: 'New creative',
  duplicate_winner: 'Duplicate winner',
  no_action: 'No action',
};

const TYPE_TONE: Record<string, 'red' | 'green' | 'amber' | 'accent' | 'neutral'> = {
  pause_ad: 'red',
  pause_ad_set: 'red',
  increase_budget: 'green',
  decrease_budget: 'amber',
  flag_creative_fatigue: 'amber',
  recommend_new_creative: 'accent',
  duplicate_winner: 'accent',
  no_action: 'neutral',
};

function KV({ data }: { data: Record<string, unknown> }) {
  return (
    <dl className="space-y-0.5">
      {Object.entries(data).map(([k, v]) => (
        <div key={k} className="flex gap-2 text-2xs">
          <dt className="shrink-0 text-ink-faint">{k.replace(/_/g, ' ')}</dt>
          <dd className="tnum truncate text-ink-muted">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ActionCard({ item }: { item: QueueItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');

  async function review(decision: 'approve' | 'reject') {
    setBusy(decision);
    setError(null);
    try {
      const res = await fetch(`/api/queue/${item.id}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision, note: note || undefined }),
      });
      const body = await res.json();
      if (!body.ok && body.error) setError(body.error);
      router.refresh();
    } catch (err) {
      setError(String(err));
    }
    setBusy(null);
    setRejecting(false);
  }

  const pending = item.status === 'pending';

  return (
    <article className="rounded-lg border border-surface-border bg-surface-raised p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={TYPE_TONE[item.type]}>{TYPE_LABEL[item.type]}</Badge>
            <Badge tone="neutral">{item.source === 'ai' ? 'AI analyst' : `rule: ${item.ruleName ?? 'rule'}`}</Badge>
            <ConfidenceBadge confidence={item.confidence} />
            {!pending && (
              <Badge tone={item.status === 'executed' ? 'green' : item.status === 'failed' ? 'red' : 'neutral'}>
                {item.status}
              </Badge>
            )}
          </div>
          <h3 className="mt-1.5 truncate text-sm font-semibold text-ink">
            {item.targetName ?? 'Account-level'}
            {item.targetLevel && <span className="ml-2 text-2xs font-normal text-ink-faint">{item.targetLevel.replace('_', ' ')}</span>}
          </h3>
        </div>
        <time className="shrink-0 text-2xs text-ink-faint">{timeAgo(item.createdAt)}</time>
      </header>

      {item.reasoning && <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{item.reasoning}</p>}
      {item.estimatedImpact && (
        <p className="mt-1.5 text-2xs text-ink-faint">
          <span className="font-medium text-ink-muted">Est. impact:</span> {item.estimatedImpact}
        </p>
      )}

      <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-4 rounded-md border border-surface-border/70 bg-surface p-3">
        <div className="min-w-0">
          <div className="mb-1 text-2xs font-medium uppercase tracking-wider text-ink-faint">Current</div>
          {item.currentState ? <KV data={item.currentState} /> : <span className="text-2xs text-ink-faint">—</span>}
        </div>
        <div className="min-w-0">
          <div className="mb-1 text-2xs font-medium uppercase tracking-wider text-ink-faint">Proposed</div>
          {item.proposedChange ? <KV data={item.proposedChange} /> : <span className="text-2xs text-ink-faint">—</span>}
        </div>
        {item.targetSpark && item.targetSpark.length > 1 && (
          <div className="flex flex-col items-end justify-between">
            <div className="text-2xs font-medium uppercase tracking-wider text-ink-faint">7d spend</div>
            <Sparkline points={item.targetSpark} width={110} height={34} />
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-2xs text-neg">{error}</p>}
      {item.reviewNote && !pending && (
        <p className="mt-2 text-2xs text-ink-faint">
          <span className="font-medium">Note:</span> {item.reviewNote}
        </p>
      )}

      {pending && (
        <footer className="mt-3 flex items-center gap-2">
          <button
            onClick={() => review('approve')}
            disabled={busy != null}
            className="rounded-md border border-pos/40 bg-pos/10 px-3 py-1.5 text-xs font-medium text-pos hover:bg-pos/20 disabled:opacity-50"
          >
            {busy === 'approve' ? 'Executing…' : 'Approve & execute'}
          </button>
          {!rejecting ? (
            <button
              onClick={() => setRejecting(true)}
              disabled={busy != null}
              className="rounded-md border border-surface-border-strong px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-overlay disabled:opacity-50"
            >
              Reject
            </button>
          ) : (
            <div className="flex flex-1 items-center gap-2">
              <input
                autoFocus
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why? (optional — feeds future analysis)"
                className="flex-1 rounded-md border border-surface-border bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
              />
              <button
                onClick={() => review('reject')}
                disabled={busy != null}
                className="rounded-md border border-neg/40 bg-neg/10 px-3 py-1.5 text-xs font-medium text-neg hover:bg-neg/20 disabled:opacity-50"
              >
                {busy === 'reject' ? '…' : 'Confirm reject'}
              </button>
              <button
                onClick={() => setRejecting(false)}
                className="px-2 py-1.5 text-xs text-ink-faint hover:text-ink"
              >
                Cancel
              </button>
            </div>
          )}
        </footer>
      )}
    </article>
  );
}
