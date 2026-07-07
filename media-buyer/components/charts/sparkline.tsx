'use client';

/**
 * Word-sized inline SVG sparkline for table rows and queue cards. No axes or
 * grid at this size; the row's numeric cells carry the exact values and a
 * title attribute provides the range for hover.
 */
export function Sparkline({
  points,
  width = 96,
  height = 28,
  stroke = 'var(--series-1)',
}: {
  points: { date: string; spendCents: number }[];
  width?: number;
  height?: number;
  stroke?: string;
}) {
  if (points.length < 2) return <div style={{ width, height }} />;
  const values = points.map((p) => p.spendCents);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const step = (width - pad * 2) / (values.length - 1);
  const y = (v: number) => pad + (height - pad * 2) * (1 - (v - min) / span);
  const d = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const first = points[0].date.slice(5);
  const last = points[points.length - 1].date.slice(5);

  return (
    <svg
      width={width}
      height={height}
      className="shrink-0"
      role="img"
      aria-label={`Daily spend ${first} to ${last}`}
    >
      <title>{`Daily spend, ${first} → ${last}`}</title>
      <path d={d} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={pad + (values.length - 1) * step} cy={y(values[values.length - 1])} r={2} fill={stroke} />
    </svg>
  );
}
