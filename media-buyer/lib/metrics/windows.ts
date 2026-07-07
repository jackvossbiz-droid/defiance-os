import type { Window } from '../config';
import type { DailyMetric, WindowMetrics, WindowWithDelta } from '../types';

/** Days covered by each window, ending today (except 'yesterday'). */
export function windowRange(window: Window, today: Date): { start: string; end: string } {
  const end = new Date(today);
  const start = new Date(today);
  switch (window) {
    case 'today':
      break;
    case 'yesterday':
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;
    case '3d':
      start.setDate(start.getDate() - 2);
      break;
    case '7d':
      start.setDate(start.getDate() - 6);
      break;
    case '30d':
      start.setDate(start.getDate() - 29);
      break;
  }
  return { start: iso(start), end: iso(end) };
}

export function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function aggregate(rows: DailyMetric[]): WindowMetrics {
  const sum = rows.reduce(
    (acc, r) => {
      acc.spendCents += r.spendCents;
      acc.impressions += r.impressions;
      acc.clicks += r.clicks;
      acc.purchases += r.purchases;
      acc.purchaseValueCents += r.purchaseValueCents;
      if (r.frequency != null) {
        acc.freqSum += r.frequency;
        acc.freqN += 1;
      }
      return acc;
    },
    { spendCents: 0, impressions: 0, clicks: 0, purchases: 0, purchaseValueCents: 0, freqSum: 0, freqN: 0 },
  );
  return {
    spendCents: sum.spendCents,
    impressions: sum.impressions,
    clicks: sum.clicks,
    purchases: sum.purchases,
    purchaseValueCents: sum.purchaseValueCents,
    ctr: sum.impressions > 0 ? sum.clicks / sum.impressions : null,
    cpcCents: sum.clicks > 0 ? Math.round(sum.spendCents / sum.clicks) : null,
    cpmCents: sum.impressions > 0 ? Math.round((sum.spendCents / sum.impressions) * 1000) : null,
    roas: sum.spendCents > 0 ? sum.purchaseValueCents / sum.spendCents : null,
    frequency: sum.freqN > 0 ? sum.freqSum / sum.freqN : null,
  };
}

function fracDelta(curr: number | null, prev: number | null): number | null {
  if (curr == null || prev == null || prev === 0) return null;
  return (curr - prev) / prev;
}

/**
 * Aggregate `rows` within the window ending `today`, with deltas computed
 * against the immediately preceding period of equal length.
 */
export function windowWithDelta(rows: DailyMetric[], window: Window, today: Date): WindowWithDelta {
  const { start, end } = windowRange(window, today);
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  const prevEnd = new Date(Date.parse(start) - 86_400_000);
  const prevStart = new Date(Date.parse(start) - days * 86_400_000);

  const inRange = (r: DailyMetric, s: string, e: string) => r.date >= s && r.date <= e;
  const curr = aggregate(rows.filter((r) => inRange(r, start, end)));
  const prev = aggregate(rows.filter((r) => inRange(r, iso(prevStart), iso(prevEnd))));

  return {
    ...curr,
    deltas: {
      spend: fracDelta(curr.spendCents, prev.spendCents),
      roas: fracDelta(curr.roas, prev.roas),
      purchases: fracDelta(curr.purchases, prev.purchases),
      ctr: fracDelta(curr.ctr, prev.ctr),
    },
  };
}

/** Per-day series over the last `days` days for trend charts / sparklines. */
export function dailySeries(
  rows: DailyMetric[],
  days: number,
  today: Date,
): { date: string; spendCents: number; roas: number | null; purchases: number }[] {
  const out: { date: string; spendCents: number; roas: number | null; purchases: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const date = iso(d);
    const day = aggregate(rows.filter((r) => r.date === date));
    out.push({ date, spendCents: day.spendCents, roas: day.roas, purchases: day.purchases });
  }
  return out;
}

/** Metric value used by the rules engine, in "human" units (dollars for spend/cpc). */
export function metricValue(m: WindowMetrics, metric: string): number | null {
  switch (metric) {
    case 'spend':
      return m.spendCents / 100;
    case 'roas':
      return m.roas;
    case 'ctr':
      return m.ctr;
    case 'frequency':
      return m.frequency;
    case 'purchases':
      return m.purchases;
    case 'cpc':
      return m.cpcCents != null ? m.cpcCents / 100 : null;
    default:
      return null;
  }
}
