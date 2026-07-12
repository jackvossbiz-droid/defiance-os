# UNSEEN — Technical Architecture

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: PRODUCT-REQUIREMENTS-DOCUMENT.md, MVP-SCOPE.md, USER-FLOWS.md, DATA-MODEL.md, EXPOSURE-SCORING-SYSTEM.md, SAFETY-PRIVACY-AND-COMPLIANCE.md, BUILD-ROADMAP.md, OPEN-QUESTIONS.md

This document selects the technology stack for UNSEEN's kitchen wedge ("Scan your kitchen and receive a personalized, budget-aware plan showing which changes may matter most"), compares the credible alternatives honestly, and specifies the system architecture a two-to-four-person founding team will build from. Every cost figure, latency figure, and sizing estimate in this document is a **planning assumption**, labeled as such — none are measured values.

Architectural prime directive, restated from the pitch deck and binding on every design choice below: **the model explains; the evidence engine decides.** AI is an acceleration and interface layer. Trust lives in deterministic scoring, a curated **Evidence Ledger** (the versioned database of scientific/regulatory sources and expert assessments — the only source of scientific claims shown to users), and human review.

---

## 1. Decision summary

| # | Decision | Recommendation | Credible alternative (documented, not chosen) |
|---|---|---|---|
| D1 | Mobile framework (Phase 1+) | **Expo + React Native (TypeScript)** | Flutter |
| D2 | Phase 0 prototype form factor | **Web clickable prototype (React + Vite + Tailwind)** | Native (Expo) prototype |
| D3 | Backend platform | **Supabase** (Postgres + RLS, Auth, private Storage, Edge Functions) — *intentionally diverges from the pitch deck's Firebase suggestion; see §4.3* | Firebase |
| D4 | Vision/LLM (prototype → beta) | **Frontier multimodal model (Claude) behind our backend proxy**, structured JSON constrained to the catalog taxonomy | Dedicated detection pipeline (deferred, revisit trigger defined in §8.4) |
| D5 | Evidence retrieval | **Deterministic relational lookup + RAG strictly over the Evidence Ledger** — never open web at answer time, never parametric-memory citations | Open-web RAG (rejected — see §9) |
| D6 | Payments | Stripe (waitlist deposits in beta; subscriptions at Public MVP) | — |
| D7 | Analytics | PostHog, privacy-restricted configuration | Amplitude/Mixpanel (no self-serve privacy posture advantage; not evaluated further) |
| D8 | Admin/expert tools | Internal React web admin on the same Postgres | Off-the-shelf CMS (rejected — review workflow and audit needs are bespoke) |

---

## 2. Decision D1 — React Native + Expo vs Flutter

Context: the Phase 1+ product app (**Phase 1 — MVP Alpha** onward) is camera-heavy, upload-heavy, and iterated weekly by a tiny team that also maintains a web prototype, a web admin, backend functions, and a typed scoring package.

| Criterion | Weight (assumption) | Expo + React Native (TypeScript) | Flutter (Dart) |
|---|---|---|---|
| Team skill economics | High | One language (TypeScript) across mobile, web prototype, admin, Edge Functions, scoring engine, schemas | Dart is mobile-only for us; splits the codebase into two ecosystems |
| Code/type sharing | High | Zod schemas, scoring engine, claim templates, and API types shared verbatim with web + backend | No practical sharing with the TS backend/web surfaces |
| Camera + guided video capture | High | Mature: `expo-camera`, `expo-video`, VisionCamera escape hatch; frame processors available for client-side keyframe extraction | Also strong (`camera`, `camerawesome`); rough parity |
| OTA iteration speed | High | EAS Update ships JS-level fixes without app-store review — critical for weekly beta iteration | Shorebird exists but is younger; store review otherwise |
| Raw UI performance consistency | Medium | Good since the New Architecture/Fabric; occasional bridge-adjacent jank on low-end Android | Best-in-class consistency (Impeller); Flutter's genuine advantage |
| AI-assisted development ergonomics | Medium | Excellent — largest training corpus, Claude Code strongest in TS/React | Good but measurably weaker for Dart |
| Ecosystem for our integrations | Medium | First-party or mature SDKs: Supabase, PostHog, Stripe, Sentry | All exist; some community-maintained |
| Hiring pool (US, 2026) | Low (team of ~3) | Very large | Smaller |
| Build/release tooling | Medium | EAS Build/Submit removes native toolchain maintenance | Solid CLI, but self-managed signing/CI |

**Recommendation: Expo + React Native with TypeScript.** The deciding factor is not framework quality — both are credible — it is that UNSEEN is a *system* (mobile app + web prototype + admin + Edge Functions + a pure scoring package), and one TypeScript skillset plus shared Zod schemas across every surface is worth far more to a founding team than Flutter's rendering-consistency edge. EAS OTA updates and AI-assisted development ergonomics compound that advantage during the fast-iteration beta phases. Flutter remains the documented fallback if we hit unresolvable capture-pipeline performance problems on low-end Android (see risk R6, §16).

---

## 3. Decision D2 — Web-based prototype vs native mobile app for Phase 0

