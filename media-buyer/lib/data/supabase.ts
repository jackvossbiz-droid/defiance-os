/**
 * Supabase-backed data source (production mode). v1 is single-tenant: the one
 * row in `accounts` is the managed account. Reads map normalized tables into
 * the domain types; the review path runs safety rails, executes via the real
 * Meta client, and writes executed_actions.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { serviceClient } from '../db/server';
import { executeAction, resolveProposedBudgetCents } from '../meta/actions';
import { MetaClient, type ApiLogger } from '../meta/client';
import { dailySeries, windowWithDelta } from '../metrics/windows';
import { checkRails } from '../safety/rails';
import type {
  AccountSettings, AnalysisRunInfo, CampaignDetail, CampaignSummary, DailyMetric,
  Digest, ExecutedAction, OverviewData, QueueItem, Rule, StrategyNote,
} from '../types';
import type { DataSource, ReviewResult } from './source';

interface AccountRow {
  id: string;
  meta_account_id: string;
  name: string;
  currency: string;
  target_roas: number;
  daily_budget_ceiling_cents: number;
  timezone: string;
}

async function primaryAccount(db: SupabaseClient): Promise<AccountRow> {
  const { data, error } = await db.from('accounts').select('*').order('created_at').limit(1).single();
  if (error || !data) throw new Error('No account configured — run the seed script or insert an accounts row.');
  return data as AccountRow;
}

function toSettings(a: AccountRow): AccountSettings {
  return {
    metaAccountId: a.meta_account_id,
    name: a.name,
    currency: a.currency,
    targetRoas: Number(a.target_roas),
    dailyBudgetCeilingCents: a.daily_budget_ceiling_cents,
    timezone: a.timezone,
  };
}

const toDaily = (r: any): DailyMetric => ({
  level: r.level, entityMetaId: r.entity_meta_id, date: r.date,
  spendCents: r.spend_cents, impressions: r.impressions, clicks: r.clicks,
  purchases: r.purchases, purchaseValueCents: r.purchase_value_cents,
  frequency: r.frequency == null ? null : Number(r.frequency),
});

async function loadDaily(db: SupabaseClient, accountId: string, level?: string, metaId?: string): Promise<DailyMetric[]> {
  let q = db.from('daily_metrics').select('*').eq('account_id', accountId)
    .gte('date', isoDaysAgo(60));
  if (level) q = q.eq('level', level);
  if (metaId !== undefined) q = q.eq('entity_meta_id', metaId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map(toDaily);
}

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function apiLogger(db: SupabaseClient, accountId: string): ApiLogger {
  return async (entry) => {
    try {
      await db.from('api_log').insert({
        account_id: accountId, provider: entry.provider, endpoint: entry.endpoint,
        method: entry.method, status: entry.status, duration_ms: entry.durationMs,
        error: entry.error, retry_count: entry.retryCount,
      });
    } catch {
      /* logging never breaks a request */
    }
  };
}

const mapQueueRow = (q: any): QueueItem => ({
  id: q.id, source: q.source, ruleName: q.rules?.name ?? null, type: q.type,
  targetLevel: q.target_level, targetMetaId: q.target_meta_id, targetName: q.target_name,
  currentState: q.current_state, proposedChange: q.proposed_change,
  reasoning: q.reasoning, confidence: q.confidence, estimatedImpact: q.estimated_impact,
  status: q.status, reviewNote: q.review_note, createdAt: q.created_at,
});

