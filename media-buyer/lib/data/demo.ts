/**
 * DEMO_MODE data source: serves the deterministic fixtures from memory and
 * simulates the full review/execute loop (including safety rails) via the
 * mock Meta client. State lives per server instance — good enough to click
 * through every flow with zero external services.
 */
import {
  DEMO_ACCOUNT,
  DEMO_CAMPAIGNS,
  DEMO_NOTES,
  DEMO_QUEUE,
  DEMO_RULES,
  demoDigest,
  generateDailyMetrics,
} from '../demo/fixtures';
import { executeAction, resolveProposedBudgetCents } from '../meta/actions';
import { MockMetaClient } from '../meta/mock';
import { dailySeries, windowWithDelta } from '../metrics/windows';
import { checkRails } from '../safety/rails';
import type {
  AccountSettings, AnalysisRunInfo, CampaignDetail, CampaignSummary, DailyMetric,
  Digest, ExecutedAction, OverviewData, QueueItem, Rule, StrategyNote,
} from '../types';
import type { DataSource, ReviewResult } from './source';

const today = () => new Date();

interface DemoState {
  account: AccountSettings;
  metrics: DailyMetric[];
  queue: QueueItem[];
  executed: ExecutedAction[];
  rules: Rule[];
  notes: StrategyNote[];
  digests: Digest[];
  runs: AnalysisRunInfo[];
  meta: MockMetaClient;
}

// Survive Next.js dev-mode module reloads via globalThis.
const g = globalThis as unknown as { __demoState?: DemoState };

function state(): DemoState {
  if (!g.__demoState) {
    const now = today();
    g.__demoState = {
      account: { ...DEMO_ACCOUNT },
      metrics: generateDailyMetrics(now),
      queue: DEMO_QUEUE.map((q) => ({ ...q })),
      executed: [
        {
          id: 'x-01', actionQueueId: 'q-00', type: 'pause_ad',
          targetName: 'Static — Winter Clearance (retired)',
          beforeState: { status: 'ACTIVE' }, afterState: { status: 'PAUSED' },
          success: true, error: null,
          executedAt: new Date(now.getTime() - 3 * 86_400_000).toISOString(),
        },
      ],
      rules: DEMO_RULES.map((r) => ({ ...r })),
      notes: DEMO_NOTES.map((n) => ({ ...n })),
      digests: [demoDigest(now)],
      runs: [
        {
          id: 'run-01', trigger: 'cron', status: 'succeeded', error: null,
          startedAt: new Date(now.getTime() - 6 * 3_600_000).toISOString(),
          finishedAt: new Date(now.getTime() - 6 * 3_600_000 + 42_000).toISOString(),
          proposalCount: 6,
        },
      ],
      meta: new MockMetaClient(now),
    };
  }
  return g.__demoState;
}

const byEntity = (level: DailyMetric['level'], metaId: string) =>
  state().metrics.filter((m) => m.level === level && m.entityMetaId === metaId);

function spark(level: DailyMetric['level'], metaId: string) {
  return dailySeries(byEntity(level, metaId), 7, today()).map((d) => ({
    date: d.date, spendCents: d.spendCents, roas: d.roas,
  }));
}

function findBudget(metaId: string): { budgetCents: number | null; isProtected: boolean } {
  for (const c of DEMO_CAMPAIGNS) {
    if (c.metaId === metaId) return { budgetCents: c.dailyBudgetCents, isProtected: c.isProtected };
    for (const s of c.adSets) {
      if (s.metaId === metaId) return { budgetCents: s.dailyBudgetCents, isProtected: c.isProtected };
      for (const a of s.ads) {
        if (a.metaId === metaId) return { budgetCents: null, isProtected: c.isProtected };
      }
    }
  }
  return { budgetCents: null, isProtected: false };
}

