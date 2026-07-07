/**
 * The AI analysis engine: assemble a structured performance report from
 * normalized tables, send it to Claude, defensively parse the returned action
 * list, and write proposals to action_queue. A failed AI run marks the
 * analysis_runs row failed and never throws past runAnalysis — the cron and
 * the queue stay intact.
 */
import Anthropic from '@anthropic-ai/sdk';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ANTHROPIC_MODEL, WINDOWS } from '../config';
import { windowWithDelta } from '../metrics/windows';
import type { DailyMetric } from '../types';
import { ANALYST_SYSTEM_PROMPT } from './prompts';
import { parseProposedActions, type ProposedAction } from './schemas';

export interface ReportEntity {
  meta_id: string;
  name: string;
  status: string;
  level: 'campaign' | 'ad_set' | 'ad';
  parent_meta_id: string | null;
  daily_budget: string | null;
  is_protected?: boolean;
  windows: Record<string, Record<string, number | string | null>>;
}

export interface PerformanceReport {
  generated_at: string;
  account: {
    meta_account_id: string;
    currency: string;
    target_roas: number;
    daily_budget_ceiling: string;
  };
  strategy_notes: string[];
  rejected_proposal_feedback: { proposal: string; note: string }[];
  entities: ReportEntity[];
  account_windows: Record<string, Record<string, number | string | null>>;
}

const dollars = (cents: number | null | undefined) =>
  cents == null ? null : `$${(cents / 100).toFixed(2)}`;

export function buildWindowSummary(rows: DailyMetric[], today: Date) {
  const out: Record<string, Record<string, number | string | null>> = {};
  for (const w of WINDOWS) {
    const m = windowWithDelta(rows, w, today);
    out[w] = {
      spend: dollars(m.spendCents),
      impressions: m.impressions,
      clicks: m.clicks,
      ctr: m.ctr != null ? Number((m.ctr * 100).toFixed(2)) : null,
      cpc: dollars(m.cpcCents),
      cpm: dollars(m.cpmCents),
      purchases: m.purchases,
      purchase_value: dollars(m.purchaseValueCents),
      roas: m.roas != null ? Number(m.roas.toFixed(2)) : null,
      frequency: m.frequency != null ? Number(m.frequency.toFixed(2)) : null,
    };
  }
  return out;
}

export interface AnalysisDeps {
  db: SupabaseClient;
  accountId: string; // internal uuid
  trigger: 'cron' | 'manual';
  today?: Date;
}

export interface AnalysisOutcome {
  runId: string;
  status: 'succeeded' | 'failed';
  proposalCount: number;
  error?: string;
}

export async function runAnalysis({ db, accountId, trigger, today = new Date() }: AnalysisDeps): Promise<AnalysisOutcome> {
  const { data: run, error: runErr } = await db
    .from('analysis_runs')
    .insert({ account_id: accountId, trigger, status: 'running' })
    .select('id')
    .single();
  if (runErr) throw runErr; // can't even record the run — let the route report 500
  const runId = run.id as string;

  try {
    const report = await assembleReport(db, accountId, today);

    await db.from('analysis_runs').update({ report_input: report }).eq('id', runId);

    const anthropic = new Anthropic();
    const started = Date.now();
    let response: Anthropic.Message;
    try {
      response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 8192,
        thinking: { type: 'adaptive' },
        system: ANALYST_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: JSON.stringify(report) }],
      });
      await logApi(db, accountId, 'anthropic', 'messages:analysis', 200, Date.now() - started, null);
    } catch (err) {
      await logApi(db, accountId, 'anthropic', 'messages:analysis', apiStatus(err), Date.now() - started, String(err).slice(0, 1000));
      throw err;
    }

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    const { actions, errors } = parseProposedActions(text);

    await db
      .from('analysis_runs')
      .update({
        raw_response: text,
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
      })
      .eq('id', runId);

    if (actions.length === 0 && errors.length > 0) {
      throw new Error(`No valid actions parsed. ${errors.join(' | ')}`);
    }

    const queueRows = actions
      .filter((a) => a.type !== 'no_action' || actions.length === 1) // keep a lone no_action as the record
      .map((a) => toQueueRow(a, accountId, runId));

    if (queueRows.length > 0) {
      const { error: qErr } = await db.from('action_queue').insert(queueRows);
      if (qErr) throw qErr;
    }

    await db
      .from('analysis_runs')
      .update({ status: 'succeeded', finished_at: new Date().toISOString(), error: errors.length ? `partial: ${errors.join(' | ')}` : null })
      .eq('id', runId);

    return { runId, status: 'succeeded', proposalCount: queueRows.length };
  } catch (err) {
    const message = String((err as Error)?.message ?? err).slice(0, 2000);
    await db
      .from('analysis_runs')
      .update({ status: 'failed', error: message, finished_at: new Date().toISOString() })
      .eq('id', runId);
    return { runId, status: 'failed', proposalCount: 0, error: message };
  }
}

