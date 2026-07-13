/**
 * The mock Kitchen Scan scenario: what the (simulated) vision pass "finds",
 * the guided-capture script, the questionnaire, and the Follow-up Question
 * bank. All identifications are scripted demo data — there is no camera and
 * no model in the prototype.
 */
import type { DetectedObject, FollowUpQuestion, InventoryItem, UseConditionFlag } from '../types'
import { catalogById } from './catalog'

/** The 8-shot guided capture script (docs/USER-FLOWS.md Flow 3). */
export const CAPTURE_SCRIPT = [
  'Stand at the kitchen entrance — wide shot',
  'Open the main food-storage cabinet',
  'Show your cookware (pans and pots)',
  'Show your food storage containers',
  'Open the under-sink cabinet',
  'Show the counter and small appliances',
  'Show cutting boards and utensils',
  'Show bottles and drinkware you use daily',
]

/** What the mock identification pass returns after the "scan". */
export const DETECTED: DetectedObject[] = [
  { key: 'pan1', catalogId: 'pan-nonstick', modelIdc: 0.94, modelLabel: 'Nonstick frying pan — coating looks scratched', proposedFlags: ['visible_wear_abrasion'], visualMc: 0.66 },
  { key: 'containers1', catalogId: 'containers-plastic', modelIdc: 0.92, modelLabel: 'Plastic food storage containers (set of ~6)', proposedFlags: [], visualMc: 0.62 },
  { key: 'board1', catalogId: 'board-plastic', modelIdc: 0.81, modelLabel: 'Plastic cutting board', proposedFlags: [], visualMc: 0.64 },
  { key: 'kettle1', catalogId: 'kettle-unknown', modelIdc: 0.77, modelLabel: 'Electric kettle — interior not visible', proposedFlags: [], visualMc: 0.4 },
  { key: 'mug1', catalogId: 'mug-vintage', modelIdc: 0.83, modelLabel: 'Vintage glazed ceramic mug', proposedFlags: [], visualMc: 0.3 },
  { key: 'bottle1', catalogId: 'bottle-steel', modelIdc: 0.58, modelLabel: 'Stainless steel water bottle (low confidence)', proposedFlags: [], visualMc: 0.5 },
  { key: 'jars1', catalogId: 'jars-glass', modelIdc: 0.9, modelLabel: 'Glass storage jars', proposedFlags: [], visualMc: 0.9 },
  { key: 'spoon1', catalogId: 'spoon-wood', modelIdc: 0.88, modelLabel: 'Wooden cooking spoon', proposedFlags: [], visualMc: 0.8 },
]

export interface Question {
  id: string
  text: string
  options: string[]
  /** What the answer feeds — shown to the user so there are no dead questions. */
  feeds: string
}

/** ≤12 questions, every one mapped to a scoring input or explicitly to future context. */
export const QUESTIONNAIRE: Question[] = [
  { id: 'goal', text: 'What matters most to you right now?', options: ['Plastics in food contact', 'Worn or coated cookware', 'My drinking-water setup', 'A balanced look at everything'], feeds: 'Personalizes how results are grouped and explained. Never changes scores.' },
  { id: 'cook', text: 'How often do you cook at home?', options: ['Most days', 'A few times a week', 'Rarely'], feeds: 'Frequency of Use (F) for cookware, boards, and utensils.' },
  { id: 'microwave', text: 'Do you microwave food in plastic containers?', options: ['Yes, a few times a week', 'Occasionally', 'Never'], feeds: 'Use-Condition (heating) and Frequency (F) for storage containers.' },
  { id: 'oily', text: 'Do you store oily or acidic leftovers (curries, tomato sauces) in plastic?', options: ['Often', 'Sometimes', 'Never'], feeds: 'Use-Condition (fat/acid contact) for storage containers.' },
  { id: 'hotdrinks', text: 'How often do you boil water for hot drinks?', options: ['Daily or more', 'A few times a week', 'Rarely'], feeds: 'Frequency of Use (F) for the kettle.' },
  { id: 'bottle', text: 'Do you carry a refillable water bottle most days?', options: ['Yes, daily', 'Sometimes', 'No'], feeds: 'Frequency of Use (F) for bottles.' },
  { id: 'cookware-age', text: 'How old is most of your cookware?', options: ['Under 2 years', '2–5 years', 'Over 5 years', 'Not sure'], feeds: 'Use-Condition (age) for cookware.' },
  { id: 'dishwasher', text: 'Do you put plastic items in the dishwasher?', options: ['Yes, regularly', 'Sometimes', 'No'], feeds: 'Use-Condition (moderate heating) for plastic items.' },
  { id: 'water-source', text: 'What is your main drinking-water source?', options: ['Tap, unfiltered', 'Tap with a filter', 'Bottled', 'Well water'], feeds: 'Context for future water-focused guidance (not scored in this prototype).' },
  { id: 'sponge', text: 'How often do you replace your kitchen sponge?', options: ['Monthly or more often', 'Every few months', 'When it falls apart'], feeds: 'Context for habit suggestions (not scored in this prototype).' },
  { id: 'takeout', text: 'Do you reuse takeout containers for storage?', options: ['Often', 'Sometimes', 'Never'], feeds: 'Helps identification review expect reused containers.' },
  { id: 'household', text: 'How many people share this kitchen?', options: ['1', '2', '3–4', '5+'], feeds: 'Household context only.' },
]

