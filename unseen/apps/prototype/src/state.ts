/**
 * App state for the Phase 0 prototype. Plain reducer, no persistence —
 * everything lives client-side for the demo and resets on reload.
 */
import { useReducer } from 'react'
import type { DetectedObject, FollowUpQuestion, InventoryItem, Swap } from './types'
import { CATALOG, catalogById } from './data/catalog'
import { DETECTED, buildInventoryItem, deriveFollowUps } from './data/scenario'
import { RULES, buildActionQueue, scoreItem, type ActionQueue, type ItemScore } from './lib/scoring'

export type Step =
  | 'welcome'
  | 'profile'
  | 'questionnaire'
  | 'scan'
  | 'review'
  | 'followups'
  | 'results'
  | 'plan'
  | 'progress'

export const STEP_ORDER: Step[] = ['welcome', 'profile', 'questionnaire', 'scan', 'review', 'followups', 'results', 'plan', 'progress']

export const STEP_LABELS: Record<Step, string> = {
  welcome: 'Welcome',
  profile: 'Household',
  questionnaire: 'Habits',
  scan: 'Kitchen Scan',
  review: 'Check the list',
  followups: 'Quick questions',
  results: 'What we noticed',
  plan: 'Your plan',
  progress: 'Progress',
}

export type ReviewDecision = { kind: 'pending' } | { kind: 'confirmed'; wearConfirmed: boolean } | { kind: 'removed' } | { kind: 'corrected'; toCatalogId: string }

export interface AppState {
  step: Step
  profile: { goal: string | null; usState: string; householdSize: string }
  answers: Record<string, string | null>
  /** Guided-scan progress: shots completed and any photos taken (object URLs, never uploaded). */
  scanShotsDone: number
  photos: { step: number; url: string }[]
  scanComplete: boolean
  decisions: Record<string, ReviewDecision>
  addedItems: { key: string; catalogId: string }[]
  items: InventoryItem[]
  followUps: FollowUpQuestion[]
  followUpAnswers: Record<string, string>
  budgetUsd: number
  swaps: Swap[]
  baseline: { itemKey: string; ire: number; band: ItemScore['band'] }[] | null
  changelog: string[]
}

export const initialState: AppState = {
  step: 'welcome',
  profile: { goal: null, usState: '', householdSize: '' },
  answers: {},
  scanShotsDone: 0,
  photos: [],
  scanComplete: false,
  decisions: Object.fromEntries(DETECTED.map((d) => [d.key, { kind: 'pending' } as ReviewDecision])),
  addedItems: [],
  items: [],
  followUps: [],
  followUpAnswers: {},
  budgetUsd: RULES.defaultBudgetUsd,
  swaps: [],
  baseline: null,
  changelog: [],
}

export type Action =
  | { type: 'GO'; step: Step }
  | { type: 'SET_PROFILE'; field: keyof AppState['profile']; value: string }
  | { type: 'ANSWER'; questionId: string; value: string | null }
  | { type: 'SHOT_DONE'; photoUrl: string | null }
  | { type: 'SCAN_DONE' }
  | { type: 'DECIDE'; key: string; decision: ReviewDecision }
  | { type: 'ADD_ITEM'; catalogId: string }
  | { type: 'REVIEW_DONE' }
  | { type: 'ANSWER_FOLLOWUP'; question: FollowUpQuestion; optionLabel: string }
  | { type: 'SET_BUDGET'; budgetUsd: number }
  | { type: 'COMPLETE_ACTION'; itemKey: string; actionId: string }
  | { type: 'UNDO_SWAP'; itemKey: string }
  | { type: 'SIMULATE_RESCAN' }
  | { type: 'RESET' }

export function detectedByKey(key: string): DetectedObject | null {
  return DETECTED.find((d) => d.key === key) ?? null
}

