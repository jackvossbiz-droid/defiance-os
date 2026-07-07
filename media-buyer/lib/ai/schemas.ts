import { z } from 'zod';
import { ACTION_TYPES } from '../config';

export const ProposedActionSchema = z.object({
  type: z.enum(ACTION_TYPES),
  target_level: z.enum(['campaign', 'ad_set', 'ad']).nullish(),
  target_id: z.string().nullish(),
  target_name: z.string().nullish(),
  current_state: z.record(z.string(), z.unknown()).nullish(),
  proposed_change: z.record(z.string(), z.unknown()).nullish(),
  reasoning: z.string(),
  confidence: z.enum(['high', 'medium', 'low']),
  estimated_impact: z.string().nullish(),
});
export type ProposedAction = z.infer<typeof ProposedActionSchema>;

export const ProposedActionListSchema = z.array(ProposedActionSchema);

/**
 * Defensive parse of a model response that should be a JSON array of actions:
 * strips markdown fences, finds the outermost array, validates with zod.
 * Returns valid actions plus any per-item errors — one malformed item never
 * discards the whole run.
 */
export function parseProposedActions(text: string): { actions: ProposedAction[]; errors: string[] } {
  const errors: string[] = [];
  let body = text.trim();

  const fence = body.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) body = fence[1].trim();

  // Tolerate prose around the array by slicing to the outermost brackets.
  const start = body.indexOf('[');
  const end = body.lastIndexOf(']');
  if (start !== -1 && end > start) body = body.slice(start, end + 1);

  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch (err) {
    return { actions: [], errors: [`JSON.parse failed: ${(err as Error).message}`] };
  }
  if (!Array.isArray(raw)) return { actions: [], errors: ['Response was valid JSON but not an array'] };

  const actions: ProposedAction[] = [];
  raw.forEach((item, i) => {
    const parsed = ProposedActionSchema.safeParse(item);
    if (parsed.success) actions.push(parsed.data);
    else errors.push(`Item ${i} failed validation: ${parsed.error.issues.map((e) => e.message).join('; ')}`);
  });
  return { actions, errors };
}