Context: **Phase 0 — Clickable Prototype (weeks 1–4)** must produce a fully mocked scan → score → plan demo with a 20-item mock catalog and Scoring Rule Set v0, and its exit criterion is 10+ moderated walkthroughs with ≥70% of testers correctly restating why their top item was flagged. No accounts, no real AI. The artifact is a *comprehension and desirability test*, not an engineering test.

| Criterion | Web prototype (React + Vite + Tailwind) | Native prototype (Expo) |
|---|---|---|
| Time to first testable flow | Days — no store, no signing, no device provisioning | Slower — TestFlight/Play internal track friction even with Expo Go |
| Shareability for hallway/remote tests | A URL; works on any tester's phone browser instantly | Install step loses casual testers |
| Iteration between moderated sessions | Static redeploy in minutes | OTA helps, but review-free web is still faster |
| Repo/tooling fit | Matches the tooling already present in this repository (Vite config, React) — zero setup novelty | New toolchain before we've validated anything |
| Camera realism | Weak — and irrelevant: Phase 0 capture is mocked by design | Strong — but unused in a mocked flow |
| Code carried forward to Phase 1 | Design tokens, copy, scoring rule-set JSON, claim templates, mock catalog — the expensive parts | Screens carry forward, but at the cost of slower Phase 0 learning |
| Cost of being wrong | Near zero — throwaway shell around durable assets | Weeks of setup sunk before go/no-go |

**Recommendation: web clickable prototype for Phase 0** — React + Vite + Tailwind, fully mocked data, static deploy, shareable link — **then the Expo app from Phase 1**. The prototype's job is to test whether the explanation UI makes the **Item Relevance Estimate (IRE)** — the per-item 0–100 deterministic estimate of potential exposure relevance — and its **Confidence Band** (Low / Medium / High / Requires Testing) legible to normal people. A URL maximizes walkthrough volume per week. The durable assets (Scoring Rule Set v0 JSON, mock catalog, claim templates, design tokens, copy) are built as shared packages from day one (§15) so nothing important is thrown away when the Expo app starts.

---

## 4. Decision D3 — Firebase vs Supabase

### 4.1 Comparison

| Criterion | Weight (assumption) | Supabase | Firebase |
|---|---|---|---|
| Fit for relational product/evidence data | High | Postgres. The catalog ↔ material ↔ assessment ↔ source ↔ rule-set graph (see DATA-MODEL.md) is inherently relational: joins, foreign keys, constraints, transactions | Firestore is document-oriented; this shape forces denormalization, fan-out writes, and app-level integrity |
| Auditability for commercial separation | High | SQL schema grants + queryable audit: we can *prove* the scoring path has no read access to commercial data (schema-level `GRANT`/`REVOKE`, inspectable) | Security rules can express it, but the guarantee is harder to demonstrate to advisors/auditors |
| Per-household privacy enforcement | High | Row Level Security enforced *in the database*, below every API path | Firestore rules are strong but sit at the API layer; server code with admin SDK bypasses them silently |
| Export & deletion (CCPA/CPRA etc.) | High | `pg_dump`-style export per household; deletion cascade is FK-driven and verifiable with a query (DATA-MODEL.md §8) | Achievable, but per-collection recursive deletes and export code are all custom |
| Path to Exposure Graph queries | Medium | SQL recursive CTEs today; `pgvector` for embeddings; realistic bridge to graph-style workloads | Multi-hop traversals are painful in Firestore |
| Mobile SDK maturity/offline sync | Medium | Good (supabase-js + realtime); weaker offline-first story | Firebase's genuine edge: best-in-class offline persistence and mobile SDKs |
| ML adjacency | Low | None built-in; irrelevant — all model calls go through our proxy anyway (§13) | ML Kit adjacency; also mostly irrelevant for our server-side pipeline |
| Ops burden for a tiny team | Medium | Managed; SQL migrations require discipline | Slightly lower ceremony for trivial apps; ours is not trivial |
| Lock-in / exit path | Medium | It is Postgres — portable to RDS/Cloud SQL/self-hosted | Firestore data model is proprietary; exit means a rewrite |
| Cost at our volumes | Low | Both effectively free/cheap through Private Beta (assumption: <$100/mo either way at ≤10k scans/mo) | Same |

### 4.2 Recommendation

**Supabase**: Postgres with Row Level Security, Supabase Auth, private Storage buckets with short-lived signed URLs, and Edge Functions.

### 4.3 Explicit divergence from the pitch deck

The pitch deck (UNSEEN-PITCH-DECK.md, Slide 19) suggests Firebase (Auth, Firestore, Storage, Cloud Functions). **This document intentionally diverges and recommends Supabase.** Rationale:

1. **The core data is relational.** Products ↔ materials ↔ pathways ↔ assessments ↔ sources ↔ rule sets ↔ scores is a joins-and-constraints problem. Modeling it in Firestore means denormalizing the Evidence Ledger, which directly undermines the "every claim traces to a ledger row" guarantee.
2. **SQL auditability underwrites commercial separation.** The published independence policy ("brands can submit data but cannot buy scores") needs a *structural* proof, not a policy statement. Postgres schema grants (`ledger`/`app` roles have no access to a future `commerce` schema, and vice versa) are inspectable by an advisor or auditor in one query.
3. **RLS is privacy enforcement in the database.** Kitchen imagery and household data are the most sensitive assets we hold. Row Level Security means a bug in an Edge Function cannot leak another household's rows — the database refuses.
4. **Export and deletion are first-class.** Self-service export and verifiable deletion cascades are Private Beta exit requirements (Phase 2), and they are dramatically simpler over a relational schema.
5. **Postgres is the path to the Exposure Graph** — the long-term connected dataset of products ↔ materials ↔ rooms ↔ usage ↔ evidence ↔ recommendations ↔ lab results ↔ outcomes. Recursive SQL and `pgvector` get us years down that road before a dedicated graph store is warranted.

