import type { ReactNode } from 'react';

const TONES = {
  neutral: 'bg-surface-overlay text-ink-muted border-surface-border',
  green: 'bg-pos/10 text-pos border-pos/25',
  red: 'bg-neg/10 text-neg border-neg/25',
  amber: 'bg-warn/10 text-warn border-warn/25',
  accent: 'bg-accent/10 text-accent border-accent/25',
} as const;

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-2xs font-medium uppercase tracking-wide ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === 'ACTIVE' ? 'green' : status === 'PAUSED' ? 'amber' : ('neutral' as const);
  return <Badge tone={tone}>{status.toLowerCase()}</Badge>;
}

export function ConfidenceBadge({ confidence }: { confidence: 'high' | 'medium' | 'low' | null }) {
  if (!confidence) return null;
  const tone = confidence === 'high' ? 'green' : confidence === 'medium' ? 'amber' : 'neutral';
  return <Badge tone={tone}>{confidence} confidence</Badge>;
}
