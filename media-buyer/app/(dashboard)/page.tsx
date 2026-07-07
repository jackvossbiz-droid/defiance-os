import Link from 'next/link';
import { RoasTrend, SpendTrend } from '@/components/charts/trend';
import { DigestBody } from '@/components/digest-body';
import { Card, Stat } from '@/components/ui/stat';
import { RoasValue } from '@/components/ui/delta';
import { getDataSource } from '@/lib/data/source';
import { integer, money } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function OverviewPage() {
  const source = await getDataSource();
  const { account, windows, trend, pendingActions, latestDigest } = await source.getOverview();

  const rows: { label: string; key: 'today' | '7d' | '30d' }[] = [
    { label: 'Today', key: 'today' },
    { label: '7 days', key: '7d' },
    { label: '30 days', key: '30d' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold tracking-tight">Overview</h1>
        {pendingActions > 0 && (
          <Link
            href="/queue"
            className="rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/20"
          >
            {pendingActions} proposal{pendingActions === 1 ? '' : 's'} awaiting review →
          </Link>
        )}
      </div>

      {/* Stat tiles: spend / ROAS / purchases per window, deltas vs previous period */}
      <div className="grid grid-cols-3 gap-3">
        {rows.map(({ label, key }) => {
          const w = windows[key];
          return (
            <div key={key} className="space-y-3">
              <div className="text-2xs font-semibold uppercase tracking-widest text-ink-faint">{label}</div>
              <Stat label="Spend" value={money(w.spendCents)} deltaValue={w.deltas.spend} goodWhenUp={false} />
              <Stat
                label="ROAS"
                value={<RoasValue value={w.roas} target={account.targetRoas} className="text-xl" />}
                deltaValue={w.deltas.roas}
                sub={`target ${account.targetRoas.toFixed(1)}×`}
              />
              <Stat label="Purchases" value={integer(w.purchases)} deltaValue={w.deltas.purchases} />
            </div>
          );
        })}
      </div>

      {/* Two single-measure trend charts — one measure per axis, by design */}
      <div className="grid grid-cols-2 gap-3">
        <Card title="Daily spend — 30 days">
          <SpendTrend data={trend} />
        </Card>
        <Card title="Daily ROAS — 30 days">
          <RoasTrend data={trend} target={account.targetRoas} />
        </Card>
      </div>

      {latestDigest && (
        <Card
          title={`Daily brief — ${latestDigest.date}`}
          action={
            <Link href="/digests" className="text-2xs text-accent hover:underline">
              history →
            </Link>
          }
        >
          <DigestBody md={latestDigest.contentMd} />
        </Card>
      )}
    </div>
  );
}