**What would change the decision back to Firebase:** (a) offline-first capture in poor-connectivity homes becomes a validated top-3 user problem that Supabase's weaker offline sync cannot meet; (b) the team composition shifts to engineers with deep Firebase and no SQL experience; (c) Supabase's platform reliability or compliance posture (DPA terms for sensitive imagery, SOC 2 scope) fails our Phase 2 privacy review; or (d) the data model flattens so much that relational integrity stops paying rent — none of which we currently expect. This divergence and its trigger conditions are also logged in OPEN-QUESTIONS.md.

---

## 5. System overview

```mermaid
flowchart LR
    subgraph clients["Clients"]
        proto["Web prototype (Phase 0)<br/>React + Vite + Tailwind, mocked data"]
        mobile["Expo + React Native app<br/>(Phase 1+)"]
        admin["Internal admin web (React)<br/>catalog / ledger / review tools"]
    end

    subgraph supabase["Supabase (managed Postgres platform)"]
        auth["Auth<br/>(passwordless: magic link / OTP,<br/>Apple, Google; MFA)"]
        pg[("Postgres<br/>schemas: app / ledger / ops / commerce*<br/>RLS on all household data")]
        store[("Private Storage buckets<br/>keyframes only, signed URLs")]
        edge["Edge Functions<br/>API · AI proxy · scoring service ·<br/>export · deletion"]
    end

    subgraph ai["AI providers (swappable)"]
        claude["Frontier multimodal model<br/>(Claude) — identify + explain"]
        alt["Alternative providers<br/>(behind same adapter)"]
    end

    ph["PostHog<br/>(allowlisted events only)"]
    stripe["Stripe<br/>(waitlist deposits → subscriptions)"]
    experts["Scientific advisors /<br/>expert reviewers"]

    mobile -- "JWT" --> auth
    mobile -- "signed upload URLs<br/>(keyframes, never raw video)" --> store
    mobile -- "REST/RPC" --> edge
    admin -- "admin role + MFA" --> edge
    experts --> admin
    edge --> pg
    edge -- "short-lived signed read URLs" --> store
    edge -- "model-agnostic adapter" --> claude
    edge -.-> alt
    edge --> stripe
    mobile -. "no media, no PII payloads" .-> ph
    proto -. "static deploy, no backend" .-> ph
```

\* `commerce` schema exists from Phase 3; shown for completeness. Scoring roles hold no grants on it and it holds none on scoring schemas (DATA-MODEL.md §1).

Request-path rules that hold everywhere:

- Clients never talk to AI providers. All model calls go through the Edge Function AI proxy (§13).
- Clients never receive storage paths — only short-lived signed URLs minted per request.
- The scoring service is the only writer of score rows; it reads `ledger` (published rows) and `app`, and nothing commercial.
- The web prototype (Phase 0) has **no backend at all** — fully mocked data, static deploy.

---

## 6. Object storage and the media pipeline

Design goal: get from a guided capture to confirmed **Inventory Items** (user-confirmed objects in the household inventory) while holding the minimum imagery for the minimum time.

**Pipeline (Phase 1+; photo-first, guided video optional per MVP-SCOPE.md):**

1. **Capture.** Guided photo capture per USER-FLOWS.md ("open cabinet," "show cookware," "show storage"). Guided video is optional and processed *on device*.
2. **Client-side keyframe extraction.** For video, the app extracts 10–20 keyframes on the device (sharpness + scene-change heuristics; frame budget enforced client-side). **Raw video never leaves the phone.** The local video file is deleted after the user confirms the extracted frames.
3. **Upload.** The client requests signed upload URLs from an Edge Function (auth-checked, household-scoped, content-type and size limited — assumption: ≤2 MB per keyframe after client-side downscale to ≤1024 px long edge). Uploads go directly to a **private** Storage bucket; the bucket has no public access and no listable paths.
4. **Registration.** Each upload creates an `app.media_assets` row (household-scoped RLS) carrying processing state and retention deadline (DATA-MODEL.md §4.2).
5. **Identification.** The AI proxy fetches frames via short-lived signed read URLs (assumption: 5-minute TTL) and runs identification (§8).
6. **Confirmation.** **Detected Objects** (raw AI identification candidates) become Inventory Items only through the user's confirm/correct/add/remove pass.
7. **Retention reduction.** Default: keyframes are retained 90 days after confirmation, then deleted, leaving only derived inventory data — unless the user explicitly opts to keep photos. A scheduled Edge Function enforces the deadline; deletions are logged in `ops.audit_log`.

**Hard rules:**

