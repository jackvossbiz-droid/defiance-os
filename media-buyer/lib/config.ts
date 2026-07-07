export const APP_NAME = 'Adjutant';

export const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-6';

/** Hard safety rails, enforced in code at execution time (lib/safety/rails.ts). */
export const SAFETY = {
  /** Max cumulative budget increase per entity per rolling 24h. */
  MAX_BUDGET_INCREASE_PCT_24H: 20,
  /** Max budget decrease in a single day. */
  MAX_BUDGET_DECREASE_PCT_DAY: 30,
} as const;

export const ACTION_TYPES = [
  'pause_ad',
  'pause_ad_set',
  'increase_budget',
  'decrease_budget',
  'flag_creative_fatigue',
  'recommend_new_creative',
  'duplicate_winner',
  'no_action',
] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

/** Action types eligible for autopilot once the per-rule toggle is ON. */
export const AUTOPILOT_ELIGIBLE: ReadonlySet<ActionType> = new Set([
  'pause_ad',
  'flag_creative_fatigue',
  'no_action',
]);

export const RULE_METRICS = ['spend', 'roas', 'ctr', 'frequency', 'purchases', 'cpc'] as const;
export type RuleMetric = (typeof RULE_METRICS)[number];

export const WINDOWS = ['today', 'yesterday', '3d', '7d', '30d'] as const;
export type Window = (typeof WINDOWS)[number];

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === '1' || !process.env.SUPABASE_URL;
}
