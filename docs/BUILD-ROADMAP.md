# BUILD-ROADMAP.md — UNSEEN Phased Execution Plan

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: MVP-SCOPE.md, PRODUCT-REQUIREMENTS-DOCUMENT.md, USER-FLOWS.md, DATA-MODEL.md, TECHNICAL-ARCHITECTURE.md, EXPOSURE-SCORING-SYSTEM.md, SAFETY-PRIVACY-AND-COMPLIANCE.md, OPEN-QUESTIONS.md, COMPETITIVE-MOAT.md

---

## 1. Purpose and how to read this document

This is the execution plan for taking UNSEEN ("Know what you're living with.") from zero to a public Personal Exposure OS wedge product — the Kitchen Scan — over 24 months. It is written for a team of ~2–3 builders plus advisors. Every phase has:

- an **objective** (the single question the phase answers),
- **scope-in / scope-out** (mapped to the tiers in `MVP-SCOPE.md`),
- **concrete deliverables**,
- four **workstreams**: Product/Eng, Science/Evidence, Trust/Legal, Growth,
- **dependencies and long-lead items** that must start earlier than the phase they land in,
- **measurable exit criteria** as a checklist (numbers are binding — they come from the canon and map to the five must-validate questions in `PRODUCT-REQUIREMENTS-DOCUMENT.md`),
- explicit **kill / pivot signals** — what result means stop, or change course, rather than push harder,
- one line on **what we deliberately do NOT build** in that phase.

Dates below assume a start of Monday 2026-07-13 (week 1). Calendar mappings are planning assumptions; the week/month timeboxes are the commitment.

**Guiding rule (from the deck, kept verbatim in spirit): do not overbuild. The first mission is to prove people will scan, care, act, and pay.**

---

## 2. Roadmap at a glance

| Phase | Name | Timebox | Approx. calendar (assumption) | One-line objective | Primary must-validate question |
|---|---|---|---|---|---|
| 0 | Clickable Prototype | Weeks 1–4 | 2026-07-13 → 2026-08-09 | Prove the scan→score→plan story is comprehensible and trusted in a mocked demo | Q5 (credible-yet-decisive scoring) — narrative test |
| 1 | MVP Alpha | Weeks 5–13 | 2026-08-10 → 2026-10-11 | Prove real people will scan real kitchens and the AI+confirm loop reaches usable accuracy | Q1 (scan willingness), Q2 (identification quality) |
| 2 | Private Beta | Months 3–6 | 2026-10 → 2027-01 | Prove the Action Queue changes behavior, with advisor-signed evidence | Q3 (behavior change), Q5 (advisor sign-off) |
| 3 | Public MVP | Months 6–12 | 2027-01 → 2027-07 | Prove recurring willingness to pay and an organic growth loop | Q4 (willingness to pay) |
| 4 | Expansion | Months 12–24 | 2027-07 → 2028-07 | Extend the validated kitchen wedge toward the household Exposure Graph | Set at Phase 3 retro |

Each phase ends with an explicit founder go/no-go review against the exit criteria. Passing means proceed; failing means the kill/pivot section of that phase applies — not "extend the timebox and hope."

---

## 3. Team assumption

Planning assumption for all phases (headcount grows only if Phase 3 exit criteria are met):

| Role | Phase 0–1 | Phase 2–3 | Notes |
|---|---|---|---|
| Founder (product, GTM, recruiting, fundraising) | 1.0 FTE | 1.0 FTE | Owns walkthroughs, beta recruitment, advisor relationships |
| Founding Product Engineer (full-stack + AI pipeline) | 1.0 FTE | 1.0 FTE | Owns app, backend, scoring engine, admin tools |
| Second engineer or design-capable generalist | 0 → 0.5 FTE (contract) | 1.0 FTE | Contract designer in Phase 0; hire by Phase 2 if funded |
| Scientific advisors (environmental health / food-contact materials / exposure science) | Recruiting from week 1; 2–3 signed by Phase 1 end | 3–5 hrs/mo each | Advisory agreements, not employees. Long-lead — see §5 |
| Fractional legal counsel (FTC/FDA wellness boundary, privacy) | As-needed review | Retainer from Phase 2 | Reviews claim templates, ToS/privacy policy, subscription terms |
| Evidence curator (part-time, science background) | — | 0.25–0.5 FTE from Phase 2 | Seeds and maintains the Evidence Ledger under advisor review |

Claude Code / frontier-model assistance is assumed throughout for code generation, test scaffolding, and drafting — with human review mandatory for anything scientific, legal, privacy-, or scoring-related (per `CLAUDE.md`).

---

## 4. Critical-path narrative — what must be true by when

The dependency chain that actually gates launch, in order:

1. **By end of week 2:** Scoring Rule Set v0 exists as versioned JSON with the 10 canonical factors (E, IDC, MC, F, U, P, A, C, DF, K) and produces an explainable Item Relevance Estimate (IRE) for all 20 mock items. Without this, the prototype is a slideshow, not a scoring product. Advisor outreach has begun (≥10 candidates contacted).
2. **By end of week 4 (Phase 0 exit):** ≥10 moderated walkthroughs prove ordinary people can restate *why* their top item was flagged. If the explanation layer doesn't land with mocked, ideal data, real data will not save it. Founder go/no-go.
3. **By end of week 8:** Real vision pipeline (Claude behind the Edge Function proxy, structured JSON constrained to the catalog taxonomy) returns Detected Objects on real kitchen photos, and the confirm/correct loop works end-to-end on a device. This is the riskiest technical unknown — it gets the first half of Phase 1, not the last.
4. **By end of week 13 (Phase 1 exit):** ≥80% identification precision on the top-20 kitchen categories *after user confirmation*, and ≥55% of invited alpha users complete a first scan. These two numbers decide whether a beta is worth running.
5. **By month 4:** At least two scientific advisors are actively reviewing Evidence Ledger entries (E assignments, pathway weights, claim templates). Advisor review latency is the #1 schedule risk for Phase 2 exit (see §13) — the review workflow in the admin tool must exist before the beta scales, not after.
6. **By end of month 6 (Phase 2 exit):** Advisor sign-off on Evidence Ledger v1 and every user-facing claim template; ≥35% of beta households save or start a Swap. Behavior change is the product's reason to exist — if it fails here with a warm, self-selected audience, it will not appear in a cold public launch.
7. **By month 12 (Phase 3 exit):** Catalog at 1,000+ scored Inventory Item types with Evidence Ledger coverage, because subscription value ("unlimited scans, room-by-room depth") collapses if most scanned items come back "unrecognized." Growing from the ~250-item beta catalog requires sustaining ~30–40 items/week through Phase 3 — feasible only because most Phase 3 items reuse already-published material×pathway assessments, keeping new-assessment demand within the advisor review bound (see §5). Catalog seeding starts in Phase 1 and never stops.
8. **By end of month 12 (Phase 3 exit):** 5–10% free→paid conversion and ≥35% month-2 subscriber retention prove this is recurring value, not one-time novelty. Only then does expansion (more rooms, testing partnerships, Exposure Graph analytics) get funded with team attention.

Everything else — referral mechanics, share cards, admin polish — supports this chain but is not on it.

---

## 5. Long-lead items — start in week 1 regardless of phase

These items land in later phases but have lead times longer than one phase. All begin during Phase 0:

| Long-lead item | Needed by | Lead time (assumption) | Owner | Week-1 action |
|---|---|---|---|---|
| Scientific advisor recruitment (2–3 signed) | Phase 1 end / Phase 2 start | 8–16 weeks (outreach → intro calls → scope → agreement) | Founder | Draft advisor one-pager + compensation model; send first 10 outreach emails |
| Evidence Ledger seeding (materials × pathways for top-20 categories) | Phase 1 scoring v1; advisor-reviewed by Phase 2 | 12+ weeks of curation | Eng (tooling) + Founder → curator | Define ledger row schema (per `DATA-MODEL.md`); begin drafting E-assignment candidates for the 5 most common materials, clearly marked "draft — not expert-reviewed" |
| Catalog build-out (20 → ~250 → 1,000+ items) | ~250 (200–300) by Phase 2 end; 1,000+ by Phase 3 end (month 12) | Continuous; bounded by expert review at ~25–40 material×pathway assessments/week per `MVP-SCOPE.md` (assumption) — items share materials, so item throughput starts lower and rises in Phase 3 as new items reuse published assessments | Eng + curator | Lock taxonomy for top-20 kitchen categories; seed 20 prototype items |
| Alternatives database (affiliate-free) | Phase 2 | 8–12 weeks curation + independence policy | Founder + curator | Define inclusion criteria and the structural commercial-separation rule (scoring tables get no read access to commercial data) |
| Legal groundwork (general-wellness positioning, privacy policy, ToS, state privacy law checklist) | Phase 1 (alpha ToS) / Phase 2 (full) | 6–10 weeks with fractional counsel | Founder | Shortlist counsel; share `SAFETY-PRIVACY-AND-COMPLIANCE.md` scope |
| Beta household waitlist (100–500 committed) | Phase 2 start | Builds across Phases 0–1 | Founder | Stand up landing page + waitlist capture (part of Phase 0 brand deliverable) |
| Creator/expert relationship pipeline | Phase 3 launch | 4–6 months of relationship-building | Founder | Identify 20 cautious, non-fear-based health/science creators; begin low-key engagement |

---

## 6. Phase 0 — Clickable Prototype (weeks 1–4)

### Objective

Prove — before writing product infrastructure — that the scan→score→plan story is comprehensible, trustworthy, and decisive when a real person walks through it. The phase answers: *can we explain an Item Relevance Estimate so a normal person can repeat back why their top item was flagged?*

### Scope

| Scope-IN (tier: Required for Prototype) | Scope-OUT (deferred) |
|---|---|
| Mocked end-to-end kitchen flow: scan (simulated) → Detected Objects → confirm/correct → IRE + Confidence Band per item → Action Queue → budget slider → Household Progress Score (HPS) | Accounts, auth, any backend |
| 20-item mock catalog (common kitchen objects) with plausible-but-clearly-labeled placeholder data | Real AI identification (a canned identification sequence is fine) |
| Scoring Rule Set v0 as versioned JSON — real deterministic math over mock inputs, all 10 factors | Real Evidence Ledger content (placeholder entries marked "draft — not expert-reviewed") |
| Explanation UI: "why flagged" per item, Confidence Band always visible, the four data classes (Evidence / Assumption / Estimate / Confirmed Lab Result) visually distinguished | Payments, referral, share images |
| Kitchen-scan capture script (the guided prompts: "open cabinet," "show cookware," "show storage") — written and hallway-tested on paper | Video processing of any kind |
| Brand system v0: name, tagline, voice guide (calm, precise, empowering), core screens | App-store presence (web only — React + Vite + Tailwind, static deploy, shareable link per `TECHNICAL-ARCHITECTURE.md`) |