/** Score every inventory item against its catalog assessments. */
export function scoreAll(items: InventoryItem[]): Map<string, ItemScore> {
  const map = new Map<string, ItemScore>()
  for (const item of items) {
    map.set(item.key, scoreItem(item, catalogById(item.catalogId).assessments))
  }
  return map
}

export function queueFor(items: InventoryItem[], scores: Map<string, ItemScore>, budgetUsd: number): ActionQueue {
  return buildActionQueue(
    items
      .map((item) => {
        const entry = catalogById(item.catalogId)
        return { item, itemName: entry.name, category: entry.category, score: scores.get(item.key)!, actions: entry.actions }
      })
      .filter((x) => x.score !== undefined),
    budgetUsd,
  )
}

/** Post-state IRE for a completed action (honest partial credit, §4.4). */
export function postStateIre(item: InventoryItem, actionId: string): number {
  const entry = catalogById(item.catalogId)
  const action = entry.actions.find((a) => a.id === actionId)
  if (!action?.postState) return 0
  const ps = action.postState
  if (ps.replacementCatalogId) {
    const repl = catalogById(ps.replacementCatalogId)
    const replItem: InventoryItem = {
      ...item,
      catalogId: repl.id,
      materialLabel: repl.materialLabel,
      materialSource: 'catalog_match',
      mc: RULES.mcLadder.catalogMatch,
      flags: [],
      unknownFields: [],
      requiredFieldCount: repl.requiredFields.length,
    }
    return scoreItem(replItem, repl.assessments).ire ?? 0
  }
  const changed: InventoryItem = {
    ...item,
    flags: item.flags.filter((f) => !(ps.removeFlags ?? []).includes(f)),
    f: ps.setF !== undefined ? ps.setF : item.f,
  }
  return scoreItem(changed, entry.assessments).ire ?? 0
}

