export function money(cents: number | null | undefined, opts: { compact?: boolean } = {}): string {
  if (cents == null) return '—';
  const v = cents / 100;
  if (opts.compact && Math.abs(v) >= 10000) {
    return `$${(v / 1000).toFixed(1)}k`;
  }
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: v >= 1000 ? 0 : 2 });
}

export function roas(v: number | null | undefined): string {
  return v == null ? '—' : `${v.toFixed(2)}×`;
}

export function pct(v: number | null | undefined, digits = 2): string {
  return v == null ? '—' : `${(v * 100).toFixed(digits)}%`;
}

export function integer(v: number | null | undefined): string {
  return v == null ? '—' : v.toLocaleString('en-US');
}

/** Signed delta like "+12.4%" from a fraction; null-safe. */
export function delta(v: number | null | undefined): string | null {
  if (v == null || !Number.isFinite(v)) return null;
  const s = v * 100;
  return `${s >= 0 ? '+' : ''}${s.toFixed(1)}%`;
}

export function shortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function timeAgo(iso: string): string {
  const ms = Date.now() - Date.parse(iso);
  const min = Math.floor(ms / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