export const supabaseSource: DataSource = {
  async getAccount() {
    return toSettings(await primaryAccount(serviceClient()));
  },

  async getOverview(): Promise<OverviewData> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const now = new Date();
    const [acctDaily, { count: pending }, { data: digest }] = await Promise.all([
      loadDaily(db, account.id, 'account', ''),
      db.from('action_queue').select('id', { count: 'exact', head: true })
        .eq('account_id', account.id).eq('status', 'pending'),
      db.from('digests').select('*').eq('account_id', account.id)
        .order('date', { ascending: false }).limit(1).maybeSingle(),
    ]);
    return {
      account: toSettings(account),
      windows: {
        today: windowWithDelta(acctDaily, 'today', now),
        '7d': windowWithDelta(acctDaily, '7d', now),
        '30d': windowWithDelta(acctDaily, '30d', now),
      },
      trend: dailySeries(acctDaily, 30, now),
      pendingActions: pending ?? 0,
      latestDigest: digest
        ? { id: digest.id, date: digest.date, contentMd: digest.content_md, emailSent: digest.email_sent, createdAt: digest.created_at }
        : null,
    };
  },

  async listCampaigns(): Promise<CampaignSummary[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const now = new Date();
    const [{ data: campaigns }, daily] = await Promise.all([
      db.from('campaigns').select('*').eq('account_id', account.id).order('name'),
      loadDaily(db, account.id, 'campaign'),
    ]);
    return (campaigns ?? []).map((c) => {
      const rows = daily.filter((m) => m.entityMetaId === c.meta_id);
      return {
        metaId: c.meta_id, name: c.name, objective: c.objective, status: c.status,
        isProtected: c.is_protected, dailyBudgetCents: c.daily_budget_cents,
        metrics: windowWithDelta(rows, '7d', now),
        spark: dailySeries(rows, 7, now).map((d) => ({ date: d.date, spendCents: d.spendCents, roas: d.roas })),
      };
    });
  },

  async getCampaignDetail(metaId): Promise<CampaignDetail | null> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const now = new Date();
    const { data: c } = await db.from('campaigns').select('*')
      .eq('account_id', account.id).eq('meta_id', metaId).maybeSingle();
    if (!c) return null;

    const [{ data: adSets }, campaignDaily] = await Promise.all([
      db.from('ad_sets').select('*').eq('account_id', account.id).eq('campaign_id', c.id).order('name'),
      loadDaily(db, account.id, 'campaign', metaId),
    ]);
    const adSetIds = (adSets ?? []).map((s) => s.id);
    const { data: ads } = adSetIds.length
      ? await db.from('ads').select('*, ad_sets!inner(meta_id)').in('ad_set_id', adSetIds).order('name')
      : { data: [] as any[] };

    const [adSetDaily, adDaily] = await Promise.all([
      loadDaily(db, account.id, 'ad_set'),
      loadDaily(db, account.id, 'ad'),
    ]);

    return {
      campaign: {
        metaId: c.meta_id, name: c.name, objective: c.objective, status: c.status,
        isProtected: c.is_protected, dailyBudgetCents: c.daily_budget_cents,
        metrics: windowWithDelta(campaignDaily, '7d', now),
        spark: dailySeries(campaignDaily, 7, now).map((d) => ({ date: d.date, spendCents: d.spendCents, roas: d.roas })),
      },
      adSets: (adSets ?? []).map((s) => ({
        metaId: s.meta_id, campaignMetaId: metaId, name: s.name, status: s.status,
        dailyBudgetCents: s.daily_budget_cents,
        metrics: windowWithDelta(adSetDaily.filter((m) => m.entityMetaId === s.meta_id), '7d', now),
      })),
      ads: (ads ?? []).map((a) => ({
        metaId: a.meta_id, adSetMetaId: a.ad_sets.meta_id, name: a.name, status: a.status,
        metrics: windowWithDelta(adDaily.filter((m) => m.entityMetaId === a.meta_id), '7d', now),
      })),
      trend: dailySeries(campaignDaily, 30, now),
    };
  },

  async listQueue(): Promise<QueueItem[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data, error } = await db
      .from('action_queue')
      .select('*, rules(name)')
      .eq('account_id', account.id)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;

    const items = (data ?? []).map(mapQueueRow);
    // Attach 7d sparklines for pending items' targets.
    const pendingTargets = items.filter((i) => i.status === 'pending' && i.targetLevel && i.targetMetaId);
    if (pendingTargets.length) {
      const now = new Date();
      const daily = await loadDaily(db, account.id);
      for (const item of pendingTargets) {
        const rows = daily.filter(
          (m) => m.level === item.targetLevel && m.entityMetaId === item.targetMetaId,
        );
        item.targetSpark = dailySeries(rows, 7, now).map((d) => ({
          date: d.date, spendCents: d.spendCents, roas: d.roas,
        }));
      }
    }
    return items;
  },

  async reviewAction(id, decision, note): Promise<ReviewResult> {
    const db = serviceClient();
    const account = await primaryAccount(db);

    const { data: item, error } = await db.from('action_queue').select('*')
      .eq('id', id).eq('account_id', account.id).single();
    if (error || !item) return { ok: false, status: 'pending', error: 'Not found' };
    if (item.status !== 'pending') return { ok: false, status: item.status, error: 'Already reviewed' };

    const stamp = { reviewed_at: new Date().toISOString(), review_note: note ?? null };

    if (decision === 'reject') {
      await db.from('action_queue').update({ status: 'rejected', ...stamp }).eq('id', id);
      return { ok: true, status: 'rejected' };
    }

    // Resolve target budget + protection.
    let currentBudgetCents: number | null = null;
    let isProtected = false;
    if (item.target_meta_id) {
      if (item.target_level === 'campaign') {
        const { data } = await db.from('campaigns').select('daily_budget_cents, is_protected')
          .eq('account_id', account.id).eq('meta_id', item.target_meta_id).maybeSingle();
        currentBudgetCents = data?.daily_budget_cents ?? null;
        isProtected = data?.is_protected ?? false;
      } else if (item.target_level === 'ad_set') {
        const { data } = await db.from('ad_sets').select('daily_budget_cents, campaigns!inner(is_protected)')
          .eq('account_id', account.id).eq('meta_id', item.target_meta_id).maybeSingle();
        currentBudgetCents = data?.daily_budget_cents ?? null;
        isProtected = (data as any)?.campaigns?.is_protected ?? false;
      } else if (item.target_level === 'ad') {
        const { data } = await db.from('ads').select('ad_sets!inner(campaigns!inner(is_protected))')
          .eq('account_id', account.id).eq('meta_id', item.target_meta_id).maybeSingle();
        isProtected = (data as any)?.ad_sets?.campaigns?.is_protected ?? false;
      }
    }

    // Cumulative budget increases for this entity in the last 24h.
    let increasePctLast24h = 0;
    if (item.type === 'increase_budget' && item.target_meta_id) {
      const { data: recent } = await db
        .from('executed_actions')
        .select('before_state, after_state, action_queue!inner(target_meta_id, type)')
        .eq('account_id', account.id)
        .eq('success', true)
        .gte('executed_at', new Date(Date.now() - 86_400_000).toISOString());
      for (const r of recent ?? []) {
        const aq = (r as any).action_queue;
        if (aq?.target_meta_id !== item.target_meta_id || aq?.type !== 'increase_budget') continue;
        const before = Number((r.before_state as any)?.daily_budget_cents);
        const after = Number((r.after_state as any)?.daily_budget_cents);
        if (before > 0 && after > before) increasePctLast24h += ((after - before) / before) * 100;
      }
    }

    const proposedBudgetCents = resolveProposedBudgetCents({
      type: item.type, targetMetaId: item.target_meta_id, targetName: item.target_name,
      proposedChange: item.proposed_change, currentBudgetCents,
    });

    // Projected account-wide daily budget if this increase is applied.
    let projectedAccountDailyBudgetCents: number | undefined;
    if (item.type === 'increase_budget' && proposedBudgetCents != null && currentBudgetCents != null) {
      const [{ data: cs }, { data: ss }] = await Promise.all([
        db.from('campaigns').select('daily_budget_cents').eq('account_id', account.id).eq('status', 'ACTIVE'),
        db.from('ad_sets').select('daily_budget_cents').eq('account_id', account.id).eq('status', 'ACTIVE'),
      ]);
      const total =
        (cs ?? []).reduce((a, r) => a + (r.daily_budget_cents ?? 0), 0) +
        (ss ?? []).reduce((a, r) => a + (r.daily_budget_cents ?? 0), 0);
      projectedAccountDailyBudgetCents = total - currentBudgetCents + proposedBudgetCents;
    }

    const rails = checkRails({
      actionType: item.type,
      targetLevel: item.target_level,
      targetIsProtected: isProtected,
      currentBudgetCents,
      proposedBudgetCents,
      increasePctLast24h,
      projectedAccountDailyBudgetCents,
      accountDailyBudgetCeilingCents: account.daily_budget_ceiling_cents,
    });
    if (!rails.allowed) {
      await db.from('action_queue')
        .update({ status: 'failed', ...stamp, review_note: `Safety rails: ${rails.violations.join(' ')}` })
        .eq('id', id);
      return { ok: false, status: 'failed', error: rails.violations.join(' ') };
    }

    const meta = await MetaClient.create(account.meta_account_id, apiLogger(db, account.id));
    const result = await executeAction(meta, {
      type: item.type, targetMetaId: item.target_meta_id, targetName: item.target_name,
      proposedChange: item.proposed_change, currentBudgetCents,
    });

    const beforeState = {
      ...(item.current_state ?? {}),
      ...(currentBudgetCents != null ? { daily_budget_cents: currentBudgetCents } : {}),
    };

    await db.from('executed_actions').insert({
      account_id: account.id,
      action_queue_id: item.id,
      before_state: beforeState,
      after_state: result.afterState,
      meta_response: result.metaResponse,
      success: result.success,
      error: result.error,
    });
    await db.from('action_queue')
      .update({ status: result.success ? 'executed' : 'failed', ...stamp })
      .eq('id', id);

    return { ok: result.success, status: result.success ? 'executed' : 'failed', error: result.error ?? undefined };
  },

  async listExecuted(): Promise<ExecutedAction[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data } = await db
      .from('executed_actions')
      .select('*, action_queue:action_queue_id (type, target_name)')
      .eq('account_id', account.id)
      .order('executed_at', { ascending: false })
      .limit(50);
    return (data ?? []).map((r: any) => ({
      id: r.id, actionQueueId: r.action_queue_id,
      type: r.action_queue?.type ?? 'no_action',
      targetName: r.action_queue?.target_name ?? null,
      beforeState: r.before_state, afterState: r.after_state,
      success: r.success, error: r.error, executedAt: r.executed_at,
    }));
  },

  async listRules(): Promise<Rule[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data } = await db.from('rules').select('*').eq('account_id', account.id).order('created_at');
    return (data ?? []).map((r) => ({
      id: r.id, name: r.name, isEnabled: r.is_enabled, level: r.level, metric: r.metric,
      window: r.window, operator: r.operator, threshold: Number(r.threshold),
      actionType: r.action_type, actionParams: r.action_params,
      autopilot: r.autopilot, cooldownHours: r.cooldown_hours,
    }));
  },

  async upsertRule(rule): Promise<Rule> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const row = {
      account_id: account.id, name: rule.name, is_enabled: rule.isEnabled,
      level: rule.level, metric: rule.metric, window: rule.window,
      operator: rule.operator, threshold: rule.threshold, action_type: rule.actionType,
      action_params: rule.actionParams, autopilot: rule.autopilot, cooldown_hours: rule.cooldownHours,
    };
    const query = rule.id
      ? db.from('rules').update(row).eq('id', rule.id).select('*').single()
      : db.from('rules').insert(row).select('*').single();
    const { data, error } = await query;
    if (error) throw error;
    return {
      id: data.id, name: data.name, isEnabled: data.is_enabled, level: data.level,
      metric: data.metric, window: data.window, operator: data.operator,
      threshold: Number(data.threshold), actionType: data.action_type,
      actionParams: data.action_params, autopilot: data.autopilot, cooldownHours: data.cooldown_hours,
    };
  },

  async deleteRule(id): Promise<void> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    await db.from('rules').delete().eq('id', id).eq('account_id', account.id);
  },

  async listNotes(): Promise<StrategyNote[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data } = await db.from('strategy_notes').select('*')
      .eq('account_id', account.id).order('created_at', { ascending: false });
    return (data ?? []).map((n) => ({
      id: n.id, content: n.content, isActive: n.is_active, createdAt: n.created_at,
    }));
  },

  async addNote(content): Promise<StrategyNote> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data, error } = await db.from('strategy_notes')
      .insert({ account_id: account.id, content }).select('*').single();
    if (error) throw error;
    return { id: data.id, content: data.content, isActive: data.is_active, createdAt: data.created_at };
  },

  async setNoteActive(id, active): Promise<void> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    await db.from('strategy_notes').update({ is_active: active })
      .eq('id', id).eq('account_id', account.id);
  },

  async listDigests(): Promise<Digest[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data } = await db.from('digests').select('*')
      .eq('account_id', account.id).order('date', { ascending: false }).limit(30);
    return (data ?? []).map((d) => ({
      id: d.id, date: d.date, contentMd: d.content_md, emailSent: d.email_sent, createdAt: d.created_at,
    }));
  },

  async listAnalysisRuns(): Promise<AnalysisRunInfo[]> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const { data } = await db.from('analysis_runs').select('*')
      .eq('account_id', account.id).order('started_at', { ascending: false }).limit(20);
    return (data ?? []).map((r) => ({
      id: r.id, trigger: r.trigger, status: r.status, error: r.error,
      startedAt: r.started_at, finishedAt: r.finished_at,
    }));
  },

  async updateSettings(patch): Promise<void> {
    const db = serviceClient();
    const account = await primaryAccount(db);
    const row: Record<string, unknown> = {};
    if (patch.targetRoas != null) row.target_roas = patch.targetRoas;
    if (patch.dailyBudgetCeilingCents != null) row.daily_budget_ceiling_cents = patch.dailyBudgetCeilingCents;
    if (Object.keys(row).length) await db.from('accounts').update(row).eq('id', account.id);
  },
};
