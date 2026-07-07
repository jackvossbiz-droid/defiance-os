import type { ActionType, Window } from './config';

// ── Metrics ──────────────────────────────────────────────────────────────────

export interface DailyMetric {
  level: 'account' | 'campaign' | 'ad_set' | 'ad';
  entityMetaId: string; // '' at account level
  date: string; // YYYY-MM-DD
  spendCents: number;
  impressions: number;
  clicks: number;
  purchases: number;
  purchaseValueCents: number;
  frequency: number | null;
}

/** Aggregated over a window, with derived rates. */
export interface WindowMetrics {
  spendCents: number;
  impressions: number;
  clicks: number;
  purchases: number;
  purchaseValueCents: number;
  ctr: number | null; // clicks / impressions
  cpcCents: number | null;
  cpmCents: number | null;
  roas: number | null; // purchase value / spend
  frequency: number | null; // avg of non-null dailies
}

export interface WindowWithDelta extends WindowMetrics {
  /** Fractional change vs the previous period of equal length, per metric. */
  deltas: { spend: number | null; roas: number | null; purchases: number | null; ctr: number | null };
}

// ── Entities ─────────────────────────────────────────────────────────────────

export interface AccountSettings {
  metaAccountId: string;
  name: string;
  currency: string;
  targetRoas: number;
  dailyBudgetCeilingCents: number;
  timezone: string;
}

export interface CampaignSummary {
  metaId: string;
  name: string;
  objective: string | null;
  status: string;
  isProtected: boolean;
  dailyBudgetCents: number | null;
  metrics: WindowWithDelta; // 7d by default
  spark: { date: string; spendCents: number; roas: number | null }[]; // last 7 days
}

export interface AdSetSummary {
  metaId: string;
  campaignMetaId: string;
  name: string;
  status: string;
  dailyBudgetCents: number | null;
  metrics: WindowWithDelta;
}

export interface AdSummary {
  metaId: string;
  adSetMetaId: string;
  name: string;
  status: string;
  metrics: WindowWithDelta;
}

export interface CampaignDetail {
  campaign: CampaignSummary;
  adSets: AdSetSummary[];
  ads: AdSummary[];
  trend: { date: string; spendCents: number; roas: number | null; purchases: number }[];
}

export interface OverviewData {
  account: AccountSettings;
  windows: Record<'today' | '7d' | '30d', WindowWithDelta>;
  trend: { date: string; spendCents: number; roas: number | null; purchases: number }[]; // 30d
  pendingActions: number;
  latestDigest: Digest | null;
}

// ── Queue / actions ──────────────────────────────────────────────────────────

export interface QueueItem {
  id: string;
  source: 'ai' | 'rule';
  ruleName?: string | null;
  type: ActionType;
  targetLevel: 'campaign' | 'ad_set' | 'ad' | null;
  targetMetaId: string | null;
  targetName: string | null;
  currentState: Record<string, unknown> | null;
  proposedChange: Record<string, unknown> | null;
  reasoning: string | null;
  confidence: 'high' | 'medium' | 'low' | null;
  estimatedImpact: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'executed' | 'failed' | 'expired';
  reviewNote: string | null;
  createdAt: string;
  /** 7d daily series for the target, for the inline mini-chart. */
  targetSpark?: { date: string; spendCents: number; roas: number | null }[];
}

export interface ExecutedAction {
  id: string;
  actionQueueId: string;
  type: ActionType;
  targetName: string | null;
  beforeState: Record<string, unknown>;
  afterState: Record<string, unknown> | null;
  success: boolean;
  error: string | null;
  executedAt: string;
}

// ── Rules ────────────────────────────────────────────────────────────────────

export interface Rule {
  id: string;
  name: string;
  isEnabled: boolean;
  level: 'campaign' | 'ad_set' | 'ad';
  metric: string;
  window: Window;
  operator: 'gt' | 'lt' | 'gte' | 'lte';
  threshold: number;
  actionType: ActionType;
  actionParams: Record<string, unknown> | null;
  autopilot: boolean;
  cooldownHours: number;
}

// ── Misc ─────────────────────────────────────────────────────────────────────

export interface StrategyNote {
  id: string;
  content: string;
  isActive: boolean;
  createdAt: string;
}

export interface Digest {
  id: string;
  date: string;
  contentMd: string;
  emailSent: boolean;
  createdAt: string;
}

export interface AnalysisRunInfo {
  id: string;
  trigger: 'cron' | 'manual';
  status: 'running' | 'succeeded' | 'failed';
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
  proposalCount?: number;
}
