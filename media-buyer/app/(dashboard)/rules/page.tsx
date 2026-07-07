import { RulesManager } from '@/components/rules-manager';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

export default async function RulesPage() {
  const source = await getDataSource();
  const rules = await source.listRules();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Rules</h1>
        <p className="text-xs text-ink-faint">
          Deterministic layer under the AI: IF metric over window crosses threshold THEN propose action.
          Rules run before each AI pass; proposals land in the same queue tagged by source. Autopilot
          (low-risk actions only) executes without review — off by default.
        </p>
      </div>
      <RulesManager initialRules={rules} />
    </div>
  );
}
