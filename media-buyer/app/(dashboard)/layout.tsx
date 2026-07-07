import { Nav } from '@/components/nav';
import { RunAnalysisButton } from '@/components/run-analysis-button';
import { APP_NAME, isDemoMode } from '@/lib/config';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const source = await getDataSource();
  const [account, queue] = await Promise.all([source.getAccount(), source.listQueue()]);
  const pending = queue.filter((q) => q.status === 'pending').length;

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 flex w-52 flex-col border-r border-surface-border bg-surface">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-accent/20 text-xs font-bold text-accent">
            A
          </div>
          <span className="text-sm font-semibold tracking-tight">{APP_NAME}</span>
        </div>
        <Nav pendingCount={pending} />
        <div className="mt-auto space-y-1 px-4 py-4">
          {isDemoMode() && (
            <div className="rounded border border-warn/25 bg-warn/10 px-2 py-1 text-2xs text-warn">
              Demo mode — seeded data
            </div>
          )}
          <div className="truncate text-2xs text-ink-faint">{account.name}</div>
          <div className="truncate font-mono text-2xs text-ink-faint">{account.metaAccountId}</div>
        </div>
      </aside>

      <div className="ml-52 flex-1">
        <header className="sticky top-0 z-10 flex items-center justify-end border-b border-surface-border bg-surface/90 px-6 py-2.5 backdrop-blur">
          <RunAnalysisButton />
        </header>
        <main className="mx-auto max-w-6xl px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
