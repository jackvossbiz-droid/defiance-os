/**
 * UNSEEN deterministic scoring engine — Phase 0 prototype.
 *
 * Pure functions only: no I/O, no randomness, no model calls. Implements
 * docs/EXPOSURE-SCORING-SYSTEM.md §4 (IRE, Confidence Band, RP + Action
 * Queue construction, HPS) against the versioned Scoring Rule Set.
 *
 * Internally computes at full float precision; rounding happens at display
 * time only (§4 intro).
 */
import type {
  ActionDef,
  Band,
  EvidenceLevel,
  FrequencyLevel,
  InventoryItem,
  PathwayAssessment,
  Swap,
  UseConditionFlag,
} from '../types'
import rulesJson from '../data/ruleset.v0.json'

export interface RuleSet {
  version: string
  status: string
  normE: number[]
  normF: number[]
  useConditionMultipliers: Record<string, number>
  uClamp: [number, number]
  pathwayWeights: Record<string, number>
  bandThresholds: { high: number; medium: number }
  bandWeights: Record<Band, number>
  costFactorClamp: [number, number]
  defaultBudgetUsd: number
  queueInclusion: { minIre: number; minAvoidability: number }
  diversityGuard: { maxPerCategoryInTopWindow: number; topWindow: number }
  dataFreshness: { fullFreshnessMonths: number; decayPerMonth: number }
  mcLadder: { visualCap: number; followup: number; catalogMatch: number; lab: number }
  hps: { majorContributorShare: number }
  followUpCaps: { perItem: number; perSession: number }
}

export const RULES = rulesJson as unknown as RuleSet

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

/** Data Freshness (DF): 1.0 within the freshness window, then linear decay, floored at 0. */
export function dataFreshness(reviewedMonthsAgo: number, rules: RuleSet = RULES): number {
  const { fullFreshnessMonths, decayPerMonth } = rules.dataFreshness
  if (reviewedMonthsAgo <= fullFreshnessMonths) return 1
  return clamp(1 - decayPerMonth * (reviewedMonthsAgo - fullFreshnessMonths), 0, 1)
}

/** Use-Condition Modifier (U): product of flag multipliers, clamped (§3.4). No flags → 1.0. */
export function useConditionModifier(flags: UseConditionFlag[], rules: RuleSet = RULES): number {
  const raw = flags.reduce((acc, f) => acc * (rules.useConditionMultipliers[f] ?? 1), 1)
  return clamp(raw, rules.uClamp[0], rules.uClamp[1])
}

/** Knowledge Completeness (K): share of required fields known. */
export function knowledgeCompleteness(unknownCount: number, requiredCount: number): number {
  if (requiredCount <= 0) return 1
  return clamp((requiredCount - unknownCount) / requiredCount, 0, 1)
}

/** IRE for a single material × pathway assessment: 100 × norm(E) × norm(F) × U × P, clamped to [0,100]. */
export function ireForPathway(
  e: EvidenceLevel,
  f: FrequencyLevel,
  u: number,
  pathwayWeight: number,
  rules: RuleSet = RULES,
): number {
  return clamp(100 * rules.normE[e] * rules.normF[f] * u * pathwayWeight, 0, 100)
}

export interface PathwayScore {
  pathway: string
  e: EvidenceLevel
  p: number
  df: number
  ire: number
  summary: string
  limitation: string
}

export interface ItemScore {
  itemKey: string
  ruleSetVersion: string
  /** null when no published assessment exists — "not yet assessed", never invented. */
  ire: number | null
  pathwayScores: PathwayScore[]
  /** Factor snapshot for the audit trail / explanation breakdown. */
  factors: {
    fUsed: FrequencyLevel
    fUnknown: boolean
    u: number
    flags: UseConditionFlag[]
    idc: number
    mc: number
    df: number
    k: number
  }
  band: Band
  bandInput: number
  bandCappedByUnknown: boolean
  requiresTesting: boolean
}

/**
 * Confidence Band over (IDC, MC, DF, K) — weakest link governs (§4.2), with:
 *  1. Unknown cap: any missing input → band capped at Medium.
 *  2. Requires Testing override: material unresolvable visually, no follow-up
 *     answered, and the ledger marks the deciding field lab-only resolvable.
 */
export function confidenceBand(
  inputs: { idc: number; mc: number; df: number; k: number },
  opts: { anyInputUnknown: boolean; requiresTesting: boolean },
  rules: RuleSet = RULES,
): { band: Band; bandInput: number; capped: boolean } {
  const bandInput = Math.min(inputs.idc, inputs.mc, inputs.df, inputs.k)
  if (opts.requiresTesting) return { band: 'requires_testing', bandInput, capped: false }
  let band: Band =
    bandInput >= rules.bandThresholds.high ? 'high' : bandInput >= rules.bandThresholds.medium ? 'medium' : 'low'
  let capped = false
  if (opts.anyInputUnknown && band === 'high') {
    band = 'medium'
    capped = true
  }
  return { band, bandInput, capped }
}