**We deliberately do NOT build in Phase 0:** any backend, any real AI call, any account system, or any real scientific claim — the entire prototype runs on labeled mock data.

### Concrete deliverables

1. Deployed clickable web prototype (shareable URL) covering the full mocked flow.
2. `scoring-rules-v0.json` — deterministic, unit-tested Scoring Rule Set computing IRE, Confidence Band, Recommendation Priority (RP), and HPS for the 20 mock items, including the budget-aware greedy selection and diversity guard from `EXPOSURE-SCORING-SYSTEM.md`.
3. 20-item mock catalog with per-item mocked E/F/U/P/A/C values, every value tagged `"source": "placeholder"`.
4. Kitchen Scan capture script v1 (60–90 second guided sequence).
5. Brand system v0 + landing page with waitlist capture.
6. Moderated walkthrough kit: recruiting screener, session script, comprehension rubric ("restate why your top item was flagged" scoring guide), consent form.
7. Walkthrough findings memo + founder go/no-go recommendation.
8. The canonical disclaimer rendered in the prototype wherever a score is shown: *"UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."*

### Workstreams

| Workstream | Phase 0 work |
|---|---|
| Product/Eng | Build prototype flow; implement Scoring Rule Set v0 with unit tests; deploy; instrument nothing (moderated sessions only) |
| Science/Evidence | Draft placeholder Evidence Ledger rows for top-20 categories (explicitly unreviewed); define ledger schema and review workflow states (draft → expert-reviewed → published); begin advisor outreach |
| Trust/Legal | Voice guide including banned-words list ("toxic," "poison," "dangerous," "contaminated" as claims, "detected" for anything microscopic); disclaimer placement spec; walkthrough consent form |
| Growth | Landing page + waitlist; recruit 10–15 walkthrough participants (mixed: health-curious and skeptics); draft beta recruiting narrative |

### Dependencies and long-lead starts

- Advisor outreach (§5) starts day 1 — needed signed by end of Phase 1.
- Walkthrough participant recruiting starts week 1 (sessions run weeks 3–4).
- Taxonomy lock for top-20 categories by end of week 2 — Phase 1's vision prompt constraints depend on it.

### Exit criteria (canon — checklist)

| # | Exit criterion | Target | Status |
|---|---|---|---|
| 0.1 | Moderated walkthroughs completed | 10+ | ☐ |
| 0.2 | Testers can correctly restate why their top item was flagged | ≥70% | ☐ |
| 0.3 | Founder go/no-go to build MVP | Explicit written decision | ☐ |

### Kill / pivot signals

- **<50% restate comprehension after one iteration of the explanation UI** → the explainable-scoring premise is failing at the narrative level. Pivot the presentation (e.g., single top-3 plan without numeric scores) before writing any backend; do not proceed to Phase 1 on the current UX.
- **Walkthrough participants consistently react with fear or distrust** ("this is trying to scare me" or "I don't believe any of this") → brand voice or framing failure. Stop, rework voice and evidence presentation, re-run 5 sessions.
- **Nobody asks "how do I get this for my kitchen?"** in ≥10 sessions → weak pull. Re-examine the wedge before investing 9 weeks of Phase 1 build.
- **Zero advisor interest after 20+ outreach attempts** → the scientific credibility plan is at risk; escalate to founder decision on compensation/equity for advisors before Phase 2 planning.

---

## 7. Phase 1 — MVP Alpha (weeks 5–13)

### Objective

Prove real users will photograph their real kitchens, and that AI identification plus the confirm/correct loop reaches usable accuracy. The phase answers must-validate Q1 (scan willingness ≥55%) and Q2 (≥80% post-confirmation precision).

### Scope

| Scope-IN (tier: Required for Private Beta — built here, hardened in Phase 2) | Scope-OUT (deferred) |
|---|---|
| Expo + React Native (TypeScript) app; Supabase backend (Postgres + RLS, Auth, private Storage with short-lived signed URLs, Edge Functions) per `TECHNICAL-ARCHITECTURE.md` | Guided video capture (photo-first; video is a Phase 2 option behind a flag) |
| Accounts/auth; household profile; lifestyle/habits questionnaire | Subscription/payments beyond Stripe waitlist deposits |
| Photo capture + upload; AI identification via Edge Function proxy (Claude, structured JSON constrained to catalog taxonomy; out-of-taxonomy → "unrecognized — ask user") | Deletion/export self-service UI (manual-on-request in alpha; self-service ships Phase 2) |
| Detected Object → confirm/correct/add/remove loop; Follow-up Questions when material/usage is not visually determinable | Referral loop, share images |
| Scoring v1 (Rule Set v1 over real inventory), Action Queue with RP, budget setting | 1,000-item catalog (target: 150–200 items covering top-20 categories — assumption) |
| "Why flagged" evidence view backed by (draft) Evidence Ledger rows | Rescan progress loop (tier: Required for Public MVP — ships in Phase 3 per `MVP-SCOPE.md`) |
| Stripe waitlist deposit | Android/iOS store distribution (alpha via TestFlight/internal track) |
| Identification-correction review queue in the internal admin (first admin surface) | Full admin suite (ledger review workflow UI lands early Phase 2) |
| Per-scan unit-cost tracking from the first real scan (planning reference: ~$0.05–$0.15/scan session at prototype volumes — assumption) | Cost-optimized dedicated detection pipeline (roadmap note only) |

