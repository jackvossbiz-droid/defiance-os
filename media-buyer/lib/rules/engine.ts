/**
 * Deterministic rules engine. Runs in the same cron BEFORE the AI pass; rule
 * proposals land in the same action_queue, tagged source='rule'. A rule fires
 * when: metric over window crosses threshold, the target isn't protected, and
 * the rule hasn't fired for that target within its cooldown.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Window } from '../config';
import { metricValue, windowWithDelta } from '../metrics/windows';
import type { DailyMetric, Rule } from '../types';

export interface RuleTarget {
  metaId: string;
  name: string;
  level: 'campaign' | 'ad_set' | 'ad';
  status: string;
  isProtected: boolean;
  dailyBudgetCents: number | null;
  daily: DailyMetric[];
}

export interface RuleProposal {
  ruleId: string;
  ruleName: string;
  autopilot: boolean;
  type: Rule['actionType'];
  targetLevel: RuleTarget['level'];
  targetMetaId: string;
  targetName: string;
  currentState: Record<string, unknown>;
  proposedChange: Record<string, unknown>;
  reasoning: string;
}

const OPS: Record<Rule['operator'], (a: number, b: number) => boolean> = {
  gt: (a, b) => a > b,
  lt: (a, b) => a < b,
  gte: (a, b) => a >= b,
  lte: (a, b) => a <= b,
};

export function evaluateRules(
  rules: Rule[],
  targets: RuleTarget[],
  today: Date,
  recentlyFired: (ruleId: string, targetMetaId: string, cooldownHours: number) => boolean,
): RuleProposal[] {
  const proposals: RuleProposal[] = [];

  for (const rule of rules) {
    if (!rule.isEnabled) continue;
    for (const target of targets) {
      if (target.level !== rule.level) continue;
      if (target.isProtected) continue;
      if (target.status !== 'ACTIVE') continue;
      if (recentlyFired(rule.id, target.metaId, rule.cooldownHours)) continue;

      const window = windowWithDelta(target.daily, rule.window as Window, today);
      const value = metricValue(window, rule.metric);
      if (value == null || !OPS[rule.operator](value, rule.threshold)) continue;

      // Optional refinement: "spend with zero purchases" style rules.
      if (rule.actionParams?.require_zero_purchases && window.purchases > 0) continue;

      const proposedChange = buildChange(rule, target);
      if (!proposedChange) continue;

      proposals.push({
        ruleId: rule.id,
        ruleName: rule.name,
        autopilot: rule.autopilot,
        type: rule.actionType,
        targetLevel: target.level,
        targetMetaId: target.metaId,
        targetName: target.name,
        currentState: {
          [rule.metric]: value,
          window: rule.window,
          spend: `$${(window.spendCents / 100).toFixed(2)}`,
          purchases: window.purchases,
          roas: window.roas != null ? Number(window.roas.toFixed(2)) : null,
        },
        proposedChange,
        reasoning: `Rule triggered: ${rule.metric} over ${rule.window} is ${formatVal(rule.metric, value)} (${rule.operator} ${rule.threshold}).`,
      });
    }
  }
  return proposals;
}

function buildChange(rule: Rule, target: RuleTarget): Record<string, unknown> | null {
  switch (rule.actionType) {
    case 'pause_ad':
    case 'pause_ad_set':
      return { status: 'PAUSED' };
    case 'flag_creative_fatigue':
      return { flag: 'creative_fatigue' };
    case 'increase_budget':
    case 'decrease_budget': {
      const pct = Number(rule.actionParams?.budget_change_pct ?? 0);
      if (!pct || target.dailyBudgetCents == null) return null;
      const next = Math.round(target.dailyBudgetCents * (1 + pct / 100));
      return { daily_budget: `$${(next / 100).toFixed(2)}`, change_pct: pct };
    }
    default:
      // Rules don't produce creative recommendations or duplications.
      return null;
  }
}

function formatVal(metric: string, v: number): string {
  if (metric === 'spend' || metric === 'cpc') return `$${v.toFixed(2)}`;
  if (metric === 'ctr') return `${(v * 100).toFixed(2)}%`;
  return v.toFixed(2);
}

/** Load rule targets (with 30d dailies) from the DB and insert fired proposals. */
export async function runRulesPass(db: SupabaseClient, accountId: string, today = new Date()): Promise<number> {
  const [{ data: ruleRows }, { data: campaigns }, { data: adSets }, { data: ads }, { data: metrics }, { data: recent }] =
    await Promise.all([
      db.from('rules').select('*').eq('account_id', accountId).eq('is_enabled', true),
      db.from('campaigns').select('*').eq('account_id', accountId),
      db.from('ad_sets').select('*, campaigns!inner(meta_id, is_protected)').eq('account_id', accountId),
      db.from('ads').select('*, ad_sets!inner(meta_id, campaigns!inner(is_protected))').eq('account_id', accountId),
      db.from('daily_metrics').select('*').eq('account_id', accountId).gte('date', nDaysAgo(today, 60)),
      db
        .from('action_queue')
        .select('rule_id, target_meta_id, created_at')
        .eq('account_id', accountId)
        .eq('source', 'rule')
        .gte('created_at', new Date(today.getTime() - 14 * 86_400_000).toISOString()),
    ]);

  if (!ruleRows?.length) return 0;

  const rules: Rule[] = ruleRows.map((r) => ({
    id: r.id, name: r.name, isEnabled: r.is_enabled, level: r.level, metric: r.metric,
    window: r.window, operator: r.operator, threshold: Number(r.threshold),
    actionType: r.action_type, actionParams: r.action_params, autopilot: r.autopilot,
    cooldownHours: r.cooldown_hours,
  }));

  const daily = (metrics ?? []).map(
    (r): DailyMetric => ({
      level: r.level, entityMetaId: r.entity_meta_id, date: r.date,
      spendCents: r.spend_cents, impressions: r.impressions, clicks: r.clicks,
      purchases: r.purchases, purchaseValueCents: r.purchase_value_cents, frequency: r.frequency,
    }),
  );
  const byEntity = (level: string, metaId: string) =>
    daily.filter((m) => m.level === level && m.entityMetaId === metaId);

  const targets: RuleTarget[] = [
    ...(campaigns ?? []).map((c): RuleTarget => ({
      metaId: c.meta_id, name: c.name, level: 'campaign', status: c.status,
      isProtected: c.is_protected, dailyBudgetCents: c.daily_budget_cents,
      daily: byEntity('campaign', c.meta_id),
    })),
    ...(adSets ?? []).map((s): RuleTarget => ({
      metaId: s.meta_id, name: s.name, level: 'ad_set', status: s.status,
      isProtected: s.campaigns.is_protected, dailyBudgetCents: s.daily_budget_cents,
      daily: byEntity('ad_set', s.meta_id),
    })),
    ...(ads ?? []).map((a): RuleTarget => ({
      metaId: a.meta_id, name: a.name, level: 'ad', status: a.status,
      isProtected: a.ad_sets.campaigns.is_protected, dailyBudgetCents: null,
      daily: byEntity('ad', a.meta_id),
    })),
  ];

  const fired = new Map<string, number>(); // `${ruleId}:${target}` -> last fired ms
  for (const r of recent ?? []) {
    if (!r.rule_id || !r.target_meta_id) continue;
    const key = `${r.rule_id}:${r.target_meta_id}`;
    fired.set(key, Math.max(fired.get(key) ?? 0, Date.parse(r.created_at)));
  }
  const recentlyFired = (ruleId: string, targetMetaId: string, cooldownHours: number) => {
    const last = fired.get(`${ruleId}:${targetMetaId}`);
    return last != null && today.getTime() - last < cooldownHours * 3_600_000;
  };

  const proposals = evaluateRules(rules, targets, today, recentlyFired);
  if (proposals.length === 0) return 0;

  const { error } = await db.from('action_queue').insert(
    proposals.map((p) => ({
      account_id: accountId,
      source: 'rule',
      rule_id: p.ruleId,
      type: p.type,
      target_level: p.targetLevel,
      target_meta_id: p.targetMetaId,
      target_name: p.targetName,
      current_state: p.currentState,
      proposed_change: p.proposedChange,
      reasoning: p.reasoning,
      confidence: 'high',
      status: 'pending',
    })),
  );
  if (error) throw error;
  return proposals.length;
}

function nDaysAgo(today: Date, n: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
