/**
 * Domain types for the UNSEEN Phase 0 prototype.
 * Factor names, symbols, and scales follow docs/EXPOSURE-SCORING-SYSTEM.md §3
 * and are canonical — do not rename.
 */

export type Pathway = 'ingestion' | 'inhalation' | 'dermal'

export type EvidenceLevel = 0 | 1 | 2 | 3 | 4
export type FrequencyLevel = 0 | 1 | 2 | 3 | 4

export type Band = 'high' | 'medium' | 'low' | 'requires_testing'

/** The four data classes every displayed datum must carry (docs/DATA-MODEL.md §6). */
export type DataClass = 'evidence' | 'assumption' | 'estimate' | 'confirmed_lab_result'

export type UseConditionFlag =
  | 'heating_high'
  | 'heating_moderate'
  | 'visible_wear_abrasion'
  | 'age_over_5_years'
  | 'fat_or_acid_food_contact'
  | 'aerosolizing_use'
  | 'sealed_or_display_only'

/** How the material identity was established (MC ladder, §3.2). */
export type MaterialSource = 'visual' | 'followup' | 'catalog_match' | 'lab' | 'unknown'

export type IdSource = 'model' | 'user_confirmed' | 'user_added'

/**
 * One material × pathway assessment as it would come from the Evidence Ledger.
 * In this prototype every assessment is an ILLUSTRATIVE PLACEHOLDER — the
 * summaries below demonstrate the mechanism and are not real scientific
 * assessments. The real product only renders ledger rows reviewed by experts.
 */
export interface PathwayAssessment {
  pathway: Pathway
  /** Evidence Strength (E), 0–4. Expert-assigned in the real product; placeholder here. */
  e: EvidenceLevel
  /** Months since the (mock) assessment review date — drives Data Freshness (DF). */
  reviewedMonthsAgo: number
  /** Plain-English placeholder summary shown in the evidence view. */
  summary: string
  /** Known limitation shown alongside the evidence — uncertainty stays visible. */
  limitation: string
  /** True when only lab testing could resolve the deciding field (→ Requires Testing). */
  labOnlyResolvable?: boolean
}

export interface ActionDef {
  id: string
  kind: 'swap' | 'habit'
  label: string
  /** Replacement Cost (C) in USD. Habit changes are 0. Always data class Estimate. */
  costUsd: number
  /** Practical Avoidability (A), 0–1, assigned per candidate action. */
  avoidability: number
  note: string
  /**
   * What completing this action does to the item — used to compute the honest
   * post-state IRE for HPS partial credit (docs/EXPOSURE-SCORING-SYSTEM.md §4.4).
   */
  postState?: {
    replacementCatalogId?: string
    removeFlags?: UseConditionFlag[]
    setF?: FrequencyLevel
  }
}

export interface CatalogEntry {
  id: string
  name: string
  category: string
  icon: string
  materialLabel: string
  /** null → no published assessment: item is shown "not yet assessed", never scored. */
  assessments: PathwayAssessment[] | null
  /** Fields the scoring engine wants to know for this item (drives K). */
  requiredFields: string[]
  actions: ActionDef[]
}

/** A raw AI identification candidate, before user confirmation. */
export interface DetectedObject {
  key: string
  catalogId: string
  /** Identification Confidence (IDC) as reported by the (mock) vision model. */
  modelIdc: number
  modelLabel: string
  /** Visual proposals the user must confirm (e.g. visible wear). */
  proposedFlags: UseConditionFlag[]
  /** Material as visually inferred, with model-reported confidence (capped later). */
  visualMc: number
}

/** A user-confirmed object in the household inventory. */
export interface InventoryItem {
  key: string
  catalogId: string
  idSource: IdSource
  /** IDC after confirmation rules: user-confirmed / user-added → 1.0. */
  idc: number
  materialSource: MaterialSource
  materialLabel: string
  mc: number
  /** Frequency of Use (F). null → unknown (counts against K). */
  f: FrequencyLevel | null
  flags: UseConditionFlag[]
  /** Required fields still unknown (drives K and Follow-up Questions). */
  unknownFields: string[]
  requiredFieldCount: number
}

export interface FollowUpQuestion {
  id: string
  itemKey: string
  text: string
  /** Which required field an answer resolves. */
  resolvesField: string
  options: FollowUpOption[]
}

export interface FollowUpOption {
  label: string
  apply: FollowUpEffect
}

export interface FollowUpEffect {
  setFlag?: UseConditionFlag
  clearFlagPossible?: boolean
  setF?: FrequencyLevel
  setMaterial?: { label: string; mc: number; source: MaterialSource }
  /** Resolving the material may re-point the item at a more specific catalog entry. */
  switchCatalogTo?: string
  /** "I don't know" — field stays unknown, recorded explicitly. */
  unknown?: boolean
}

export interface QuestionnaireAnswer {
  questionId: string
  value: string | null // null = skipped
}

export interface Swap {
  actionId: string
  itemKey: string
  label: string
  /** Item IRE before the swap. */
  preIre: number
  /** IRE of the post-state (replacement item, or item recomputed after habit change). */
  postIre: number
  status: 'pending_rescan' | 'verified'
}
