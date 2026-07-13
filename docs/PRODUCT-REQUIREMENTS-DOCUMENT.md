# UNSEEN — Product Requirements Document (PRD)

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `MVP-SCOPE.md`, `USER-FLOWS.md`, `DATA-MODEL.md`, `TECHNICAL-ARCHITECTURE.md`, `EXPOSURE-SCORING-SYSTEM.md`, `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `BUILD-ROADMAP.md`, `OPEN-QUESTIONS.md`, `COMPETITIVE-MOAT.md`

This is the hub document for the UNSEEN product plan. It defines what we are building and why, for whom, the functional and non-functional requirements of the initial product, the non-negotiable principles that constrain every feature, and the metrics that decide whether the company is working. Sibling documents own the detail; this PRD cross-references them rather than duplicating them.

---

## 1. Product vision and thesis

**One-line thesis (from the pitch deck):** *The world does not need another chatbot. It needs a trusted exposure layer for everyday life.*

**UNSEEN** — tagline: **"Know what you're living with."** — is a **Personal Exposure OS**: a system that helps households identify, understand, prioritize, and reduce potentially concerning environmental exposures associated with products, materials, and habits in daily life.

**The wedge:** *"Scan your kitchen and receive a personalized, budget-aware plan showing which changes may matter most."*

**Core product promise:** help users understand which changes may matter most, why they matter, how confident the system is, and what the most affordable next step is.

The consumer problem is not a lack of information — it is a lack of decision infrastructure. People are stuck between panic ("replace everything") and paralysis ("nothing is knowable"). Labels are unreadable, exposure comes from combinations (product + material + heat + frequency + behavior), and scientific uncertainty makes people distrust both brands and influencers. UNSEEN's answer is the pitch deck's: **don't scare people — rank the next best action.**

What UNSEEN is:

- A guided **Kitchen Scan** that turns photos of a real kitchen into a user-confirmed inventory.
- A deterministic, versioned, explainable scoring engine that estimates each item's **Item Relevance Estimate (IRE)** — a 0–100 estimate of potential exposure relevance, never a "risk score" or "danger score."
- A budget-aware **Action Queue**: the smallest number of swaps and habit changes ranked for the highest estimated improvement per dollar.
- A trust product: every claim traces to the **Evidence Ledger**, every AI identification is user-correctable, and uncertainty is always visible via **Confidence Bands** (Low / Medium / High / Requires Testing).

What UNSEEN is not: a medical device, a diagnostic tool, a contamination detector, or a fear-marketing channel. The fixed user-facing disclaimer, used verbatim wherever a disclaimer is referenced in this suite:

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

Brand voice: **calm, precise, empowering — never paranoid, never fear-based.**

Market for v1: United States, English, single-kitchen households. Long-term vision (pitch deck, not v1 scope): the **Exposure Graph** — the connected dataset of products ↔ materials ↔ rooms ↔ usage ↔ evidence ↔ recommendations ↔ lab results ↔ outcomes — becomes the defensible asset. See `COMPETITIVE-MOAT.md`.

---

## 2. Target users and personas

We commit to four concrete personas for planning, recruiting, and copy testing. The first two are primary for Private Beta recruiting; the second two stress-test budget framing and retention depth.

| | Persona | Household | Trigger | Budget posture | What success looks like to them |
|---|---|---|---|---|---|
| P1 | **Maya — the health-anxious parent** (primary) | 35, suburban homeowner, partner + kids aged 2 and 6 | A viral video about microplastics in kids' food containers; she has already thrown things away "just in case" without knowing if it mattered | ~$100–$200/quarter for home swaps; will pay $15/mo if it reduces anxiety and decision fatigue (assumption) | "I know the three things in my kitchen that matter most for my kids, I've fixed two of them, and I've stopped doom-scrolling." |
| P2 | **Priya & Dan — the pregnancy-planning household** (primary) | Early 30s, urban condo, planning first pregnancy within a year | Preconception research produced 40 open browser tabs of conflicting blog advice about cookware and plastics | Higher willingness to pay; motivated for a bounded window; want rigor, not vibes | "A credible, sourced ranking we can act on in one weekend, without medical claims we can't verify." |
| P3 | **Jordan — the budget-conscious renter** | 27, shared apartment, rents; cannot replace appliances or renovate | Roommate's melted plastic spatula; general unease, small budget | Hard cap around $50; hates being told to buy their way out of problems | "For $50 and a few habit changes, I did the highest-value things — and the app respected my constraints instead of upselling me." |
| P4 | **Chris — the wellness optimizer** | 42, homeowner, quantified-self type; already owns an air purifier and a reverse-osmosis filter | Wants data, not reassurance; compares tools; will churn fast if the product is shallow | Insensitive to price; future buyer of the Pro/Testing tier | "A defensible score with visible evidence quality, progress tracking over rescans, and a path to lab-grade confidence." |

Persona-driven design constraints:

- **Maya** requires the anti-fear stance to be real: no alarm language, always a next affordable step, and explanations she can restate to her partner (this maps directly to the Phase 0 exit criterion: ≥70% of testers can correctly restate why their top item was flagged — see `BUILD-ROADMAP.md`).
- **Priya & Dan** require visible evidence quality (the E0–E4 Evidence Strength scale and Confidence Bands) and strict absence of medical/pregnancy-specific guidance in v1 (pregnancy-specific guidance is Explicitly Excluded for Now; see §10).
- **Jordan** requires the budget-aware ranking and habit-change recommendations (not only purchases) to be first-class, and validates the deck's user promise: *"Spend $50 where it matters most."*
- **Chris** requires honest uncertainty (the "Requires Testing" band) rather than false precision, and is the future customer for testing partnerships (Later Expansion).

---

## 3. Jobs-to-be-done

| # | Job statement | Current alternatives | Why UNSEEN wins |
|---|---|---|---|
| J1 | When alarming coverage about microplastics/PFAS reaches me, I want to know what in *my* kitchen may actually matter, so I can stop worrying about everything and act on something. | Googling, influencer lists, "replace everything" blogs | Personalized to the user's actual inventory and habits; ranked, not exhaustive |
| J2 | When I decide to spend money reducing exposure, I want the highest-estimated-value change for my budget, so my $50 isn't wasted. | Generic "best non-toxic kitchen" listicles | Budget-aware Recommendation Priority (RP) ranking; habit changes count, not just purchases |
| J3 | When an app makes a health-adjacent claim, I want to see the evidence and its limits, so I can trust it more than an influencer. | Barcode scanners with opaque scores; social media | Every claim traces to an Evidence Ledger row; Evidence Strength (E0–E4) and Confidence Bands are shown, not hidden |
| J4 | When I complete a change, I want acknowledged, comparable progress, so the effort feels worthwhile and I keep going. | Nothing — no feedback loop exists | Swap tracking + Household Progress Score (HPS), framed as progress/completeness, never as health-risk measurement |
| J5 | When something can't be determined from a photo, I want the system to say so and tell me what would resolve it, so I'm never given false confidence. | Tools that guess silently | Follow-up Questions, explicit unknowns (Knowledge Completeness), and the "Requires Testing" band |

The north star (deck slide 17): **completed household improvements, not time spent doom-scrolling.** The unit of value is a completed **Swap** the user believes was worth it.

---

## 4. The kitchen wedge — why kitchen-first

The first product focuses exclusively on kitchens. Rationale (deck slide 8, held as product strategy):

1. **Visually scannable.** Kitchens concentrate the most camera-identifiable exposure-relevant object categories in the home: cookware, food-storage containers, bottles, cutting boards, utensils, sponges, packaging.
2. **Usage context is legible.** The factors the scoring engine needs — heating, food contact, fat/acid contact, frequency, wear — are natural, answerable questions about kitchen items (see `EXPOSURE-SCORING-SYSTEM.md`).
3. **Affordable to act on.** Most high-priority kitchen swaps are $10–$60 items (glass storage, wooden cutting board, stainless bottle) or free habit changes (don't microwave in plastic). This makes the budget promise credible and the action loop completable.
4. **Emotionally immediate and shareable.** Before/after kitchen content is natural creator material — the go-to-market wedge (deck slides 8 and 15).
5. **Bounded catalog.** The top-20 kitchen categories cover most real kitchens, making the ≥80% identification-precision target testable with a small curated catalog (see `BUILD-ROADMAP.md`, Phase 1 exit criteria).

Kitchen-first is a sequencing decision, not a ceiling: the data model and architecture must support future rooms, barcode scanning, receipts, and testing partnerships without redesign (NN-11; see `DATA-MODEL.md` and `TECHNICAL-ARCHITECTURE.md`).

---

## 5. The initial user experience (overview)

The end-to-end loop, in canon terms (full flow detail, screens, and edge cases are owned by `USER-FLOWS.md`):

1. Create a private **household profile** and complete a short lifestyle/habits questionnaire (including goal selection).
2. Run a guided **Kitchen Scan** — photo-first capture (guided video optional later), producing one **Scan Session**.
3. Review **Detected Objects** (object + probable category + probable material, each with Identification Confidence), then **confirm / correct / add / remove** until the inventory reflects reality. Confirmed objects become **Inventory Items**.
4. Answer **Follow-up Questions** where material or usage cannot be determined visually.
5. Receive scored results: per-item **IRE** with **Confidence Band**, a "why was this flagged" evidence view, and explicit display of evidence quality and limitations.
6. Set a **replacement budget**; receive the prioritized **Action Queue** (swaps and habit changes, ranked by Recommendation Priority).
7. Complete and log **Swaps** over time; watch the **Household Progress Score (HPS)** — a progress/completeness metric, never a health measurement — improve; rescan to verify.

Retention loop (deck slide 9): **scan → improve → rescan → share → subscribe.**

---

## 6. Functional requirements

### Conventions

- IDs are stable: `FR-n`. Sibling docs reference these IDs.
- **Priority tier** uses exactly the five canon buckets: **Required for Prototype / Required for Private Beta / Required for Public MVP / Later Expansion / Explicitly Excluded for Now.** The tier states when the requirement must be met with *production* behavior. Where the Phase 0 clickable prototype includes a **mocked** version of the requirement (no accounts, no real AI, 20-item mock catalog, Scoring Rule Set v0), that is noted as "Prototype: mocked."
- Acceptance criteria are testable statements. Criteria touching scoring, privacy, auth, or data processing must have automated tests (per project instructions).

### Summary table

| ID | Requirement | Priority tier | Prototype: mocked? |
|----|-------------|---------------|--------------------|
| FR-1 | Private household profile creation | Required for Private Beta | Yes (no accounts) |
| FR-2 | Lifestyle & habits questionnaire (incl. goal selection) | Required for Private Beta | Yes |
| FR-3 | Account & authentication | Required for Private Beta | No (excluded from prototype) |
| FR-4 | Guided Kitchen Scan — photo capture | Required for Private Beta | Yes (canned images) |
| FR-5 | Guided video capture with keyframe extraction | Required for Public MVP | No |
| FR-6 | Object + probable-category identification | Required for Private Beta | Yes (scripted detections) |
| FR-7 | Confirm / correct / add / remove loop | Required for Private Beta | Yes |
| FR-8 | Follow-up Questions | Required for Private Beta | Yes |
| FR-9 | "Why was this flagged" evidence view | Required for Private Beta | Yes (core of prototype demo) |
| FR-10 | Evidence quality & limitations display | Required for Private Beta | Yes |
| FR-11 | Prioritized Action Queue | Required for Private Beta | Yes |
| FR-12 | Replacement budget setting | Required for Private Beta | Yes |
| FR-13 | Alternatives display (affiliate-free) | Required for Private Beta | Yes |
| FR-14 | Swap tracking over time | Required for Private Beta | Partial (single-session demo) |
| FR-15 | Household Progress Score (non-diagnostic) | Required for Private Beta | Yes |
| FR-16 | Rescan progress loop | Required for Public MVP | No |
| FR-17 | Shareable score card | Required for Public MVP | No |
| FR-18 | Data deletion & export self-service | Required for Private Beta | No |
| FR-19 | Media retention controls | Required for Private Beta | No |
| FR-20 | Stripe waitlist deposit | Required for Private Beta | No |
| FR-21 | Subscription (Free + Household $15/mo) | Required for Public MVP | No |
| FR-22 | Referral invites | Required for Public MVP | No |
| FR-23 | Additional rooms / barcode / receipts / testing / Family Mode | Later Expansion | No |

---

### 6.1 Onboarding, profile, and account

**FR-1 — Private household profile creation**
Priority: **Required for Private Beta** (Prototype: mocked, no accounts).

A user can create a household profile capturing the minimum data needed for scoring and personalization: household nickname, household size (adults/children counts only — no child PII), home type (own/rent), state (for future water/geography features; optional), and dietary/cooking frequency basics. The profile is private by default; nothing in it is ever publicly visible or shared without an explicit user action.

Acceptance criteria:
- Profile can be created in ≤2 minutes with ≤8 inputs; every field beyond household nickname is optional or defaulted.
- No collection of full street address, birthdates, or names of children in v1 (COPPA posture: no child profiles with PII; see `SAFETY-PRIVACY-AND-COMPLIANCE.md`).
- Profile data is stored under Row Level Security scoped to the household; no cross-household reads are possible (verified by automated RLS tests; see `TECHNICAL-ARCHITECTURE.md`, `DATA-MODEL.md`).
- Empty/skipped fields degrade gracefully: scoring runs with lower Knowledge Completeness (K) rather than blocking.
- Profile is editable and deletable at any time (deletion pathway per FR-18).

**FR-2 — Lifestyle & habits questionnaire (including goal selection)**
Priority: **Required for Private Beta** (Prototype: mocked).

A short questionnaire captures the household-level inputs the scoring engine needs: primary goal (e.g., reduce plastics exposure sources, general kitchen refresh), cooking frequency, microwave use, dishwasher use, takeout frequency, water source, and typical reheating habits. Answers feed Frequency of Use (F) priors and Use-Condition Modifier (U) flags (see `EXPOSURE-SCORING-SYSTEM.md`).

Acceptance criteria:
- ≤12 questions (hard cap per `MVP-SCOPE.md` §9 tripwire #7), completable in ≤3 minutes; progress indicator shown; every question skippable.
- Each answer maps to a documented scoring input (no dead questions); the mapping is defined in the Scoring Rule Set and versioned.
- Skipped answers register as unknowns that lower K and are visibly surfaced later ("We assumed X — tap to correct"), never silently defaulted as facts. Assumptions are labeled with the **Assumption** data class (NN-4).
- Questionnaire can be revisited and edited; edits trigger deterministic re-scoring.

**FR-3 — Account & authentication**
Priority: **Required for Private Beta** (explicitly not in the prototype, which has no accounts).

Email-based auth (magic link or OTP) plus Apple/Google sign-in via Supabase Auth. One account owns one household in v1 (single-kitchen households per canon; multi-profile Family Mode is Later Expansion).

Acceptance criteria:
- Auth required before any camera capture or upload; unauthenticated users can only browse marketing/explainer content.
- Session handling, sign-out, and account deletion pathways exist and are tested.
- No passwords stored by us in v1 (passwordless or OAuth only — planning decision, revisit at Public MVP).

---

### 6.2 Capture and identification

**FR-4 — Guided Kitchen Scan: photo capture (photo-first)**
Priority: **Required for Private Beta** (Prototype: mocked with canned images).

A guided capture flow walks the user through photographing their kitchen in prompted steps (e.g., "open the cabinet where you keep food storage," "show your most-used cookware," "show under the sink"). Target 8–15 photos per Scan Session. The guide script is owned by `USER-FLOWS.md`.

Acceptance criteria:
- Guided prompts with example thumbnails; user can skip any step; skipped areas are recorded as unscanned (affects K, shown in results as coverage limitations).
- Works with both live camera capture and library upload.
- Clear pre-capture privacy notice: what is captured, where it is stored (private bucket, no public URLs), retention default, and a link to controls (FR-19). No dark patterns.
- Upload is resumable on flaky connections; failed uploads never lose already-captured photos; explicit loading and error states.
- Images go to private storage with short-lived signed URLs only; direct/public URLs must not exist (automated test; see `SAFETY-PRIVACY-AND-COMPLIANCE.md`).
- A Scan Session record ties captured media, detections, confirmations, and scores together (see `DATA-MODEL.md`).

**FR-5 — Guided video capture with client-side keyframe extraction**
Priority: **Required for Public MVP** (optional enhancement if capacity allows during Private Beta; photo-first remains the default path).

A ~60-second guided video mode with on-screen prompts. Keyframes are extracted client-side; only keyframes are uploaded by default; raw video is never retained server-side once frames are extracted and confirmed.

Acceptance criteria:
- Raw video never leaves the device by default; only extracted keyframes upload (≈10–20 per scan, consistent with the ~$0.05–$0.15 per-scan-session vision cost planning assumption; see `TECHNICAL-ARCHITECTURE.md`).
- If server-side processing of video is ever required, raw video is deleted immediately after frame extraction; deletion is logged and tested.
- Video mode degrades to photo mode on unsupported devices.

**FR-6 — Object + probable-category identification**
Priority: **Required for Private Beta** (Prototype: mocked with scripted detections over the 20-item mock catalog).

Uploaded images are processed by the vision pipeline (frontier multimodal model behind our backend; see `TECHNICAL-ARCHITECTURE.md`) into **Detected Objects**: object label, probable product category, probable material(s), each with an Identification Confidence (IDC, 0–1) and Material Confidence (MC, 0–1). Output is structured JSON constrained to the curated catalog taxonomy; anything outside the taxonomy maps to "unrecognized — ask user," never to a guessed category.

Acceptance criteria:
- Every Detected Object carries IDC and MC; both are persisted and displayed in user-appropriate form (e.g., "likely," "uncertain").
- Identifications outside the catalog taxonomy are surfaced as "unrecognized — can you tell us what this is?" — the model never free-texts a product or material claim into results (anti-hallucination architecture; validation layer rejects out-of-catalog outputs).
- Probable materials are always labeled as probable ("likely plastic (polypropylene?)"), never asserted as fact until confirmed via follow-up, barcode/product match, or lab verification (MC hierarchy per canon).
- Quality bar at Phase 1 exit: ≥80% identification precision on the top-20 kitchen categories after user confirmation (see `BUILD-ROADMAP.md`).
- Processing shows honest progress states; failure of the vision pipeline yields a retry path and never a partial silent result.

**FR-7 — Confirm / correct / add / remove loop**
Priority: **Required for Private Beta** (Prototype: mocked interactions).

Users review every Detected Object and can: confirm it, correct its category/material (picker constrained to the catalog taxonomy plus "other/unknown"), remove it (mis-detection or "don't include this"), or add items the scan missed. Only user-confirmed objects become **Inventory Items** and enter scoring. This is the user-control backbone (NN-3): the AI proposes, the user decides.

Acceptance criteria:
- Nothing is scored or shown in the Action Queue until confirmed; unconfirmed Detected Objects are visibly pending.
- Confirmation sets IDC to 1.0; user-added items get IDC 1.0 (per canon); corrections are stored as training-signal metadata (identification-correction review queue feeds the admin tools — see `TECHNICAL-ARCHITECTURE.md`) — without using customer images for model training absent explicit opt-in consent (NN-10).
- Bulk actions supported ("confirm all high-confidence") but never default-on; each item remains individually editable afterward.
- Removal is honored everywhere: removed items never reappear in results, exports, or scores.
- The loop is fast: median ≤10 seconds per item for confirm/correct in usability tests (planning target — assumption).

**FR-8 — Follow-up Questions**
Priority: **Required for Private Beta** (Prototype: mocked, 2–3 scripted questions).

When an Inventory Item's material or usage cannot be determined visually (low MC, or missing F/U inputs), the system asks targeted **Follow-up Questions** ("Do you microwave food in these containers?", "Is the coating on this pan scratched or flaking?", "How old is this cutting board?"). AI assistance may choose *which* question to ask; the question bank and answer-to-factor mappings are curated and expert-reviewed (division of labor per canon).

Acceptance criteria:
- Questions are only asked when the answer changes the score or band (no busywork); each question links to the factor(s) it resolves (MC, F, or U).
- Maximum 3 follow-ups per item and a global cap of 5 per session (planning default — assumption; binding number per `OPEN-QUESTIONS.md` PR-5 and `USER-FLOWS.md`) to protect completion rates; unanswered questions leave the item with visible unknowns and a capped Confidence Band rather than assumed answers.
- Every question is skippable with "I don't know" — which is recorded as an explicit unknown (lowers K), never as a default answer.
- Answers immediately and deterministically update the item's factors, IRE, and Confidence Band, with a visible "this changed because you told us X" affordance.
- If material is unverifiable visually and no follow-up resolves it, the item's band is "Requires Testing" where lab testing is the only resolution (per canon banding rules).

---

### 6.3 Evidence and explanation

**FR-9 — "Why was this flagged" evidence view**
Priority: **Required for Private Beta** (Prototype: mocked — this view is the heart of the Phase 0 demo and its exit criterion).

Every scored item has a tappable explanation answering, in plain English: what we identified, which material×pathway pair(s) drive the estimate, the Evidence Strength (E0–E4) behind the concern, the usage factors that raised or lowered relevance for *this household* (F, U), and what would change the estimate. Explanation text is templated and filled only from Evidence Ledger retrievals; every user-visible claim traces to a ledger row ID (anti-hallucination architecture per canon). The LLM explains — the evidence engine decides.

Acceptance criteria:
- Every item with an IRE has a working "why" view; there are no unexplainable scores (NN-7).
- Each claim in the view renders with its Evidence Ledger citation (source name, type, assessment date) and its data class (Evidence / Assumption / Estimate / Confirmed Lab Result — NN-4).
- Copy passes the banned-word lint: no "toxic," "poison," "dangerous," "contaminated" (as a claim about the user's items), no "detected" for anything microscopic, no disease-prevention promises.
- The view separates evidence strength from recommendation priority explicitly ("evidence for this material×pathway is E2 — limited; it ranks high for you mainly because of daily heated use").
- Phase 0 exit test applies here: ≥70% of moderated-walkthrough testers can correctly restate why their top item was flagged.
- All claim templates are expert-reviewed before Private Beta exit (Phase 2 exit criterion).

**FR-10 — Evidence quality & limitations display**
Priority: **Required for Private Beta** (Prototype: mocked).

The product must display the quality and limits of its own knowledge, everywhere a score or recommendation appears: Evidence Strength (E0–E4 with plain-English labels), Confidence Band (Low / Medium / High / Requires Testing), Data Freshness (when the evidence assessment was last reviewed), Knowledge Completeness (what we don't know about this item), and scan coverage limitations (what wasn't scanned).

Acceptance criteria:
- The four data classes — **Evidence / Assumption / Estimate / Confirmed Lab Result** — are visually and structurally distinguished everywhere they appear (distinct iconography/labels, distinct fields in the data model).
- Every IRE and every recommendation displays its Confidence Band; any unknown factor caps the band at Medium (per canon banding).
- A persistent, accessible "Limitations" surface carries the canonical disclaimer verbatim: "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."
- Stale evidence (low DF) is visibly marked ("last reviewed 2024") rather than hidden.
- Unknowns are framed as actionable ("answer 1 question to improve confidence"), consistent with the empowering brand voice.

---

### 6.4 Action plan and budget

**FR-11 — Prioritized Action Queue**
Priority: **Required for Private Beta** (Prototype: mocked with Scoring Rule Set v0).

Users receive a ranked **Action Queue** of recommended changes — product swaps *and* habit changes — ordered by **Recommendation Priority (RP)**, which deterministically combines estimated relevance (IRE), practical avoidability (A), confidence (band weight), and cost relative to the user's budget: `RP = rank by (IRE × A × band_weight) / cost_factor(C, user budget)`, with the diversity guard (max 2 actions per category in top 5) and budget-aware greedy selection by priority-per-dollar. Full math in `EXPOSURE-SCORING-SYSTEM.md`. The headline experience is the deck's: **"Do these three things first."**

Acceptance criteria:
- The default view is a top-3 "start here" list; the full queue is one tap away.
- Every action shows: the item, the recommended change, estimated cost bucket ($ / $$ / $$$) and USD estimate, Confidence Band, effort/ease-of-replacement indicator, and a link to its "why" view (FR-9).
- Habit changes (free) appear alongside purchases and are never ranked below purchases *because* they're free (Jordan test, J5); the cost_factor must reward zero-cost actions.
- Ranking is 100% deterministic from the versioned Scoring Rule Set: same inputs + same rule-set version → same queue (unit-tested). AI may phrase the plan; it may not reorder it.
- No action tells the user to "replace everything"; the queue is explicitly bounded and prioritized (NN-8).
- No sponsored placement, affiliate influence, or brand payment can affect RP (NN-9; structural separation per `SAFETY-PRIVACY-AND-COMPLIANCE.md` and `TECHNICAL-ARCHITECTURE.md`).

**FR-12 — Replacement budget setting**
Priority: **Required for Private Beta** (Prototype: mocked slider).

Users set a replacement budget (one-time amount and/or monthly amount) that shapes the Action Queue's budget-aware selection. Changing the budget deterministically re-ranks the plan in real time.

Acceptance criteria:
- Budget presets ($25 / $50 / $100 / $250 / custom — planning defaults, assumption) plus "habit changes only / $0."
- The $0 budget produces a meaningful plan (habit changes + prioritized "when you can" wishlist) — the product must never be useless to a user with no money to spend.
- Budget changes re-rank the queue instantly and visibly ("2 actions moved because your budget changed").
- Budget is stored per household, editable anytime, and included in export (FR-18).

**FR-13 — Alternatives display (affiliate-free)**
Priority: **Required for Private Beta** (Prototype: mocked with 20-item catalog).

For each recommended swap, show 1–3 curated alternative products or generic alternative types ("any borosilicate glass container set") with independent scoring rationale, cost estimate, and sourcing notes. The Alternatives database v1 is affiliate-free (Phase 2 deliverable per canon).

Acceptance criteria:
- Alternatives are curated (human-reviewed), never LLM-invented; each has catalog provenance. Never fabricate product ingredients, materials, or certifications.
- No affiliate links, no retail partnerships, no paid placement in v1; the UI carries the independence statement ("brands cannot pay to appear here"), backed by the published independence policy.
- Where no good alternative exists, say so ("no well-supported alternative yet — lowering priority via Practical Avoidability") instead of padding with weak options.
- Generic alternatives (material-level guidance) are acceptable and often preferable to brand-specific picks at beta.

**FR-14 — Swap tracking over time**
Priority: **Required for Private Beta** (Prototype: single-session mock only).

Users can mark an action as saved (intent), in progress, or completed — a completed replacement or habit change is a **Swap**. Swaps update the inventory (old item replaced/retired; new item added with its own scoring) and the HPS. Swap events are timestamped for progress history.

Acceptance criteria:
- Save/start/complete states persist across sessions and devices; "save or start a Swap" is instrumented as the action-intent metric (≥35% target — see §9).
- Completing a Swap deterministically updates the inventory and HPS, with a satisfying but honest confirmation ("nice — this addressed an estimated X points of your identified relevance," never a health-outcome claim; NN-5).
- Habit-change Swaps support a lightweight "still doing it?" re-confirmation cadence (planning default: 30 days — assumption).
- Users can undo/edit any Swap record.

---

### 6.5 Progress and growth

**FR-15 — Household Progress Score (non-diagnostic)**
Priority: **Required for Private Beta** (Prototype: mocked).

The **Household Progress Score (HPS)** is a household-level 0–100 score: `HPS = 100 × (addressed IRE-weighted total ÷ baseline IRE-weighted total)`. It is framed exclusively as a *progress/completeness metric* — "how much of your identified, addressable exposure relevance you have addressed" — and is always displayed with its Confidence Band and the fixed disclaimer. It is never presented as a health-risk measurement, disease-risk score, or diagnosis (NN-5), and progress comparison is against the household's own baseline over time, not against other households in v1.

Acceptance criteria:
- HPS display always includes: the progress framing in plain words, the Confidence Band, and the canonical disclaimer verbatim (per FR-10).
- Copy never uses medical, diagnostic, or disease-risk language anywhere near the HPS (enforced by the banned-word lint plus claim-template review).
- HPS math is deterministic, versioned with the Scoring Rule Set, and unit-tested; a score history chart shows change over time tied to Swap events ("your score changed because you completed these 2 Swaps").
- Rescans (FR-16) and Swap completions are the only things that move HPS — no engagement-based inflation.
- Cross-household or cohort comparison is not built in v1 (see Open questions).

**FR-16 — Rescan progress loop**
Priority: **Required for Public MVP**.

Users can rescan their kitchen; the new Scan Session diffs against the existing inventory (items added/removed/changed), verifies completed Swaps, and updates HPS. This closes the deck's retention loop: scan → improve → rescan → share → subscribe.

Acceptance criteria:
- Rescan reuses confirmations where the item is unchanged (no full re-confirmation burden); the diff view is explicit about what changed.
- A rescan that verifies a claimed Swap upgrades that Swap's data class from user-reported to scan-verified (distinct from Confirmed Lab Result — still an Estimate/Evidence-class distinction, per NN-4).
- HPS history annotates rescan points.

**FR-17 — Shareable score card**
Priority: **Required for Public MVP**.

A user-initiated share image showing HPS progress ("42 → 73"), top completed Swaps, and UNSEEN branding — the referral engine for creator-led go-to-market.

Acceptance criteria:
- Sharing is strictly opt-in and user-initiated; the card contains no photos of the user's home by default and never any location or household-composition data.
- Card copy passes the same banned-word and non-diagnostic rules; includes the tagline and a short-form disclaimer reference.
- Share events are instrumented for the referral metric (≥0.25 invites per activated user — see §9).

**FR-20 — Stripe waitlist deposit** · Priority: **Required for Private Beta**. A refundable waitlist deposit via Stripe validates willingness-to-pay ahead of subscriptions. Acceptance: PCI handled entirely by Stripe; refund self-service; deposit status visible in-app.

**FR-21 — Subscription (Free + Household $15/mo)** · Priority: **Required for Public MVP**. Free tier: limited scans, basic kitchen score, 3 starter actions, shareable score card. Household tier ($15/mo): unlimited scans, full Action Queue, budget-aware plan, swap tracking history. (Tier contents per deck slide 14; exact free-tier limits are an open question.) Acceptance: paywall never hides safety-relevant explanations for already-scored items (trust principle: we don't ransom "why"); upgrade/downgrade/cancel self-service; conversion instrumented (5–10% target).

**FR-22 — Referral invites** · Priority: **Required for Public MVP**. Household/partner invites ("scan yours"). Acceptance: no address-book scraping; invitee privacy equal to inviter's; instrumented per §9.

---

### 6.6 Data control

**FR-18 — Data deletion & export self-service**
Priority: **Required for Private Beta** (Phase 2 exit requires deletion/export shipped).

Users can export their household data (profile, questionnaire answers, inventory, scores, swap history) in a portable format and delete their account and data entirely, self-service, without contacting support.

Acceptance criteria:
- Deletion removes profile, media, inventory, scores, and behavioral data within a defined SLA (planning default: 30 days hard-delete, immediate soft-delete/inaccessibility — assumption; legal review in `SAFETY-PRIVACY-AND-COMPLIANCE.md`).
- Export delivers machine-readable JSON (+ human-readable summary) via a private, expiring link.
- Both paths are discoverable in settings (≤2 taps), tested end-to-end in CI, and covered by the state-privacy-law checklist (CCPA/CPRA etc.).

**FR-19 — Media retention controls**
Priority: **Required for Private Beta**.

Default retention: keyframes/photos kept 90 days after confirmation, then reduced to derived inventory data unless the user opts to keep photos. Raw video is never retained server-side once frames are extracted and confirmed.

Acceptance criteria:
- Retention default is disclosed at capture time (FR-4) and adjustable in settings (keep / delete-after-90-days / delete-after-confirmation).
- Automated retention jobs are logged and tested; expiry actually deletes storage objects, not just database rows.
- No customer images are used for model training without explicit opt-in consent (separate, unbundled consent toggle, default off).

---

### 6.7 Later Expansion (directional requirements)

**FR-23 — Later Expansion set** · Priority: **Later Expansion**. Held as design constraints now (the data model must not preclude them), specified later: additional rooms (bathroom, laundry, bedroom, closet); barcode scanning; receipt integrations; water/air/dust/product lab-testing partnerships (Pro/Testing tier, $49–$299+); Family Mode multi-profiles; brand disclosure portal; B2B/Platform tier; Knowledge Layer as a standalone content product; Android/iOS parity extras. See `MVP-SCOPE.md` and `COMPETITIVE-MOAT.md`.

---

## 7. Non-negotiable product principles (normative requirements)

These twelve principles come verbatim in substance from the founder brief. They are numbered normative requirements: every FR, design, and line of copy must comply; violations are launch blockers, not tradeoffs.

| ID | Principle (normative statement) | Primary enforcement |
|----|--------------------------------|---------------------|
| NN-1 | The app must never claim that a phone camera can directly detect microplastics, PFAS, VOCs, contamination, or microscopic particles. | Banned-word lint ("detected" for anything microscopic); claim-template review; canonical disclaimer (§1); `SAFETY-PRIVACY-AND-COMPLIANCE.md` |
| NN-2 | Computer vision may identify visible products and probable materials, but uncertain classifications must be presented as uncertain. | IDC/MC displayed on every Detected Object (FR-6); "probable/likely" phrasing rules; Confidence Bands (FR-10) |
| NN-3 | Users must be able to correct every AI-generated identification. | FR-7 confirm/correct/add/remove; nothing scored until confirmed |
| NN-4 | The system must distinguish evidence, assumptions, estimates, and confirmed laboratory results. | Four data classes distinguished visually and structurally everywhere (FR-10); data-class fields in `DATA-MODEL.md` |
| NN-5 | The system must not diagnose disease or claim that replacing an item will prevent or cure a medical condition. | HPS progress framing (FR-15); claim-template expert review; FDA general-wellness boundary in `SAFETY-PRIVACY-AND-COMPLIANCE.md` |
| NN-6 | Recommendations must avoid fear-based exaggeration. | Brand voice (calm, precise, empowering); banned-word list; advisor copy review |
| NN-7 | Every score must be explainable. | FR-9 "why" view for every IRE; deterministic, versioned Scoring Rule Set; ledger-row traceability |
| NN-8 | Recommendations should prioritize meaningful, affordable changes instead of encouraging users to replace everything. | RP budget-aware ranking + diversity guard (FR-11); $0-budget support (FR-12); top-3 framing |
| NN-9 | Product scoring and commercial revenue must remain structurally separated. | Scoring services/tables have no read access to commercial/affiliate data; separate teams/approval paths; published independence policy; affiliate-free Alternatives v1 (FR-13) |
| NN-10 | Private home photographs, videos, receipts, addresses, and household information must receive strong privacy protections. | Private-by-default storage, RLS, signed URLs, retention defaults (FR-1, FR-4, FR-19); deletion/export (FR-18); no training without opt-in consent |
| NN-11 | The product must be designed to support future water testing, air testing, laboratory partnerships, receipt integrations, barcode scanning, and additional household rooms. | Extensible taxonomy and schema (`DATA-MODEL.md`); room-agnostic Scan Session model; FR-23 |
| NN-12 | The long-term defensible asset is the Exposure Graph connecting products, materials, rooms, usage patterns, evidence, recommendations, laboratory results, and outcomes. | Every FR writes structured, connectable data (confirmations, corrections, swaps, outcomes); `COMPETITIVE-MOAT.md`, `DATA-MODEL.md` |

---

## 8. Non-functional requirements

| ID | Area | Requirement |
|----|------|-------------|
| NFR-1 | Privacy | Data minimization by design: collect only what a named scoring factor or FR consumes. Private storage buckets only; short-lived signed URLs; no public storage URLs ever. Row Level Security enforces per-household isolation at the database layer. No third-party ad SDKs. Analytics (PostHog) configured privacy-respecting: no session recordings of camera screens. Full requirements in `SAFETY-PRIVACY-AND-COMPLIANCE.md`. |
| NFR-2 | Security | All AI/model calls go through our backend (Edge Function proxy) — never from the client; no model keys on device. Secrets never in source control. Encryption in transit everywhere and at rest for stored media and household data. Least-privilege service roles; the commercial/scoring separation (NN-9) is enforced at the database-permission level. |
| NFR-3 | Performance | Planning targets (assumptions, to be validated in Phase 1): app cold start ≤3s on mid-range devices; capture-to-first-detections ≤60s for a 10–15 photo Scan Session; confirm-loop interactions ≤200ms local response; scoring recompute ≤2s after any input change. Per-scan vision cost tracked from day one against the ~$0.05–$0.15/scan planning estimate. |
| NFR-4 | Reliability & data integrity | Scoring is deterministic and versioned: same inputs + same Scoring Rule Set version → identical outputs, enforced by unit tests. Every score stores the rule-set version that produced it. Uploads are resumable; no user data loss on network failure; explicit loading, empty, and error states on every screen. |
| NFR-5 | Accessibility | WCAG 2.2 AA target for all user-facing surfaces. Confidence and data-class indicators never rely on color alone (icons + text labels). Full screen-reader labels on capture and confirmation flows; dynamic type support; guided capture usable one-handed. |
| NFR-6 | Trust UX | Uncertainty is a first-class UI element, not fine print: Confidence Bands, unknowns, and coverage gaps are visible at the moment of decision. The four data classes are visually distinct system-wide. Banned words ("toxic," "poison," "dangerous," "contaminated" as a claim about the user's items, "detected" for anything microscopic, disease-prevention promises) are enforced by an automated copy lint over all user-facing strings and claim templates. |
| NFR-7 | Explainability & auditability | Every user-visible scientific claim traces to an Evidence Ledger row ID; explanations are templated + filled from ledger retrievals only (the LLM never generates citations or scientific claims from memory). Evidence assessments are versioned and dated; rule-set changes are diffable and expert-approved before release (admin tooling in `TECHNICAL-ARCHITECTURE.md`). |
| NFR-8 | Quality process | Automated tests required for scoring math, banding, ranking, RLS/privacy rules, auth, retention jobs, and deletion/export. Expert/human review required for: every Evidence Strength assignment, pathway weights, use-condition multipliers, category rules, all user-facing claim templates, and each Scoring Rule Set version before release. |
| NFR-9 | Internationalization posture | v1 is US/English only; copy and units are centralized so localization is possible later, but no localization work is in scope (Explicitly Excluded for Now). |

---

## 9. Success metrics

Primary target benchmarks (pitch deck slide 17 — these decide whether the startup is working, not vanity downloads):

| Metric | Target | Definition | First measured |
|--------|--------|------------|----------------|
| Activation | >55% | Invited/registered users who complete their first Kitchen Scan (capture + confirmation) | Phase 1 (exit: ≥55%) |
| Trust | >60% | Scanners who open at least one score explanation ("why" view, FR-9) | Phase 1 (exit: ≥60%) |
| Action intent | >35% | Scanners who save or start a Swap within 30 days | Phase 2 (exit: ≥35%) |
| Conversion | 5–10% | Active free households converting to paid ($15/mo Household tier) | Phase 3 (exit: 5–10%) |
| Retention | >35% | Month-2 subscriber retention | Phase 3 (exit: ≥35%) |
| Referral | >0.25 | Invites per activated user | Phase 3 (exit: ≥0.25) |

Supporting quality and phase-gate metrics (from `BUILD-ROADMAP.md`, which owns the full exit-criteria set):

| Metric | Target | Phase gate |
|--------|--------|-----------|
| Explanation comprehension | ≥70% of moderated testers correctly restate why their top item was flagged | Phase 0 exit |
| Identification precision | ≥80% on top-20 kitchen categories after user confirmation | Phase 1 exit |
| Month-1 retention (beta, unpaid) | ≥40% | Phase 2 exit |
| Advisor sign-off | Evidence Ledger v1 + all user-facing claim templates approved | Phase 2 exit |
| Privacy | Zero unresolved critical privacy findings | Phase 2 exit |
| Unit cost | Per-scan vision cost tracked vs. ~$0.05–$0.15 planning band (assumption) | Continuous from Phase 1 |

These metrics operationalize the five must-validate questions (canonical wording, expanded in `OPEN-QUESTIONS.md`): (1) scan willingness, (2) identification quality, (3) behavior change, (4) willingness to pay, (5) credible-yet-decisive scoring.

North star: **completed household improvements** — Swaps completed per household — not time in app.

---

## 10. Out of scope — Explicitly Excluded for Now

The following are excluded from Prototype, Private Beta, and Public MVP. They are not "later maybes" to sneak in; adding any of them requires a founder-level scope decision and a PRD revision.

| Excluded | Why |
|----------|-----|
| Any hardware (sensors, test devices) | Software wedge first; hardware is a different company muscle |
| In-app marketplace or affiliate checkout | Protects NN-9 commercial separation while trust is being established; Alternatives v1 is affiliate-free |
| Medical or pregnancy-specific guidance | Firmly outside the general-wellness boundary (NN-5); pregnancy-planning users (P2) get the same general product |
| Social feed | Retention must come from progress, not engagement mechanics |
| Gamified public leaderboards | Cross-household score comparison invites fear framing and misreads HPS as a health measure |
| International localization | US/English single-market focus for v1 (NFR-9) |
| Real-time air/water sensing claims | Violates NN-1; measurement requires validated testing partnerships (Later Expansion) |

Additionally out of scope for this PRD (owned elsewhere or later): multi-kitchen/multi-home households; child profiles with PII (COPPA posture); Android/iOS platform-parity extras beyond the Expo baseline; B2B/Platform tier; Knowledge Layer as a standalone product — all Later Expansion at the earliest (FR-23).

---

## 11. Cross-reference map (what each sibling document owns)

| Document | Owns |
|----------|------|
| `MVP-SCOPE.md` | The full feature-by-feature placement across the five tiers; scope-cut decisions and rationale |
| `USER-FLOWS.md` | Screen-level flows, the kitchen-scan guide script, edge cases, empty/error states, Mermaid flow diagrams |
| `DATA-MODEL.md` | Entities and schema (households, Scan Sessions, Detected Objects, Inventory Items, Evidence Ledger, Scoring Rule Set, Swaps), data classes, RLS design, Exposure Graph readiness |
| `TECHNICAL-ARCHITECTURE.md` | Stack evaluation and recommendation (Expo+React Native vs Flutter; Supabase vs Firebase — including the explicit divergence from the deck's Firebase suggestion), AI proxy and anti-hallucination architecture, media pipeline, admin/expert tools, cost model |
| `EXPOSURE-SCORING-SYSTEM.md` | The ten factors (E, IDC, MC, F, U, P, A, C, DF, K), IRE/RP/HPS formulas, banding rules, deterministic/AI/expert division of labor, rule-set JSON shape |
| `SAFETY-PRIVACY-AND-COMPLIANCE.md` | Claims boundaries, banned language, four data classes, privacy program, retention, consent, deletion/export, regulatory checklist (FTC, FDA general-wellness, state privacy laws, COPPA), commercial-separation controls |
| `BUILD-ROADMAP.md` | Phases 0–4 with dates, deliverables, and measurable exit criteria |
| `OPEN-QUESTIONS.md` | Aggregated open questions from all docs, the five must-validate questions, and the most dangerous assumptions |
| `COMPETITIVE-MOAT.md` | Competitive landscape, why-now, and the Exposure Graph moat thesis |

---

## Open questions

- **Guided video timing:** canon places photo-first capture in Private Beta with guided video "optional"; this PRD tiers video (FR-5) at Public MVP. Should video be pulled into Private Beta if photo-only capture hurts activation in Phase 1 testing?
- **Household progress comparison scope:** the founder brief says "compare household progress" — this PRD interprets that as comparison against the household's own baseline over time. Is anonymized cohort comparison ("households like yours") ever wanted, given the fear-framing and privacy risks? (Currently adjacent to the excluded public leaderboards.)
- **Free-tier limits:** the deck specifies "limited scans · 3 starter actions" — exact limits (scans/month, queue depth, history retention) need a decision before Phase 3 paywall design, balanced against the principle that we never ransom safety-relevant explanations.
- **Questionnaire length vs. activation:** ≤12 questions is a planning assumption; Phase 0 walkthroughs should test whether the questionnaire belongs before or after the first capture to protect the ≥55% activation target.
- **Follow-up question caps:** the per-item (3) and per-session (5) caps are placeholders; validate against completion rates and Knowledge Completeness quality in Phase 1.
- **Deletion SLA:** the 30-day hard-delete default is a placeholder pending the legal review in `SAFETY-PRIVACY-AND-COMPLIANCE.md`.