/**
 * Score one Inventory Item. Multi-pathway: IRE per assessment, item IRE = max
 * across pathways; all pathway values kept for the explanation breakdown (§4.1).
 * Unknown F uses a neutral default (F2) + counts as an unknown input for the band cap.
 */
export function scoreItem(
  item: InventoryItem,
  assessments: PathwayAssessment[] | null,
  rules: RuleSet = RULES,
): ItemScore {
  const fUnknown = item.f === null
  const fUsed: FrequencyLevel = item.f ?? 2 // neutral default, surfaced as an Assumption
  const u = useConditionModifier(item.flags, rules)
  const k = knowledgeCompleteness(item.unknownFields.length, item.requiredFieldCount)
  const materialUnknown = item.materialSource === 'unknown'

  const pathwayScores: PathwayScore[] = (assessments ?? []).map((a) => {
    const df = dataFreshness(a.reviewedMonthsAgo, rules)
    return {
      pathway: a.pathway,
      e: a.e,
      p: rules.pathwayWeights[a.pathway] ?? 0,
      df,
      ire: ireForPathway(a.e, fUsed, u, rules.pathwayWeights[a.pathway] ?? 0, rules),
      summary: a.summary,
      limitation: a.limitation,
    }
  })

  const scored = assessments !== null && pathwayScores.length > 0
  const ire = scored ? Math.max(...pathwayScores.map((p) => p.ire)) : null
  // DF for the band: freshness of the pathway that produced the item IRE.
  const top = scored ? pathwayScores.reduce((a, b) => (b.ire > a.ire ? b : a)) : null
  const df = top ? top.df : 1

  const requiresTesting =
    materialUnknown && (assessments ?? []).some((a) => a.labOnlyResolvable) === true

  const { band, bandInput, capped } = confidenceBand(
    { idc: item.idc, mc: materialUnknown ? 0.3 : item.mc, df, k },
    { anyInputUnknown: fUnknown || materialUnknown, requiresTesting },
    rules,
  )

  return {
    itemKey: item.key,
    ruleSetVersion: rules.version,
    ire,
    pathwayScores,
    factors: { fUsed, fUnknown, u, flags: item.flags, idc: item.idc, mc: item.mc, df, k },
    band,
    bandInput,
    bandCappedByUnknown: capped,
    requiresTesting,
  }
}

// ---------------------------------------------------------------------------
// Recommendation Priority (RP) and Action Queue construction (§4.3)
// ---------------------------------------------------------------------------

export interface CandidateAction {
  action: ActionDef
  itemKey: string
  itemName: string
  category: string
  ire: number
  band: Band
  rp: number
  suppression: 'none' | 'below_threshold' | 'diversity_demoted' | 'budget_deferred'
  selectedInPlan: boolean
}

/** cost_factor(C, B) = clamp(1 + C/B, 1, 4); zero-cost habit actions → 1.0. */
export function costFactor(costUsd: number, budgetUsd: number, rules: RuleSet = RULES): number {
  if (costUsd <= 0) return 1
  const b = budgetUsd > 0 ? budgetUsd : rules.defaultBudgetUsd
  return clamp(1 + costUsd / b, rules.costFactorClamp[0], rules.costFactorClamp[1])
}

export function recommendationPriority(
  ire: number,
  avoidability: number,
  band: Band,
  costUsd: number,
  budgetUsd: number,
  rules: RuleSet = RULES,
): number {
  return (ire * avoidability * rules.bandWeights[band]) / costFactor(costUsd, budgetUsd, rules)
}

interface QueueInput {
  item: InventoryItem
  itemName: string
  category: string
  score: ItemScore
  actions: ActionDef[]
}

/** Deterministic tie-break: higher IRE, then lower cost, then item key lexicographic (§4.3). */
function tieBreak(a: CandidateAction, b: CandidateAction): number {
  if (b.rp !== a.rp) return b.rp - a.rp
  if (b.ire !== a.ire) return b.ire - a.ire
  if (a.action.costUsd !== b.action.costUsd) return a.action.costUsd - b.action.costUsd
  return a.itemKey < b.itemKey ? -1 : a.itemKey > b.itemKey ? 1 : 0
}

export interface ActionQueue {
  /** Ranked queue after same-item collapse + diversity guard. */
  queue: CandidateAction[]
  /** Items suppressed below threshold ("low relevance — no action suggested"). */
  belowThreshold: { itemKey: string; itemName: string; reason: string }[]
  /** The budget-aware "do these first" plan (subset of queue, in selection order). */
  plan: CandidateAction[]
  planCostUsd: number
}