function toQueueRow(a: ProposedAction, accountId: string, runId: string) {
  return {
    account_id: accountId,
    analysis_run_id: runId,
    source: 'ai' as const,
    type: a.type,
    target_level: a.target_level ?? null,
    target_meta_id: a.target_id ?? null,
    target_name: a.target_name ?? null,
    current_state: a.current_state ?? null,
    proposed_change: a.proposed_change ?? null,
    reasoning: a.reasoning,
    confidence: a.confidence,
    estimated_impact: a.estimated_impact ?? null,
    status: 'pending' as const,
  };
}

export async function assembleReport(db: SupabaseClient, accountId: string, today: Date): Promise<PerformanceReport> {
  const [{ data: account }, { data: notes }, { data: rejected }, { data: campaigns }, { data: adSets }, { data: ads }, { data: metrics }] =
    await Promise.all([
      db.from('accounts').select('*').eq('id', accountId).single(),
      db.from('strategy_notes').select('content').eq('account_id', accountId).eq('is_active', true),
      db
        .from('action_queue')
        .select('type, target_name, review_note')
        .eq('account_id', accountId)
        .eq('status', 'rejected')
        .not('review_note', 'is', null)
        .order('reviewed_at', { ascending: false })
        .limit(10),
      db.from('campaigns').select('*').eq('account_id', accountId),
      db.from('ad_sets').select('*, campaigns!inner(meta_id, is_protected)').eq('account_id', accountId),
      db.from('ads').select('*, ad_sets!inner(meta_id, campaigns!inner(meta_id, is_protected))').eq('account_id', accountId),
      db
        .from('daily_metrics')
        .select('*')
        .eq('account_id', accountId)
        .gte('date', dateNDaysAgo(today, 60)),
    ]);

  if (!account) throw new Error('Account not found');

  const toDaily = (r: any): DailyMetric => ({
    level: r.level,
    entityMetaId: r.entity_meta_id,
    date: r.date,
    spendCents: r.spend_cents,
    impressions: r.impressions,
    clicks: r.clicks,
    purchases: r.purchases,
    purchaseValueCents: r.purchase_value_cents,
    frequency: r.frequency,
  });
  const daily = (metrics ?? []).map(toDaily);
  const byEntity = (level: string, metaId: string) =>
    daily.filter((m) => m.level === level && m.entityMetaId === metaId);

  const entities: ReportEntity[] = [];
  for (const c of campaigns ?? []) {
    entities.push({
      meta_id: c.meta_id, name: c.name, status: c.status, level: 'campaign',
      parent_meta_id: null, daily_budget: dollars(c.daily_budget_cents),
      is_protected: c.is_protected,
      windows: buildWindowSummary(byEntity('campaign', c.meta_id), today),
    });
  }
  for (const s of adSets ?? []) {
    entities.push({
      meta_id: s.meta_id, name: s.name, status: s.status, level: 'ad_set',
      parent_meta_id: s.campaigns.meta_id, daily_budget: dollars(s.daily_budget_cents),
      is_protected: s.campaigns.is_protected,
      windows: buildWindowSummary(byEntity('ad_set', s.meta_id), today),
    });
  }
  for (const a of ads ?? []) {
    entities.push({
      meta_id: a.meta_id, name: a.name, status: a.status, level: 'ad',
      parent_meta_id: a.ad_sets.meta_id, daily_budget: null,
      is_protected: a.ad_sets.campaigns.is_protected,
      windows: buildWindowSummary(byEntity('ad', a.meta_id), today),
    });
  }

  return {
    generated_at: new Date().toISOString(),
    account: {
      meta_account_id: account.meta_account_id,
      currency: account.currency,
      target_roas: Number(account.target_roas),
      daily_budget_ceiling: dollars(account.daily_budget_ceiling_cents)!,
    },
    strategy_notes: (notes ?? []).map((n) => n.content),
    rejected_proposal_feedback: (rejected ?? []).map((r) => ({
      proposal: `${r.type} → ${r.target_name ?? 'unknown target'}`,
      note: r.review_note!,
    })),
    entities,
    account_windows: buildWindowSummary(byEntity('account', ''), today),
  };
}

function dateNDaysAgo(today: Date, n: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

async function logApi(
  db: SupabaseClient,
  accountId: string,
  provider: string,
  endpoint: string,
  status: number | null,
  durationMs: number,
  error: string | null,
) {
  try {
    await db.from('api_log').insert({
      account_id: accountId, provider, endpoint, method: 'POST',
      status, duration_ms: durationMs, error,
    });
  } catch {
    // logging must never break the run
  }
}

function apiStatus(err: unknown): number | null {
  return err instanceof Anthropic.APIError ? (err.status ?? null) : null;
}
