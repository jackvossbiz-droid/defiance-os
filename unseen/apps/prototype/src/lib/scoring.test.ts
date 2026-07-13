/**
 * Scoring engine tests.
 *
 * Examples A and B reproduce the worked examples in
 * docs/EXPOSURE-SCORING-SYSTEM.md §5 exactly — if these fail, the engine has
 * drifted from the spec (or vice versa).
 */
import { describe, expect, it } from 'vitest'
import type { InventoryItem, PathwayAssessment, Swap } from '../types'
import {
  RULES,
  buildActionQueue,
  confidenceBand,
  costFactor,
  dataFreshness,
  displayScore,
  householdProgress,
  ireForPathway,
  knowledgeCompleteness,
  recommendationPriority,
  scoreItem,
  useConditionModifier,
} from './scoring'

const item = (over: Partial<InventoryItem>): InventoryItem => ({
  key: 'k',
  catalogId: 'c',
  idSource: 'user_confirmed',
  idc: 1,
  materialSource: 'followup',
  materialLabel: 'test material',
  mc: 0.85,
  f: 3,
  flags: [],
  unknownFields: [],
  requiredFieldCount: 5,
  ...over,
})

const assessment = (over: Partial<PathwayAssessment>): PathwayAssessment => ({
  pathway: 'ingestion',
  e: 3,
  reviewedMonthsAgo: 4,
  summary: 's',
  limitation: 'l',
  ...over,
})

describe('worked example A — scratched nonstick pan, daily, high heat (§5.1)', () => {
  const pan = item({ flags: ['heating_high', 'visible_wear_abrasion'], f: 3, mc: 0.85, idc: 1 })
  const score = scoreItem(pan, [assessment({ e: 3, reviewedMonthsAgo: 4 })])

  it('U = 1.25 × 1.25 = 1.5625, within clamp', () => {
    expect(useConditionModifier(pan.flags)).toBeCloseTo(1.5625, 6)
  })
  it('IRE = 100 × 0.75 × 0.75 × 1.5625 × 1.0 = 87.8906 → displayed 88', () => {
    expect(score.ire).toBeCloseTo(87.890625, 4)
    expect(displayScore(score.ire as number)).toBe(88)
  })
  it('band input min(1, .85, 1, 1) = 0.85 → High, no cap', () => {
    expect(score.band).toBe('high')
    expect(score.bandInput).toBeCloseTo(0.85, 6)
    expect(score.bandCappedByUnknown).toBe(false)
  })
  it('RP for $35 swap at $50 budget = (87.8906 × 0.9 × 1.0) / 1.7 = 46.53', () => {
    const rp = recommendationPriority(score.ire as number, 0.9, score.band, 35, 50)
    expect(rp).toBeCloseTo(46.5304, 3)
  })
})

describe('worked example B — plastic container, microwaved ~3×/week (§5.2)', () => {
  const box = item({ flags: ['heating_high', 'fat_or_acid_food_contact'], f: 2, mc: 0.85, idc: 1 })
  const score = scoreItem(box, [assessment({ e: 2, reviewedMonthsAgo: 28 })])

  it('U = 1.25 × 1.10 = 1.375', () => {
    expect(useConditionModifier(box.flags)).toBeCloseTo(1.375, 6)
  })
  it('IRE = 100 × 0.5 × 0.5 × 1.375 × 1.0 = 34.375 → displayed 34', () => {
    expect(score.ire).toBeCloseTo(34.375, 4)
    expect(displayScore(score.ire as number)).toBe(34)
  })
  it('DF at 28 months = 1 − 0.02 × 16 = 0.68 → band Medium (weakest link)', () => {
    expect(dataFreshness(28)).toBeCloseTo(0.68, 6)
    expect(score.band).toBe('medium')
    expect(score.bandInput).toBeCloseTo(0.68, 6)
  })
  it('habit action ($0, A=1.0): RP = 34.375 × 1.0 × 0.8 / 1.0 = 27.5', () => {
    expect(recommendationPriority(score.ire as number, 1.0, score.band, 0, 50)).toBeCloseTo(27.5, 4)
  })
  it('swap action ($30, A=0.95): RP = 34.375 × 0.95 × 0.8 / 1.6 = 16.328', () => {
    expect(recommendationPriority(score.ire as number, 0.95, score.band, 30, 50)).toBeCloseTo(16.328125, 4)
  })
})

