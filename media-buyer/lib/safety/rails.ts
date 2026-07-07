/**
 * Hard safety rails, enforced at execution time regardless of what the AI or a
 * rule proposed. Pure functions — unit-testable, no I/O. A violation fails the
 * action outright; we never silently execute a clamped version.
 */
import { AUTOPILOT_ELIGIBLE, SAFETY, type ActionType } from '../config';

export interface RailContext {
  actionType: ActionType;
  targetLevel: 'campaign' | 'ad_set' | 'ad' | null;
  /** Is the target (or its parent campaign) tagged protected? */
  targetIsProtected: boolean;
  /** Current daily budget of the target entity, cents (budget actions only). */
  currentBudgetCents?: number | null;
  /** Proposed new daily budget, cents (budget actions only). */
  proposedBudgetCents?: number | null;
  /** Sum of budget increases already executed for this entity in the last 24h, as % of budget 24h ago. */
  increasePctLast24h?: number;
  /** Account-wide sum of daily budgets if this change is applied, cents. */
  projectedAccountDailyBudgetCents?: number;
  /** Account ceiling, cents. */
  accountDailyBudgetCeilingCents: number;
}

export interface RailResult {
  allowed: boolean;
  violations: string[];
}

export function checkRails(ctx: RailContext): RailResult {
  const violations: string[] = [];

  if (ctx.targetIsProtected) {
    violations.push('Target belongs to a protected campaign; no automated changes are permitted.');
  }

  if (ctx.actionType === 'increase_budget') {
    const { currentBudgetCents, proposedBudgetCents } = ctx;
    if (currentBudgetCents == null || proposedBudgetCents == null) {
      violations.push('Budget increase is missing current or proposed budget.');
    } else {
      const pct = ((proposedBudgetCents - currentBudgetCents) / currentBudgetCents) * 100;
      const cumulative = pct + (ctx.increasePctLast24h ?? 0);
      if (pct <= 0) violations.push('Proposed increase is not an increase.');
      if (cumulative > SAFETY.MAX_BUDGET_INCREASE_PCT_24H) {
        violations.push(
          `Budget increase of ${pct.toFixed(1)}% (cumulative ${cumulative.toFixed(1)}% in 24h) exceeds the ${SAFETY.MAX_BUDGET_INCREASE_PCT_24H}%/24h cap.`,
        );
      }
      if (
        ctx.projectedAccountDailyBudgetCents != null &&
        ctx.projectedAccountDailyBudgetCents > ctx.accountDailyBudgetCeilingCents
      ) {
        violations.push(
          `Change would push account daily budget to $${(ctx.projectedAccountDailyBudgetCents / 100).toFixed(2)}, above the $${(ctx.accountDailyBudgetCeilingCents / 100).toFixed(2)} ceiling.`,
        );
      }
    }
  }

  if (ctx.actionType === 'decrease_budget') {
    const { currentBudgetCents, proposedBudgetCents } = ctx;
    if (currentBudgetCents == null || proposedBudgetCents == null) {
      violations.push('Budget decrease is missing current or proposed budget.');
    } else {
      const pct = ((currentBudgetCents - proposedBudgetCents) / currentBudgetCents) * 100;
      if (pct <= 0) violations.push('Proposed decrease is not a decrease.');
      if (pct > SAFETY.MAX_BUDGET_DECREASE_PCT_DAY) {
        violations.push(
          `Budget decrease of ${pct.toFixed(1)}% exceeds the ${SAFETY.MAX_BUDGET_DECREASE_PCT_DAY}%/day cap.`,
        );
      }
    }
  }

  return { allowed: violations.length === 0, violations };
}

/** Autopilot may only ever run low-risk action types, and only when the rule opted in. */
export function autopilotAllowed(actionType: ActionType, ruleAutopilot: boolean): boolean {
  return ruleAutopilot && AUTOPILOT_ELIGIBLE.has(actionType);
}