**We deliberately do NOT build in Phase 1:** video processing, payments beyond a waitlist deposit, self-service privacy tooling, or any user-facing scientific claim that hasn't been through at least founder+draft-ledger review — alpha copy stays template-only.

### Concrete deliverables

1. Alpha app (TestFlight + Android internal track) with the full loop: onboard → questionnaire → photo scan → confirm → score → Action Queue → budget → waitlist deposit.
2. Supabase schema v1 implementing `DATA-MODEL.md` (households, Scan Sessions, Detected Objects, Inventory Items, ledger, rule-set versions) with RLS policies and tests.
3. Model-agnostic AI adapter behind Edge Functions; Zod validation layer rejecting out-of-catalog identifications; prompt + taxonomy versioning.
4. Scoring Rule Set v1 (versioned, unit-tested, diffable against v0).
5. Identification accuracy harness: labeled test set of ≥30 real kitchens (recruited photo sets — assumption: friends/waitlist volunteers with consent), precision/recall dashboard per category.
6. Alpha cohort run: 30–60 invited households (assumption) with instrumented funnel (PostHog, privacy-respecting config, no camera-screen recordings).
7. Alpha ToS/privacy notice reviewed by counsel; media-retention pipeline per canon (keyframes not raw video; 90-day default retention after confirmation).
8. Unit-cost report: real per-scan model cost vs. the $0.05–$0.15 planning band.

### Workstreams

| Workstream | Phase 1 work |
|---|---|
| Product/Eng | App + backend build (weeks 5–8: capture→identify→confirm loop on device; weeks 9–11: scoring v1, Action Queue, budget; weeks 12–13: alpha cohort ops + accuracy iteration); admin correction queue |
| Science/Evidence | Expand catalog to 150–200 items; draft Evidence Ledger coverage for all catalog materials; close advisor agreements (2–3 signed); first advisor working session on E-scale calibration |
| Trust/Legal | Alpha ToS + privacy notice; claim-template inventory (every user-visible sentence pattern catalogued for Phase 2 advisor review); internal privacy checklist (no public URLs, signed-URL TTLs, secrets audit) |
| Growth | Waitlist growth to ≥300 (assumption target); alpha recruitment + interviews; begin drafting beta onboarding sequence |

### Dependencies and long-lead starts

- **Depends on:** Phase 0 taxonomy lock; Scoring Rule Set v0; go decision.
- **Starts early for Phase 2:** advisor E-calibration sessions; Alternatives database curation criteria; deletion/export design; evidence-review admin workflow spec.

### Exit criteria (canon — checklist)

| # | Exit criterion | Target | Status |
|---|---|---|---|
| 1.1 | Invited users completing first scan | ≥55% | ☐ |
| 1.2 | Users opening at least one score explanation | ≥60% | ☐ |
| 1.3 | Identification precision on top-20 kitchen categories after user confirmation | ≥80% | ☐ |

### Kill / pivot signals

- **Scan completion <35% after two onboarding iterations** → privacy hesitancy or friction is structural, not cosmetic. Pivot candidates: photo-of-receipts-first entry, single-shelf "micro-scan," or manual item entry as the primary path with camera as accelerator. Do not scale a funnel that leaks at the front door.
- **Post-confirmation precision <65% after three prompt/taxonomy iterations** → frontier-model identification is not viable for this UX yet. Pivot: narrow to the 8–10 most reliable categories, or shift confirmation burden earlier (user photographs items one at a time). If precision <65% even then, pause and reassess the technical approach before Phase 2 spend.
- **Explanation opens <30%** → users want answers, not reasoning; consider leading with the top-3 plan and burying scores — but note this weakens the trust thesis and must be tested, not assumed.
- **Per-scan cost >5× the planning band with no clear optimization path** → unit economics threaten the Free tier; escalate before Phase 3 pricing work.

---

## 8. Phase 2 — Private Beta (months 3–6)

### Objective

Prove behavior change with a committed cohort: does the Action Queue cause real Swaps? Simultaneously convert the draft evidence layer into an advisor-signed one. Answers must-validate Q3 (≥35% action intent) and the advisor half of Q5.

### Beta size — reconciliation note (canon)

The pitch deck's "500–2,000 testers" for private launch is treated as a **stretch ceiling**; the **committed beta target is 100–500 households**, per the deck's own "ask" slide. Planning, support load, and exit-criteria denominators all assume 100–500. If waitlist demand and identification accuracy both exceed targets, scaling toward 2,000 is an upside option — never a requirement to exit the phase.

