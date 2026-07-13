/**
 * Phase 0 mock catalog — 20 common kitchen items.
 *
 * EVERYTHING HERE IS AN ILLUSTRATIVE PLACEHOLDER. Evidence Strength values,
 * freshness dates, avoidability, and costs demonstrate the scoring mechanism;
 * they are NOT real scientific assessments and cite no sources. The real
 * product renders only expert-reviewed Evidence Ledger rows
 * (docs/EXPOSURE-SCORING-SYSTEM.md §3.1).
 */
import type { CatalogEntry } from '../types'

const DEMO_SUMMARY = (pair: string, e: number) =>
  `Illustrative placeholder: in the real product this panel shows an expert-approved plain-English summary of the Evidence Ledger sources for “${pair}”, assessed E${e} for demo purposes only.`

const DEMO_LIMITATION =
  'Demo data — no real sources are attached. Real assessments carry citations, reviewer identity, and review dates.'

export const CATALOG: CatalogEntry[] = [
  {
    id: 'pan-nonstick',
    name: 'Nonstick frying pan',
    category: 'cookware',
    icon: '🍳',
    materialLabel: 'PTFE nonstick coating (visual guess)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 3,
        reviewedMonthsAgo: 4,
        summary: DEMO_SUMMARY('worn nonstick coating × ingestion', 3),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'condition', 'heat', 'frequency', 'age'],
    actions: [
      {
        id: 'pan-swap',
        kind: 'swap',
        label: 'Replace with an uncoated (cast iron / stainless) pan',
        costUsd: 35,
        avoidability: 0.9,
        note: 'Widely available; behaves differently but covers the same cooking.',
        postState: { replacementCatalogId: 'pan-uncoated' },
      },
      {
        id: 'pan-habit',
        kind: 'habit',
        label: 'Retire this pan for high-heat cooking; keep for low heat only',
        costUsd: 0,
        avoidability: 0.6,
        note: 'Free; reduces the heat condition while you decide on a replacement.',
        postState: { removeFlags: ['heating_high'] },
      },
    ],
  },
  {
    id: 'containers-plastic',
    name: 'Plastic food storage containers (set)',
    category: 'storage',
    icon: '🥡',
    materialLabel: 'Polypropylene (visual guess)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 2,
        reviewedMonthsAgo: 28, // stale on purpose: shows Data Freshness driving the band
        summary: DEMO_SUMMARY('polypropylene food container × ingestion', 2),
        limitation: DEMO_LIMITATION + ' This demo assessment is 28 months old — freshness lowers confidence and queues re-review.',
      },
    ],
    requiredFields: ['material', 'heat', 'frequency', 'fat_acid', 'age'],
    actions: [
      {
        id: 'containers-habit',
        kind: 'habit',
        label: 'Stop microwaving food in these; transfer to a plate or glass first',
        costUsd: 0,
        avoidability: 1.0,
        note: 'Free and removes the heating condition entirely.',
        postState: { removeFlags: ['heating_high', 'heating_moderate'] },
      },
      {
        id: 'containers-swap',
        kind: 'swap',
        label: 'Replace with a glass storage set',
        costUsd: 30,
        avoidability: 0.95,
        note: 'Near-equivalent substitute for storage and reheating.',
        postState: { replacementCatalogId: 'containers-glass' },
      },
    ],
  },
  {
    id: 'board-plastic',
    name: 'Plastic cutting board',
    category: 'boards',
    icon: '🔪',
    materialLabel: 'HDPE plastic (visual guess)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 2,
        reviewedMonthsAgo: 8,
        summary: DEMO_SUMMARY('scored plastic cutting board × ingestion', 2),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'condition', 'frequency'],
    actions: [
      {
        id: 'board-swap',
        kind: 'swap',
        label: 'Replace with a wooden cutting board',
        costUsd: 25,
        avoidability: 0.85,
        note: 'Common, affordable alternative; needs hand-washing.',
        postState: { replacementCatalogId: 'board-wood' },
      },
    ],
  },
  {
    id: 'kettle-unknown',
    name: 'Electric kettle',
    category: 'appliances',
    icon: '🫖',
    materialLabel: 'Interior material not visible',
    assessments: [
      {
        pathway: 'ingestion',
        e: 2,
        reviewedMonthsAgo: 6,
        summary: DEMO_SUMMARY('plastic kettle interior × ingestion', 2),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'kettle-plastic',
    name: 'Electric kettle (plastic interior)',
    category: 'appliances',
    icon: '🫖',
    materialLabel: 'Plastic interior (user-stated)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 2,
        reviewedMonthsAgo: 6,
        summary: DEMO_SUMMARY('plastic kettle interior × ingestion (boiling water contact)', 2),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [
      {
        id: 'kettle-swap',
        kind: 'swap',
        label: 'Replace with a stainless or glass interior kettle',
        costUsd: 40,
        avoidability: 0.9,
        note: 'Same function; removes hot-water-on-plastic contact.',
        postState: { replacementCatalogId: 'kettle-stainless' },
      },
    ],
  },
  {
    id: 'kettle-stainless',
    name: 'Electric kettle (stainless interior)',
    category: 'appliances',
    icon: '🫖',
    materialLabel: 'Stainless steel interior (user-stated)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 1,
        reviewedMonthsAgo: 6,
        summary: DEMO_SUMMARY('stainless kettle interior × ingestion', 1),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'mug-vintage',
    name: 'Vintage glazed ceramic mug',
    category: 'tableware',
    icon: '☕',
    materialLabel: 'Ceramic — glaze type cannot be determined visually',
    assessments: [
      {
        pathway: 'ingestion',
        e: 2,
        reviewedMonthsAgo: 10,
        summary: DEMO_SUMMARY('unverified vintage ceramic glaze × ingestion', 2),
        limitation:
          DEMO_LIMITATION + ' Glaze composition is only resolvable by lab testing — the estimate is held at “Requires Testing”, not guessed.',
        labOnlyResolvable: true,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [
      {
        id: 'mug-habit',
        kind: 'habit',
        label: 'Use for display (not hot drinks) until the glaze can be tested',
        costUsd: 0,
        avoidability: 0.7,
        note: 'Free; a lab test (future feature) is the only way to resolve this one.',
        postState: { setF: 0 },
      },
    ],
  },
  {
    id: 'bottle-steel',
    name: 'Stainless steel water bottle',
    category: 'hydration',
    icon: '🍶',
    materialLabel: 'Stainless steel (visual guess)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 1,
        reviewedMonthsAgo: 10,
        summary: DEMO_SUMMARY('stainless bottle × ingestion', 1),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'bottle-plastic',
    name: 'Plastic water bottle (reused daily)',
    category: 'hydration',
    icon: '🧴',
    materialLabel: 'PET/plastic (user-stated)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 2,
        reviewedMonthsAgo: 10,
        summary: DEMO_SUMMARY('reused plastic bottle × ingestion', 2),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [
      {
        id: 'bottle-swap',
        kind: 'swap',
        label: 'Replace with a stainless steel bottle',
        costUsd: 25,
        avoidability: 0.95,
        note: 'Direct substitute for daily carry.',
        postState: { replacementCatalogId: 'bottle-steel' },
      },
    ],
  },
  {
    id: 'jars-glass',
    name: 'Glass storage jars',
    category: 'storage',
    icon: '🫙',
    materialLabel: 'Glass',
    assessments: [
      {
        pathway: 'ingestion',
        e: 1,
        reviewedMonthsAgo: 4,
        summary: DEMO_SUMMARY('glass storage × ingestion', 1),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'spoon-wood',
    name: 'Wooden cooking spoon',
    category: 'utensils',
    icon: '🥄',
    materialLabel: 'Wood',
    assessments: null, // deliberately unassessed: shows the honest "not yet assessed" state
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'spatula-plastic',
    name: 'Plastic / nylon spatula set',
    category: 'utensils',
    icon: '🍴',
    materialLabel: 'Nylon (user-stated)',
    assessments: [
      {
        pathway: 'ingestion',
        e: 1,
        reviewedMonthsAgo: 5,
        summary: DEMO_SUMMARY('nylon utensils with hot food contact × ingestion', 1),
        limitation: DEMO_LIMITATION,
      },
    ],
    requiredFields: ['material', 'heat', 'frequency'],
    actions: [
      {
        id: 'spatula-swap',
        kind: 'swap',
        label: 'Replace with wood or stainless utensils',
        costUsd: 15,
        avoidability: 0.9,
        note: 'Cheap, widely available substitute.',
        postState: { replacementCatalogId: 'utensils-steel' },
      },
    ],
  },
  // ---- Replacement targets (used to compute honest post-swap IREs) ----
  {
    id: 'pan-uncoated',
    name: 'Uncoated pan (cast iron / stainless)',
    category: 'cookware',
    icon: '🍳',
    materialLabel: 'Bare metal',
    assessments: [
      { pathway: 'ingestion', e: 1, reviewedMonthsAgo: 4, summary: DEMO_SUMMARY('uncoated cookware × ingestion', 1), limitation: DEMO_LIMITATION },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'containers-glass',
    name: 'Glass storage set',
    category: 'storage',
    icon: '🫙',
    materialLabel: 'Glass (plastic lids vary)',
    assessments: [
      { pathway: 'ingestion', e: 1, reviewedMonthsAgo: 4, summary: DEMO_SUMMARY('glass storage with plastic lids × ingestion', 1), limitation: DEMO_LIMITATION },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'board-wood',
    name: 'Wooden cutting board',
    category: 'boards',
    icon: '🪵',
    materialLabel: 'Hardwood',
    assessments: [
      { pathway: 'ingestion', e: 1, reviewedMonthsAgo: 4, summary: DEMO_SUMMARY('wooden cutting board × ingestion', 1), limitation: DEMO_LIMITATION },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  {
    id: 'utensils-steel',
    name: 'Wood / stainless utensil set',
    category: 'utensils',
    icon: '🥄',
    materialLabel: 'Wood and stainless steel',
    assessments: [
      { pathway: 'ingestion', e: 0, reviewedMonthsAgo: 4, summary: DEMO_SUMMARY('wood/stainless utensils × ingestion', 0), limitation: DEMO_LIMITATION },
    ],
    requiredFields: ['material', 'frequency'],
    actions: [],
  },
  // ---- Add-item picker entries (minimal; most are honestly "not yet assessed") ----
  { id: 'wrap-cling', name: 'Cling wrap / plastic film', category: 'wrap', icon: '🧻', materialLabel: 'LDPE/PVC film (varies)', assessments: null, requiredFields: ['material', 'frequency'], actions: [] },
  { id: 'foil-aluminum', name: 'Aluminum foil', category: 'wrap', icon: '🪙', materialLabel: 'Aluminum', assessments: null, requiredFields: ['material', 'frequency'], actions: [] },
  { id: 'takeout-reused', name: 'Reused takeout containers', category: 'storage', icon: '🍱', materialLabel: 'Mixed plastics (varies)', assessments: null, requiredFields: ['material', 'heat', 'frequency'], actions: [] },
  { id: 'mat-silicone', name: 'Silicone baking mat', category: 'cookware', icon: '🧁', materialLabel: 'Silicone', assessments: null, requiredFields: ['material', 'frequency'], actions: [] },
  { id: 'pan-ceramic', name: 'Ceramic-coated pan', category: 'cookware', icon: '🥘', materialLabel: 'Ceramic coating (varies)', assessments: null, requiredFields: ['material', 'condition', 'frequency'], actions: [] },
  { id: 'pot-stainless', name: 'Stainless steel pot', category: 'cookware', icon: '🍲', materialLabel: 'Stainless steel', assessments: null, requiredFields: ['material', 'frequency'], actions: [] },
  { id: 'pitcher-filter', name: 'Water filter pitcher', category: 'hydration', icon: '🚰', materialLabel: 'Plastic housing + filter', assessments: null, requiredFields: ['material', 'frequency'], actions: [] },
  { id: 'sponge-kitchen', name: 'Kitchen sponge', category: 'cleaning', icon: '🧽', materialLabel: 'Synthetic foam', assessments: null, requiredFields: ['material', 'frequency'], actions: [] },
]

export const catalogById = (id: string): CatalogEntry => {
  const entry = CATALOG.find((c) => c.id === id)
  if (!entry) throw new Error(`Unknown catalog id: ${id}`)
  return entry
}