function buildItems(state: AppState): InventoryItem[] {
  const items: InventoryItem[] = []
  for (const d of DETECTED) {
    const decision = state.decisions[d.key]
    if (!decision || decision.kind === 'pending' || decision.kind === 'removed') continue
    if (decision.kind === 'confirmed') {
      const item = buildInventoryItem(d.key, d.catalogId, 'model', d, decision.wearConfirmed, state.answers)
      // Confirmation raises IDC to 1.0 (docs/EXPOSURE-SCORING-SYSTEM.md §3, IDC row).
      items.push({ ...item, idSource: 'user_confirmed', idc: 1 })
    } else {
      const item = buildInventoryItem(d.key, decision.toCatalogId, 'user_added', null, false, state.answers)
      items.push(item)
    }
  }
  for (const added of state.addedItems) {
    items.push(buildInventoryItem(added.key, added.catalogId, 'user_added', null, false, state.answers))
  }
  return items
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'GO': {
      if (action.step === 'results' && state.baseline === null && state.items.length > 0) {
        // Baseline snapshot at first results view (first completed Scan Session).
        const scores = scoreAll(state.items)
        const q = queueFor(state.items, scores, state.budgetUsd)
        const includedKeys = new Set(q.queue.map((c) => c.itemKey))
        const baseline = state.items
          .filter((i) => includedKeys.has(i.key))
          .map((i) => ({ itemKey: i.key, ire: scores.get(i.key)!.ire ?? 0, band: scores.get(i.key)!.band }))
        return { ...state, step: action.step, baseline, changelog: [...state.changelog, 'Baseline set from your first completed Kitchen Scan.'] }
      }
      return { ...state, step: action.step }
    }
    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, [action.field]: action.value } }
    case 'ANSWER':
      return { ...state, answers: { ...state.answers, [action.questionId]: action.value } }
    case 'SHOT_DONE': {
      const step = state.scanShotsDone
      return {
        ...state,
        scanShotsDone: step + 1,
        photos: action.photoUrl ? [...state.photos, { step, url: action.photoUrl }] : state.photos,
      }
    }
    case 'SCAN_DONE':
      return { ...state, scanComplete: true }
    case 'DECIDE':
      return { ...state, decisions: { ...state.decisions, [action.key]: action.decision } }
    case 'ADD_ITEM': {
      const key = `added-${state.addedItems.length + 1}-${action.catalogId}`
      return { ...state, addedItems: [...state.addedItems, { key, catalogId: action.catalogId }] }
    }
    case 'REVIEW_DONE': {
      const items = buildItems(state)
      const followUps = deriveFollowUps(items, RULES.followUpCaps.perSession, RULES.followUpCaps.perItem)
      return { ...state, items, followUps, step: followUps.length > 0 ? 'followups' : 'results' }
    }
    case 'ANSWER_FOLLOWUP': {
      const { question, optionLabel } = action
      const option = question.options.find((o) => o.label === optionLabel)
      if (!option) return state
      const items = state.items.map((item) => {
        if (item.key !== question.itemKey) return item
        const next = { ...item, flags: [...item.flags], unknownFields: [...item.unknownFields] }
        const fx = option.apply
        if (fx.unknown) {
          // Explicit "I don't know": field stays unknown, recorded — never defaulted as fact.
          return next
        }
        next.unknownFields = next.unknownFields.filter((f) => f !== question.resolvesField)
        if (fx.setFlag && !next.flags.includes(fx.setFlag)) next.flags.push(fx.setFlag)
        if (fx.setF !== undefined) next.f = fx.setF
        if (fx.setMaterial) {
          next.materialLabel = fx.setMaterial.label
          next.mc = fx.setMaterial.mc
          next.materialSource = fx.setMaterial.source
        }
        if (fx.switchCatalogTo) {
          next.catalogId = fx.switchCatalogTo
          next.requiredFieldCount = catalogById(fx.switchCatalogTo).requiredFields.length
        }
        return next
      })
      return { ...state, items, followUpAnswers: { ...state.followUpAnswers, [question.id]: optionLabel } }
    }
    case 'SET_BUDGET':
      return { ...state, budgetUsd: Math.max(0, Math.min(10000, Math.round(action.budgetUsd))) }
    case 'COMPLETE_ACTION': {
      if (state.swaps.some((s) => s.itemKey === action.itemKey)) return state
      const item = state.items.find((i) => i.key === action.itemKey)
      if (!item) return state
      const entry = catalogById(item.catalogId)
      const act = entry.actions.find((a) => a.id === action.actionId)
      const score = scoreItem(item, entry.assessments)
      if (!act || score.ire === null) return state
      const swap: Swap = {
        actionId: act.id,
        itemKey: item.key,
        label: act.label,
        preIre: score.ire,
        postIre: postStateIre(item, act.id),
        status: 'pending_rescan',
      }
      return { ...state, swaps: [...state.swaps, swap], changelog: [...state.changelog, `Marked done: ${act.label} (pending rescan).`] }
    }
    case 'UNDO_SWAP':
      return { ...state, swaps: state.swaps.filter((s) => s.itemKey !== action.itemKey) }
    case 'SIMULATE_RESCAN': {
      if (!state.swaps.some((s) => s.status === 'pending_rescan')) return state
      return {
        ...state,
        swaps: state.swaps.map((s) => ({ ...s, status: 'verified' as const })),
        changelog: [...state.changelog, 'Rescan verified your completed changes — progress updated.'],
      }
    }
    case 'RESET':
      return { ...initialState, decisions: Object.fromEntries(DETECTED.map((d) => [d.key, { kind: 'pending' } as ReviewDecision])) }
    default:
      return state
  }
}

export function useAppState() {
  return useReducer(reducer, initialState)
}

/** Catalog entries offered in the "add item" picker (everything not already detected). */
export function addableCatalogEntries(items: InventoryItem[]) {
  const used = new Set(items.map((i) => i.catalogId))
  return CATALOG.filter((c) => !used.has(c.id))
}