### Scope

| Scope-IN (tier: Required for Private Beta — completed and hardened) | Scope-OUT (deferred) |
|---|---|
| 100–500 committed beta households (500–2,000 stretch) | Public availability, app-store launch marketing |
| Accuracy review program: weekly precision reporting, correction-queue triage feeding taxonomy/prompt fixes | Subscriptions (waitlist deposits only until Phase 3) |
| Scientific advisors onboarded and reviewing: every E assignment, pathway weights (the v0 placeholder P values — ingestion 1.0, inhalation 0.8, dermal 0.5 — require expert review before beta claims ship), use-condition multipliers, all claim templates | 1,000+ item catalog (beta target ~250 scored items, 200–300 range — bounded by advisor review throughput per `MVP-SCOPE.md`, assumption) |
| Evidence Ledger v1 through the full review workflow (draft → expert-reviewed → published); only published rows render to users | Barcode scanning, receipts, testing partnerships |
| Affiliate-free Alternatives database v1 with published independence policy | Family Mode, multi-room |
| Deletion and export self-service shipped | Creator launch (relationship-building continues; activation is Phase 3) |
| Manual Swap tracking; HPS progress view with fixed disclaimer | Guided video default-on (optional/flagged; photo-first remains primary) |
| Privacy hardening: retention automation, storage audit, incident-response runbook | Rescan progress loop (Public MVP — beta measures Swap *intent* via manual tracking, per `MVP-SCOPE.md`) |

**We deliberately do NOT build in Phase 2:** payments/subscriptions, growth mechanics, additional rooms, or any commercial/affiliate integration — the Alternatives database launches with zero revenue attached, by design, to establish the independence position before money enters.

### Concrete deliverables

1. Beta program: cohort onboarding in waves (wave 1: 50 households, then expand — assumption), support channel, weekly metrics review.
2. Evidence Ledger v1: advisor-reviewed and published coverage for all catalog materials × pathways; every user-visible claim traces to a published ledger row ID.
3. Advisor sign-off memo — a written, dated artifact covering the Scoring Rule Set version, E assignments, pathway weights, and every claim template (this document is exit-blocking).
4. Alternatives database v1 + published commercial-independence policy (scoring services have no read access to commercial data — structural check verified in schema).
5. Self-service deletion and export (tested end-to-end including storage objects).
6. Manual Swap tracking with HPS movement.
7. Privacy audit report: zero unresolved critical findings (exit-blocking).
8. Scoring Rule Set v2 incorporating advisor calibration; versioned diff published in-app changelog.

### Workstreams

