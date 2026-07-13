# UNSEEN — Exposure Scoring System

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `PRODUCT-REQUIREMENTS-DOCUMENT.md`, `MVP-SCOPE.md`, `USER-FLOWS.md`, `DATA-MODEL.md`, `TECHNICAL-ARCHITECTURE.md`, `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `BUILD-ROADMAP.md`, `COMPETITIVE-MOAT.md`, `OPEN-QUESTIONS.md`

This document specifies the scoring system — the trust core of UNSEEN. It defines the ten per-item factors, the deterministic formulas derived from them, how unknowns are handled, which computations are deterministic vs. AI-assisted vs. expert-reviewed, the versioned **Scoring Rule Set** (the deterministic JSON rules powering the scoring engine), explainability requirements, and the calibration/QA plan.

**What this system is:** a transparent decision-support framework that estimates which visible items in a household are most *relevant* to a user's exposure-reduction goals, how *confident* we are in each estimate, and which affordable action to take next.

**What this system is not:** a measurement instrument, a health-risk score, or a source of scientific certainty. Every quantity below is an estimate built from user-confirmed observations plus expert-reviewed evidence, and it says so on every screen where it appears.

> **Placeholder notice (applies to the whole document).** Every numeric weight, multiplier, threshold, decay rate, and cost figure in this document is a **v0 planning placeholder** invented to make the framework concrete and testable. None of it is validated science. Exposure Pathway Weights (P) require scientific-advisor review **before beta entry** — Phase 2 cannot begin while they remain unreviewed placeholders (canon; `SAFETY-PRIVACY-AND-COMPLIANCE.md` §7.1). All remaining values require advisor review during Private Beta (Phase 2 exit criterion: advisor sign-off on Evidence Ledger v1 and all user-facing claim templates), and the Scoring Rule Set carries this labeling in its own metadata (§9).

---

## 1. Purpose and scope

The scoring engine answers four user questions, in this order:

1. **Which of my items may matter most?** → **Item Relevance Estimate (IRE)** — a per-item 0–100 deterministic estimate of potential exposure relevance. Never called a "risk score" or "danger score."
2. **How sure are you?** → **Confidence Band** — Low / Medium / High / Requires Testing, attached to every IRE and every recommendation.
3. **What should I do first, within my budget?** → **Recommendation Priority (RP)** — the deterministic rank of an action in the **Action Queue** (the ranked list of recommended **Swaps** and habit changes).
4. **Am I making progress?** → **Household Progress Score (HPS)** — a household-level 0–100 *progress/completeness* metric: how much of your identified, addressable exposure relevance you have addressed. Never a health-risk measurement or diagnosis.

Scope by tier (see `MVP-SCOPE.md`): Scoring Rule Set v0 over the 20-item mock catalog is **Required for Prototype**; the full scoring engine v1 (all ten factors, Confidence Bands, Action Queue, budget-aware selection) is **Required for Private Beta**; HPS rescan progress loop hardening and 1,000+ scored catalog items are **Required for Public MVP**.

---

## 2. Design principles

1. **Relevance is separate from confidence.** IRE says how much an item *may* matter; the Confidence Band says how sure we are. They are computed from disjoint factor sets (§4) and displayed side by side, never blended into one number. A high-relevance/low-confidence item is an honest state the UI must be able to express.
2. **Evidence strength is separate from recommendation priority.** An item with strong evidence but no practical alternative may rank *below* an item with moderate evidence and a cheap, easy swap. E (evidence) feeds IRE; A (avoidability), C (cost), and the user's budget feed RP. We never inflate evidence to justify a recommendation, and never hide evidence because the fix is expensive.
3. **Unknowns are visible and never alarming.** Missing data lowers confidence and is shown explicitly ("2 of 5 things we'd like to know about this item are unknown"). Unknowns **never** default to worst-case values — assuming the worst is fear inflation; assuming the best is negligence. Unknowns take neutral, expert-chosen category defaults, tagged with the **Assumption** data class, and cap the Confidence Band at Medium (§6).
4. **Every score is explainable and reproducible.** Same inputs + same Scoring Rule Set version → byte-identical outputs, enforced by unit tests and a CI recomputation invariant (§12). Every user-visible claim traces to an **Evidence Ledger** row ID (the curated, versioned database of scientific/regulatory sources and expert assessments — the only source of scientific claims shown to users). Every score change has a user-visible reason.
5. **The model explains; the evidence engine decides.** AI proposes identifications and phrases explanations. It never assigns evidence strength, never computes a score, never reorders the queue, and never generates a scientific claim from memory (§8).
6. **Decisive despite uncertainty.** The system must not collapse into "everything is uncertain." Confidence Bands let us be decisive about ranking while honest about limits — this is must-validate question 5 (`PRODUCT-REQUIREMENTS-DOCUMENT.md`): can advisors sign off on a framework that is credible *and* decisive?
7. **Commercial separation is structural.** No factor, weight, or rank input can encode a commercial relationship. Scoring services have no read access to commercial/affiliate data (see `DATA-MODEL.md` §7 and `SAFETY-PRIVACY-AND-COMPLIANCE.md`).

---

## 3. The ten scoring factors

Per **Inventory Item** (a user-confirmed object in the household inventory). Factor names, symbols, and scales are canonical and must be used exactly in code, schema, and UI internals.

| # | Factor | Symbol | Scale | Determined by |
|---|--------|--------|-------|---------------|
| 1 | Evidence Strength | **E** | 0–4 ordinal: E0 none/anecdotal → E1 emerging/in-vitro → E2 limited animal or observational → E3 substantial human evidence or formal regulatory concern → E4 established consensus/regulation | Expert-assigned per **material × pathway** pair in the Evidence Ledger; versioned and dated. Never AI-assigned. |
| 2 | Identification Confidence | **IDC** | 0–1 | Vision model probability for a **Detected Object** (raw AI candidate); → 1.0 on user confirmation; user-added items = 1.0. |
| 3 | Material Confidence | **MC** | 0–1 | Source ladder (§3.2): visual inference < follow-up answers < barcode/product match < lab verification. |
| 4 | Frequency of Use | **F** | 0–4 ordinal: never/rarely → multiple times daily (§3.3) | Questionnaire + per-item **Follow-up Questions** (targeted questions asked when material/usage cannot be determined visually). |
| 5 | Use-Condition Modifier | **U** | multiplier 0.5–2.0, capped | Deterministic flags: heating, abrasion/visible wear, age, fat/acid food contact, aerosolization (§3.4). |
| 6 | Exposure Pathway Weight | **P** | 0–1 per pathway. v0 placeholders: ingestion 1.0, inhalation 0.8, dermal 0.5 — **expert review required before beta** | Evidence Ledger. |
| 7 | Practical Avoidability | **A** | 0–1 | Curated: does a practical, available alternative or habit change exist? 0 = no realistic alternative; 1 = trivial, cheap, equivalent alternative. Assigned per candidate action, not per item. |
| 8 | Replacement Cost | **C** | USD estimate + bucket ($ / $$ / $$$) | Curated alternatives data. Always tagged data class **Estimate**. |
| 9 | Data Freshness | **DF** | 0–1 decay from evidence assessment review date | Deterministic from Evidence Ledger dates (§7). |
| 10 | Knowledge Completeness | **K** | 0–1 — share of required fields known | Deterministic; unknowns are shown explicitly to the user (§6). |

Factor partition (principle 1 made concrete):

- **Relevance factors → IRE:** E, F, U, P.
- **Confidence factors → Confidence Band:** IDC, MC, DF, K.
- **Action factors → RP:** A, C (plus IRE, band, and the user's budget).

### 3.1 Evidence Strength (E) assignment

E is assigned by a scientific reviewer to a **material × pathway** pair (e.g., *degraded PTFE nonstick coating × ingestion*) in the Evidence Ledger, with citation list, reviewer identity, review date, and version (`ledger.material_assessments` in `DATA-MODEL.md`). Assessments are immutable once published; changes create a new version. E is **never** produced or adjusted by an AI model, and no user-facing claim about E exists outside expert-approved claim templates.

### 3.2 Material Confidence (MC) ladder

MC is a deterministic function of the *best available source* for the material identity — the values are rule-set data, not model output:

| Source of material identity | MC (v0 placeholder) | Data class |
|---|---|---|
| Visual inference only (AI proposal, user confirmed the *object*, not the material) | ≤ 0.70 (model-reported, capped) | Assumption |
| Follow-up Question answered by user (e.g., recycling code, "is it nonstick-coated?") | 0.85 | Assumption (user-stated) |
| Barcode / exact product-catalog match | 0.95 | Assumption (catalog-matched) |
| Lab verification | 1.00 | Confirmed Lab Result |

MC and data class are deliberately decoupled: climbing the ladder raises MC, but the material identity stays **Assumption**-class (self-reported or defaulted, per the shared enum in `DATA-MODEL.md` §6, whose upgrade table is normative) until lab verification upgrades it to **Confirmed Lab Result**. The **Evidence** class is reserved exclusively for statements backed by a published Evidence Ledger row with an E-level and review date (`SAFETY-PRIVACY-AND-COMPLIANCE.md` §2.1) — a user's answer or a barcode match never renders under the Evidence chip. The source rung itself (visual / user-stated / catalog-matched / lab) is recorded separately as material-source provenance.

### 3.3 Frequency of Use (F) rubric

| F | Meaning (v0 rubric — placeholder wording, expert review of banding required) |
|---|---|
| F0 | Never used / purely decorative |
| F1 | Rarely (about monthly or less) |
| F2 | Weekly (1–6 times per week) |
| F3 | Daily (about once per day) |
| F4 | Multiple times daily |

F comes from the lifestyle questionnaire defaults per category, refined by per-item Follow-up Questions. Question-to-factor mappings live in the Scoring Rule Set so questionnaire and scoring can never drift apart (`USER-FLOWS.md`).

### 3.4 Use-Condition Modifier (U) flags

U is the product of the multipliers for all flags present on the item, clamped to [0.5, 2.0]. Flags come from user answers (deterministic) or AI visual proposals that the user must confirm (e.g., "this pan looks scratched — is that right?"). Multiplier values are expert-reviewed rule-set data.

| Flag | Multiplier (v0 placeholder — requires expert review) | Typical source |
|---|---|---|
| `heating_high` (stovetop high heat, oven, microwave) | ×1.25 | Follow-up answer |
| `heating_moderate` (warm liquids, dishwasher) | ×1.10 | Follow-up answer |
| `visible_wear_abrasion` (scratches, flaking, deep knife marks) | ×1.25 | AI proposal → user confirms |
| `age_over_5_years` | ×1.10 | Follow-up answer (age bracket) |
| `fat_or_acid_food_contact` | ×1.10 | Follow-up answer |
| `aerosolizing_use` (spraying, misting) | ×1.20 | Questionnaire |
| `sealed_or_display_only` (no food/skin contact in practice) | ×0.60 | Follow-up answer |

No flag → U = 1.0. Unknown flag state → flag absent + the underlying field counts against K (§6); we do not assume wear or heat we haven't been told about or shown.

---

## 4. Derived computations

All derived values are **deterministic, versioned, and unit-tested**. Internally the engine computes at full floating-point precision; rounding (half-up to integer) happens only at display time. Stored `item_scores` rows keep 4-decimal precision (see `DATA-MODEL.md` §10).

### 4.1 Item Relevance Estimate (IRE)

**IRE = 100 × norm(E) × norm(F) × U × P**, normalized to 0–100.

Concretely in v0:

- `norm(E)` and `norm(F)` are rule-set lookup tables. v0 uses linear placeholders: `norm(x) = x/4` → {0, 0.25, 0.5, 0.75, 1.0}. The tables (not the formula) are the expert tuning surface — advisors may make them non-linear without a formula change.
- Because U can reach 2.0, the raw product can exceed 100; **normalization = clamp to [0, 100]** in v0. (Whether to clamp or rescale the top end is an open question, §14.)
- **Multi-pathway items:** IRE is computed per applicable material × pathway assessment; the item's IRE is the **max** across pathways (v0 choice — alternative is a capped weighted sum, §14). All pathway-level values appear in the explanation breakdown.
- An item with no published Evidence Ledger assessment for its material × pathway is **not scored** — it is shown as "not yet assessed," never given an invented IRE.

IRE is a multiplicative model on purpose: an item is relevant only when evidence, actual use, and conditions of use *all* apply. A frying pan only matters if it is used; a container matters more when heated; a sealed decorative object barely matters at all. This directly encodes the core product insight (`references/UNSEEN-PITCH-DECK.md`, slide 6) — and it is what prevents "replace everything" advice.

### 4.2 Confidence Band

**Confidence Band = banding function over (IDC, MC, DF, K)**, producing Low / Medium / High / Requires Testing.

v0 banding function (all thresholds are rule-set data, placeholders):

```
band_input = min(IDC, MC, DF, K)          # weakest link governs
band       = High    if band_input ≥ 0.80
           = Medium  if 0.50 ≤ band_input < 0.80
           = Low     if band_input < 0.50