describe('factor primitives', () => {
  it('DF is 1.0 within 12 months and floors at 0', () => {
    expect(dataFreshness(0)).toBe(1)
    expect(dataFreshness(12)).toBe(1)
    expect(dataFreshness(200)).toBe(0)
  })
  it('U clamps to [0.5, 2.0]', () => {
    expect(
      useConditionModifier(['heating_high', 'visible_wear_abrasion', 'aerosolizing_use', 'age_over_5_years', 'fat_or_acid_food_contact']),
    ).toBe(2)
    expect(useConditionModifier(['sealed_or_display_only', 'sealed_or_display_only' as never])).toBeCloseTo(0.5, 6)
  })
  it('no flags → U = 1.0', () => {
    expect(useConditionModifier([])).toBe(1)
  })
  it('K = share of required fields known', () => {
    expect(knowledgeCompleteness(0, 5)).toBe(1)
    expect(knowledgeCompleteness(2, 5)).toBeCloseTo(0.6, 6)
  })
  it('IRE clamps at 100 when U pushes the product over', () => {
    expect(ireForPathway(4, 4, 2, 1)).toBe(100)
  })
  it('cost_factor clamps to [1, 4] and zero-cost → 1', () => {
    expect(costFactor(0, 50)).toBe(1)
    expect(costFactor(35, 50)).toBeCloseTo(1.7, 6)
    expect(costFactor(500, 50)).toBe(4)
  })
})

describe('confidence band rules (§4.2)', () => {
  it('unknown input caps High at Medium', () => {
    const r = confidenceBand({ idc: 1, mc: 0.9, df: 1, k: 0.9 }, { anyInputUnknown: true, requiresTesting: false })
    expect(r.band).toBe('medium')
    expect(r.capped).toBe(true)
  })
  it('Requires Testing overrides everything', () => {
    const r = confidenceBand({ idc: 1, mc: 1, df: 1, k: 1 }, { anyInputUnknown: false, requiresTesting: true })
    expect(r.band).toBe('requires_testing')
  })
  it('band input < 0.5 → Low', () => {
    const r = confidenceBand({ idc: 1, mc: 0.3, df: 1, k: 1 }, { anyInputUnknown: false, requiresTesting: false })
    expect(r.band).toBe('low')
  })
})

describe('multi-pathway and not-yet-assessed items (§4.1)', () => {
  it('item IRE is the max across pathway assessments', () => {
    const s = scoreItem(item({}), [
      assessment({ pathway: 'ingestion', e: 2 }),
      assessment({ pathway: 'inhalation', e: 4 }),
    ])
    // ingestion: 100×0.5×0.75×1×1.0 = 37.5 ; inhalation: 100×1×0.75×1×0.8 = 60
    expect(s.pathwayScores.map((p) => p.ire)).toEqual([37.5, 60])
    expect(s.ire).toBe(60)
  })
  it('no published assessment → ire null, never invented', () => {
    const s = scoreItem(item({}), null)
    expect(s.ire).toBeNull()
  })
  it('unknown material + lab-only field → Requires Testing', () => {
    const s = scoreItem(item({ materialSource: 'unknown', mc: 0.3 }), [assessment({ labOnlyResolvable: true })])
    expect(s.band).toBe('requires_testing')
    expect(s.requiresTesting).toBe(true)
  })
})