export function buildActionQueue(inputs: QueueInput[], budgetUsd: number, rules: RuleSet = RULES): ActionQueue {
  const belowThreshold: ActionQueue['belowThreshold'] = []
  const candidates: CandidateAction[] = []

  for (const { item, itemName, category, score, actions } of inputs) {
    if (score.ire === null) continue // not yet assessed → never queued, never invented
    const eligible = actions.filter((a) => a.avoidability >= rules.queueInclusion.minAvoidability)
    if (score.ire < rules.queueInclusion.minIre || eligible.length === 0) {
      belowThreshold.push({ itemKey: item.key, itemName, reason: 'below_threshold' })
      continue
    }
    const perAction = eligible.map<CandidateAction>((action) => ({
      action,
      itemKey: item.key,
      itemName,
      category,
      ire: score.ire as number,
      band: score.band,
      rp: recommendationPriority(score.ire as number, action.avoidability, score.band, action.costUsd, budgetUsd, rules),
      suppression: 'none',
      selectedInPlan: false,
    }))
    // Same-item collapse: queue shows the top-RP action; alternatives live in item detail.
    perAction.sort(tieBreak)
    candidates.push(perAction[0])
  }

  candidates.sort(tieBreak)

  // Diversity guard: walking the RP-sorted list, an action that would be the
  // (maxPerCategory+1)-th of its category within the top window is demoted
  // below the next differently-categoried action.
  const { maxPerCategoryInTopWindow, topWindow } = rules.diversityGuard
  const queue: CandidateAction[] = []
  const pending = [...candidates]
  while (pending.length > 0) {
    const next = pending[0]
    if (queue.length < topWindow) {
      const sameCat = queue.filter((q) => q.category === next.category).length
      if (sameCat >= maxPerCategoryInTopWindow) {
        const altIdx = pending.findIndex((p) => p.category !== next.category)
        if (altIdx > 0) {
          const [alt] = pending.splice(altIdx, 1)
          queue.push(alt)
          next.suppression = 'diversity_demoted'
          continue
        }
      }
    }
    queue.push(pending.shift() as CandidateAction)
  }

  // Budget-aware selection: zero-cost actions first (by RP), then greedy by
  // priority-per-dollar (RP / max(C,1)) while cumulative cost ≤ budget.
  const zeroCost = queue.filter((q) => q.action.costUsd <= 0).sort(tieBreak)
  const paid = queue
    .filter((q) => q.action.costUsd > 0)
    .sort((a, b) => {
      const ppdA = a.rp / Math.max(a.action.costUsd, 1)
      const ppdB = b.rp / Math.max(b.action.costUsd, 1)
      if (ppdB !== ppdA) return ppdB - ppdA
      return tieBreak(a, b)
    })
  const plan: CandidateAction[] = []
  let planCostUsd = 0
  for (const z of zeroCost) {
    z.selectedInPlan = true
    plan.push(z)
  }
  for (const p of paid) {
    if (planCostUsd + p.action.costUsd <= budgetUsd) {
      p.selectedInPlan = true
      planCostUsd += p.action.costUsd
      plan.push(p)
    } else {
      p.suppression = p.suppression === 'none' ? 'budget_deferred' : p.suppression
    }
  }

  return { queue, belowThreshold, plan, planCostUsd }
}

// ---------------------------------------------------------------------------
// Household Progress Score (HPS) (§4.4)
// ---------------------------------------------------------------------------

export interface HpsResult {
  /** 0–100 progress metric. NEVER a health-risk measurement. */
  hps: number
  baselineTotal: number
  addressedTotal: number
  /** Min band among items contributing ≥ majorContributorShare of baseline. */
  band: Band
}

const BAND_ORDER: Band[] = ['requires_testing', 'low', 'medium', 'high']

export function householdProgress(
  baseline: { itemKey: string; ire: number; band: Band }[],
  swaps: Swap[],
  opts: { onlyVerified: boolean } = { onlyVerified: true },
  rules: RuleSet = RULES,
): HpsResult {
  const baselineTotal = baseline.reduce((s, b) => s + b.ire, 0)
  const counted = swaps.filter((s) => (opts.onlyVerified ? s.status === 'verified' : true))
  const addressedTotal = counted.reduce((s, sw) => s + Math.max(0, sw.preIre - sw.postIre), 0)
  const hps = baselineTotal > 0 ? clamp((100 * addressedTotal) / baselineTotal, 0, 100) : 0

  const major = baseline.filter((b) => baselineTotal > 0 && b.ire / baselineTotal >= rules.hps.majorContributorShare)
  const band =
    major.length > 0
      ? major.reduce<Band>((worst, b) => (BAND_ORDER.indexOf(b.band) < BAND_ORDER.indexOf(worst) ? b.band : worst), 'high')
      : 'high'

  return { hps, baselineTotal, addressedTotal, band }
}

/** Display rounding: half-up to integer (engine keeps full precision internally). */
export const displayScore = (x: number): number => Math.round(x)