- Raw video is never retained server-side. If a device cannot extract keyframes client-side (low-end hardware fallback), the flow degrades to photo capture rather than uploading video. (If a server-side extraction fallback is ever added, the uploaded video must be deleted within the processing job, before the job reports success — but we are not building that fallback now.)
- No public storage URLs, ever. Signed read URLs are short-lived and minted per authorized request.
- EXIF/GPS metadata is stripped client-side before upload.
- Storage cost is negligible at plan volumes (assumption: ~6 MB/scan × 10k scans/mo ≈ 60 GB/mo peak before retention reduction, under ~$15/mo — not a cost driver; privacy, not price, dictates the retention design).

---

## 7. Authentication

- **Supabase Auth**, passwordless from Phase 1: email magic link (with the standard 6-digit OTP fallback for cross-device opens) plus Sign in with Apple and Sign in with Google. **No password flow in v1 — we store no passwords** (PRODUCT-REQUIREMENTS-DOCUMENT.md FR-3, USER-FLOWS.md Flow 1); revisit at Public MVP. MVP-SCOPE.md's "email + one social provider" is the beta minimum; Apple + Google are both listed here because Sign in with Apple is an App Store expectation once any third-party sign-in ships (assumption).
- Sessions: short-lived JWT access tokens + refresh token rotation (Supabase default), stored in Expo SecureStore.
- **MFA:** required with TOTP for all admin/expert accounts from the day the admin app exists; optional TOTP MFA for consumer accounts targeted at Public MVP (Phase 3) — "later" per plan, tracked in OPEN-QUESTIONS.md.
- Authorization model: a user belongs to a household via `app.household_members`; every household-scoped table's RLS policy resolves through that membership (DATA-MODEL.md §7). Admin/expert access is a separate role claim checked by RLS on `ledger`/`ops` and enforced again in the admin Edge Functions.
- No accounts exist in Phase 0 at all (mocked prototype).

---

## 8. Computer-vision integration

### 8.1 Now (Phase 1 → Phase 2): frontier multimodal model behind our proxy

Object identification and material inference use a frontier multimodal model (Claude) called via the backend AI proxy (§13). Per **Scan Session** (one capture + identification + confirmation pass):

- Keyframes are sent in small batches with a system prompt containing the **catalog taxonomy** (curated category/product/material vocabulary from `ledger.product_catalog_items` and `ledger.material_profiles`).
- The model must return **structured JSON only**, validated against a Zod schema. Output is constrained to the taxonomy: every detection carries a catalog category ID, optional product match, probable material(s), and an **Identification Confidence (IDC, 0–1)**.
- Any identification outside the taxonomy maps to `unrecognized` → the UI asks the user ("unrecognized — ask user"), never guesses.
- Low Material Confidence (MC) triggers a **Follow-up Question** (targeted question asked when material/usage cannot be determined visually) selected by the AI from an expert-curated question catalog — the AI picks *which approved question* to ask, it does not write questions.

Illustrative response shape (planning sketch, not final schema):

```json
{
  "schema_version": "detect.v1",
  "frame_id": "ma_01H…",
  "detections": [
    {
      "catalog_category_id": "cat.cookware.nonstick_pan",
      "product_match_id": null,
      "label": "nonstick frying pan",
      "probable_materials": [
        { "material_id": "mat.ptfe_coated_aluminum", "material_confidence": 0.55 }
      ],
      "idc": 0.87,
      "visible_condition_flags": ["visible_wear"],
      "bbox": [0.12, 0.4, 0.38, 0.71]
    }
  ],
  "unrecognized_regions": [ { "bbox": [0.6, 0.1, 0.8, 0.3] } ]
}
```

### 8.2 Why not a dedicated detection pipeline yet — the cost/quality tradeoff

| Dimension | Frontier multimodal now | Dedicated pipeline later (fine-tuned detector + classifier) |
|---|---|---|
| Time to working system | Days | Months + labeled data we don't have yet |
| Robustness to cluttered real kitchens | High zero-shot | Only after training on real corrected data |
| Unit cost | Higher (~$0.05–$0.15/scan, §14) | Much lower marginal cost at volume |
| Latency | Assumption: 5–20 s/scan (acceptable — capture UX absorbs it) | Sub-second possible; enables on-device |
| Improves from user corrections | Only via prompts/taxonomy | Directly — corrections become training data (with consent, §12) |

The confirm/correct loop is deliberately designed to *produce* the labeled dataset a dedicated pipeline needs — the flywheel. **Revisit trigger (assumption):** sustained volume above ~10k Scan Sessions/month *or* AI unit cost persistently above $0.15/scan *or* identification precision plateauing below the 80% top-20-category target. Until then, a dedicated pipeline is premature optimization.

### 8.3 Quality measurement

Per-category precision/recall is computed continuously from the confirm/correct loop (user corrections are ground truth) and reviewed in the admin correction queue (§12). Phase 1 exit requires ≥80% identification precision on the top-20 kitchen categories after user confirmation.

---

## 9. Scientific evidence retrieval

**Rule: retrieval-augmented generation operates ONLY over the curated Evidence Ledger. Never open-web retrieval at answer time. Never citations from the model's parametric memory.**

How evidence actually reaches the user, in order of preference:

1. **Deterministic relational lookup (the v1 workhorse).** "Why was this flagged?" is not a semantic search problem: Inventory Item → material → `ledger.material_assessments` (material × pathway × **Evidence Strength (E)**) → `ledger.evidence_sources` via `assessment_sources`. A SQL join, not an embedding query. This covers the entire Private Beta evidence view.
2. **Ledger-scoped RAG (only when free-text arrives, Phase 3+ at earliest).** If/when users can ask free-text questions, retrieval runs over embeddings of Evidence Ledger rows only (`pgvector` in the same Postgres). Retrieved rows are passed to the LLM as the *complete* universe of permissible facts; the response must reference retrieved row IDs, and any sentence not traceable to one is rejected by the validation layer (§10).
3. **Citations are rendered by the application, never generated.** Citation text/links come from `ledger.evidence_sources` rows looked up by ID. The model literally has no channel through which a fabricated citation can reach the screen.

Open-web search is a *curation-time* tool for the expert team (finding sources to add to the ledger through the review workflow, §12) — never an answer-time dependency.

---

## 10. Anti-hallucination architecture

The trust principle — **the model explains; the evidence engine decides** — is implemented as layered controls, not a policy hope:

```mermaid
flowchart TD
    A["Model output (structured JSON)"] --> B["Layer 1 — Schema validation (Zod)<br/>wrong shape → reject + retry once → fallback"]
    B --> C["Layer 2 — Taxonomy/ledger referential check<br/>every catalog/material/assessment/source ID must exist<br/>and be status=published; unknown → 'unrecognized — ask user'"]
    C --> D["Layer 3 — Claim-template check<br/>user-visible scientific claims only via expert-approved<br/>templates; slots filled only from ledger rows"]
    D --> E["Layer 4 — Copy lint<br/>banned-word list (see below) + required disclaimer surfaces"]
    E --> F["Layer 5 — Traceability record<br/>claim instance persisted with template_id +<br/>assessment_id + source_ids + rule_set_version"]
    F --> G["User-visible text"]
    B -- "fail" --> H["Fallback: plain template text<br/>without LLM phrasing"]
    D -- "fail" --> H
```

**The claim-template system.** Every user-visible scientific or evidentiary statement is an instance of a versioned, expert-reviewed template stored with the ledger, e.g. (illustrative):

> Template `claim.material_pathway.v3` — "Based on {evidence_strength_label} evidence, {material_name} may release substances of concern under {condition_list}. Confidence: {confidence_band}. Sources: {source_list}."

The LLM may *choose* which approved template fits, *order* explanations, and *phrase connective, non-scientific text* (encouragement, plan sequencing, budget framing). It may not author scientific claims, numbers, source names, or safety characterizations. Slots are filled by application code from Evidence Ledger rows — not by the model.

**Traceability.** Every rendered claim persists `{template_id, template_version, assessment_id, source_ids[], rule_set_version, rendered_at}`. Given any screenshot of the app, we can reproduce exactly which ledger rows and rule-set version produced every sentence and score. This is also what advisor sign-off (Phase 2 exit) reviews against.

