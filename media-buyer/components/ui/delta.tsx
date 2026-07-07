import { delta as formatDelta } from '@/lib/format';

/**
 * Signed period-over-period delta. `goodWhenUp` flips coloring for metrics
 * where up is bad (e.g. CPC). Always renders glyph + number — never color alone.
 */
export function Delta({ value, goodWhenUp = true }: { value: number | null; goodWhenUp?: boolean }) {
  const text = formatDelta(value);
  if (text == null) return <span className="text-2xs text-ink-faint">—</span>;
  const up = (value as number) >= 0;
  const good = goodWhenUp ? up : !up;
  return (
    <span className={`tnum text-2xs font-medium ${good ? 'text-pos' : 'text-neg'}`}>
      {up ? '▲' : '▼'} {text.replace(/^[+-]/, '')}
    </span>
  );
}

/** ROAS value colored against the account's target. */
export function RoasValue({ value, target, className = '' }: { value: number | null; target: number; className?: string }) {
  if (value == null) return <span className={`text-ink-faint ${className}`}>—</span>;
  const good = value >= target;
  return (
    <span className={`tnum font-medium ${good ? 'text-pos' : 'text-neg'} ${className}`}>
      {value.toFixed(2)}×
    </span>
  );
}
