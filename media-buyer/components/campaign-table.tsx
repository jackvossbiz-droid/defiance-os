'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Sparkline } from './charts/sparkline';
import { Badge, StatusBadge } from './ui/badge';
import { Delta, RoasValue } from './ui/delta';
import { integer, money, pct } from '@/lib/format';
import type { CampaignSummary } from '@/lib/types';

type SortKey = 'name' | 'spend' | 'roas' | 'purchases' | 'ctr';

const HEADERS: { key: SortKey; label: string; align: 'left' | 'right' }[] = [
  { key: 'name', label: 'Campaign', align: 'left' },
  { key: 'spend', label: 'Spend 7d', align: 'right' },
  { key: 'roas', label: 'ROAS 7d', align: 'right' },
  { key: 'purchases', label: 'Purch. 7d', align: 'right' },
  { key: 'ctr', label: 'CTR 7d', align: 'right' },
];

function sortValue(c: CampaignSummary, key: SortKey): number | string {
  switch (key) {
    case 'name': return c.name.toLowerCase();
    case 'spend': return c.metrics.spendCents;
    case 'roas': return c.metrics.roas ?? -1;
    case 'purchases': return c.metrics.purchases;
    case 'ctr': return c.metrics.ctr ?? -1;
  }
}

export function CampaignTable({ campaigns, targetRoas }: { campaigns: CampaignSummary[]; targetRoas: number }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'spend', dir: -1 });

  const sorted = useMemo(() => {
    return [...campaigns].sort((a, b) => {
      const va = sortValue(a, sort.key);
      const vb = sortValue(b, sort.key);
      return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir;
    });
  }, [campaigns, sort]);

  const toggle = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === 'name' ? 1 : -1 }));

  return (
    <div className="overflow-x-auto rounded-lg border border-surface-border bg-surface-raised">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-surface-border text-2xs uppercase tracking-wider text-ink-faint">
            {HEADERS.map((h) => (
              <th
                key={h.key}
                className={`cursor-pointer select-none px-3 py-2 font-medium hover:text-ink-muted ${h.align === 'right' ? 'text-right' : 'text-left'}`}
                onClick={() => toggle(h.key)}
                aria-sort={sort.key === h.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
              >
                {h.label}
                {sort.key === h.key && <span className="ml-1">{sort.dir === 1 ? '↑' : '↓'}</span>}
              </th>
            ))}
            <th className="px-3 py-2 text-right font-medium">7d spend trend</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => (
            <tr key={c.metaId} className="border-b border-surface-border/60 last:border-0 hover:bg-surface-overlay/40">
              <td className="max-w-[320px] px-3 py-2.5">
                <Link href={`/campaigns/${encodeURIComponent(c.metaId)}`} className="group block">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-ink group-hover:text-accent">{c.name}</span>
                    {c.isProtected && <Badge tone="accent">protected</Badge>}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <StatusBadge status={c.status} />
                    <span className="text-2xs text-ink-faint">
                      {c.dailyBudgetCents != null ? `${money(c.dailyBudgetCents)}/day` : 'ad set budgets'}
                    </span>
                  </div>
                </Link>
              </td>
              <td className="tnum px-3 py-2.5 text-right">
                <div>{money(c.metrics.spendCents)}</div>
                <Delta value={c.metrics.deltas.spend} goodWhenUp={false} />
              </td>
              <td className="tnum px-3 py-2.5 text-right">
                <RoasValue value={c.metrics.roas} target={targetRoas} />
                <div><Delta value={c.metrics.deltas.roas} /></div>
              </td>
              <td className="tnum px-3 py-2.5 text-right">
                <div>{integer(c.metrics.purchases)}</div>
                <Delta value={c.metrics.deltas.purchases} />
              </td>
              <td className="tnum px-3 py-2.5 text-right">
                <div>{pct(c.metrics.ctr)}</div>
                <Delta value={c.metrics.deltas.ctr} />
              </td>
              <td className="px-3 py-2.5">
                <div className="flex justify-end">
                  <Sparkline points={c.spark} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
