import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RoasTrend, SpendTrend } from '@/components/charts/trend';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { Delta, RoasValue } from '@/components/ui/delta';
import { Card } from '@/components/ui/stat';
import { getDataSource } from '@/lib/data/source';
import { integer, money, pct } from '@/lib/format';
import type { WindowWithDelta } from '@/lib/types';

export const dynamic = 'force-dynamic';

function MetricCells({ m, targetRoas }: { m: WindowWithDelta; targetRoas: number }) {
  return (
    <>
      <td className="tnum px-3 py-2 text-right">
        <div>{money(m.spendCents)}</div>
        <Delta value={m.deltas.spend} goodWhenUp={false} />
      </td>
      <td className="tnum px-3 py-2 text-right">
        <RoasValue value={m.roas} target={targetRoas} />
        <div><Delta value={m.deltas.roas} /></div>
      </td>
      <td className="tnum px-3 py-2 text-right">{integer(m.purchases)}</td>
      <td className="tnum px-3 py-2 text-right">{pct(m.ctr)}</td>
      <td className="tnum px-3 py-2 text-right">{m.frequency != null ? m.frequency.toFixed(2) : '—'}</td>
    </>
  );
}

const TH = 'px-3 py-2 text-right text-2xs font-medium uppercase tracking-wider text-ink-faint';

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const source = await getDataSource();
  const [detail, account] = await Promise.all([
    source.getCampaignDetail(decodeURIComponent(id)),
    source.getAccount(),
  ]);
  if (!detail) notFound();
  const { campaign, adSets, ads, trend } = detail;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/campaigns" className="text-2xs text-ink-faint hover:text-accent">← campaigns</Link>
        <div className="mt-1 flex items-center gap-2.5">
          <h1 className="text-lg font-semibold tracking-tight">{campaign.name}</h1>
          <StatusBadge status={campaign.status} />
          {campaign.isProtected && <Badge tone="accent">protected</Badge>}
        </div>
        <p className="mt-0.5 text-xs text-ink-faint">
          {campaign.objective ?? 'no objective'} ·{' '}
          {campaign.dailyBudgetCents != null ? `${money(campaign.dailyBudgetCents)}/day campaign budget` : 'budgets at ad set level'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card title="Daily spend — 30 days"><SpendTrend data={trend} height={160} /></Card>
        <Card title="Daily ROAS — 30 days"><RoasTrend data={trend} target={account.targetRoas} height={160} /></Card>
      </div>

      <Card title={`Ad sets (${adSets.length}) — last 7 days`} className="overflow-hidden">
        <div className="-m-4 overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-surface-border">
                <th className={`${TH} !text-left`}>Ad set</th>
                <th className={TH}>Spend</th><th className={TH}>ROAS</th>
                <th className={TH}>Purch.</th><th className={TH}>CTR</th><th className={TH}>Freq.</th>
              </tr>
            </thead>
            <tbody>
              {adSets.map((s) => (
                <tr key={s.metaId} className="border-b border-surface-border/60 last:border-0">
                  <td className="max-w-[300px] px-3 py-2">
                    <div className="truncate font-medium">{s.name}</div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <StatusBadge status={s.status} />
                      <span className="text-2xs text-ink-faint">
                        {s.dailyBudgetCents != null ? `${money(s.dailyBudgetCents)}/day` : '—'}
                      </span>
                    </div>
                  </td>
                  <MetricCells m={s.metrics} targetRoas={account.targetRoas} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title={`Ads (${ads.length}) — last 7 days`} className="overflow-hidden">
        <div className="-m-4 overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-surface-border">
                <th className={`${TH} !text-left`}>Ad</th>
                <th className={TH}>Spend</th><th className={TH}>ROAS</th>
                <th className={TH}>Purch.</th><th className={TH}>CTR</th><th className={TH}>Freq.</th>
              </tr>
            </thead>
            <tbody>
              {ads.map((a) => {
                const parent = adSets.find((s) => s.metaId === a.adSetMetaId);
                return (
                  <tr key={a.metaId} className="border-b border-surface-border/60 last:border-0">
                    <td className="max-w-[300px] px-3 py-2">
                      <div className="truncate font-medium">{a.name}</div>
                      <div className="mt-0.5 flex items-center gap-2">
                        <StatusBadge status={a.status} />
                        <span className="truncate text-2xs text-ink-faint">{parent?.name}</span>
                      </div>
                    </td>
                    <MetricCells m={a.metrics} targetRoas={account.targetRoas} />
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
