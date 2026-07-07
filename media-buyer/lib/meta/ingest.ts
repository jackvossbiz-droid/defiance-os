/**
 * Ingestion: pull campaigns / ad sets / ads + daily insights from Meta, store
 * raw responses in meta_snapshots (audit trail) and normalized rows in the
 * entity + daily_metrics tables (UI source of truth).
 *
 * Insights are pulled daily-broken for the last 30 days at every level, which
 * covers all reporting windows (today/yesterday/3d/7d/30d) from one range —
 * windows are aggregations over daily rows, so they can never disagree.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { iso } from '../metrics/windows';
import { extractPurchases, type MetaService } from './types';

export interface IngestResult {
  campaigns: number;
  adSets: number;
  ads: number;
  metricRows: number;
}

export async function runIngestion(
  db: SupabaseClient,
  meta: MetaService,
  accountId: string,
  today = new Date(),
): Promise<IngestResult> {
  const [campaigns, adSets, ads] = await Promise.all([
    meta.listCampaigns(),
    meta.listAdSets(),
    meta.listAds(),
  ]);

  const snapshot = (kind: string, params: unknown, payload: unknown) =>
    db.from('meta_snapshots').insert({ account_id: accountId, kind, params, payload });

  await snapshot('campaigns', null, campaigns);
  await snapshot('ad_sets', null, adSets);
  await snapshot('ads', null, ads);

  const now = new Date().toISOString();

  // Upsert campaigns, keep local uuid mapping for FKs.
  const { data: campaignRows, error: cErr } = await db
    .from('campaigns')
    .upsert(
      campaigns.map((c) => ({
        account_id: accountId,
        meta_id: c.id,
        name: c.name,
        objective: c.objective ?? null,
        status: c.status,
        daily_budget_cents: c.daily_budget ?? null,
        raw: c,
        last_synced_at: now,
      })),
      { onConflict: 'account_id,meta_id' },
    )
    .select('id, meta_id');
  if (cErr) throw cErr;
  const campaignIdByMeta = new Map(campaignRows!.map((r) => [r.meta_id as string, r.id as string]));

  const { data: adSetRows, error: sErr } = await db
    .from('ad_sets')
    .upsert(
      adSets
        .filter((s) => campaignIdByMeta.has(s.campaign_id))
        .map((s) => ({
          account_id: accountId,
          campaign_id: campaignIdByMeta.get(s.campaign_id)!,
          meta_id: s.id,
          name: s.name,
          status: s.status,
          daily_budget_cents: s.daily_budget ?? null,
          targeting_summary: s.targeting ?? null,
          raw: s,
          last_synced_at: now,
        })),
      { onConflict: 'account_id,meta_id' },
    )
    .select('id, meta_id');
  if (sErr) throw sErr;
  const adSetIdByMeta = new Map(adSetRows!.map((r) => [r.meta_id as string, r.id as string]));

  const { error: aErr } = await db.from('ads').upsert(
    ads
      .filter((a) => adSetIdByMeta.has(a.adset_id))
      .map((a) => ({
        account_id: accountId,
        ad_set_id: adSetIdByMeta.get(a.adset_id)!,
        meta_id: a.id,
        name: a.name,
        status: a.status,
        creative_id: a.creative?.id ?? null,
        creative_thumbnail_url: a.creative?.thumbnail_url ?? null,
        raw: a,
        last_synced_at: now,
      })),
    { onConflict: 'account_id,meta_id' },
  );
  if (aErr) throw aErr;

  // Insights: last 30 days, daily breakdown, all four levels.
  const since = new Date(today);
  since.setDate(since.getDate() - 29);
  const range = { since: iso(since), until: iso(today) };

  let metricRows = 0;
  for (const level of ['account', 'campaign', 'adset', 'ad'] as const) {
    const rows = await meta.getInsights(level, range.since, range.until);
    await snapshot('insights', { level, ...range }, rows);

    const dbLevel = level === 'adset' ? 'ad_set' : level;
    const upserts = rows.map((r) => {
      const { purchases, valueCents } = extractPurchases(r);
      const spendCents = Math.round(r.spend * 100);
      const entityMetaId =
        level === 'account' ? '' : level === 'campaign' ? r.campaign_id! : level === 'adset' ? r.adset_id! : r.ad_id!;
      return {
        account_id: accountId,
        level: dbLevel,
        entity_meta_id: entityMetaId ?? '',
        date: r.date_start,
        spend_cents: spendCents,
        impressions: r.impressions,
        clicks: r.clicks,
        ctr: r.impressions > 0 ? r.clicks / r.impressions : null,
        cpc_cents: r.clicks > 0 ? Math.round(spendCents / r.clicks) : null,
        cpm_cents: r.impressions > 0 ? Math.round((spendCents / r.impressions) * 1000) : null,
        purchases,
        purchase_value_cents: valueCents,
        roas: spendCents > 0 ? valueCents / spendCents : null,
        frequency: r.frequency ?? null,
      };
    });

    // Chunk to stay under payload limits.
    for (let i = 0; i < upserts.length; i += 500) {
      const { error } = await db
        .from('daily_metrics')
        .upsert(upserts.slice(i, i + 500), { onConflict: 'account_id,level,entity_meta_id,date' });
      if (error) throw error;
    }
    metricRows += upserts.length;
  }

  return { campaigns: campaigns.length, adSets: adSets.length, ads: ads.length, metricRows };
}