| Workstream | Phase 2 work |
|---|---|
| Product/Eng | Beta ops tooling; deletion/export; manual Swap tracking + HPS; accuracy iteration; admin ledger-review workflow UI; retention automation |
| Science/Evidence | Advisor review cycles (the phase's critical path — see §13); Evidence Ledger v1 publication; Alternatives curation; catalog to ~250 items (200–300 — advisor-throughput bound per `MVP-SCOPE.md`) |
| Trust/Legal | Full privacy policy + ToS; state privacy law compliance pass (CCPA/CPRA, VCDPA, CPA); FTC substantiation file for every claim template; independence policy publication; privacy audit |
| Growth | Beta recruitment from waitlist; 15–20 depth interviews on Swap motivation; before/after content library (with consent) for Phase 3; creator pipeline warm-up |

### Dependencies and long-lead starts

- **Depends on:** Phase 1 accuracy ≥80%; advisors signed; alpha ToS in place.
- **Starts early for Phase 3:** Stripe subscription integration (build behind flag); share-card design; rescan progress loop design (the loop itself ships in Phase 3); SEO content architecture ("is [product] safe?" pages backed only by published ledger rows); catalog acceleration plan to 1,000+.

### Exit criteria (canon — checklist)

| # | Exit criterion | Target | Status |
|---|---|---|---|
| 2.1 | Action intent (save or start a Swap) | ≥35% | ☐ |
| 2.2 | Month-1 retention | ≥40% | ☐ |
| 2.3 | Advisor sign-off on Evidence Ledger v1 and all user-facing claim templates | Signed memo | ☐ |
| 2.4 | Unresolved critical privacy findings | Zero | ☐ |

### Kill / pivot signals

- **Action intent <20% with healthy scan completion** → people are curious but the plan doesn't move them. Pivot candidates: cheaper first actions (habit changes before purchases), concierge follow-through ("we'll remind you"), or bundling the top-3 into a single "under $50" starter move. If action intent stays <20% after two plan-design iterations, the core thesis (decision infrastructure changes behavior) is in doubt — founder-level stop/pivot decision.
- **Advisors decline to sign off after two calibration rounds** → either the scoring is overclaiming (fix: reduce decisiveness, widen Confidence Bands) or the evidence base is too thin for decisive ranking (fix: narrow to categories with E2+ evidence). If sign-off requires diluting to "everything is uncertain," must-validate Q5 fails — the product needs re-scoping, not louder marketing.
- **Month-1 retention <25%** → one-shot novelty. Test follow-up content, and consider pulling the Phase 3 rescan progress loop forward (a documented scope change to `MVP-SCOPE.md`, not a silent one) before Phase 3; a subscription launched on <25% month-1 retention will fail mechanically.
- **A critical privacy incident (exposed images, URL leak)** → full stop, disclosure per runbook, remediation and re-audit before any new user onboarding.

---

## 9. Phase 3 — Public MVP (months 6–12)

### Objective

Prove recurring willingness to pay and the beginnings of organic growth: subscription launch, referral loop, creator launch, catalog depth. Answers must-validate Q4 (5–10% free→paid at $15/mo).

### Scope

| Scope-IN (tier: Required for Public MVP) | Scope-OUT (deferred) |
|---|---|
| Public app-store launch (iOS first, Android fast-follow — assumption) | Additional rooms beyond kitchen |
| Subscription: $15/mo Household tier; limited Free tier (limited scans, basic kitchen score, 3 starter actions, shareable score) | Pro/Testing tier ($49–$299+) — Phase 4 with lab partnerships |
| Referral/share: score card share image, household invite | B2B/Platform tier |
| Rescan progress loop as the retention centerpiece | Barcode scanning, receipt integrations |
| 1,000+ scored catalog items with published ledger coverage | Family Mode multi-profiles |
| Customer support tooling + SLAs; hardened privacy ops | International localization (GDPR-readiness noted, not built) |
| Creator launch with the cautious-expert roster; SEO pages backed by published ledger rows | In-app marketplace/affiliate checkout (Explicitly Excluded for Now) |

**We deliberately do NOT build in Phase 3:** new rooms, testing hardware/partnerships, affiliate monetization, or B2B features — every engineering hour defends conversion and retention of the kitchen wedge.

### Concrete deliverables

1. Public launch: store listings, review-safe screenshots (no detection claims), launch-day creator content wave.
2. Stripe subscriptions live (upgrade/downgrade/cancel, dunning), Free-tier limits enforced.
3. Referral loop: share-card image (score + top-3 plan, no fear framing), invite flow, attribution.
4. Catalog at 1,000+ scored items by phase end (month 12); curation pipeline sustaining ~30–40 new items/week (assumption — achievable within the advisor review bound because most new items reuse already-published material×pathway assessments).
5. Support stack: help center, in-app contact, privacy-request SLAs, refund policy.
6. Growth/economics dashboard: activation, conversion, retention cohorts, referral rate, per-scan unit cost, LTV/CAC first estimates.
7. Quarterly advisor review cadence institutionalized (ledger updates, Data Freshness (DF) decay handling, new-category sign-off).

### Workstreams

| Workstream | Phase 3 work |
|---|---|
| Product/Eng | Payments, free-tier gating, referral, share cards, performance/reliability hardening, support tooling; scale watch on per-scan cost (trigger dedicated detection-pipeline evaluation if volume × cost warrants — per `TECHNICAL-ARCHITECTURE.md` roadmap note) |
| Science/Evidence | Catalog to 1,000+; DF-driven review queue; new-category expansion under advisor sign-off; public methodology page |
| Trust/Legal | Subscription terms, refund policy; marketing-claims review of all launch assets (FTC substantiation file current); app-store health-app policy compliance; privacy-ops runbooks under load |
| Growth | Creator launch; before/after content engine; SEO rollout; referral optimization; pricing test within 5–10% conversion guardrails |

### Dependencies and long-lead starts

- **Depends on:** Phase 2 advisor sign-off (hard gate — no public launch without it); retention ≥40% month-1 in beta; catalog trajectory to 1,000+.
- **Starts early for Phase 4:** testing-partner conversations (water/lab); brand disclosure portal concept validation with 3–5 brands; Exposure Graph analytics spec; additional-room capture-script drafts.

### Exit criteria (canon — checklist)

| # | Exit criterion | Target | Status |
|---|---|---|---|
| 3.1 | Free→paid conversion | 5–10% | ☐ |
| 3.2 | Month-2 subscriber retention | ≥35% | ☐ |
| 3.3 | Invites per activated user | ≥0.25 | ☐ |

### Kill / pivot signals

- **Conversion <2% after two pricing/packaging iterations** → recurring subscription may be the wrong model for a largely one-time fix-it job. Pivot candidates: one-time "Kitchen Report" purchase + paid rescans, annual plan framing, or accelerating Phase 4 testing revenue. This is a business-model pivot, not a product kill — beta behavior data (Q3 passed) still supports the product.
- **Month-2 subscriber retention <20%** → subscribers finish their kitchen and leave. Either accelerate multi-room expansion (pull Phase 4 forward with founder sign-off and documented reasoning per `CLAUDE.md`) or restructure to the one-time-purchase model above.
- **Referral <0.1 with good retention** → growth must be paid/SEO/creator-led; revisit CAC assumptions before scaling spend.
- **Any regulator or platform challenge to health claims** → immediate copy freeze, counsel review, remediation before resuming growth spend.

---

## 10. Phase 4 — Expansion (months 12–24)

### Objective

Extend the validated kitchen wedge into the household platform: additional rooms, testing-kit partnerships, receipts/barcode, brand disclosure portal, Exposure Graph analytics. Direction is set — sequencing and investment levels are decided at the Phase 3 retro.

### Scope

| Scope-IN (tier: Later Expansion — sequenced at Phase 3 retro) | Scope-OUT (still Explicitly Excluded) |
|---|---|
| Additional rooms (bathroom or laundry first — decided by user demand data from Phase 3) | Any hardware |
| Water/air/lab testing partnerships (Pro/Testing tier $49–$299+; partner-fulfilled; Confirmed Lab Result becomes a first-class data class in the product) | In-app marketplace/affiliate checkout |
| Receipt integrations and barcode scanning as inventory accelerators | Medical/pregnancy-specific guidance |
| Family Mode multi-profiles | Social feed; gamified public leaderboards |
| Brand disclosure portal (brands submit data; cannot buy scores — structural separation enforced) | International localization (unless Phase 3 retro elevates it; GDPR-readiness work only) |
| Exposure Graph analytics: cross-household patterns, swap-outcome learning, personalization improvements (aggregate/anonymized per privacy policy; no training on customer content without explicit opt-in) | Real-time air/water sensing claims |
| Knowledge Layer groundwork as standalone content product; Android/iOS parity extras | |

**We deliberately do NOT build in Phase 4:** hardware, affiliate checkout, or medical guidance — the exclusion list survives success; expansion means more of the same trust model applied to more of the home, not a category change.

### Concrete deliverables (candidate list — committed at Phase 3 retro)

1. Room #2 end-to-end (capture script, taxonomy, ledger coverage, advisor sign-off) — the template for every future room.
2. First testing partnership live (likely water — assumption), with lab results flowing into Confidence Bands ("Requires Testing" → resolvable in-product).
3. Receipts/barcode inventory accelerators.
4. Brand disclosure portal pilot with 5–10 brands under the published independence policy.
5. Exposure Graph analytics v1 informing recommendation quality (measured as swap-completion lift).
6. Evidence operations scaled: curator team, quarterly advisor board cadence, public methodology versioning.

### Workstreams

| Workstream | Phase 4 work |
|---|---|
| Product/Eng | Multi-room architecture generalization; testing-result ingestion; portal; graph analytics infrastructure |
| Science/Evidence | New-room evidence domains; lab-partner protocol validation; outcome-data feedback into E/DF maintenance |
| Trust/Legal | Lab-partner agreements and result-claim boundaries (still no diagnosis); portal terms preserving structural separation; GDPR-readiness assessment |
| Growth | Room-expansion upsell; testing-tier launch; B2B exploratory conversations only |

### Exit criteria

**Exit criteria set at Phase 3 retro** (canon). Candidate metrics to define there: room-2 attach rate among subscribers, testing-kit attach rate, subscriber LTV movement, Exposure Graph-driven recommendation lift.

### Kill / pivot signals

- **Room #2 attach <15% of active subscribers (threshold assumption — confirm at retro)** → households may value UNSEEN as a kitchen product; deepen the kitchen (testing, alternatives, freshness) instead of widening.
- **Testing-tier economics fail (fulfillment cost/complaints)** → keep testing as referral partnership, not a product line.
- **Brand portal creates independence-perception problems** (user trust metrics dip after launch) → shut the portal; trust is the company (deck slide 13) and outranks the revenue line.

---

## 11. Cross-phase operating rules

1. **Timeboxes are fixed; scope flexes.** A phase never extends more than 2 weeks without an explicit founder decision recorded in writing.
2. **Exit criteria are measured, not vibed.** Each number has an owner and a dashboard before the phase starts.
3. **Safety boundaries never flex for schedule**: no detection claims, no medical claims, uncertainty always visible, every AI identification user-correctable, four data classes always distinguished, banned words enforced in copy review.
4. **The unit-cost metric (per Scan Session) is reported weekly from the first real scan** in Phase 1 onward.
5. **Every Scoring Rule Set change ships as a new version** with a diff reviewable in the admin tool; no silent re-scoring.

---

## 12. Risk-adjusted timeline note

Plan to the timeboxes; budget slack knowingly. Based on comparable early-stage efforts (planning assumptions, not measurements), the three things most likely to slip — and the mitigations already embedded above:

| Typical slip | Why it slips | Expected slip if unmanaged | Mitigation in this plan |
|---|---|---|---|
| **Catalog/evidence seeding** | Curation is linear human work; every item needs material mapping + ledger coverage; quality bar can't drop | 4–8 weeks at each threshold (~250, 1,000) | Starts week 1 (§5); continuous pipeline with weekly throughput target; Phase 1 scoped to top-20 categories so accuracy doesn't wait on breadth |
| **Advisor review latency** | Advisors are part-time (3–5 hrs/mo); review cycles are calendar-bound, not effort-bound; sign-off is exit-blocking for Phase 2 | 4–12 weeks | Recruiting from day 1; review workflow tooling built in Phase 1 so Phase 2 reviews are queue-driven; claim templates inventoried early so review is batched, not trickled |
| **Vision accuracy iteration** | Real kitchens are cluttered, badly lit, and long-tail; each prompt/taxonomy iteration needs re-labeling and re-measurement | 2–6 weeks in Phase 1 | Accuracy harness with labeled kitchens built by week 8 (before the deadline crunch); confirm/correct UX carries part of the precision load by design; explicit <65% pivot threshold prevents unbounded iteration |

Practical implication: if all three slip simultaneously, Phase 2 exit lands around month 7–8 rather than month 6. That is acceptable; shipping unreviewed scientific claims to hit month 6 is not. The schedule protects the trust position, not the other way around.

---

## 13. Phase 0 sprint plan — the first two weeks (day level)

Assumes start Monday 2026-07-13; 2 builders (founder + founding product engineer) with a contract designer engaged from day 3. "FE" = founding product engineer, "F" = founder.

### Week 1 (Jul 13–17) — foundations: taxonomy, rules, story

| Day | FE (product/eng) | F (science, trust, growth) |
|---|---|---|
| Mon 7/13 | Repo scaffold for prototype (React + Vite + Tailwind, static deploy pipeline); define Scoring Rule Set v0 JSON shape (10 factors, versioning envelope) | Draft advisor one-pager + candidate list (20 names); send first 5 outreach emails; book walkthrough recruiting screener draft |
| Tue 7/14 | Lock top-20 kitchen category taxonomy with F (cookware, storage, bottles, cutting boards, utensils, sponges, cleaners, packaging, etc.); start 20-item mock catalog schema | Co-lead taxonomy session; begin drafting placeholder E/F/U/P/A/C values per item, every field tagged `placeholder`; start banned-words voice guide |
| Wed 7/15 | Implement deterministic scoring core: IRE, Confidence Band banding function, RP ranking with diversity guard — unit tests first | Contract designer kickoff (brand v0, core screens); 5 more advisor outreach emails; draft walkthrough consent form |
| Thu 7/16 | Budget-aware selection (greedy priority-per-dollar) + HPS computation; wire scoring engine to mock catalog end-to-end in a test harness | Draft the kitchen-scan capture script v1; write the "why flagged" explanation copy pattern using the four data classes |
| Fri 7/17 | **Checkpoint:** scoring engine produces explainable IRE + Action Queue for all 20 mock items from the CLI/tests; review together | Review scoring outputs for narrative sense ("would a person believe this order?"); publish landing page + waitlist v0 |

### Week 2 (Jul 20–24) — the clickable flow

| Day | FE (product/eng) | F (science, trust, growth) |
|---|---|---|
| Mon 7/20 | Build flow screens 1–3: welcome/goal → simulated Kitchen Scan (canned capture sequence following the script) → Detected Objects list with mock IDC values | Walkthrough recruiting live (target 15 booked across weeks 3–4, mixed skeptics/health-curious); iterate capture script from designer input |
| Tue 7/21 | Screens 4–5: confirm/correct/add/remove loop → Follow-up Question example (material unknown → asks → Confidence Band changes visibly) | Draft moderated-session script + comprehension rubric (scoring guide for "restate why your top item was flagged") |
| Wed 7/22 | Screens 6–7: item detail with IRE, Confidence Band, "why flagged" evidence view (placeholder ledger rows, visibly labeled draft), canonical disclaimer placement | Review every user-facing string against voice guide + banned-words list; verify four data classes are visually distinct |
| Thu 7/23 | Screens 8–9: Action Queue with RP + budget slider (watch the queue re-rank) → HPS view with disclaimer; deploy to shareable URL | Dry-run walkthrough #1 with a friendly outsider; log comprehension failures |
| Fri 7/24 | **Checkpoint:** full mocked flow clickable end-to-end on the deployed link; fix top issues from dry run | Second dry run; finalize session logistics for weeks 3–4; advisor outreach follow-ups (target: 3+ intro calls booked) |

Weeks 3–4 (not day-planned here): run 10+ moderated walkthroughs, iterate explanation UI between sessions, compile findings memo, founder go/no-go against exit criteria 0.1–0.3.

---

## Open questions

- **Alpha cohort sizing:** Phase 1 assumes 30–60 invited households is enough to measure the ≥55% scan-completion criterion with useful confidence; if the waitlist underdelivers, do we delay Phase 1 exit or accept a wider confidence interval? (Also raised in OPEN-QUESTIONS.md.)
- **Advisor compensation model:** cash honorarium vs. advisor-equity vs. both — unresolved, and it directly gates the §5 recruitment timeline; needs founder decision by end of week 2.
- **Beta wave strategy within the 100–500 committed target:** fixed waves (50 → 150 → 500) vs. accuracy-gated expansion (only expand when weekly precision holds ≥80%) — this plan assumes accuracy-gated but the support-load tradeoff needs a decision at Phase 2 kickoff.
- **Phase 3 platform order:** iOS-first with Android fast-follow is assumed for creator-launch alignment, but the beta's Android demand share should confirm or reverse this at the Phase 2 retro.
- **Month-1 vs. month-2 retention bridge:** Phase 2 exits on ≥40% month-1 retention while Phase 3 exits on ≥35% month-2 *subscriber* retention; we lack a validated conversion factor between the two — the Phase 2 cohort should be tracked to month 2 even though it isn't exit-blocking, to de-risk the Phase 3 target.
- **When does the dedicated detection pipeline become cheaper than frontier-model identification?** The trigger volume depends on real Phase 1–2 unit costs; the evaluation is scheduled for Phase 3 but the cost curve should be reviewed monthly from Phase 1 onward.