/**
 * Build the confirmed inventory from review decisions + questionnaire answers.
 * Questionnaire answers resolve fields up front so Follow-up Questions only ask
 * what is still unknown (docs/USER-FLOWS.md Flow 5).
 */
export function buildInventoryItem(
  key: string,
  catalogId: string,
  idSource: InventoryItem['idSource'],
  detected: DetectedObject | null,
  confirmedProposedFlags: boolean,
  answers: Record<string, string | null>,
): InventoryItem {
  const entry = catalogById(catalogId)
  const flags: UseConditionFlag[] = []
  // Visual inference alone never counts as a "known" material — it stays an
  // Assumption and, where a Follow-up Question exists, gets asked (§3.2).
  const known = new Set<string>()
  let f: InventoryItem['f'] = null
  let mc = detected ? Math.min(detected.visualMc, 0.7) : 0.5 // visual inference capped (MC ladder §3.2)
  let materialSource: InventoryItem['materialSource'] = 'visual'
  const materialLabel = entry.materialLabel

  // Items whose material genuinely can't be inferred visually start fully unknown.
  if (catalogId === 'kettle-unknown' || catalogId === 'mug-vintage') {
    materialSource = 'unknown'
    mc = 0.3
  }
  // User-added / user-corrected items: the user states the material.
  if (idSource === 'user_added') {
    materialSource = 'followup'
    mc = 0.85
    known.add('material')
  }

  if (detected && confirmedProposedFlags) {
    flags.push(...detected.proposedFlags)
    if (detected.proposedFlags.length > 0) known.add('condition')
  }

  // Questionnaire → factor priors (mappings live with the rule set in the real product).
  const a = answers
  const cookF = a.cook === 'Most days' ? 3 : a.cook === 'A few times a week' ? 2 : a.cook === 'Rarely' ? 1 : null
  if (['pan-nonstick', 'board-plastic', 'spatula-plastic'].includes(catalogId) && cookF !== null) {
    f = cookF as InventoryItem['f']
    known.add('frequency')
  }
  if (catalogId === 'containers-plastic') {
    if (a.microwave === 'Yes, a few times a week') {
      flags.push('heating_high')
      f = 2
      known.add('heat').add('frequency')
    } else if (a.microwave === 'Occasionally') {
      flags.push('heating_high')
      f = 1
      known.add('heat').add('frequency')
    } else if (a.microwave === 'Never') {
      f = 2
      known.add('heat').add('frequency')
    }
    if (a.oily === 'Often' || a.oily === 'Sometimes') {
      flags.push('fat_or_acid_food_contact')
      known.add('fat_acid')
    } else if (a.oily === 'Never') {
      known.add('fat_acid')
    }
    if (a.dishwasher === 'Yes, regularly') flags.push('heating_moderate')
  }
  if (catalogId.startsWith('kettle')) {
    const kf = a.hotdrinks === 'Daily or more' ? 3 : a.hotdrinks === 'A few times a week' ? 2 : a.hotdrinks === 'Rarely' ? 1 : null
    if (kf !== null) {
      f = kf as InventoryItem['f']
      known.add('frequency')
    }
  }
  if (catalogId.startsWith('bottle')) {
    const bf = a.bottle === 'Yes, daily' ? 3 : a.bottle === 'Sometimes' ? 2 : a.bottle === 'No' ? 0 : null
    if (bf !== null) {
      f = bf as InventoryItem['f']
      known.add('frequency')
    }
  }
  if (catalogId === 'pan-nonstick') {
    if (a['cookware-age'] === 'Over 5 years') {
      flags.push('age_over_5_years')
      known.add('age')
    } else if (a['cookware-age'] === 'Under 2 years' || a['cookware-age'] === '2–5 years') {
      known.add('age')
    }
  }
  if (['jars-glass', 'mug-vintage', 'spoon-wood'].includes(catalogId) && f === null) {
    // Low-stakes defaults for demo simplicity, surfaced as known weekly/rare use.
    f = catalogId === 'mug-vintage' ? 1 : catalogId === 'jars-glass' ? 1 : 2
    known.add('frequency')
  }

  const unknownFields = entry.requiredFields.filter((rf) => !known.has(rf))
  return {
    key,
    catalogId,
    idSource,
    idc: idSource === 'model' ? (detected?.modelIdc ?? 0.5) : 1,
    materialSource,
    materialLabel,
    mc,
    f,
    flags: [...new Set(flags)],
    unknownFields,
    requiredFieldCount: entry.requiredFields.length,
  }
}

