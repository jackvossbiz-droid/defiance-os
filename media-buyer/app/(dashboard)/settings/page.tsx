import { SettingsForm, StrategyNotes } from '@/components/settings-forms';
import { Card } from '@/components/ui/stat';
import { getDataSource } from '@/lib/data/source';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const source = await getDataSource();
  const [account, notes, runs] = await Promise.all([
    source.getAccount(),
    source.listNotes(),
    source.listAnalysisRuns(),
  ]);

  return (
    <div className="space-y-5">
      <h1 className="text-lg font-semibold tracking-tight">Settings</h1>

      <Card title="Targets & guardrails">
        <SettingsForm
          targetRoas={account.targetRoas}
          dailyBudgetCeilingDollars={account.dailyBudgetCeilingCents / 100}
        />
        <p className="mt-3 text-2xs leading-relaxed text-ink-faint">
          Hard rails enforced in code on every execution: budget increases capped at +20%/24h per entity,
          decreases at −30%/day, account daily budget never exceeds the ceiling, protected campaigns are
          never touched, and all destructive actions require approval.
        </p>
      </Card>

      <Card title="Strategy notes — fed into every analysis prompt">
        <StrategyNotes notes={notes} />
      </Card>

      <Card title="Analysis runs">
        <table className="w-full text-[13px]">
          <tbody>
            {runs.map((r) => (
              <tr key={r.id} className="border-b border-surface-border/60 last:border-0">
                <td className="py-2 text-ink-muted">{r.trigger}</td>
                <td className={`py-2 text-2xs font-medium ${r.status === 'succeeded' ? 'text-pos' : r.status === 'failed' ? 'text-neg' : 'text-warn'}`}>
                  {r.status}
                </td>
                <td className="max-w-[320px] truncate py-2 text-2xs text-ink-faint" title={r.error ?? undefined}>
                  {r.error ?? (r.proposalCount != null ? `${r.proposalCount} proposal(s)` : '')}
                </td>
                <td className="py-2 text-right text-2xs text-ink-faint">{timeAgo(r.startedAt)}</td>
              </tr>
            ))}
            {runs.length === 0 && (
              <tr><td className="py-4 text-center text-xs text-ink-faint">No runs yet.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