```

Overrides, applied in order:

1. **Unknown cap:** if any of the four inputs is missing (so a neutral default + Assumption tag was substituted, §6), the band is **capped at Medium** regardless of the computed value.
2. **Requires Testing:** assigned when the material is **not verifiable visually**, **no Follow-up Question has been answered** that could resolve it, and the Evidence Ledger marks the deciding field as **lab-only resolvable**. In this state, lab testing is the only resolution; the UI says so calmly and holds the estimate at low confidence rather than guessing (§6.3).

`min()` is deliberately conservative: one weak input (say, a stale evidence review) drags the band even when identification is certain. Whether that is too blunt is an open question (§14).

### 4.3 Recommendation Priority (RP) and Action Queue construction

RP ranks candidate **actions** (a Swap — a completed replacement or habit change — starts life as a recommended action). One Inventory Item may have several candidate actions (e.g., "replace with glass set, $30" and "stop microwaving in it, $0").

**RP = rank by `(IRE × A × band_weight) / cost_factor(C, user budget)`**, with a diversity guard and budget-aware selection.

v0 components (all rule-set data, placeholders):

| Component | v0 definition |
|---|---|
| `band_weight` | High 1.0 · Medium 0.8 · Low 0.6 · Requires Testing 0.5 |
| `cost_factor(C, B)` | `clamp(1 + C_usd / B, 1.0, 4.0)` where B = user's replacement budget (default $50 if unset). Zero-cost habit actions → 1.0. |
| Cost buckets | $ = under $25 · $$ = $25–$100 · $$$ = over $100 (display only; math uses `C_usd`) |
| Queue inclusion | action enters the Action Queue only if item IRE ≥ 10 **and** A ≥ 0.2. Below-threshold items are shown as "low relevance — no action suggested" (suppression reason `below_threshold`). |
| Diversity guard | walking the RP-sorted list, an action that would be the **3rd of the same category within the top 5** is demoted below the next differently-categoried action (suppression reason `diversity_demoted`). Prevents a queue that is "five storage containers." |
| Same-item collapse | when multiple actions target one item, the queue shows the top-RP action; alternatives appear inside the item detail. |
| Budget-aware selection | the "do these first" plan is chosen **greedily by priority-per-dollar** (`RP / max(C_usd, 1)`; zero-cost actions always selected first, ordered by RP) while cumulative cost ≤ budget. Actions that don't fit are kept in the queue with suppression reason `budget_deferred` ("next up when budget allows"), never hidden. |
| Determinism / ties | ties broken by higher IRE, then lower C_usd, then item UUID lexicographic order. Same inputs → same queue, always. |

Note the intentional double role of cost: `cost_factor` shapes the *displayed rank* (a cheap fix for a moderately relevant item can outrank an expensive fix for a slightly more relevant one), while priority-per-dollar governs the *within-budget selection*. This follows the canonical definition exactly; whether it over-penalizes mid-cost swaps is flagged in §14.

### 4.4 Household Progress Score (HPS)

**HPS = 100 × (addressed IRE-weighted total ÷ baseline IRE-weighted total)**, displayed with its Confidence Band and the fixed disclaimer (§10.2).

v0 definitions (placeholders):

- **Baseline set** = the Action-Queue-included items (IRE ≥ 10, A ≥ 0.2) at the first completed **Scan Session** (one capture + identification + confirmation pass), snapshotted per rule-set version. Baseline total = Σ item IRE over that set.
- **Addressed total** = Σ over completed Swaps of `(pre-swap IRE − post-state IRE)`, where the post-state IRE is the replacement item's IRE (for a replacement) or the item's recomputed IRE with updated U/F (for a habit change). A swap to a still-relevant replacement earns partial credit — honest by construction.
- Items added by later scans **extend the baseline** with an explicit, user-visible changelog entry ("your baseline changed because you added 3 items"), so HPS can go down for an honest reason, never a silent one.
- **HPS Confidence Band** = the minimum band among items contributing ≥ 10% of the baseline total (v0 placeholder rule).
- Framing is fixed: HPS is *progress/completeness* — "how much of your identified, addressable exposure relevance you have addressed." It is never presented as a health-risk measurement, a diagnosis, or a comparison of the household's healthiness.

---

## 5. Worked examples

Three items in one illustrative household. Every scientific value below (E assignments, pathway applicability) is an **illustrative placeholder pending expert assignment in the Evidence Ledger** — these numbers demonstrate the arithmetic, not real assessments. User's replacement budget: **$50**. Rule set: v0 values from §3–§4.

### 5.1 Example A — scratched nonstick pan, used daily on high heat

| Factor | Value | How determined |
|---|---|---|
| E | E3 → norm 0.75 | *Illustrative placeholder:* ledger pair "degraded PTFE nonstick coating × ingestion" assessed E3 |
| IDC | 1.00 | Model proposed "nonstick frying pan" at 0.94; user confirmed → 1.0 |
| MC | 0.85 | Follow-up answered: "Yes, it's nonstick-coated" |
| F | F3 → norm 0.75 | Follow-up: used about once a day |
| U | 1.5625 | `heating_high` ×1.25 · `visible_wear_abrasion` ×1.25 (AI spotted scratching; user confirmed) → 1.25 × 1.25 = 1.5625, within [0.5, 2.0] |
| P | 1.00 | Ingestion pathway (ledger) |
| A | 0.90 | Curated: widely available uncoated alternatives |
| C | $35 ($$) | Curated alternatives data (Estimate) |
| DF | 1.00 | Assessment reviewed 2026-03 (4 months ago, ≤ 12 → 1.0) |
| K | 1.00 | 5/5 required fields known (material, coating condition, age bracket, heat exposure, primary use) |

**IRE** = 100 × 0.75 × 0.75 × 1.5625 × 1.00 = **87.8906 → displayed 88**. No clamp needed.

**Confidence Band**: min(1.00, 0.85, 1.00, 1.00) = 0.85 ≥ 0.80 → **High**. No unknowns, no cap.

**RP** (replace with uncoated pan, $35): cost_factor = 1 + 35/50 = 1.70 → RP = (87.8906 × 0.90 × 1.0) / 1.70 = 79.1016 / 1.70 = **46.53**.

**Plain-English explanation shown to the user** (AI-phrased from approved templates, values from the engine):

> "This pan is #1 in your plan because three things stack up: its coating material has one of the stronger evidence assessments in our ledger (Evidence Strength 3 of 4, reviewed March 2026), you use it every day, and the visible scratching plus high-heat cooking increase how much its condition matters. Confidence: **High** — you confirmed both the item and its coating. A well-reviewed uncoated alternative costs about $35. This is an estimate of relevance, not a measurement of harm."

### 5.2 Example B — plastic container, microwaved ~3×/week

| Factor | Value | How determined |
|---|---|---|
| E | E2 → norm 0.50 | *Illustrative placeholder:* ledger pair "polypropylene food container × ingestion" assessed E2 |
| IDC | 1.00 | Model 0.92; user confirmed |
| MC | 0.85 | Follow-up answered: recycling code 5 on the base → polypropylene |
| F | F2 → norm 0.50 | Microwaved about 3×/week (weekly band, 1–6×/week) |
| U | 1.375 | `heating_high` ×1.25 (microwaving) · `fat_or_acid_food_contact` ×1.10 (reheats oily leftovers) → 1.375 |
| P | 1.00 | Ingestion |
| A | 0.95 swap / 1.00 habit | Glass set is a near-perfect substitute; the habit change needs no purchase at all |
| C | $30 ($$) swap / $0 habit | Curated (Estimate) |
| DF | 0.68 | Assessment reviewed 28 months ago: 1 − 0.02 × (28 − 12) = 0.68 → below the 0.70 trigger, so this assessment enters the re-review queue (§7) |
| K | 1.00 | 5/5 required fields known |

**IRE** = 100 × 0.50 × 0.50 × 1.375 × 1.00 = **34.375 → displayed 34**.

**Confidence Band**: min(1.00, 0.85, 0.68, 1.00) = 0.68 → 0.50 ≤ 0.68 < 0.80 → **Medium**. The stale evidence review is the limiting input, and the explanation says so.

**RP** — two candidate actions:

- Habit change "reheat in glass or ceramic you already own": cost_factor = 1.0 → RP = (34.375 × 1.00 × 0.8) / 1.0 = **27.50**.
- Swap "glass container set, $30": cost_factor = 1 + 30/50 = 1.60 → RP = (34.375 × 0.95 × 0.8) / 1.60 = 26.125 / 1.60 = **16.33**.

Same-item collapse: the queue shows the habit change (higher RP); the swap appears as an alternative in the item detail.

**Plain-English explanation:**

> "This container appears in your plan mainly because of *how* it's used: microwaving and oily foods increase how much the material matters. The evidence for this material is moderate (Evidence Strength 2 of 4) and our last expert review of it is over two years old, so confidence is **Medium** — we've queued that evidence for re-review. The cheapest effective step costs nothing: reheat in glass or ceramic you already own."

### 5.3 Example C — decorative sealed plastic bowl, rarely touched

| Factor | Value | How determined |
|---|---|---|
| E | E1 → norm 0.25 | *Illustrative placeholder:* category-default pair "unspecified rigid plastic, decorative × dermal" assessed E1 |
| IDC | 1.00 | User confirmed |
| MC | 0.60 | Visual inference only — glossy plastic, exact polymer unknown |
| F | F1 → norm 0.25 | Rarely handled (about monthly) |
| U | 0.60 | `sealed_or_display_only` ×0.60 — never contacts food, never heated |
| P | 0.50 | Dermal (occasional handling only) |
| A | 1.00 | (recorded, but unused — see below) |
| C | $15 ($) | (recorded, but unused) |
| DF | 1.00 | Reviewed within 12 months |
| K | 0.60 | 3/5 required fields known (polymer type and age bracket unknown) |

**IRE** = 100 × 0.25 × 0.25 × 0.60 × 0.50 = **1.875 → displayed 2**.

**Confidence Band**: min(1.00, 0.60, 1.00, 0.60) = 0.60 → **Medium** (also capped at Medium anyway because the polymer field is an Assumption-tagged category default).

**RP**: IRE 2 < 10 → fails queue inclusion. Suppression reason `below_threshold`; the item is listed as "low relevance — no action suggested," and it consumes none of the user's budget or attention.

**Follow-up handling:** although MC and K are low, the engine computes the value of information first: even resolving the polymer to the highest plausible `norm(E)` in its category could not lift IRE past the queue threshold (max plausible ≈ 100 × 0.5 × 0.25 × 0.60 × 0.5 = 3.75). So no Follow-up Question is spent on it — we don't nag users about items that cannot matter (§6.2).

**Plain-English explanation:**

> "Low relevance — no action suggested. This bowl is decorative: it's sealed, never heated, and rarely handled, so even with the material unknown it stays near the bottom of the range. We didn't ask you questions about it because the answers wouldn't change the result."

### 5.4 The resulting Action Queue, budget selection, and HPS

**Ranked queue (RP descending):**

| Rank | Action | Item | RP | Band | Cost |
|---|---|---|---|---|---|
| 1 | Replace nonstick pan (uncoated, ~$35) | Pan | 46.53 | High | $35 |
| 2 | Reheat in glass/ceramic instead of this container | Container | 27.50 | Medium | $0 |
| — | *(alternative under rank 2)* Swap to glass set | Container | 16.33 | Medium | $30 |
| — | Bowl: below threshold, not queued | Bowl | — | Medium | — |

Diversity guard: categories are cookware / food-storage — no category exceeds 2 in the top 5; nothing demoted.

**Budget-aware selection ($50):** greedy by priority-per-dollar — the $0 habit change is selected first (zero-cost actions always lead), then the pan swap (46.53/35 = 1.33 per dollar; cumulative $35 ≤ $50). The $30 glass-set swap would push the total to $65 > $50 → `budget_deferred`, shown as "next up when budget allows." **Plan: "Do these two things first."** Spend $35 where it matters most.

**HPS after the user completes both actions** (full-precision arithmetic, as the engine computes it):

- Baseline set = pan + container → baseline total = 87.8906 + 34.375 = **122.2656**.
- Pan swapped for an uncoated stainless pan (illustrative placeholder E1 for its material × pathway): replacement IRE = 100 × 0.25 × 0.75 × 1.25 × 1.00 = 23.4375. Addressed = 87.8906 − 23.4375 = **64.4531**. (Partial credit: the replacement is still used daily on high heat.)
- Habit adopted → container recomputed with `heating_high` removed: U = 1.10 → IRE = 100 × 0.50 × 0.50 × 1.10 = 27.5. Addressed = 34.375 − 27.5 = **6.875**.
- **HPS = 100 × (64.4531 + 6.875) / 122.2656 = 100 × 71.3281 / 122.2656 = 58.34 → displayed 58.**
- HPS band: pan contributes 72% (High), container 28% (Medium) — both ≥ 10% → min = **Medium**.

Displayed as: "Household Progress Score: **58 / 100** (Medium confidence) — you've addressed about 58% of the addressable relevance identified in your kitchen," followed by the verbatim disclaimer (§10.2).

---

## 6. Unknown and missing-data handling

### 6.1 The K factor and neutral defaults

Each catalog category defines its **required fields** in the Scoring Rule Set (e.g., `cookware_pan`: material, coating condition, age bracket, heat exposure, primary use). **K = known fields ÷ required fields.** Unknown fields are listed by name in the item's explanation view — unknowns are a first-class display state, not an internal detail.

When a factor input is missing, the engine substitutes a **neutral, expert-chosen category default** (e.g., unknown polymer → the category-default assessment "unspecified rigid plastic," unknown frequency → the questionnaire's category median), tags the value with data class **Assumption**, and:

- caps the Confidence Band at **Medium** (canon rule: any factor unknown → band capped at Medium),
- surfaces the assumption in the breakdown ("we assumed weekly use — tap to correct"),
- **never** substitutes the worst plausible value (no fear inflation) and **never** the best (no false reassurance).

Missing E is different in kind: no ledger assessment → **no IRE at all** ("not yet assessed"). We do not manufacture relevance.

### 6.2 Follow-up Question triggering

Deterministic trigger, AI-assisted selection (consistent with `USER-FLOWS.md` Flow 4):

1. **Eligibility (deterministic):** a field triggers a candidate Follow-up Question when (a) it is a required field currently unknown, (b) it is user-knowable (vs. lab-only), and (c) its **value of information** is material — resolving it could change the Confidence Band, move the item across the queue-inclusion threshold, or shift IRE by ≥ 10 points across the plausible value range (placeholder threshold). Example C shows the negative case: low ceiling → no question asked.
2. **Ordering (deterministic):** candidates ranked by expected impact.
3. **Selection & phrasing (AI-assisted, never final authority):** the model picks which of the top eligible candidates to ask, drawing **only** from the fixed, expert-reviewed question bank referenced by the Scoring Rule Set. It never authors free-form questions. Cap: 5 Follow-up Questions per Scan Session (placeholder; UX in `USER-FLOWS.md`).

### 6.3 The "Requires Testing" state

Assigned when all three hold: the material is **not verifiable visually**, **no answerable Follow-up Question** can raise MC above the Low/Medium threshold, and the ledger marks the deciding field **lab-only resolvable** (illustrative example: the composition of an unmarked ceramic glaze — a question a camera and a questionnaire genuinely cannot settle).

Behavior: the band chip reads "Requires Testing"; IRE is still computed from the neutral category default (Assumption-tagged) so the item ranks *somewhere* honestly; `band_weight` 0.5 keeps it from dominating the queue; copy is calm and specific: "Only a lab test can settle what this is made of. Until then we hold this estimate at low confidence rather than guess." When lab-testing partnerships ship (Later Expansion), this state links to that pathway; until then it links to a plain explanation.

---

## 7. Data Freshness (DF) decay and re-review triggers

DF is computed deterministically from the Evidence Ledger assessment's `reviewed_at` date. v0 decay (placeholders):

```
months = full months since reviewed_at
DF = 1.0                          if months ≤ 12
DF = max(0.4, 1 − 0.02 × (months − 12))   otherwise   # hits floor 0.4 at 42 months
```

DF affects only the Confidence Band — never IRE. Old evidence doesn't make an item less relevant; it makes us less certain.

**Re-review triggers** (any one queues the assessment for expert re-review in the admin tools):

| Trigger | Threshold (placeholder) | Effect |
|---|---|---|
| DF decay | DF < 0.70 (~27 months) | Enters re-review queue (Example B hit this) |
| DF decay, hard | DF < 0.50 (~37 months) | Mandatory re-review before the next Scoring Rule Set release ships |
| Regulatory/scientific event | advisor-flagged new regulation, major study, or retraction | Immediate re-review, out of cycle |
| User-correction signal | ≥ 20 user corrections/flags touching one assessment in 90 days | Re-review + catalog audit |

A re-reviewed assessment publishes as a **new version**; existing `item_scores` rows keep pointing at the version they used (§12), and affected users see a plain changelog entry: "Your score changed because the evidence review for this material was updated."

---

## 8. Division of labor: deterministic / AI-assisted / expert review

Canonical rule: **the LLM explains — the evidence engine decides.** The table below classifies every computation in the system. "AI-assisted" always means *proposal subject to validation and user/expert control, never final authority*; all AI outputs are structured JSON validated (Zod schemas) against the catalog/ledger taxonomy, and identifications outside the taxonomy map to "unrecognized — ask user" (`TECHNICAL-ARCHITECTURE.md`).

| Computation | Class | Notes |
|---|---|---|
| Object detection (Detected Object candidates) | **AI-assisted** | Constrained to catalog taxonomy; user confirms/corrects every identification |
| IDC value | **AI-assisted → deterministic** | Model probability pre-confirmation; deterministically 1.0 on user confirmation or user-added items |
| Material inference | **AI-assisted** | Proposal only, from catalog materials; drives a Follow-up Question when uncertain |
| MC value | **Deterministic** | Ladder lookup from best-available source type (§3.2) |
| E (Evidence Strength) assignment | **Expert review** | Per material × pathway in the Evidence Ledger; versioned, dated, cited; never AI-assigned |
| F mapping from questionnaire/follow-ups | **Deterministic** | Fixed question-to-factor mappings in the rule set |
| U flag detection (wear, etc.) | **AI-assisted → user-confirmed** | Visual proposals require user confirmation before the flag applies |
| U multiplier values | **Expert review** | Rule-set data |
| P (pathway weights) | **Expert review** | v0 placeholders (ingestion 1.0 / inhalation 0.8 / dermal 0.5) require review before beta |
| A (avoidability) | **Expert review / curation** | Curated alternatives team, structurally separated from commercial data |
| C (cost estimates) | **Curated + deterministic bucketing** | Always displayed as Estimate |
| DF computation | **Deterministic** | Date arithmetic (§7) |
| K computation | **Deterministic** | Required-field share (§6.1) |
| IRE formula | **Deterministic** | Unit-tested; reproducible byte-for-byte |
| Confidence Band | **Deterministic** | Banding function + caps (§4.2) |
| RP, diversity guard, same-item collapse, budget selection | **Deterministic** | AI may phrase the plan; it may not reorder it |
| HPS | **Deterministic** | §4.4 |
| Follow-up Question *triggering & ordering* | **Deterministic** | Value-of-information rules (§6.2) |
| Follow-up Question *selection* | **AI-assisted** | Chooses among eligible candidates from the expert-reviewed bank only |
| Plain-English explanations & action-plan phrasing | **AI-assisted** | Templated + filled only from Evidence Ledger retrievals; every claim traces to a ledger row ID; no citations from model memory |
| User-facing claim templates | **Expert review** | Every template approved before use; Phase 2 exit gate |
| Category rules & required-field lists | **Expert review** | Rule-set data |
| Scoring Rule Set release | **Expert review** | Sign-off gate per version (§11.2) |

---

## 9. The Scoring Rule Set (versioned JSON)

The Scoring Rule Set is the single deterministic artifact powering the engine: every table, threshold, multiplier, and formula parameter above lives in it. It is stored versioned in `ledger.scoring_rule_sets` (`DATA-MODEL.md`), immutable once published, diff-viewable in the admin tools, and referenced by version from every stored score.

Illustrative fragment (v0 shape sketch — not implementation code):

```json
{
  "meta": {
    "version": "0.1.0",
    "status": "draft",
    "effective_from": null,
    "supersedes": null,
    "approvals": [],
    "placeholder_notice": "ALL numeric values are v0 planning placeholders, NOT validated science. Scientific-advisor review is required before any Private Beta release."
  },
  "norm_tables": {
    "evidence_strength": { "E0": 0.0, "E1": 0.25, "E2": 0.5, "E3": 0.75, "E4": 1.0 },
    "frequency":         { "F0": 0.0, "F1": 0.25, "F2": 0.5, "F3": 0.75, "F4": 1.0 }
  },
  "pathway_weights": {
    "ingestion": 1.0, "inhalation": 0.8, "dermal": 0.5,
    "_status": "placeholder — expert review required before beta"
  },
  "use_condition_multipliers": {
    "heating_high": 1.25, "heating_moderate": 1.10,
    "visible_wear_abrasion": 1.25, "age_over_5_years": 1.10,
    "fat_or_acid_food_contact": 1.10, "aerosolizing_use": 1.20,
    "sealed_or_display_only": 0.60,
    "product_cap": [0.5, 2.0]
  },
  "ire": {
    "formula": "clamp(100 * normE * normF * U * P, 0, 100)",
    "pathway_aggregation": "max",
    "display_rounding": "half_up_integer",
    "unscored_without_ledger_assessment": true
  },
  "confidence_band": {
    "inputs": ["IDC", "MC", "DF", "K"],
    "aggregation": "min",
    "thresholds": { "high_min": 0.80, "medium_min": 0.50 },
    "cap_if_any_input_assumed": "Medium",
    "requires_testing_rule": "material_visually_unverifiable AND no_followup_answered AND resolution_lab_only"
  },
  "material_confidence_ladder": {
    "visual_inference_max": 0.70, "followup_answered": 0.85,
    "barcode_or_product_match": 0.95, "lab_verified": 1.0
  },
  "recommendation_priority": {
    "formula": "(IRE * A * band_weight) / cost_factor",
    "band_weights": { "High": 1.0, "Medium": 0.8, "Low": 0.6, "RequiresTesting": 0.5 },
    "cost_factor": { "formula": "clamp(1 + cost_usd / budget_usd, 1.0, 4.0)", "default_budget_usd": 50 },
    "cost_buckets_usd": { "$": [0, 25], "$$": [25, 100], "$$$": [100, null] },
    "queue_inclusion": { "min_ire": 10, "min_avoidability": 0.2 },
    "diversity_guard": { "max_per_category": 2, "within_top": 5 },
    "budget_selection": { "method": "greedy_priority_per_dollar", "zero_cost_first": true },
    "tie_breakers": ["higher_ire", "lower_cost_usd", "item_id_lexicographic"]
  },
  "data_freshness": {
    "full_value_months": 12, "decay_per_month": 0.02, "floor": 0.4,
    "re_review_below": 0.70, "mandatory_re_review_below": 0.50
  },
  "hps": {
    "formula": "100 * addressed_ire_total / baseline_ire_total",
    "addressable_set": "queue_included_items_at_baseline_scan",
    "band_rule": "min_band_of_items_contributing_gte_10pct"
  },
  "required_fields": {
    "cookware_pan": ["material", "coating_condition", "age_bracket", "heat_exposure", "primary_use"],
    "food_storage_container": ["material", "polymer_or_code", "heat_exposure", "food_contact_type", "age_bracket"]
  },
  "follow_up": {
    "question_bank_ref": "question_catalog@v0",
    "max_per_scan_session": 5,
    "min_expected_impact": { "band_change": true, "or_ire_delta_gte": 10 }
  }
}
```

Release rules: semantic versioning (`major` = formula/structure change, `minor` = weight/threshold change, `patch` = copy/metadata); no in-place edits ever; each published version records named approvers and effective date; the admin rule-set diff viewer renders exactly what changed between versions.

---

## 10. Explainability requirements

### 10.1 Per-score factor breakdown — UI contract

Every IRE, band, RP, and HPS shown to a user must be backed by a `ScoreExplanation` object the client renders without further computation. Required content (contract, not visual design — see `USER-FLOWS.md` for the "why flagged" flow):

| Element | Requirement |
|---|---|
| Factor table | All ten factors with symbol, value, plain-English one-liner, and **data-class chip** (Evidence / Assumption / Estimate / Confirmed Lab Result — the four classes must be visually and structurally distinguished everywhere) |
| Arithmetic transparency | The IRE composition ("evidence × frequency × conditions × pathway") in words, with the pathway-level values when multi-pathway |
| Evidence provenance | Every scientific claim linked to its Evidence Ledger row ID, with human-readable citation, reviewer, and review date |
| What we don't know | Named unknown fields, the assumption used instead, and a one-tap path to correct/answer |
| What would change this | The top 1–3 levers ("answering the coating question could raise confidence to High"; "stopping microwave use would lower this estimate") — computed deterministically, phrased via approved templates |
| Confidence rationale | Which input is limiting the band (Example B: the stale evidence review) |
| Version stamp | Scoring Rule Set version visible in the detail view |
| Change history | If the score changed since last viewed: the reason (new answer, swap, rule-set version, evidence re-review) in plain language |
| Disclaimer | Verbatim (§10.2) on every surface displaying IRE or HPS |

Copy constraints (see `SAFETY-PRIVACY-AND-COMPLIANCE.md`): banned words in user-facing copy — "toxic," "poison," "dangerous," "contaminated" (as a claim about the user's items), "detected" (for anything microscopic), and any disease-prevention promise. Uncertainty is stated plainly, never dramatized.

### 10.2 Canonical disclaimer (verbatim)

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

### 10.3 Explainability acceptance test

Phase 0 exit criterion (`BUILD-ROADMAP.md`): in moderated walkthroughs, **≥ 70% of testers can correctly restate why their top item was flagged.** That is the bar every explanation surface is designed against — if a user can't say "it's the pan because I use it daily, it's scratched, and the evidence is fairly strong," the explanation has failed regardless of how complete the breakdown is.

---

## 11. Calibration and QA plan

### 11.1 Golden-item test set

A fixture corpus of hand-specified items with expected outputs, maintained alongside the rule set:

- **Prototype:** the 20-item mock catalog, each with hand-computed IRE, band, and RP at Rule Set v0 (the three examples in §5 are seed members).
- **Private Beta onward:** ≥ 50 golden items covering every category, every band (including Requires Testing), every U flag, multi-pathway items, every suppression reason, unknown-field permutations, and boundary values (IRE 9/10/11; band_input 0.49/0.50/0.79/0.80; budget-edge selections).
- CI gate: engine output must match golden expectations **byte-for-byte** for the pinned rule-set version. A rule-set version bump requires regenerating goldens *and* a human-readable diff of every golden whose output changed — that diff is part of the review packet.

### 11.2 Advisor review gates (per rule-set version)

No Scoring Rule Set version ships to users without a signed review checklist:

1. Every new/changed E assignment reviewed and cited (ledger workflow: draft → expert-reviewed → published).
2. Pathway weights, U multipliers, norm tables, and band thresholds reviewed (or explicitly re-affirmed).
3. All new/changed user-facing claim templates approved.
4. Golden-diff reviewed: advisors see exactly which items move and why.
5. Placeholder audit: anything still carrying the v0 placeholder label is either reviewed (label removed) or consciously re-affirmed as placeholder with a beta-blocking flag. **Phase 2 cannot begin while pathway weights remain unreviewed placeholders — they must be expert-reviewed before beta entry, before any beta household sees a score (canon; `SAFETY-PRIVACY-AND-COMPLIANCE.md` §7.1).**

### 11.3 Drift monitoring

Tracked in PostHog/admin dashboards (aggregate, privacy-respecting — no per-household science):

- Distribution of IRE and bands across the active catalog (alarm if the distribution lurches between versions — mass score migration must be explained, §13).
- Share of items in Requires Testing and "not yet assessed" (rising share = catalog/ledger gap).
- Identification precision on the top-20 kitchen categories after user confirmation (Phase 1 exit: ≥ 80%).
- Follow-up answer rate and its effect on band upgrades (are we asking questions worth answering?).
- DF profile of the ledger (share of assessments below 0.70 — re-review backlog health).
- Correction rate per category and per model version.

### 11.4 User-correction feedback loop

Every user correction (identification, material, flag, frequency) is logged with before/after and model version, and flows into an admin review queue. Effects are **indirect and reviewed**: corrections tune detection prompts, catalog coverage, and question phrasing, and can trigger assessment re-review (§7) — but **no user correction ever silently edits scientific content**, and customer content is never used for model training without explicit opt-in consent (`SAFETY-PRIVACY-AND-COMPLIANCE.md`).

---

## 12. Versioning, audit, and reproducibility

Aligned with `DATA-MODEL.md` §10 (`app.item_scores`):

- **Every ItemScore row stores the full factor snapshot** — all ten factor values (with data classes and sources), pathway-level IREs, band inputs, the referenced Evidence Ledger assessment versions — **plus the Scoring Rule Set version** that produced it.
- **Recomputation invariant (CI-enforced):** for any stored row, `pure_function(rule_set[version], factor_snapshot) = stored IRE and band`. Any historical score is re-derivable byte-for-byte, forever.
- **No in-place recomputation.** Rule-set or evidence changes write *new* score rows under the new version; old rows persist. Action Queue entries pin the exact `item_score_id` that produced them; superseded recommendations become `stale`, never deleted.
- **User-visible changelog.** Every score change is attributable by diffing the two rows: new answer, completed Swap, evidence re-review, or rule-set version — and is presented in those words. HPS snapshots per Scan Session (`household_score_snapshots`) make rescan comparisons honest, with an explicit note when the rule-set version differs between compared scans.
- **Audit log.** Rule-set approvals, assessment publications, and template approvals land in the append-only audit table with named humans (`DATA-MODEL.md` §11).

---

## 13. Anti-patterns — what this system must never do

Each anti-pattern is paired with the structural guard that prevents it, not just a policy statement.

| # | Never | Structural guard |
|---|---|---|
| 1 | **Pay-to-rank.** A brand relationship, affiliate program, or payment influencing any factor, weight, rank, or alternative listing. | Scoring services and ledger schemas have **no read access** to commercial/affiliate data (DB grants, `DATA-MODEL.md` §7); separate teams and approval paths; published independence policy; brands can submit data through the review pipeline but cannot buy scores. |
| 2 | **Fear inflation.** Worst-case defaults for unknowns, alarmist copy, inflated E, or a queue that says "replace everything." | Neutral Assumption defaults (§6.1); banned-word list enforced in template review; multiplicative IRE zeroes out unused items; queue-inclusion threshold plus budget selection produce a short, affordable plan by construction (Example C never reaches the queue). |
| 3 | **Unexplained score changes.** A number that moves with no reason the user can read. | Immutable score rows + version pinning make every change diffable (§12); the UI is contractually required to show the change reason (§10.1). |
| 4 | **Presenting placeholder weights as validated science.** | Placeholder labels live *inside* the rule-set JSON metadata (§9), the placeholder audit is a release gate (§11.2), and unreviewed pathway weights block Phase 2 entry. All v0 weights in this document are so labeled. |
| 5 | **Fake detection or medical claims.** Implying the camera measures contamination or microscopic particles; framing IRE/HPS as disease risk, diagnosis, or a guaranteed health outcome of a Swap. | Canonical disclaimer verbatim on every score surface (§10.2); claim-template review gate; camera outputs are limited to visible products and probable materials by the catalog-constrained pipeline. |
| 6 | **AI as scientific authority.** An LLM assigning E, editing the ledger, computing or reordering anything in §4, or citing from memory. | Division-of-labor table (§8) is enforced by architecture: scoring is a pure function of (rule set, snapshot); explanations are templated fills from ledger retrievals with Zod validation; out-of-catalog outputs are rejected. |
| 7 | **Uncertainty theater.** Diluting everything to "we can't be sure" until the product is useless — the opposite failure of #2. | Confidence Bands separate decisiveness from certainty (principle 6); RP still ranks under Medium/Low bands via band_weight rather than refusing to recommend; the ≥ 70% restate-why test keeps explanations decisive. |
| 8 | **Dark-pattern spending pressure.** Ranking that nudges purchases when a $0 habit change addresses the same relevance. | Zero-cost actions carry cost_factor 1.0 and always lead budget selection (§4.3); Example B's habit change outranks the purchase by construction. |

---

## Open questions

- **IRE top-end normalization:** v0 clamps `100 × norm(E) × norm(F) × U × P` at 100, which ties all extreme items (e.g., E4/F4 with U ≥ 1.33). Alternative: rescale by U's cap (divide by 2.0), which preserves ordering but halves typical scores. Advisor + Phase 0 walkthrough input needed. (Canon specifies "normalized to 0–100" without fixing the method; clamping is our interpretation.)
- **Multi-pathway aggregation:** v0 takes the max pathway IRE; a capped weighted sum would credit items relevant via several pathways at once. Needs expert review — it changes relative ranking of aerosolizing cleaners vs. cookware.
- **Cost counted twice in RP:** cost appears in `cost_factor` (rank) and again in priority-per-dollar (budget selection), per the canonical definition. Watch Phase 0/1 data for over-penalized mid-cost swaps ($25–$100) and revisit with a rule-set minor version if confirmed.
- **Band aggregation bluntness:** `min()` over (IDC, MC, DF, K) lets one stale evidence review drag an otherwise fully verified item to Medium (Example B). Is a weighted or two-worst-inputs function more honest, or is weakest-link exactly the conservatism we want?
- **HPS band attribution:** the "min band among items contributing ≥ 10% of baseline" rule is a coarse placeholder; households with many small items may show an unearned High.
- **DF decay calibration:** the 12-month grace / 2%-per-month / 0.4-floor curve and the 0.70/0.50 re-review triggers are invented; advisors should calibrate per evidence domain (regulatory assessments age differently from active research areas).
