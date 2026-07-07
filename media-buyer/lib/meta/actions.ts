/**
 * Executes an approved queue action against Meta via the MetaService
 * interface. Advisory action types record an acknowledgement without touching
 * the API. Callers run safety rails BEFORE calling this.
 */
import type { ActionType } from '../config';
import type { MetaService } from './types';

export interface ExecuteInput {
  type: ActionType;
  targetMetaId: string | null;
  targetName: string | null;
  proposedChange: Record<string, unknown> | null;
  currentBudgetCents: number | null;
}

export interface ExecuteOutput {
  success: boolean;
  metaResponse: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  error: string | null;
}

export async function executeAction(meta: MetaService, input: ExecuteInput): Promise<ExecuteOutput> {
  try {
    switch (input.type) {
      case 'pause_ad':
      case 'pause_ad_set': {
        if (!input.targetMetaId) throw new Error('Missing target id');
        const res = await meta.updateStatus(input.targetMetaId, 'PAUSED');
        return { success: true, metaResponse: res, afterState: { status: 'PAUSED' }, error: null };
      }
      case 'increase_budget':
      case 'decrease_budget': {
        if (!input.targetMetaId) throw new Error('Missing target id');
        const newBudgetCents = resolveProposedBudgetCents(input);
        if (newBudgetCents == null) throw new Error('Could not resolve proposed budget');
        const res = await meta.updateDailyBudget(input.targetMetaId, newBudgetCents);
        return {
          success: true,
          metaResponse: res,
          afterState: { daily_budget_cents: newBudgetCents },
          error: null,
        };
      }
      case 'duplicate_winner': {
        if (!input.targetMetaId) throw new Error('Missing target id');
        const audience = String(input.proposedChange?.new_audience ?? 'duplicate');
        const res = await meta.duplicateAdSet(input.targetMetaId, { rename: audience });
        return {
          success: true,
          metaResponse: res,
          // Duplicates always land PAUSED — the human sets the audience and enables it.
          afterState: { duplicated: true, status: 'PAUSED', note: 'Audience must be set manually in Ads Manager.' },
          error: null,
        };
      }
      case 'flag_creative_fatigue':
      case 'recommend_new_creative':
      case 'no_action':
        // Advisory — nothing to change on Meta; the record itself is the outcome.
        return { success: true, metaResponse: null, afterState: { acknowledged: true }, error: null };
      default:
        throw new Error(`Unknown action type: ${input.type satisfies never}`);
    }
  } catch (err) {
    return {
      success: false,
      metaResponse: null,
      afterState: null,
      error: String((err as Error)?.message ?? err).slice(0, 1000),
    };
  }
}

/** Budget can arrive as explicit cents, a dollar string ("$180.00"), or a % change. */
export function resolveProposedBudgetCents(input: ExecuteInput): number | null {
  const pc = input.proposedChange ?? {};
  if (typeof pc.daily_budget_cents === 'number') return Math.round(pc.daily_budget_cents);
  if (typeof pc.daily_budget === 'string') {
    const parsed = Number(pc.daily_budget.replace(/[$,]/g, ''));
    if (Number.isFinite(parsed)) return Math.round(parsed * 100);
  }
  if (typeof pc.daily_budget === 'number') return Math.round(pc.daily_budget * 100);
  if (typeof pc.change_pct === 'number' && input.currentBudgetCents != null) {
    const sign = input.type === 'decrease_budget' ? -1 : 1;
    return Math.round(input.currentBudgetCents * (1 + (sign * Math.abs(pc.change_pct)) / 100));
  }
  if (typeof pc.budget_change_pct === 'number' && input.currentBudgetCents != null) {
    return Math.round(input.currentBudgetCents * (1 + pc.budget_change_pct / 100));
  }
  return null;
}
