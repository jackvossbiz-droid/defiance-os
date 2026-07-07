import { CampaignTable } from '@/components/campaign-table';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

export default async function CampaignsPage() {
  const source = await getDataSource();
  const [campaigns, account] = await Promise.all([source.listCampaigns(), source.getAccount()]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Campaigns</h1>
        <p className="text-xs text-ink-faint">
          Last 7 days vs the 7 before. ROAS colored against the {account.targetRoas.toFixed(1)}× target.
        </p>
      </div>
      <CampaignTable campaigns={campaigns} targetRoas={account.targetRoas} />
    </div>
  );
}
