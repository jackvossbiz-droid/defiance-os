import { z } from 'zod';

/** Zod schemas for every Meta API response shape we consume. Everything else
 * in `raw`/snapshots is stored verbatim but never trusted without parsing. */

export const MetaCampaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  objective: z.string().nullish(),
  status: z.string(),
  daily_budget: z.coerce.number().nullish(), // cents, when campaign-level budget
});
export type MetaCampaign = z.infer<typeof MetaCampaignSchema>;

export const MetaAdSetSchema = z.object({
  id: z.string(),
  name: z.string(),
  campaign_id: z.string(),
  status: z.string(),
  daily_budget: z.coerce.number().nullish(),
  targeting: z.record(z.string(), z.unknown()).nullish(),
});
export type MetaAdSet = z.infer<typeof MetaAdSetSchema>;

export const MetaAdSchema = z.object({
  id: z.string(),
  name: z.string(),
  adset_id: z.string(),
  status: z.string(),
  creative: z.object({ id: z.string().nullish(), thumbnail_url: z.string().nullish() }).nullish(),
});
export type MetaAd = z.infer<typeof MetaAdSchema>;

const ActionEntry = z.object({ action_type: z.string(), value: z.coerce.number() });

export const MetaInsightRowSchema = z.object({
  date_start: z.string(),
  date_stop: z.string(),
  campaign_id: z.string().nullish(),
  adset_id: z.string().nullish(),
  ad_id: z.string().nullish(),
  spend: z.coerce.number().default(0), // dollars
  impressions: z.coerce.number().default(0),
  clicks: z.coerce.number().default(0),
  frequency: z.coerce.number().nullish(),
  actions: z.array(ActionEntry).nullish(),
  action_values: z.array(ActionEntry).nullish(),
});
export type MetaInsightRow = z.infer<typeof MetaInsightRowSchema>;

const PURCHASE_TYPES = new Set(['purchase', 'omni_purchase', 'offsite_conversion.fb_pixel_purchase']);

export function extractPurchases(row: MetaInsightRow): { purchases: number; valueCents: number } {
  const purchases = (row.actions ?? [])
    .filter((a) => PURCHASE_TYPES.has(a.action_type))
    .reduce((max, a) => Math.max(max, a.value), 0);
  const value = (row.action_values ?? [])
    .filter((a) => PURCHASE_TYPES.has(a.action_type))
    .reduce((max, a) => Math.max(max, a.value), 0);
  return { purchases, valueCents: Math.round(value * 100) };
}

/** The narrow surface our app needs from Meta — implemented by the real SDK
 * client (client.ts) and the in-memory mock (mock.ts), so the SDK can be
 * swapped or tested against without touching callers. */
export interface MetaService {
  listCampaigns(): Promise<MetaCampaign[]>;
  listAdSets(): Promise<MetaAdSet[]>;
  listAds(): Promise<MetaAd[]>;
  /** Daily-broken-down insights at one level for a date range (inclusive). */
  getInsights(
    level: 'account' | 'campaign' | 'adset' | 'ad',
    since: string,
    until: string,
  ): Promise<MetaInsightRow[]>;
  updateStatus(metaId: string, status: 'ACTIVE' | 'PAUSED'): Promise<Record<string, unknown>>;
  updateDailyBudget(metaId: string, dailyBudgetCents: number): Promise<Record<string, unknown>>;
  duplicateAdSet(adSetMetaId: string, opts: { rename?: string }): Promise<Record<string, unknown>>;
}
