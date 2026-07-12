# UNSEEN — Data Model

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `PRODUCT-REQUIREMENTS-DOCUMENT.md`, `MVP-SCOPE.md`, `USER-FLOWS.md`, `TECHNICAL-ARCHITECTURE.md`, `EXPOSURE-SCORING-SYSTEM.md`, `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `BUILD-ROADMAP.md`, `COMPETITIVE-MOAT.md`, `OPEN-QUESTIONS.md`

This document defines the relational data model for UNSEEN on **Supabase Postgres** (see `TECHNICAL-ARCHITECTURE.md` for the stack decision; note it intentionally diverges from the pitch deck's Firebase suggestion because the product/evidence/scoring data is fundamentally relational, SQL gives auditability for our commercial-separation guarantees, Row Level Security enforces per-household privacy in the database itself, and Postgres is a credible path toward graph-style queries for the **Exposure Graph**).

The model applies from **Phase 1 — MVP Alpha** onward. The Phase 0 clickable prototype is fully mocked with no accounts and no backend (`MVP-SCOPE.md`), but its mock JSON mirrors these shapes so the prototype-to-alpha transition is a persistence change, not a redesign.

All `CREATE TABLE` statements in this document are **illustrative planning sketches**, not migrations. Column lists are the intended minimum; indexes, triggers, and constraint details are implementation work. All numeric defaults flagged as placeholders (retention windows tied to canon, weight values, cost estimates) are **assumptions for planning** unless marked otherwise.

---

## 1. Design principles

1. **Every scientific or identification datum carries provenance and confidence.** Source, confidence, model/reviewer identity, version, and timestamps are first-class columns, not comments. This is a universal column pattern (§5).
2. **Four data classes everywhere.** Every stored fact is classed as **Evidence / Assumption / Estimate / Confirmed Lab Result** via a shared enum (§6). The UI distinguishes them visually; the database distinguishes them structurally.
3. **AI proposes, users confirm, experts publish.** A **Detected Object** (raw AI candidate) is a different table from an **Inventory Item** (user-confirmed). A draft `material_assessments` row is invisible to users until an expert publishes it. The LLM never writes scientific content into the **Evidence Ledger**.
4. **Scores are reproducible forever.** Every `item_scores` row snapshots all ten factor values plus the **Scoring Rule Set** version, so any historical **Item Relevance Estimate (IRE)** can be re-derived byte-for-byte (§10).
5. **Privacy by schema.** Household data is minimized at write time (region not address, age brackets not child identities), private by default in storage, scoped by RLS, and deletable by cascade (§7–§9).
6. **Commercial separation is structural.** Scoring and Evidence Ledger tables live in schemas that commercial/affiliate code has no grants on, and vice versa: scoring roles have **no read access** to any commercial data. Brands can submit data through a review pipeline; nothing in the schema lets payment influence a score (§4.4, §7).
7. **The relational model is the seed of the Exposure Graph.** Entities are nodes, foreign keys are edges; we deliberately name and shape them so graph-style traversal is a query pattern, not a rebuild (§11).

### Schema layout

| Postgres schema | Contents | Access class |
|---|---|---|
| `app` | Household-scoped operational data (households → swaps) | Household-scoped RLS |
| `ledger` | Evidence Ledger + product/material catalog + rule sets | Public read (published rows only); admin write |
| `ops` | Audit log, deletion requests, review queues | Admin/service-role only |
| `commerce` (future, Phase 3+) | Affiliate/partner/payment metadata | Structurally isolated; **no grants to scoring roles, and scoring schemas grant nothing to commerce roles** |

Naming conventions: snake_case plural table names; `id uuid primary key default gen_random_uuid()`; `created_at timestamptz not null default now()`; soft-delete only where a grace period is required (§8); enums as Postgres enum types shared across schemas.

---

## 2. Entity overview

| Entity (table) | Schema | Purpose | RLS class | First needed |
|---|---|---|---|---|
| Household (`app.households`) | app | The tenant unit; minimal profile, region, goal | Household-scoped | Private Beta (P1) |
| HouseholdMember (`app.household_members`) | app | Links auth users to a household; minimal PII | Household-scoped | Private Beta (P1) |
| QuestionnaireResponse (`app.questionnaire_responses`) | app | Onboarding questionnaire answers + item-level **Follow-up Questions** | Household-scoped | Private Beta (P1) |
| ScanSession (`app.scan_sessions`) | app | One **Scan Session**: capture → identify → confirm pass; per-scan cost tracking | Household-scoped | Private Beta (P1) |
| MediaAsset (`app.media_assets`) | app | Private-storage keyframes/photos; retention + processing state | Household-scoped | Private Beta (P1) |
| DetectedObject (`app.detected_objects`) | app | Raw AI identification candidates (model, version, label, confidence, bounding ref) | Household-scoped | Private Beta (P1) |
| InventoryItem (`app.inventory_items`) | app | User-confirmed **Inventory Items** with provenance | Household-scoped | Private Beta (P1) |
| ItemScore (`app.item_scores`) | app | Immutable score snapshots: IRE + all 10 factors + rule-set version | Household-scoped (read); written by scoring service only | Private Beta (P1) |
| ActionRecommendation (`app.action_recommendations`) | app | Ranked **Action Queue** entries with **Recommendation Priority (RP)** | Household-scoped | Private Beta (P1) |
| SwapEvent (`app.swap_events`) | app | Completed **Swaps** (replacements and habit changes) | Household-scoped | Private Beta (P2) |
| BudgetPlan (`app.budget_plans`) | app | User's replacement budget for budget-aware ranking | Household-scoped | Private Beta (P1) |
| LabResult (`app.lab_results`) | app | Future-proofing: lab-verified measurements (water/dust/product) | Household-scoped | Later Expansion (schema reserved now) |
| ConsentRecord (`app.consent_records`) | app | Versioned consent grants/revocations (ToS, privacy, training opt-in, photo retention) | Household-scoped (read own); append-only | Private Beta (P1) |
| ProductCatalogItem (`ledger.product_catalog_items`) | ledger | Curated product/category taxonomy the vision output is constrained to | Public read (published) | Private Beta (P1) |
| MaterialProfile (`ledger.material_profiles`) | ledger | Canonical materials (e.g., PTFE-coated aluminum, polypropylene) | Public read (published) | Private Beta (P1) |
| MaterialAssessment (`ledger.material_assessments`) | ledger | Evidence Ledger core: material × pathway × **Evidence Strength (E)**, review workflow | Public read (published only); admin write | Private Beta (P1) |
| EvidenceSource (`ledger.evidence_sources`) | ledger | Citations: URL, type, publication date, retrieval date | Public read | Private Beta (P1) |
| ExposurePathway (`ledger.exposure_pathways`) | ledger | Pathway reference rows + **Exposure Pathway Weight (P)** with review status | Public read | Private Beta (P1) |
| ScoringRuleSet (`ledger.scoring_rule_sets`) | ledger | Versioned deterministic scoring JSON with effective dates and approvals | Public read (published); admin write | Private Beta (P1) |
| AuditLog (`ops.audit_log`) | ops | Append-only trail of admin/expert/system mutations | Admin-only | Private Beta (P1) |
| DeletionRequest (`ops.deletion_requests`) | ops | Tracks user deletion requests through completion | User creates/reads own via Edge Function; admin processes | Private Beta (P2) |

Support/join tables (detailed inline below): `ledger.assessment_sources` (assessment ↔ citation), `ledger.catalog_item_materials` (default material composition per catalog item), `ledger.question_catalog` (versioned questionnaire/follow-up question definitions), `ledger.alternative_options` (curated affiliate-free alternatives; Phase 2).

---

## 3. ER diagram

```mermaid
erDiagram
    HOUSEHOLDS ||--o{ HOUSEHOLD_MEMBERS : "has"
    HOUSEHOLDS ||--o{ QUESTIONNAIRE_RESPONSES : "answers"
    HOUSEHOLDS ||--o{ SCAN_SESSIONS : "runs"
    HOUSEHOLDS ||--o{ BUDGET_PLANS : "sets"
    HOUSEHOLDS ||--o{ CONSENT_RECORDS : "grants"
    HOUSEHOLDS ||--o{ DELETION_REQUESTS : "files"
    HOUSEHOLDS ||--o{ LAB_RESULTS : "receives (future)"
    SCAN_SESSIONS ||--o{ MEDIA_ASSETS : "captures"
    SCAN_SESSIONS ||--o{ DETECTED_OBJECTS : "produces"
    MEDIA_ASSETS ||--o{ DETECTED_OBJECTS : "appears in"
    DETECTED_OBJECTS |o--o| INVENTORY_ITEMS : "confirmed as"
    HOUSEHOLDS ||--o{ INVENTORY_ITEMS : "owns"
    INVENTORY_ITEMS }o--o| PRODUCT_CATALOG_ITEMS : "matches"
    INVENTORY_ITEMS }o--o| MATERIAL_PROFILES : "probable material"
    INVENTORY_ITEMS ||--o{ QUESTIONNAIRE_RESPONSES : "follow-up answers"
    INVENTORY_ITEMS ||--o{ ITEM_SCORES : "scored as"
    MATERIAL_PROFILES ||--o{ MATERIAL_ASSESSMENTS : "assessed"
    EXPOSURE_PATHWAYS ||--o{ MATERIAL_ASSESSMENTS : "per pathway"
    MATERIAL_ASSESSMENTS }o--o{ EVIDENCE_SOURCES : "cites (via assessment_sources)"
    MATERIAL_ASSESSMENTS ||--o{ ITEM_SCORES : "E input for"
    SCORING_RULE_SETS ||--o{ ITEM_SCORES : "computed under"
    ITEM_SCORES ||--o{ ACTION_RECOMMENDATIONS : "drives"
    ACTION_RECOMMENDATIONS |o--o{ SWAP_EVENTS : "completed via"
    INVENTORY_ITEMS ||--o{ SWAP_EVENTS : "replaced/changed by"
    PRODUCT_CATALOG_ITEMS ||--o{ CATALOG_ITEM_MATERIALS : "default composition"
    MATERIAL_PROFILES ||--o{ CATALOG_ITEM_MATERIALS : "of material"
    LAB_RESULTS }o--o| INVENTORY_ITEMS : "verifies (future)"
```

`ops.audit_log` is omitted from the diagram: it references every mutable ledger/ops table polymorphically (`entity_type`, `entity_id`) rather than by foreign key.

---

## 4. Entities in detail

### 4.1 Household tenancy and profile

#### `app.households`

The tenant. Deliberately thin: everything sensitive that we can avoid storing, we do not store (§9).

| Field | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `region_state` | text nullable | Optional US state code, e.g. `"CO"` — an optional onboarding field (`PRODUCT-REQUIREMENTS-DOCUMENT.md` FR-1); **never a street address** |
| `region_zip3` | text nullable | First 3 ZIP digits, optional; reserved for future water-quality context (open question §12) |
| `primary_goal` | enum | From onboarding: `reduce_plastic`, `reduce_pfas`, `general`, … |
| `household_size_bucket` | enum | `1`, `2`, `3_4`, `5_plus` — bucket, not roster |
| `children_present` | boolean | Age brackets in `child_age_brackets` (enum[]); **no child names, birthdates, or profiles** (COPPA, v1) |
| `pets_present` | boolean | Coarse flag for future recommendation context |
| `plan_tier` | enum | `free`, `household` (Public MVP) |
| `created_at`, `deleted_at` | timestamptz | `deleted_at` = start of deletion grace period (§8) |

```sql
create table app.households (
  id                  uuid primary key default gen_random_uuid(),
  region_state        text     check (char_length(region_state) = 2),   -- optional; null = not provided
  region_zip3         text     check (region_zip3 ~ '^[0-9]{3}$'),
  primary_goal        app.household_goal not null default 'general',
  household_size_bucket app.size_bucket not null default '2',
  children_present    boolean not null default false,
  child_age_brackets  app.age_bracket[] not null default '{}',
  pets_present        boolean not null default false,
  plan_tier           app.plan_tier not null default 'free',
  created_at          timestamptz not null default now(),
  deleted_at          timestamptz
);
```

#### `app.household_members`

Joins Supabase `auth.users` to a household. v1 assumption: one household per auth user; the schema allows relaxing this later. All members are adults (no child accounts in v1).

| Field | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK → households, `on delete cascade` | |
| `auth_user_id` | uuid FK → `auth.users`, unique | Email/credentials live in Supabase Auth, not here |
| `role` | enum | `owner`, `member` |
| `display_name` | text | First name or nickname only — minimal PII |
| `is_adult_attested` | boolean, must be true | Self-attestation at signup; COPPA guard |
| `created_at` | timestamptz | |

#### `app.questionnaire_responses`

One row per answered question. Covers both the onboarding lifestyle/habits questionnaire (`scope = 'household'`) and per-item **Follow-up Questions** asked when material or usage cannot be determined visually (`scope = 'inventory_item'`). Question text, options, and mapping-to-factors live in the versioned `ledger.question_catalog`, so answers stay re-interpretable as the questionnaire evolves.

| Field | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK, cascade | |
| `inventory_item_id` | uuid FK nullable, cascade | Set only for Follow-up Questions |
| `question_key` | text | FK-like reference into `ledger.question_catalog` |
| `question_version` | int | Version of the question definition when answered |
| `answer` | jsonb | Validated against the question's answer schema at write time |
| `data_class` | enum | Usually `assumption` (self-report) — see §6 |
| `answered_by` | uuid FK → household_members | |
| `answered_at` | timestamptz | |
| `superseded_by` | uuid nullable self-FK | Re-answers supersede rather than overwrite (audit trail) |

### 4.2 Capture pipeline: scan → media → detection → confirmed inventory

#### `app.scan_sessions`

One **Scan Session** = one capture + identification + confirmation pass over a room (v1: kitchen only, but `room_type` is an enum from day one because rooms are a first-class node in the Exposure Graph).

| Field | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK, cascade | |
| `initiated_by` | uuid FK → household_members | |
| `room_type` | enum | `kitchen` (v1); enum reserved for Later Expansion rooms |
| `capture_mode` | enum | `photos`, `guided_video` (photo-first per `MVP-SCOPE.md`) |
| `status` | enum | `capturing → uploading → identifying → confirming → complete`, or `abandoned` |
| `keyframe_count` | int | |
| `identification_cost_usd` | numeric(8,4) | Per-scan vision-model unit cost, tracked from day one (canonical planning reference: ~$0.05–$0.15/scan at prototype volumes — **assumption**) |
| `model_name`, `model_version` | text | Vision pipeline used for this session |
| `started_at`, `completed_at` | timestamptz | Activation metric (≥55% scan completion) is measured off these |

#### `app.media_assets`

Private-storage pointers with retention machinery. **Raw video is never stored server-side**: the client extracts keyframes and uploads only those; the raw video never leaves the device via our pipeline (canon media-handling rule; enforced in the client and validated by upload type checks). EXIF/GPS metadata is stripped client-side before upload.

```sql
create table app.media_assets (
  id                 uuid primary key default gen_random_uuid(),
  household_id       uuid not null references app.households(id) on delete cascade,
  scan_session_id    uuid references app.scan_sessions(id) on delete cascade,
  asset_type         app.media_asset_type not null,     -- 'keyframe' | 'photo' | 'lab_document' | 'receipt' (future)
  storage_bucket     text not null default 'household-media',   -- PRIVATE bucket; access via short-lived signed URLs only
  storage_path       text not null,                     -- 'household/{household_id}/scan/{scan_session_id}/{asset_id}.jpg'
  mime_type          text not null,
  width_px           int,
  height_px          int,
  sha256             text not null,                     -- dedupe + integrity
  processing_status  app.processing_status not null default 'uploaded',
                       -- 'uploaded' | 'processing' | 'processed' | 'failed'
  retention_policy   app.retention_policy not null default 'default_90d_after_confirm',
                       -- 'default_90d_after_confirm' | 'user_opt_keep' | 'delete_after_processing'
  retain_until       timestamptz,                       -- set when the owning Scan Session completes confirmation
  purged_at          timestamptz,                       -- storage object removed; row kept briefly as tombstone, then deleted
  created_at         timestamptz not null default now()
);
```

Retention default (canon): keyframes kept **90 days after confirmation**, then reduced to derived inventory data unless the user opts to keep photos. A nightly job purges storage objects past `retain_until` (§8).

#### `app.detected_objects`

Raw AI identification candidates. Never shown as fact — every row is pending user action. This table is also the training-signal and accuracy-measurement surface for the ≥80% identification-precision exit criterion.

```sql
create table app.detected_objects (
  id                  uuid primary key default gen_random_uuid(),
  household_id        uuid not null references app.households(id) on delete cascade,
  scan_session_id     uuid not null references app.scan_sessions(id) on delete cascade,
  media_asset_id      uuid not null references app.media_assets(id) on delete cascade,
  model_name          text not null,                    -- e.g. 'claude-vision-proxy'
  model_version       text not null,                    -- exact model id string for reproducibility
  raw_label           text not null,                    -- model's own words, kept verbatim
  catalog_category_key text references ledger.product_catalog_items(category_key),
                        -- null = outside curated taxonomy → surfaced as 'unrecognized — ask user'
  identification_confidence numeric(4,3) not null check (identification_confidence between 0 and 1),  -- IDC (raw)
  probable_material_key text references ledger.material_profiles(material_key),
  material_confidence numeric(4,3) check (material_confidence between 0 and 1),                        -- MC (raw)
  bounding_ref        jsonb not null,                   -- {x, y, w, h, frame_ts?} normalized 0–1 coords
  status              app.detection_status not null default 'pending',
                        -- 'pending' | 'confirmed' | 'corrected' | 'rejected' | 'expired'
  data_class          ledger.data_class not null default 'estimate',
  created_at          timestamptz not null default now(),
  resolved_at         timestamptz
);
```

#### `app.inventory_items`

The user-confirmed truth about what is in the kitchen. Provenance is explicit: every item records whether it came from a confirmed detection, a corrected detection, or manual user entry — and **Identification Confidence (IDC)** goes to 1.0 on user confirmation (user-added items are 1.0 by definition).

```sql
create table app.inventory_items (
  id                   uuid primary key default gen_random_uuid(),
  household_id         uuid not null references app.households(id) on delete cascade,
  scan_session_id      uuid references app.scan_sessions(id) on delete set null,
  detected_object_id   uuid references app.detected_objects(id) on delete set null,
  provenance           app.item_provenance not null,
                         -- 'ai_confirmed' | 'ai_corrected' | 'user_added'
  catalog_item_id      uuid references ledger.product_catalog_items(id),
  category_key         text not null,                   -- always within curated taxonomy
  display_name         text not null,                   -- user-editable, e.g. 'the black frying pan'
  idc                  numeric(4,3) not null default 1.0,   -- 1.0 once user-confirmed
  material_profile_id  uuid references ledger.material_profiles(id),
  material_confidence  numeric(4,3),                    -- MC: current best value
  material_source      app.material_source,
                         -- 'visual_inference' < 'follow_up_answer' < 'barcode_match' (future) < 'lab_verified' (future)
  material_data_class  ledger.data_class not null default 'assumption',
  frequency_of_use     smallint check (frequency_of_use between 0 and 4),  -- F, from questionnaire/follow-ups
  use_condition_flags  jsonb not null default '{}',     -- {heating, visible_wear, age_years_bucket, fat_acid_contact, aerosolized}
  status               app.item_status not null default 'active',
                         -- 'active' | 'replaced' | 'removed'
  confirmed_by         uuid references app.household_members(id) on delete set null,
  confirmed_at         timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
```

### 4.3 Evidence Ledger and catalog (`ledger` schema)

The **Evidence Ledger** is the only source of scientific claims shown to users. LLMs may draft internal summaries into a review queue, but nothing reaches `published` status without a named human reviewer, and user-facing explanation text is templated and filled only from published ledger rows (anti-hallucination architecture, `TECHNICAL-ARCHITECTURE.md`).

#### `ledger.product_catalog_items`

Curated product/category taxonomy. The vision model's structured output is constrained to `category_key` values from this table; anything else maps to "unrecognized — ask user."

| Field | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `category_key` | text unique | e.g. `cookware.nonstick_pan`, `storage.plastic_container` — the top-20 kitchen categories at Private Beta, 1,000+ scored items by Public MVP |
| `display_name` | text | |
| `brand` | text nullable | Optional; category-level rows have no brand |
| `gtin` | text nullable | Reserved for barcode scanning (Later Expansion) |
| `default_material_notes` | text | Human-curated |
| `status` | enum | `draft`, `published`, `retired` |
| `created_by`, `updated_by`, timestamps | | Admin identity for audit |

`ledger.catalog_item_materials` (join): `catalog_item_id`, `material_profile_id`, `typicality` (`typical`/`possible`), `notes` — drives the default probable-material inference and which Follow-up Question to ask.

#### `ledger.material_profiles`

| Field | Type | Notes |
|---|---|---|
| `id` / `material_key` | uuid PK / text unique | e.g. `ptfe_coated_aluminum`, `polypropylene`, `borosilicate_glass`, `stainless_304` |
| `display_name`, `plain_english_summary_template_id` | | Summary text is a reviewed template, not free LLM output |
| `aliases` | text[] | Matching aid for vision raw labels |
| `status` | enum | `draft`, `published`, `retired` |

#### `ledger.material_assessments` — the core Evidence Ledger row

One row per **material × pathway** pair per version, carrying the expert-assigned **Evidence Strength (E0–E4)**. Immutable once published: updates create a new version that supersedes the old, so every historical `item_scores` row keeps pointing at exactly the assessment it used.

```sql
create table ledger.material_assessments (
  id                   uuid primary key default gen_random_uuid(),
  material_profile_id  uuid not null references ledger.material_profiles(id),
  pathway_key          text not null references ledger.exposure_pathways(pathway_key),
                         -- 'ingestion' | 'inhalation' | 'dermal'
  evidence_strength    smallint not null check (evidence_strength between 0 and 4),
                         -- E: 0 none/anecdotal … 4 established consensus/regulation
  strength_rationale   text not null,                  -- reviewer-authored, user-visible via 'why flagged'
  claim_template_id    uuid,                            -- reviewed user-facing wording; no free-form claims
  data_class           ledger.data_class not null default 'evidence',
  status               ledger.review_status not null default 'draft',
                         -- 'draft' | 'expert_reviewed' | 'published' | 'superseded' | 'retracted'
  version              int not null default 1,
  supersedes_id        uuid references ledger.material_assessments(id),
  authored_by          uuid not null,                   -- admin/expert identity (internal users table)
  reviewed_by          uuid,                            -- REQUIRED non-null before status can reach 'expert_reviewed'
  reviewed_at          timestamptz,
  published_at         timestamptz,
  next_review_due      date,                            -- drives Data Freshness (DF) decay
  created_at           timestamptz not null default now(),
  unique (material_profile_id, pathway_key, version)
);
```

#### `ledger.evidence_sources` and `ledger.assessment_sources`

```sql
create table ledger.evidence_sources (
  id               uuid primary key default gen_random_uuid(),
  citation_text    text not null,        -- full formatted citation
  url              text,
  doi              text,
  source_type      ledger.source_type not null,
                     -- 'peer_reviewed' | 'meta_analysis' | 'regulatory' | 'agency_guidance' | 'industry_disclosure'
  publisher        text not null,        -- e.g. 'WHO', 'EPA', journal name
  publication_date date,
  retrieved_at     timestamptz not null, -- when we captured it
  archived_copy_path text,               -- private storage snapshot for link rot
  notes            text,
  created_by       uuid not null,
  created_at       timestamptz not null default now()
);

create table ledger.assessment_sources (
  assessment_id  uuid not null references ledger.material_assessments(id) on delete cascade,
  source_id      uuid not null references ledger.evidence_sources(id),
  role           ledger.citation_role not null default 'supporting',  -- 'primary' | 'supporting' | 'contradicting'
  primary key (assessment_id, source_id)
);
```

Sources are **never machine-generated**. A `contradicting` role exists so uncertainty stays visible rather than being filtered out.

#### `ledger.exposure_pathways`

Tiny reference table making pathway weights auditable rather than hard-coded: `pathway_key`, `display_name`, `weight numeric(3,2)` (**v0 placeholders: ingestion 1.0, inhalation 0.8, dermal 0.5 — expert review required before beta; these are assumptions, not validated science**), `weight_status` (`placeholder` | `expert_reviewed`), `reviewed_by`, `reviewed_at`.

#### `ledger.scoring_rule_sets`

The versioned, deterministic JSON powering the scoring engine (`EXPOSURE-SCORING-SYSTEM.md` owns the semantics).

```sql
create table ledger.scoring_rule_sets (
  id              uuid primary key default gen_random_uuid(),
  version         text not null unique,          -- semver, e.g. '0.1.0'
  rules           jsonb not null,                -- normalization curves, U multiplier caps, band thresholds,
                                                 -- RP formula constants, diversity guard, budget selection params
  rules_sha256    text not null,                 -- integrity check: engine verifies hash before scoring
  changelog       text not null,
  status          ledger.review_status not null default 'draft',
  approved_by     uuid,                          -- REQUIRED before status 'published' (expert review is mandatory per canon)
  approved_at     timestamptz,
  effective_from  timestamptz,
  effective_to    timestamptz,                   -- null = current; at most one row where now() between from/to
  created_at      timestamptz not null default now()
);
```

Illustrative `rules` shape (abbreviated excerpt; values are **v0 placeholders** — `EXPOSURE-SCORING-SYSTEM.md` §9 is the normative v0 shape and values):

```json
{
  "ire": { "e_norm": [0, 0.25, 0.5, 0.75, 1.0], "f_norm": [0, 0.25, 0.5, 0.75, 1.0],
           "u_cap": [0.5, 2.0], "pathway_aggregation": "max" },
  "confidence_band": { "inputs": ["idc", "mc", "df", "k"], "aggregation": "min",
                       "thresholds": { "high_min": 0.80, "medium_min": 0.50 },
                       "cap_if_any_input_assumed": "medium" },
  "rp": { "band_weight": { "high": 1.0, "medium": 0.8, "low": 0.6, "requires_testing": 0.5 },
          "diversity_guard": { "max_per_category": 2, "within_top": 5 } }
}
```

#### `ledger.alternative_options` (Phase 2)

Curated, **affiliate-free** alternatives per category: `category_key`, `catalog_item_id` (the alternative), `cost_estimate_usd`, `cost_bucket` (`$`/`$$`/`$$$`), `avoidability_contribution` (input to **Practical Avoidability (A)**), `curated_by`, `status`. No affiliate URLs, no commission fields — those may exist someday only in `commerce`, keyed separately, and are never readable by scoring roles.

### 4.4 Scoring outputs and the action loop (`app` schema)

#### `app.item_scores` — full audit trail

Append-only. One row per scoring run per item. Snapshots **all ten factors** plus every ledger reference, so `IRE = 100 × norm(E) × norm(F) × U × P` (and the **Confidence Band** over IDC, MC, DF, K) can be re-derived from this row plus the referenced rule set — nothing else. For multi-pathway items, IRE is computed per applicable material × pathway assessment and the item's IRE is the max across pathways (`EXPOSURE-SCORING-SYSTEM.md` §4.1): every pathway-level result is snapshotted in `pathway_scores`, while the scalar columns hold the **winning pathway**.

```sql
create table app.item_scores (
  id                    uuid primary key default gen_random_uuid(),
  inventory_item_id     uuid not null references app.inventory_items(id) on delete cascade,
  household_id          uuid not null references app.households(id) on delete cascade,  -- denormalized for RLS
  rule_set_version      text not null references ledger.scoring_rule_sets(version),

  -- factor snapshot (exact inputs at computation time)
  e_value               smallint not null,             -- Evidence Strength E (0–4), winning pathway
  material_assessment_id uuid not null references ledger.material_assessments(id),  -- pins exact E provenance + version (winning pathway)
  idc                   numeric(4,3) not null,         -- Identification Confidence
  mc                    numeric(4,3),                  -- Material Confidence (null = unknown, affects K and band)
  f_value               smallint not null,             -- Frequency of Use (0–4)
  u_multiplier          numeric(3,2) not null,         -- Use-Condition Modifier (0.5–2.0 capped)
  u_flags               jsonb not null,                -- which deterministic flags fired
  pathway_key           text not null,                 -- winning pathway (max IRE across applicable pathways)
  p_weight              numeric(3,2) not null,         -- Exposure Pathway Weight, winning pathway
  pathway_scores        jsonb not null,                -- one entry per applicable material × pathway assessment:
                                                       -- [{pathway_key, material_assessment_id, e_value, p_weight, ire}, …];
                                                       -- ire below = max over these (single-pathway items: one entry)
  a_value               numeric(3,2),                  -- Practical Avoidability
  c_estimate_usd        numeric(8,2),                  -- Replacement Cost estimate
  c_bucket              text,                          -- '$' | '$$' | '$$$'
  df                    numeric(4,3) not null,         -- Data Freshness at computation time
  k                     numeric(4,3) not null,         -- Knowledge Completeness
  unknown_fields        text[] not null default '{}',  -- exactly which inputs were unknown (shown to user)

  -- derived, stored for display + verification (recomputable from the above)
  ire                   numeric(5,2) not null check (ire between 0 and 100),
  confidence_band       app.confidence_band not null,  -- 'low' | 'medium' | 'high' | 'requires_testing'
  data_class            ledger.data_class not null default 'estimate',

  computed_at           timestamptz not null default now(),
  computed_by           text not null default 'scoring-engine',  -- service identity, never an LLM
  inputs_sha256         text not null                  -- hash of factor snapshot; CI test re-derives ire and compares
);
```

The **Household Progress Score (HPS)** is derived on read from `item_scores` + `swap_events` (addressed IRE-weighted total ÷ baseline IRE-weighted total). A small `app.household_score_snapshots` table (household_id, hps, confidence_band, rule_set_version, item_score_ids uuid[], computed_at) records one snapshot per completed Scan Session so the rescan progress loop can show honest historical values. Every surface that displays IRE or HPS carries the fixed disclaimer verbatim:

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

#### `app.action_recommendations`

Materialized **Action Queue** entries, regenerated per scoring run.

| Field | Type | Notes |
|---|---|---|
| `id`, `household_id`, `inventory_item_id`, `item_score_id` | uuid | `item_score_id` pins the exact score that produced this recommendation |
| `action_type` | enum | `swap`, `habit_change` |
| `alternative_option_id` | uuid FK nullable → `ledger.alternative_options` | Curated, affiliate-free |
| `habit_template_id` | uuid nullable | Reviewed habit-change wording (e.g., "avoid heating food in this container") |
| `rp_value` | numeric | **Recommendation Priority**: `(IRE × A × band_weight) / cost_factor(C, budget)` under the pinned rule set |
| `rank` | int | Position after diversity guard + budget-aware greedy selection |
| `budget_plan_id` | uuid FK nullable | The budget the selection ran against |
| `cost_estimate_usd`, `cost_bucket` | | Copied at generation time |
| `confidence_band` | enum | Inherited from the item score |
| `status` | enum | `proposed`, `saved`, `dismissed`, `completed`, `stale` (superseded by newer run) |
| `rule_set_version`, `generated_at` | | Reproducibility |

#### `app.swap_events`

A **Swap** = a completed replacement or habit change; the behavior-change metric (≥35% action intent) and HPS both read from here.

| Field | Type | Notes |
|---|---|---|
| `id`, `household_id`, `inventory_item_id` | | |
| `action_recommendation_id` | uuid nullable | Null when the user swapped something we didn't recommend |
| `swap_type` | enum | `replacement`, `habit_change`, `removal` |
| `replaced_with_catalog_item_id` | uuid nullable | What they bought/switched to (optional, user-reported) |
| `reported_cost_usd` | numeric nullable | User-reported actual cost (optional) |
| `verified_by_rescan` | boolean default false | Set true when a later Scan Session confirms the change |
| `satisfaction` | smallint nullable (1–5) | Future Exposure Graph outcome signal |
| `completed_at`, `reported_by` | | |

#### `app.budget_plans`

`id`, `household_id`, `cadence` (`one_time` | `monthly` | `quarterly`), `amount_usd`, `active`, `created_at`, `updated_at`. The Action Queue's budget-aware selection references the active plan; historical recommendations pin the `budget_plan_id` they used.

### 4.5 Trust, consent, and lifecycle tables

#### `app.lab_results` (future-proofing; Later Expansion)

Reserved now so the only table whose rows are ever `confirmed_lab_result` exists from day one and the scoring engine can be built with an upgrade path for **Material Confidence (MC → lab_verified)** and the "Requires Testing" band resolution.

| Field | Type | Notes |
|---|---|---|
| `id`, `household_id` | | |
| `inventory_item_id` | uuid nullable | Product tests attach to an item; water/dust tests attach to the household |
| `sample_type` | enum | `water`, `dust`, `product_material` |
| `lab_partner_key` | text | Named, accredited partner |
| `analyte`, `value`, `unit`, `method`, `loq` | | Structured measurement, limits of quantification included |
| `collected_at`, `reported_at` | | |
| `report_media_asset_id` | uuid FK → media_assets | The lab PDF, private storage |
| `data_class` | enum | Always `confirmed_lab_result` |

#### `app.consent_records`

Append-only; revocation is a new row, never an update. Consent is per-member for member-scoped choices and per-household for household-scoped ones.

```sql
create table app.consent_records (
  id               uuid primary key default gen_random_uuid(),
  household_id     uuid not null references app.households(id) on delete cascade,
  member_id        uuid references app.household_members(id) on delete cascade,
  consent_type     app.consent_type not null,
                     -- 'terms_of_service' | 'privacy_policy' | 'model_training_opt_in'
                     -- | 'photo_retention_extended' | 'anonymized_research_aggregates' | 'marketing_email'
  policy_version   text not null,            -- exact document version consented to
  granted          boolean not null,         -- true = grant, false = revocation
  recorded_at      timestamptz not null default now(),
  recorded_via     text not null             -- 'app_onboarding' | 'settings' | 'support'
);
```

Default state for `model_training_opt_in` is **absent = no consent**; customer content is never used for model training without an explicit granting row (canon privacy rule).

#### `ops.audit_log`

Append-only record of every mutation to ledger tables, every admin action, every scoring-rule publication, every identification correction reviewed, and every deletion lifecycle step. No client access.

| Field | Type | Notes |
|---|---|---|
| `id` | bigint identity | |
| `actor_type` | enum | `admin`, `expert_reviewer`, `service`, `user` (user actions logged only for privacy-relevant events: consent, deletion, export) |
| `actor_id` | uuid nullable | Pseudonymized after account deletion (§8) |
| `action` | text | e.g. `material_assessment.published`, `rule_set.approved`, `deletion.completed` |
| `entity_type`, `entity_id` | text, uuid | Polymorphic reference |
| `diff` | jsonb nullable | Before/after for ledger edits; **never contains household media or PII payloads** |
| `created_at` | timestamptz | |

#### `ops.deletion_requests`

```sql
create table ops.deletion_requests (
  id              uuid primary key default gen_random_uuid(),
  household_id    uuid not null,             -- intentionally NOT a foreign key: must survive the cascade it triggers
  requested_by    uuid not null,             -- member id at request time
  scope           ops.deletion_scope not null,
                    -- 'full_account' | 'media_only' | 'scan_session'
  scope_ref       uuid,                      -- e.g. specific scan_session_id
  status          ops.deletion_status not null default 'received',
                    -- 'received' | 'grace_period' | 'processing' | 'completed' | 'failed'
  grace_ends_at   timestamptz,               -- assumption: 14-day recoverable window for full_account (open question §12)
  requested_at    timestamptz not null default now(),
  completed_at    timestamptz,
  completion_receipt jsonb                   -- counts of rows/objects deleted, retained-tombstone summary; the legal record
);
```

---

## 5. Universal provenance + confidence pattern

Every scientific or identification datum answers four questions in columns, not prose: **Where did this come from? How sure are we? Under which version? When?**

| Pattern column | Meaning | Carried by |
|---|---|---|
| `data_class` | Evidence / Assumption / Estimate / Confirmed Lab Result | detected_objects, inventory_items (material), questionnaire_responses, material_assessments, item_scores, lab_results |
| `model_name` + `model_version` | Exact AI model when AI produced the datum | scan_sessions, detected_objects |
| `*_confidence` (0–1) | Numeric confidence for AI/inferred values (IDC, MC) | detected_objects, inventory_items, item_scores |
| `source` enums (`material_source`, `source_type`, `citation_role`, `provenance`) | Categorical origin, ordered by trustworthiness | inventory_items, evidence_sources, assessment_sources |
| `reviewed_by` / `approved_by` + `reviewed_at` / `approved_at` | Named human accountability | material_assessments, exposure_pathways, scoring_rule_sets, ledger.* catalogs |
| `version` / `supersedes_id` / `superseded_by` | Immutable versions, never destructive edits | material_assessments, scoring_rule_sets, questionnaire_responses, question_catalog |
| `created_at` / `computed_at` / `retrieved_at` | Time anchoring for Data Freshness (DF) | everywhere |

Rule of thumb for reviewers of future migrations: **if a column stores a claim about the world (a label, a material, a strength, a score) and lacks the pattern columns, the migration is wrong.**

---

## 6. The four data classes as a shared enum

```sql
create type ledger.data_class as enum (
  'evidence',              -- published Evidence Ledger assessments backed by cited sources
  'assumption',            -- self-reported or default values (questionnaire answers, typical-material defaults)
  'estimate',              -- model- or engine-derived values (detections, IRE, cost estimates)
  'confirmed_lab_result'   -- accredited lab measurement attached to this household or item
);
```

Typical values (a datum's class can upgrade, never silently):

| Datum | Class | Upgrade path |
|---|---|---|
| Material inferred visually | `assumption` | → `assumption` (follow-up answer, higher MC) → `confirmed_lab_result` (lab verification) |
| Detected object label | `estimate` | User confirmation raises IDC to 1.0; class stays `estimate` until it becomes an Inventory Item fact |
| Material × pathway Evidence Strength | `evidence` | Re-review on `next_review_due`; new version supersedes |
| IRE / RP / HPS | `estimate` | Always; scores are never `evidence` |
| Water test analyte value | `confirmed_lab_result` | Terminal class |

The UI renders these four classes with distinct visual treatment (see `USER-FLOWS.md` and `SAFETY-PRIVACY-AND-COMPLIANCE.md`); the enum is what makes that enforceable.

---

## 7. Row Level Security strategy

RLS is enabled on **every** table; the default posture is deny. Three policy classes:

| Class | Tables | Policy shape |
|---|---|---|
| **Household-scoped** | all `app.*` tables | `household_id in (select app.current_household_ids())`; members read/write their household's rows. `item_scores`, `household_score_snapshots`: select-only for members — inserts come solely from the scoring service role. `consent_records`: insert + select, no update/delete (append-only). |
| **Public catalog** | `ledger.*` | `select` for `anon` + `authenticated` **where `status = 'published'`** (and `effective_from <= now()` for rule sets). No client writes ever; writes go through admin Edge Functions with the service role + admin JWT claim, each write mirrored to `ops.audit_log`. Draft/superseded rows are invisible to clients. |
| **Admin-only** | `ops.*` | No client policies at all. Access exclusively via service-role Edge Functions; the user-facing "request deletion" and "export my data" flows call Edge Functions that act on the user's behalf and return only their own request status. |

Helper (sketch):

```sql
create function app.current_household_ids() returns setof uuid
language sql stable security definer as $$
  select household_id from app.household_members where auth_user_id = auth.uid()
$$;

alter table app.inventory_items enable row level security;
create policy inventory_rw on app.inventory_items
  for all
  using  (household_id in (select app.current_household_ids()))
  with check (household_id in (select app.current_household_ids()));
```

**Storage RLS:** the `household-media` bucket is private; object paths are prefixed `household/{household_id}/…` and storage policies check the prefix against `app.current_household_ids()`. Clients only ever receive **short-lived signed URLs** minted by an Edge Function; no public URLs exist (canon privacy rule).

**Commercial separation, enforced by grants:** the scoring engine runs as a dedicated Postgres role with `usage` on `app` + `ledger` only — **no grant on `commerce`** (when it exists), and commerce roles get no grant on `ledger` writes or `app`. An automated CI check asserts these grants so the separation cannot erode silently (see `SAFETY-PRIVACY-AND-COMPLIANCE.md`).

---

## 8. Retention and deletion cascade design

Two independent mechanisms: **routine retention** (media aging out on schedule) and **user-initiated deletion** (account/scan erasure). Both must leave the score history explainable without retaining imagery.

**Routine retention (nightly job):**

1. When a Scan Session reaches `complete`, set `retain_until = completed_at + 90 days` on its keyframe `media_assets` (canon default) — unless the household holds a `photo_retention_extended` consent row, in which case `retention_policy = 'user_opt_keep'` and `retain_until` stays null.
2. Nightly worker: for assets past `retain_until`, delete the storage object, stamp `purged_at`, keep the row 30 days as a tombstone (**assumption**, for support/debugging), then hard-delete the row. `detected_objects.bounding_ref` survives without imagery — it becomes a coordinate record with no picture behind it, which is deliberately useless to an attacker but sufficient for accuracy audits.
3. Derived data (`inventory_items`, `item_scores`, recommendations, swaps) is unaffected: the confirmed inventory is the durable representation of the kitchen; the photos were only ever the means of producing it.

**User-initiated deletion (`ops.deletion_requests` lifecycle):**

```mermaid
flowchart LR
    A[User requests deletion] --> B[Edge Function creates deletion_request<br/>status: received]
    B --> C[grace_period — 14 days, account frozen<br/>recoverable; assumption, see Open questions]
    C -->|user cancels| Z[status: cancelled - account restored]
    C -->|grace ends| D[processing]
    D --> E[1. Purge storage objects under household prefix]
    E --> F[2. DELETE app.households — FK cascades wipe members,<br/>questionnaires, scans, media rows, detections, inventory,<br/>scores, recommendations, swaps, budgets, lab results, consents]
    F --> G[3. Delete Supabase auth users for the household's members]
    G --> H[4. Pseudonymize actor_id in ops.audit_log rows]
    H --> I[5. Purge analytics identities - PostHog deletion API]
    I --> J[status: completed + completion_receipt written]
```

Design decisions:

- **All `app.*` child tables declare `on delete cascade` to `households`** (directly or transitively), so erasure is one delete plus storage/auth/analytics side effects — no orphan-hunting scripts.
- **What survives deletion:** the `deletion_requests` row itself with its `completion_receipt` (our legal proof of erasure — contains counts, no content), pseudonymized `audit_log` rows for privacy-relevant events, and any **anonymized aggregates** previously derived under an explicit `anonymized_research_aggregates` consent (aggregates contain no household identifiers by construction). Nothing else.
- **Scoped deletion:** `scope = 'scan_session'` deletes one session's media + detections while keeping confirmed inventory (offered because users may want photos gone immediately); `scope = 'media_only'` force-runs step 2 of routine retention across the household now.
- **Export** (`SAFETY-PRIVACY-AND-COMPLIANCE.md`): a sibling Edge Function serializes all household-scoped rows plus signed URLs for still-retained media into a downloadable archive — the same cascade graph, read instead of deleted.

---

## 9. What is deliberately NOT stored

| Not stored | Why | What we store instead |
|---|---|---|
| Raw video, ever (server-side) | Canon media rule; a video walkthrough of a home is the most sensitive artifact this product could hold | Client-extracted keyframes only, themselves on a 90-day default clock |
| Street address, GPS, precise geolocation | Not needed for v1 value; catastrophic if breached | Optional `region_state` (+ optional `region_zip3`, open question) |
| Child names, birthdates, or child profiles | COPPA; v1 has no child-directed features | Household-level `children_present` + age brackets |
| EXIF metadata on uploads | Location/device leakage | Stripped client-side before upload |
| Receipts, purchase history | Later Expansion; collect nothing before the feature exists | `media_asset_type` enum value reserved, unused in v1 |
| Free-form health conditions, symptoms, or diagnoses | We are a general-wellness decision-support tool, not a medical product; storing health data would change our regulatory posture | Goal enum (`reduce_plastic`, `reduce_pfas`, `general`, …) |
| LLM chat transcripts about a household's items | Explanation text is templated from the Evidence Ledger; transcripts add risk without value | The template id + ledger row ids that produced each explanation |
| Affiliate/commission data anywhere near scoring | Structural commercial separation | Future `commerce` schema, no cross-grants |
| Plaintext secrets, tokens, API keys | Never in the database or source control | Supabase Vault / platform secret manager |

---

## 10. Versioning strategy: every historical score is re-derivable

The invariant: **for any `item_scores` row, `pure_function(scoring_rule_sets[rule_set_version].rules, factor_snapshot) = stored ire and confidence_band`** — verified in CI on every rule-set release against a corpus of historical rows.

What makes it hold:

1. **Rule sets are immutable once published.** A change is a new `version` with new `effective_from`; old versions are never edited (`rules_sha256` guards against tampering, `approved_by` is mandatory).
2. **Scores snapshot inputs, not references to mutable state.** All ten factor values (E, IDC, MC, F, U + flags, P + pathway — including every pathway-level E/P/IRE in `pathway_scores` for multi-pathway items — A, C, DF, K) are copied into the row at `computed_at`. DF in particular is frozen at computation time — recomputing it later would change the answer.
3. **Ledger rows are versioned, not updated.** `material_assessments` supersede; the score row pins the exact `material_assessment_id` (hence exact E, rationale, and citations shown to the user at the time).
4. **Questions are versioned**, so a stored answer's meaning is recoverable even after the questionnaire changes (`question_key` + `question_version`).
5. **Recomputation is explicit, never in place.** When a rule set or assessment version changes, the scoring service writes **new** `item_scores` rows under the new version; the Action Queue regenerates and old recommendations become `stale`. The user-visible changelog ("your score changed because the evidence review was updated") is derived by diffing the two rows — which is only possible because both still exist.

This is also the audit answer to regulators, advisors, and journalists: *show me exactly why this household saw this number on this date* is a single-row lookup, not an archaeology project.

---

## 11. This model is the seed of the Exposure Graph

The **Exposure Graph** — the long-term connected dataset of products ↔ materials ↔ rooms ↔ usage ↔ evidence ↔ recommendations ↔ lab results ↔ outcomes (`COMPETITIVE-MOAT.md`) — is not a future system to be built *next to* this schema. It **is** this schema, read as a graph:

| Graph node | Relational seed (today) |
|---|---|
| Product | `ledger.product_catalog_items` |
| Material | `ledger.material_profiles` |
| Object instance in a real home | `app.inventory_items` |
| Room | `scan_sessions.room_type` (promoted to a `rooms` table at Later Expansion) |
| Household (anonymized cohort node) | `app.households` (region + size + goal buckets — already de-identified by design) |
| Usage/behavior | `questionnaire_responses`, `inventory_items.frequency_of_use` + `use_condition_flags` |
| Evidence | `ledger.material_assessments` + `evidence_sources` |
| Recommendation | `app.action_recommendations` |
| Outcome | `app.swap_events` (completion, verification-by-rescan, satisfaction) |
| Lab measurement | `app.lab_results` |

| Graph edge | Relational seed (the FK that already exists) |
|---|---|
| item —made_of→ material | `inventory_items.material_profile_id` (+ MC, material_source: the edge itself carries confidence) |
| item —instance_of→ product | `inventory_items.catalog_item_id` |
| item —located_in→ room | `inventory_items.scan_session_id → scan_sessions.room_type` |
| material —assessed_for→ pathway | `material_assessments (material × pathway)` |
| assessment —supported_by→ source | `assessment_sources` (with `citation_role`, including contradicting) |
| item —scored_as→ estimate | `item_scores` (edge properties: all ten factors + version) |
| score —drives→ recommendation | `action_recommendations.item_score_id` |
| recommendation —resulted_in→ swap | `swap_events.action_recommendation_id` |
| swap —verified_by→ rescan | `swap_events.verified_by_rescan` + later scan session |
| item —measured_by→ lab result | `lab_results.inventory_item_id` |

Two properties make this a real moat seed rather than a diagram:

- **Edges carry provenance and confidence** (§5), which is what makes the graph *trustworthy* rather than merely large — the same reason the Evidence Ledger beats a scraped database.
- **The outcome loop is closed in-schema**: recommendation → swap → rescan verification → satisfaction. Competitors can copy a product database; they cannot copy which recommendations real households completed and kept (deck slide 11).

Graph-style analytics (Phase 4: "which swaps do households like this one actually complete?") begin as recursive CTEs and materialized views over these tables — Postgres holds until well past MVP scale, and any household-level analytics require the `anonymized_research_aggregates` consent and are computed only over de-identified buckets. A dedicated graph store is a Phase 4+ question, answerable then with zero remodeling because node/edge identity already exists here.

---

## Open questions

- **Region granularity:** is `region_zip3` worth collecting at Private Beta for future water-quality context, or should we hold at optional-state-only until a testing partnership actually needs it? (Privacy-minimization default says hold; see `OPEN-QUESTIONS.md` PR-11.) Wording drift to reconcile when decided: `COMPETITIVE-MOAT.md` §3.1 still describes "ZIP-level" geography, while `PRODUCT-REQUIREMENTS-DOCUMENT.md` FR-1 and this schema are optional-state-only.
- **Deletion grace period:** the 14-day recoverable window on `full_account` deletion is an assumption — is immediate irreversible deletion (with a strong confirm) more aligned with our privacy posture, and what do CCPA/CPRA response-time expectations imply? (For `SAFETY-PRIVACY-AND-COMPLIANCE.md`.)
- **Assessment dimensionality:** is material × pathway (with use-condition multipliers in the rule set) the right grain, or will advisors want material × pathway × use-condition assessments (e.g., PTFE at normal vs. overheated temperatures) as first-class Evidence Ledger rows? Affects `material_assessments` shape before Ledger v1 sign-off.
- **Consent scope for training opt-in:** when two adults share a household, is `model_training_opt_in` valid per-member, or must every member grant it before any household media is eligible? Current sketch allows per-member rows; recommend requiring unanimity — needs a decision.
- **HPS snapshot cadence:** per completed Scan Session only (current sketch) vs. also on every swap event — do users expect the progress number to move the moment they log a swap, and if so does that create pressure to inflate HPS without rescan verification?
- **Keyframe tombstone window:** the 30-day row-tombstone after storage purge is an operational assumption; confirm support actually needs it, otherwise shorten to zero.