describe('action queue construction (§4.3)', () => {
  const mkInput = (key: string, category: string, ire: number, actions: { id: string; cost: number; a: number }[]) => {
    const it = item({ key })
    return {
      item: it,
      itemName: key,
      category,
      score: { ...scoreItem(it, [assessment({})]), ire, band: 'high' as const },
      actions: actions.map((a) => ({
        id: a.id,
        kind: a.cost === 0 ? ('habit' as const) : ('swap' as const),
        label: a.id,
        costUsd: a.cost,
        avoidability: a.a,
        note: '',
      })),
    }
  }

  it('excludes items below IRE 10 or without an eligible action (A ≥ 0.2)', () => {
    const q = buildActionQueue(
      [mkInput('low-ire', 'storage', 5, [{ id: 'x', cost: 10, a: 0.9 }]), mkInput('no-action', 'storage', 50, [{ id: 'y', cost: 10, a: 0.1 }])],
      50,
    )
    expect(q.queue).toHaveLength(0)
    expect(q.belowThreshold.map((b) => b.itemKey).sort()).toEqual(['low-ire', 'no-action'])
  })

  it('collapses to the top-RP action per item', () => {
    const q = buildActionQueue([mkInput('pan', 'cookware', 80, [{ id: 'habit', cost: 0, a: 0.8 }, { id: 'swap', cost: 35, a: 0.9 }])], 50)
    expect(q.queue).toHaveLength(1)
    // habit: 80×0.8×1/1 = 64 ; swap: 80×0.9×1/1.7 = 42.35 → habit wins
    expect(q.queue[0].action.id).toBe('habit')
  })

  it('diversity guard demotes the 3rd same-category action within the top 5', () => {
    const q = buildActionQueue(
      [
        mkInput('s1', 'storage', 90, [{ id: 'a1', cost: 10, a: 0.9 }]),
        mkInput('s2', 'storage', 85, [{ id: 'a2', cost: 10, a: 0.9 }]),
        mkInput('s3', 'storage', 80, [{ id: 'a3', cost: 10, a: 0.9 }]),
        mkInput('c1', 'cookware', 70, [{ id: 'a4', cost: 10, a: 0.9 }]),
      ],
      500,
    )
    expect(q.queue.map((x) => x.itemKey)).toEqual(['s1', 's2', 'c1', 's3'])
    expect(q.queue[3].suppression).toBe('diversity_demoted')
  })

  it('budget selection: zero-cost first, then greedy per-dollar within budget; rest deferred', () => {
    const q = buildActionQueue(
      [
        mkInput('h', 'habits', 40, [{ id: 'habit', cost: 0, a: 1 }]),
        mkInput('cheap', 'storage', 60, [{ id: 'cheap', cost: 20, a: 0.9 }]),
        mkInput('mid', 'cookware', 88, [{ id: 'mid', cost: 35, a: 0.9 }]),
        mkInput('big', 'appliance', 90, [{ id: 'big', cost: 120, a: 0.9 }]),
      ],
      50,
    )
    expect(q.plan.map((p) => p.action.id)).toEqual(['habit', 'cheap'])
    // cheap ppd: (60×.9/1.4)/20 = 1.93 ; mid ppd: (88×.9/1.7)/35 = 1.33 → cheap first ($20),
    // then mid ($35) exceeds the remaining $30 → deferred; big exceeds outright.
    expect(q.planCostUsd).toBe(20)
    const deferred = q.queue.filter((x) => x.suppression === 'budget_deferred').map((x) => x.action.id)
    expect(deferred.sort()).toEqual(['big', 'mid'])
  })

  it('is deterministic: same inputs → same queue', () => {
    const inputs = [
      mkInput('a', 'storage', 50, [{ id: 'a', cost: 10, a: 0.9 }]),
      mkInput('b', 'cookware', 50, [{ id: 'b', cost: 10, a: 0.9 }]),
    ]
    const q1 = buildActionQueue(inputs, 50)
    const q2 = buildActionQueue(inputs, 50)
    expect(q1.queue.map((x) => x.itemKey)).toEqual(q2.queue.map((x) => x.itemKey))
    // tie on RP and IRE and cost → item key lexicographic
    expect(q1.queue[0].itemKey).toBe('a')
  })
})

describe('household progress (HPS, §4.4)', () => {
  const baseline = [
    { itemKey: 'pan', ire: 88, band: 'high' as const },
    { itemKey: 'box', ire: 34, band: 'medium' as const },
    { itemKey: 'tiny', ire: 12, band: 'low' as const },
  ]
  const swap = (over: Partial<Swap>): Swap => ({
    actionId: 'a',
    itemKey: 'pan',
    label: 'l',
    preIre: 88,
    postIre: 8,
    status: 'verified',
    ...over,
  })

  it('HPS = 100 × addressed / baseline, verified swaps only by default', () => {
    const r = householdProgress(baseline, [swap({})])
    expect(r.baselineTotal).toBe(134)
    expect(r.addressedTotal).toBe(80)
    expect(r.hps).toBeCloseTo(59.7015, 3)
  })
  it('pending_rescan swaps do not move HPS until verified', () => {
    const r = householdProgress(baseline, [swap({ status: 'pending_rescan' })])
    expect(r.hps).toBe(0)
  })
  it('partial credit: swapping to a still-relevant replacement earns the difference', () => {
    const r = householdProgress(baseline, [swap({ preIre: 34, postIre: 14, itemKey: 'box' })])
    expect(r.addressedTotal).toBe(20)
  })
  it('HPS band = min band among ≥10% contributors (tiny at 9% is ignored)', () => {
    const r = householdProgress(baseline, [])
    // pan 88/134 = 65.7%, box 34/134 = 25.4% → both major; tiny 12/134 = 8.9% → ignored
    expect(r.band).toBe('medium')
  })
  it('never negative and never above 100', () => {
    const r = householdProgress(baseline, [swap({ preIre: 8, postIre: 88 })])
    expect(r.hps).toBe(0)
    const r2 = householdProgress([{ itemKey: 'pan', ire: 10, band: 'high' }], [swap({ preIre: 999, postIre: 0 })])
    expect(r2.hps).toBe(100)
  })
})

describe('rule set integrity', () => {
  it('is versioned and explicitly marked as placeholder pending expert review', () => {
    expect(RULES.version).toMatch(/^v\d/)
    expect(RULES.status.toLowerCase()).toContain('placeholder')
    expect(RULES.status.toLowerCase()).toContain('expert review')
  })
})
