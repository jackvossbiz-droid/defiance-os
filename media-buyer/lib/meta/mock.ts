/**
 * In-memory MetaService used in DEMO_MODE, by the seed script, and in tests.
 * Serves the deterministic fixture data and simulates mutations.
 */
import { DEMO_CAMPAIGNS, generateDailyMetrics } from '../demo/fixtures';
import type { DailyMetric } from '../types';
import type { MetaAd, MetaAdSet, MetaCampaign, MetaInsightRow, MetaService } from './types';

export class MockMetaClient implements MetaService {
  private statusOverrides = new Map<string, string>();
  private budgetOverrides = new Map<string, number>();
  private metrics: DailyMetric[];

  constructor(today = new Date()) {
    this.metrics = generateDailyMetrics(today);
  }

  async listCampaigns(): Promise<MetaCampaign[]> {
    return DEMO_CAMPAIGNS.map((c) => ({
      id: c.metaId,
      name: c.name,
      objective: c.objective,
      status: this.statusOverrides.get(c.metaId) ?? c.status,
      daily_budget: this.budgetOverrides.get(c.metaId) ?? c.dailyBudgetCents,
    }));
  }

  async listAdSets(): Promise<MetaAdSet[]> {
    return DEMO_CAMPAIGNS.flatMap((c) =>
      c.adSets.map((s) => ({
        id: s.metaId,
        name: s.name,
        campaign_id: c.metaId,
        status: this.statusOverrides.get(s.metaId) ?? s.status,
        daily_budget: this.budgetOverrides.get(s.metaId) ?? s.dailyBudgetCents,
        targeting: s.targetingSummary,
      })),
    );
  }

  async listAds(): Promise<MetaAd[]> {
    return DEMO_CAMPAIGNS.flatMap((c) =>
      c.adSets.flatMap((s) =>
        s.ads.map((a) => ({
          id: a.metaId,
          name: a.name,
          adset_id: s.metaId,
          status: this.statusOverrides.get(a.metaId) ?? a.status,
          creative: { id: `cr-${a.metaId}`, thumbnail_url: null },
        })),
      ),
    );
  }

  async getInsights(
    level: 'account' | 'campaign' | 'adset' | 'ad',
    since: string,
    until: string,
  ): Promise<MetaInsightRow[]> {
    const dbLevel = level === 'adset' ? 'ad_set' : level;
    return this.metrics
      .filter((m) => m.level === dbLevel && m.date >= since && m.date <= until)
      .map((m) => ({
        date_start: m.date,
        date_stop: m.date,
        campaign_id: m.level === 'campaign' ? m.entityMetaId : undefined,
        adset_id: m.level === 'ad_set' ? m.entityMetaId : undefined,
        ad_id: m.level === 'ad' ? m.entityMetaId : undefined,
        spend: m.spendCents / 100,
        impressions: m.impressions,
        clicks: m.clicks,
        frequency: m.frequency,
        actions: [{ action_type: 'purchase', value: m.purchases }],
        action_values: [{ action_type: 'purchase', value: m.purchaseValueCents / 100 }],
      }));
  }

  async updateStatus(metaId: string, status: 'ACTIVE' | 'PAUSED') {
    this.statusOverrides.set(metaId, status);
    return { success: true, id: metaId, status, simulated: true };
  }

  async updateDailyBudget(metaId: string, dailyBudgetCents: number) {
    this.budgetOverrides.set(metaId, dailyBudgetCents);
    return { success: true, id: metaId, daily_budget: dailyBudgetCents, simulated: true };
  }

  async duplicateAdSet(adSetMetaId: string, opts: { rename?: string }) {
    return {
      success: true,
      copied_adset_id: `${adSetMetaId}-copy`,
      status: 'PAUSED',
      rename: opts.rename ?? null,
      simulated: true,
    };
  }
}
