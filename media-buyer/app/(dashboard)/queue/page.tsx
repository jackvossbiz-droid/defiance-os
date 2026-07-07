import { ActionCard } from '@/components/queue/action-card';
import { getDataSource } from '@/lib/data/source';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function QueuePage() {
  const source = await getDataSource();
  const [queue, executed] = await Promise.all([source.listQueue(), source.listExecuted()]);
  const pending = queue.filter((q) => q.status === 'pending');
  const reviewed = queue.filter((q) => q.status !== 'pending').slice(0, 12);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Approval queue</h1>
        <p className="text-xs text-ink-faint">
          Every proposal — AI or rule — waits here. Approving executes against Meta after safety-rail checks;
          rejection notes are fed back into future analysis prompts.
        </p>
      </div>

      {pending.length === 0 ? (
        <div className="rounded-lg border border-dashed border-surface-border px-6 py-10 text-center text-sm text-ink-faint">
          Nothing pending. Run an analysis or wait for the next cron pass.
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((item) => (
            <ActionCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {reviewed.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Recently reviewed</h2>
          <div className="space-y-3">
            {reviewed.map((item) => (
              <ActionCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {executed.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Execution log</h2>
          <div className="overflow-hidden rounded-lg border border-surface-border bg-surface-raised">
            <table className="w-full text-[13px]">
              <tbody>
                {executed.slice(0, 15).map((x) => (
                  <tr key={x.id} className="border-b border-surface-border/60 last:border-0">
                    <td className="px-3 py-2 text-ink">{x.targetName ?? '—'}</td>
                    <td className="px-3 py-2 text-ink-muted">{x.type.replace(/_/g, ' ')}</td>
                    <td className={`px-3 py-2 text-2xs font-medium ${x.success ? 'text-pos' : 'text-neg'}`}>
                      {x.success ? '✓ executed' : `✕ failed${x.error ? ` — ${x.error}` : ''}`}
                    </td>
                    <td className="px-3 py-2 text-right text-2xs text-ink-faint">{timeAgo(x.executedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