/** Static priority for the follow-up queue (highest first), capped per session. */
const FOLLOWUP_PRIORITY = ['pan-coating', 'pan-heat', 'containers-code', 'kettle-interior', 'board-marks', 'containers-oily', 'pan-age', 'spatula-heat']

export function deriveFollowUps(items: InventoryItem[], perSessionCap: number, perItemCap: number): FollowUpQuestion[] {
  const bank: FollowUpQuestion[] = []
  for (const item of items) {
    const qs = FOLLOWUP_BANK.filter((q) => q.itemKey === item.key && item.unknownFields.includes(q.resolvesField)).slice(0, perItemCap)
    bank.push(...qs)
  }
  bank.sort((x, y) => FOLLOWUP_PRIORITY.indexOf(x.id) - FOLLOWUP_PRIORITY.indexOf(y.id))
  return bank.slice(0, perSessionCap)
}

/** Follow-up bank, keyed to scenario item keys. Curated, never AI-generated (per canon). */
export const FOLLOWUP_BANK: FollowUpQuestion[] = [
  {
    id: 'pan-coating',
    itemKey: 'pan1',
    text: 'Is this pan nonstick-coated (rather than bare metal)?',
    resolvesField: 'material',
    options: [
      { label: 'Yes, it’s nonstick-coated', apply: { setMaterial: { label: 'PTFE nonstick coating (you confirmed)', mc: 0.85, source: 'followup' } } },
      { label: 'No, it’s bare metal', apply: { setMaterial: { label: 'Bare metal (you confirmed)', mc: 0.85, source: 'followup' } } },
      { label: 'I don’t know', apply: { unknown: true } },
    ],
  },
  {
    id: 'pan-heat',
    itemKey: 'pan1',
    text: 'Do you usually cook on medium-high or high heat with this pan?',
    resolvesField: 'heat',
    options: [
      { label: 'Yes, high heat', apply: { setFlag: 'heating_high' } },
      { label: 'No, low to medium', apply: { clearFlagPossible: true } },
      { label: 'I don’t know', apply: { unknown: true } },
    ],
  },
  {
    id: 'pan-age',
    itemKey: 'pan1',
    text: 'Is this pan more than 5 years old?',
    resolvesField: 'age',
    options: [
      { label: 'Yes', apply: { setFlag: 'age_over_5_years' } },
      { label: 'No', apply: { clearFlagPossible: true } },
      { label: 'I don’t know', apply: { unknown: true } },
    ],
  },
  {
    id: 'containers-code',
    itemKey: 'containers1',
    text: 'Check the base of one container — what recycling code do you see?',
    resolvesField: 'material',
    options: [
      { label: 'Code 5 (PP)', apply: { setMaterial: { label: 'Polypropylene — code 5 (you checked)', mc: 0.85, source: 'followup' } } },
      { label: 'A different code', apply: { setMaterial: { label: 'Other plastic — coded (you checked)', mc: 0.85, source: 'followup' } } },
      { label: 'I don’t know / no code', apply: { unknown: true } },
    ],
  },
  {
    id: 'containers-oily',
    itemKey: 'containers1',
    text: 'Do these containers regularly hold oily or acidic food?',
    resolvesField: 'fat_acid',
    options: [
      { label: 'Yes', apply: { setFlag: 'fat_or_acid_food_contact' } },
      { label: 'No', apply: { clearFlagPossible: true } },
      { label: 'I don’t know', apply: { unknown: true } },
    ],
  },
  {
    id: 'kettle-interior',
    itemKey: 'kettle1',
    text: 'Look inside the kettle — is the interior plastic or metal?',
    resolvesField: 'material',
    options: [
      { label: 'Plastic', apply: { setMaterial: { label: 'Plastic interior (you checked)', mc: 0.85, source: 'followup' }, switchCatalogTo: 'kettle-plastic' } },
      { label: 'Metal / stainless', apply: { setMaterial: { label: 'Stainless interior (you checked)', mc: 0.85, source: 'followup' }, switchCatalogTo: 'kettle-stainless' } },
      { label: 'I can’t tell', apply: { unknown: true } },
    ],
  },
  {
    id: 'board-marks',
    itemKey: 'board1',
    text: 'Does the cutting board have deep knife scoring or shaved patches?',
    resolvesField: 'condition',
    options: [
      { label: 'Yes, deeply scored', apply: { setFlag: 'visible_wear_abrasion' } },
      { label: 'No, fairly smooth', apply: { clearFlagPossible: true } },
      { label: 'I don’t know', apply: { unknown: true } },
    ],
  },
]