**Copy lint.** CI and the runtime validation layer both reject user-facing strings containing the banned words — "toxic," "poison," "dangerous," "contaminated" (as a claim about the user's items), "detected" (for anything microscopic) — and disease-prevention promises. The canonical disclaimer is rendered verbatim wherever score or evidence surfaces require it:

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

**Division of labor (restated, binding):** deterministic scoring engine computes IRE, Confidence Bands, **Recommendation Priority (RP)**, budget selection, and **Household Progress Score (HPS)**; AI assists with detection, material inference, Follow-up Question selection, and plain-English phrasing, never as final authority; expert/human review is required for every E assignment, pathway weights, use-condition multipliers, category rules, all claim templates, and each Scoring Rule Set version before release (EXPOSURE-SCORING-SYSTEM.md).

The four data classes — **Evidence / Assumption / Estimate / Confirmed Lab Result** — are a shared enum in the database (DATA-MODEL.md §6), carried through every API response, and visually distinguished in every client.

---

## 11. Analytics — PostHog

PostHog (US Cloud) with a deliberately restricted configuration:

- **Event allowlist only** — no autocapture. Events are product-behavior counters (scan started/completed, explanation opened, **Swap** saved/started, budget set), keyed to the five must-validate questions and phase exit metrics.
- **No session recordings anywhere in the consumer app** (not merely disabled on camera screens — globally off; camera adjacency makes partial recording too risky). Session replay may be enabled in the internal admin app only.
- **No media, no free text, no PII in event payloads.** Properties are enums/booleans/counts. Household identifiers are pseudonymous IDs; IP capture disabled (assumption: PostHog `$ip` discard on).
- **No third-party ad SDKs. No cross-app identifiers.**
- Deletion pathway: account deletion triggers PostHog person-deletion API as part of the deletion cascade (§12.4, SAFETY-PRIVACY-AND-COMPLIANCE.md).
- Feature flags (PostHog flags) for staged rollouts of scoring-display changes — never for varying scores themselves; the Scoring Rule Set version, not a flag, determines scores.

---

## 12. Human review and expert admin tools

One internal React web admin (deployed separately, admin role + MFA required, every mutation written to `ops.audit_log`), backed by the same Postgres. Four tools:

1. **Catalog editor.** CRUD over `ledger.product_catalog_items`, `ledger.material_profiles`, `ledger.catalog_item_materials`, and curated `ledger.alternative_options` (affiliate-free by construction — the `commerce` schema is unreachable from here). Publishing a catalog change bumps the taxonomy version served to the AI proxy.
2. **Evidence Ledger review workflow.** `ledger.material_assessments` and `ledger.evidence_sources` move through **draft → expert-reviewed → published**. Only `published` rows are readable by the scoring service, the AI proxy, and clients (enforced by RLS, not convention). Each assessment records reviewer identity, review date (feeding **Data Freshness (DF)**), E assignment, and cited sources. Advisor sign-off on Evidence Ledger v1 is a Phase 2 exit criterion.
3. **Identification-correction review queue.** Samples of user corrections (Detected Object → confirmed Inventory Item deltas) surfaced for expert triage: taxonomy gaps, systematic confusions, threshold tuning. Corrections are used as future training data **only** for households with explicit training opt-in consent (`app.consent_records`); the queue view marks consent status and blocks export of non-consented imagery.
4. **Rule-set diff viewer.** Side-by-side structural diff of Scoring Rule Set versions (`ledger.scoring_rule_sets`) plus an impact simulation: re-score a fixed synthetic-household fixture set under old vs new versions and show IRE/RP movement before an expert approves publish. No rule set reaches production without an approval recorded in the audit log.

---

## 13. Model-agnostic AI proxy

All model access lives in one Edge Function service with a provider adapter interface. Clients call task-shaped endpoints; nothing about a specific vendor leaks past the adapter.

```
Task endpoints (illustrative):
  POST /ai/identify        frames[] → detect.v1 JSON        (multimodal)
  POST /ai/explain         score bundle + ledger rows → phrased plan (text w/ template refs)
  POST /ai/select-followup item context → question_catalog ID

Adapter interface (sketch):
  interface ModelAdapter {
    id: "anthropic" | "openai" | "google" | …
    invoke(task: TaskRequest): Promise<TaskResponse>   // provider-specific mapping inside
  }
```

- **Routing config in the database** (per task: provider, model, max tokens, temperature, image budget), changeable without an app release; every response records which provider/model/version served it.
- **Structured output enforced at the boundary**: adapter output must parse against the task's Zod schema before it exists to the rest of the system (§10 Layer 1). One retry on parse failure, then fallback behavior.
- **Reliability:** per-task timeouts, bounded retries with jitter, circuit breaker to a degraded mode (identification queued for later; explanation falls back to plain templates).
- **Privacy:** prompts carry no household PII beyond what the task needs (frames + taxonomy + item context); provider data-retention/training-opt-out settings verified and documented per provider; customer content is never used for model training without explicit opt-in consent regardless of provider defaults.
- **Cost metering:** every call logs input/output tokens and computed cost against the Scan Session (`app.scan_sessions` per-scan cost tracking), powering the §14 unit-cost metric from day one.
- **Swap qualification:** a provider/model change must pass the identification eval fixture set (curated real corrected scans) and the golden explanation-validation tests before routing config flips. The business must never depend on one model (pitch-deck requirement, honored structurally here).

---

## 14. AI cost model

All figures are **planning assumptions** (order-of-magnitude, mid-2026 frontier pricing), consistent with the canonical planning number of **$0.05–$0.15 per Scan Session at ~10–20 keyframes/scan**. The per-scan unit cost is tracked as a first-class metric from the first real scan.

### 14.1 Per-scan breakdown (assumption)

| Component | Assumption | Est. cost/scan |
|---|---|---|
| Vision identification | ~15 keyframes @ ≤1024 px, batched; ~25k input tokens (image+taxonomy prompt, prompt-cached), ~3k output tokens structured JSON | $0.04–$0.11 |
| Explanation generation | Template selection + connective phrasing; ~5k in / ~1.5k out | $0.01–$0.03 |
| Follow-up selection + retries overhead | Small calls + ~10% retry allowance | $0.005–$0.01 |
| **Total AI per Scan Session** | | **≈ $0.05–$0.15** |

### 14.2 Monthly projections (AI cost only; assumptions)

| Monthly Scan Sessions | Phase context | @ $0.05 | @ $0.10 (mid) | @ $0.15 |
|---|---|---|---|---|
| 100 | Phase 1 — MVP Alpha | $5 | $10 | $15 |
| 1,000 | Phase 2 — Private Beta (100–500 households rescanning) | $50 | $100 | $150 |
| 10,000 | Phase 3 — Public MVP | $500 | $1,000 | $1,500 |

Non-AI infrastructure (Supabase tier, storage, PostHog, Stripe fees excluded) adds an assumed <$200/mo through Phase 2. Unit economics check: a paying Household at $15/mo doing even 10 scans/month costs ~$0.50–$1.50 in AI — comfortable; the exposure is the **Free tier**, so free-tier scan caps (MVP-SCOPE.md) are a cost control as much as a conversion lever.

### 14.3 Cost-control levers (in deployment order)

1. Client-side keyframe cap (hard 20) and downscale to ≤1024 px before upload.
2. Near-duplicate frame suppression on device (perceptual hash) — fewer frames, same coverage.
3. Prompt caching of the taxonomy system prompt (large, static per taxonomy version).
4. Batch/async processing for non-interactive work (re-scoring after ledger updates uses no model at all — scoring is deterministic; only new identification needs vision).
5. Tiered model routing: cheaper multimodal model first, escalate to frontier only for frames whose IDC falls below threshold.
6. Identification result caching for exact product matches (barcode/product-match path, Later Expansion).
7. Dedicated detection pipeline once §8.2's revisit trigger fires — the step-change lever.

Alerting: budget alarms at 2× the expected monthly spend per environment; per-scan cost dashboard (P50/P95) reviewed weekly from Phase 1.

---

## 15. Environments, CI, testing, and repository structure

### 15.1 Environments

| Environment | Supabase | Data policy | AI | Purpose |
|---|---|---|---|---|
| dev | Local (Supabase CLI) or shared dev project | Seeded mock/synthetic only, clearly labeled mocked | Recorded fixtures by default; live cheap-model calls opt-in | Daily development |
| staging | Dedicated project | Synthetic households only — **real kitchen imagery never enters staging** | Live models, hard spend cap | Migration rehearsal, release validation, eval runs |
| prod | Dedicated project | Real customer data | Live models | Production |

Secrets live in Supabase secrets, EAS secrets, and GitHub Actions secrets — never in source control. Production data (especially imagery) is never copied down; debugging uses synthetic reproductions.

### 15.2 CI (GitHub Actions)

On every PR: typecheck + lint across the workspace; unit + property tests for the scoring engine; Zod schema tests for all AI/API contracts; Scoring Rule Set JSON validated against its schema; SQL migrations applied to an ephemeral Postgres with RLS policy tests (pgTAP-style: household A cannot read household B, anon cannot read anything, scoring role cannot touch `commerce`); banned-word lint over claim templates and UI copy; preview deploys for prototype and admin. Release branches additionally run the identification eval fixture set and EAS builds.

### 15.3 Testing strategy — scoring engine first

The scoring engine (`packages/scoring-engine`) is a **pure, typed TypeScript package**: no I/O, no clock, no network — rule set, factor inputs, and dates are passed in; scores come out. This makes it exhaustively testable and byte-for-byte re-derivable (every stored score records its rule-set version; DATA-MODEL.md §10).

- **Unit tests:** banding boundaries, **Use-Condition Modifier (U)** cap (0.5–2.0), diversity guard, budget-aware greedy selection, HPS edge cases (empty inventory, all-addressed).
- **Property-based tests** (fast-check), illustrative invariants:
  - IRE is monotonically non-decreasing in E and in **Frequency of Use (F)**, all else fixed.
  - Any unknown factor ⇒ Confidence Band capped at Medium; unverifiable material with no Follow-up Question answered ⇒ Requires Testing where applicable.
  - Action Queue never contains >2 actions per category in the top 5; budget selection never exceeds the user's budget.
  - IRE and HPS always in [0, 100]; completing a Swap never decreases HPS under a fixed rule set and inventory.
  - Determinism: identical inputs + identical rule-set version ⇒ identical outputs.
- **Golden fixtures** per rule-set version; publishing a new version requires the admin diff-viewer approval (§12) *and* updated goldens in the same change.
- Elsewhere: RLS tests as above; Edge Function integration tests against local Supabase; recorded-fixture tests for the AI proxy adapters; Playwright smoke for prototype/admin; a thin Maestro smoke for the Expo app's capture → confirm → plan happy path. Per project instructions, privacy, auth, and data-processing logic all carry tests.

### 15.4 Proposed repository structure

Monorepo (pnpm workspaces; Turborepo for task orchestration — assumption). UNSEEN lives under `unseen/` beside the pre-existing DefianceOS app, which remains untouched; extraction to a standalone repository is an open question below.

```
/
├── docs/                       # this planning suite
├── references/                 # founder brief, pitch deck transcription
├── unseen/                     # UNSEEN monorepo root (pnpm workspaces)
│   ├── apps/
│   │   ├── prototype/          # Phase 0 web clickable prototype — React + Vite + Tailwind, mocked data
│   │   ├── mobile/             # Phase 1+ Expo + React Native (TypeScript)
│   │   └── admin/              # internal expert/admin web app (React + Vite)
│   ├── packages/
│   │   ├── scoring-engine/     # pure typed deterministic scoring (IRE, bands, RP, HPS); no I/O
│   │   ├── schemas/            # Zod: AI task contracts, API contracts, rule-set JSON schema
│   │   ├── catalog/            # taxonomy types + P0 20-item mock catalog (labeled mock)
│   │   ├── claim-templates/    # versioned claim templates + banned-word lint + disclaimer strings
│   │   └── ui/                 # shared design tokens; shared components where web/RN overlap
│   ├── supabase/
│   │   ├── migrations/         # SQL: app/ledger/ops(/commerce) schemas, RLS policies
│   │   ├── functions/          # Edge Functions: api, ai-proxy, scoring-service, export, deletion, retention-sweeper
│   │   └── seed/               # dev/staging synthetic seed data (clearly labeled)
│   ├── .github/workflows/      # CI as in §15.2
│   └── package.json
└── src/, index.html, vite.config.js   # pre-existing DefianceOS app — do not modify
```

Structural guardrail enforced in CI: `scoring-engine`, `schemas`, and the scoring-service function import nothing from any commerce-related module, mirroring the database-side separation.

---

## 16. Security, encryption, consent, deletion, retention

Full policy treatment in SAFETY-PRIVACY-AND-COMPLIANCE.md; the architectural commitments are:

- **Encryption:** TLS 1.2+ everywhere in transit; AES-256 at rest via Supabase/underlying cloud (platform-managed keys; customer-managed keys revisited at Phase 3 hardening — assumption that platform-managed is acceptable through beta, to be confirmed in the Phase 2 privacy review).
- **Access control:** RLS on every household-scoped table; service-role key confined to Edge Functions; admin role + TOTP MFA + audit logging for all `ledger`/`ops` writes; least-privilege Postgres roles per service (scoring, ai-proxy, export, deletion).
- **Media:** private buckets only; short-lived signed URLs (assumption: 5 min read, 15 min upload); EXIF/GPS stripped client-side; no raw video server-side, ever (§6).
- **Consent:** versioned, append-only `app.consent_records` for ToS, privacy policy, photo retention beyond 90 days, and — separately and explicitly — model-training use of corrected identifications. Training use is opt-in; absence of the record means no.
- **Deletion:** self-service in-app (Phase 2 requirement). FK-driven cascade across `app` rows, storage objects, and PostHog person data, tracked to completion in `ops.deletion_requests` with a verification query proving zero residual household rows (DATA-MODEL.md §8). Backup expiry bounds full erasure (assumption: ≤35 days for point-in-time-recovery windows; documented to users).
- **Export:** self-service machine-readable export (JSON + media archive) via an Edge Function, household-scoped.
- **Retention defaults:** keyframes 90 days post-confirmation → derived inventory data only (user can opt to keep photos); Detected Object candidates retained only as correction statistics after confirmation; logs with identifiers ≤30 days (assumption); score history retained (it is the product) but re-derivable and delete-cascaded with the household.
- **Secrets:** never in source control; rotated on role changes; CI secret-scanning enabled.
- **Verification cadence:** external penetration test and privacy review before Public MVP; zero unresolved critical privacy findings is a Phase 2 exit criterion.

---

## 17. Risk register — top technical risks

| # | Risk | Likelihood / Impact (assumption) | Mitigation |
|---|---|---|---|
| R1 | Identification precision <80% on top-20 categories in real cluttered kitchens | Medium / High | Confirmation UX carries precision by design; taxonomy-constrained output; Follow-up Questions for materials; per-category precision dashboards from first real scan; correction queue drives taxonomy/threshold fixes; dedicated-pipeline path (§8.2) |
| R2 | A fabricated or out-of-ledger claim reaches a user | Low / Critical | Five-layer validation + claim templates + application-rendered citations (§10); copy lint in CI and runtime; treat any escape as a sev-1 with post-mortem; advisor review of all templates (Phase 2 exit) |
| R3 | Privacy breach of kitchen imagery | Low / Critical | Private buckets, short-TTL signed URLs, RLS, EXIF stripping, 90-day retention reduction, no prod data outside prod, pen test before Public MVP |
| R4 | AI cost per scan escapes the $0.05–$0.15 planning band | Medium / Medium | Day-one per-scan cost metering (§13), budget alarms at 2× expected, seven-lever cost playbook (§14.3), free-tier scan caps |
| R5 | Model provider deprecation, price shock, or quality regression | Medium / Medium | Model-agnostic proxy with DB-driven routing (§13); eval fixture set gates any swap; no client-side provider coupling |
| R6 | Expo/RN capture pipeline underperforms on low-end Android (keyframe extraction, camera) | Medium / Medium | Photo-first capture is the default (video optional); VisionCamera escape hatch; device-tier fallback to photos; Flutter documented as fallback framework if structurally unresolvable |
| R7 | Scoring regression or non-reproducible scores erode trust | Low / High | Pure deterministic engine, property tests + golden fixtures, versioned rule sets with expert-approved diffs, immutable re-derivable score snapshots |
| R8 | Commercial separation erodes as affiliate/alternatives features arrive | Medium / High | Schema-level grant isolation from day one, CI import-boundary check (§15.4), separate approval paths, published independence policy; auditable in one SQL query |
| R9 | Supabase platform outage or lock-in pressure | Low / Medium | It is standard Postgres (portable dumps); Edge Functions kept thin behind typed contracts; documented exit path to managed Postgres + container runtime; §4.3 lists decision-reversal triggers |

---

## Open questions

- Should `unseen/` be extracted into its own repository before Phase 1 (clean history, simpler CI, separate access control) or remain beside the DefianceOS app through the prototype? Leaning extract at Phase 1 start.
- Client-side keyframe extraction on low-end Android is unproven for us — validate on a device matrix in Phase 1 week 1; if extraction is unreliable, does photo-first fully absorb the gap or do we need a (privacy-costly) server-side fallback we currently refuse to build?
- Exact revisit thresholds for the dedicated detection pipeline (§8.2) are placeholders — set real numbers once Phase 1 produces measured unit cost and precision curves.
- Is `pgvector` RAG needed at all before free-text Q&A ships, or does deterministic ledger lookup cover every Public MVP surface? Defer embedding infrastructure until a concrete surface demands it.
- Timing and friction cost of consumer MFA (Phase 3 assumption) — does it measurably hurt activation against the ≥55% first-scan completion target?
- Confirm Supabase's DPA, backup-retention windows, and SOC 2 scope satisfy the Phase 2 privacy review for sensitive home imagery; this is one of the §4.3 conditions that could reopen the backend decision.
