import { DigestBody } from '@/components/digest-body';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/stat';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

export default async function DigestsPage() {
  const source = await getDataSource();
  const digests = await source.listDigests();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Daily digests</h1>
        <p className="text-xs text-ink-faint">Generated after each analysis run and emailed via Resend.</p>
      </div>
      {digests.length === 0 && (
        <div className="rounded-lg border border-dashed border-surface-border px-6 py-10 text-center text-sm text-ink-faint">
          No digests yet — the first one lands after the next analysis run.
        </div>
      )}
      <div className="space-y-3">
        {digests.map((d) => (
          <Card
            key={d.id}
            title={d.date}
            action={<Badge tone={d.emailSent ? 'green' : 'neutral'}>{d.emailSent ? 'emailed' : 'not emailed'}</Badge>}
          >
            <DigestBody md={d.contentMd} />
          </Card>
        ))}
      </div>
    </div>
  );
}
