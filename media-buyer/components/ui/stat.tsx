import type { ReactNode } from 'react';
import { Delta } from './delta';

/** Stat tile: label, big value, period delta. The tile is the chart. */
export function Stat({
  label,
  value,
  deltaValue,
  goodWhenUp = true,
  sub,
}: {
  label: string;
  value: ReactNode;
  deltaValue?: number | null;
  goodWhenUp?: boolean;
  sub?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-surface-border bg-surface-raised px-4 py-3">
      <div className="text-2xs font-medium uppercase tracking-wider text-ink-faint">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="tnum text-xl font-semibold text-ink">{value}</div>
        {deltaValue !== undefined && <Delta value={deltaValue} goodWhenUp={goodWhenUp} />}
      </div>
      {sub && <div className="mt-0.5 text-2xs text-ink-faint">{sub}</div>}
    </div>
  );
}

export function Card({
  title,
  action,
  children,
  className = '',
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-surface-border bg-surface-raised ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between border-b border-surface-border px-4 py-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{title}</h2>
          {action}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}