export const demoSource: DataSource = {
  async getAccount() {
    return state().account;
  },

  async getOverview(): Promise<OverviewData> {
    const s = state();
    const acct = byEntity('account', '');
    const now = today();
    return {
      account: s.account,
      windows: {
        today: windowWithDelta(acct, 'today', now),
        '7d': windowWithDelta(acct, '7d', now),
        '30d': windowWithDelta(acct, '30d', now),
      },
      trend: dailySeries(acct, 30, now),
      pendingActions: s.queue.filter((q) => q.status === 'pending').length,
      latestDigest: s.digests[0] ?? null,
    };
  },

  async listCampaigns(): Promise<CampaignSummary[]> {
    const now = today();
    return Promise.all(
      DEMO_CAMPAIGNS.map(async (c) => {
        const status = (await state().meta.listCampaigns()).find((x) => x.id === c.metaId)?.status ?? c.status;
        return {
          metaId: c.metaId, name: c.name, objective: c.objective, status,
          isProtected: c.isProtected, dailyBudgetCents: c.dailyBudgetCents,
          metrics: windowWithDelta(byEntity('campaign', c.metaId), '7d', now),
          spark: spark('campaign', c.metaId),
        };
      }),
    );
  },

  async getCampaignDetail(metaId): Promise<CampaignDetail | null> {
    const c = DEMO_CAMPAIGNS.find((x) => x.metaId === metaId);
    if (!c) return null;
    const now = today();
    const [campaign] = (await this.listCampaigns()).filter((x) => x.metaId === metaId);
    const liveAdSets = await state().meta.listAdSets();
    const liveAds = await state().meta.listAds();
    return {
      campaign,
      adSets: c.adSets.map((s) => ({
        metaId: s.metaId, campaignMetaId: c.metaId, name: s.name,
        status: liveAdSets.find((x) => x.id === s.metaId)?.status ?? s.status,
        dailyBudgetCents: s.dailyBudgetCents,
        metrics: windowWithDelta(byEntity('ad_set', s.metaId), '7d', now),
      })),
      ads: c.adSets.flatMap((s) =>
        s.ads.map((a) => ({
          metaId: a.metaId, adSetMetaId: s.metaId, name: a.name,
          status: liveAds.find((x) => x.id === a.metaId)?.status ?? a.status,
          metrics: windowWithDelta(byEntity('ad', a.metaId), '7d', now),
        })),
      ),
      trend: dailySeries(byEntity('campaign', metaId), 30, now),
    };
  },

  async listQueue(): Promise<QueueItem[]> {
    return state().queue.map((q) => ({
      ...q,
      targetSpark:
        q.targetLevel && q.targetMetaId ? spark(q.targetLevel, q.targetMetaId) : undefined,
    }));
  },

  async reviewAction(id, decision, note): Promise<ReviewResult> {
    const s = state();
    const item = s.queue.find((q) => q.id === id);
    if (!item) return { ok: false, status: 'pending', error: 'Not found' };
    if (item.status !== 'pending') return { ok: false, status: item.status, error: 'Already reviewed' };

    if (decision === 'reject') {
      item.status = 'rejected';
      item.reviewNote = note ?? null;
      return { ok: true, status: 'rejected' };
    }

    const { budgetCents, isProtected } = item.targetMetaId
      ? findBudget(item.targetMetaId)
      : { budgetCents: null, isProtected: false };

    const proposedBudgetCents = resolveProposedBudgetCents({
      type: item.type, targetMetaId: item.targetMetaId, targetName: item.targetName,
      proposedChange: item.proposedChange, currentBudgetCents: budgetCents,
    });

    const rails = checkRails({
      actionType: item.type,
      targetLevel: item.targetLevel,
      targetIsProtected: isProtected,
      currentBudgetCents: budgetCents,
      proposedBudgetCents,
      increasePctLast24h: 0,
      accountDailyBudgetCeilingCents: s.account.dailyBudgetCeilingCents,
    });
    if (!rails.allowed) {
      item.status = 'failed';
      item.reviewNote = `Safety rails: ${rails.violations.join(' ')}`;
      return { ok: false, status: 'failed', error: rails.violations.join(' ') };
    }

    const result = await executeAction(s.meta, {
      type: item.type, targetMetaId: item.targetMetaId, targetName: item.targetName,
      proposedChange: item.proposedChange, currentBudgetCents: budgetCents,
    });

    item.status = result.success ? 'executed' : 'failed';
    item.reviewNote = note ?? null;
    s.executed.unshift({
      id: `x-${Math.random().toString(36).slice(2, 8)}`,
      actionQueueId: item.id,
      type: item.type,
      targetName: item.targetName,
      beforeState: item.currentState ?? {},
      afterState: result.afterState,
      success: result.success,
      error: result.error,
      executedAt: new Date().toISOString(),
    });
    return { ok: result.success, status: item.status, error: result.error ?? undefined };
  },

  async listExecuted() {
    return state().executed;
  },

  async listRules() {
    return state().rules;
  },

  async upsertRule(rule) {
    const s = state();
    if (rule.id) {
      const i = s.rules.findIndex((r) => r.id === rule.id);
      if (i >= 0) {
        s.rules[i] = { ...(rule as Rule) };
        return s.rules[i];
      }
    }
    const created: Rule = { ...(rule as Rule), id: `r-${Math.random().toString(36).slice(2, 8)}` };
    s.rules.push(created);
    return created;
  },

  async deleteRule(id) {
    const s = state();
    s.rules = s.rules.filter((r) => r.id !== id);
  },

  async listNotes() {
    return state().notes;
  },

  async addNote(content) {
    const note: StrategyNote = {
      id: `n-${Math.random().toString(36).slice(2, 8)}`,
      content,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    state().notes.unshift(note);
    return note;
  },

  async setNoteActive(id, active) {
    const n = state().notes.find((x) => x.id === id);
    if (n) n.isActive = active;
  },

  async listDigests() {
    return state().digests;
  },

  async listAnalysisRuns() {
    return state().runs;
  },

  async updateSettings(patch) {
    const s = state();
    if (patch.targetRoas != null) s.account.targetRoas = patch.targetRoas;
    if (patch.dailyBudgetCeilingCents != null) s.account.dailyBudgetCeilingCents = patch.dailyBudgetCeilingCents;
  },
};
