# UNSEEN — Open Questions

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `PRODUCT-REQUIREMENTS-DOCUMENT.md`, `MVP-SCOPE.md`, `USER-FLOWS.md`, `DATA-MODEL.md`, `TECHNICAL-ARCHITECTURE.md`, `EXPOSURE-SCORING-SYSTEM.md`, `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `BUILD-ROADMAP.md`, `COMPETITIVE-MOAT.md`

This is the honest-uncertainty register for UNSEEN. It exists because the product's core promise — help users understand which changes may matter most, why, with what confidence, and what the cheapest next step is — is only credible if we apply the same discipline to ourselves. This document says plainly what we do not yet know, what would kill the company if we are wrong, and exactly how and when each question gets answered.

It aggregates and de-duplicates the `## Open questions` sections of the other nine planning documents, adds the register-only questions those documents don't own, and puts the five must-validate questions first. `COMPETITIVE-MOAT.md` had not been written at the time of this draft; its likely open questions are derived from the canon, founder brief, and pitch deck and are marked **(derived)**.

**How this register works**

- **ID scheme:** `MV-` must-validate · `DA-` dangerous assumption · `PR-` product · `SCI-` science/evidence · `TEC-` technical · `LEG-` legal/compliance · `BIZ-` business. IDs are stable; closed questions are struck through with a link to the decision, never deleted.
- **Status values:** **Open** (no owner action yet scheduled) · **Scheduled** (a specific experiment/decision point exists) · **Blocked** (waiting on a hire — usually scientific advisor or outside counsel) · **Monitoring** (instrumentation will answer it; we watch the data).
- **Review cadence:** the founder and Founding Product Engineer review this register at every phase gate (see `BUILD-ROADMAP.md`) and skim it weekly. A question closes only with a dated decision note; a question that stays Open past its "answer by" phase blocks that phase's exit review.
- **Owners:** Founder · FPE (Founding Product Engineer) · LSA (Lead Scientific Advisor — role not yet filled; see DA-8) · Counsel (outside counsel — not yet retained).

Everything numeric in this register that is not a canon exit criterion (sample sizes, dilution thresholds, evaluation-set sizes) is a **planning assumption/placeholder**, labeled as such, and subject to revision at the relevant phase gate.

---

## 1. The five must-validate questions

These five questions, in canonical wording, are the existential bets. Every phase of `BUILD-ROADMAP.md` is designed to answer at least one of them. All experiments below run under the product's fixed disclaimer:

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

### MV-1 — Scan willingness

> **Will people photograph/video their kitchens at ≥55% completion despite privacy hesitancy?**

| Field | Answer |
|---|---|
| **Why it is existential** | No scan → no Inventory Items → no Item Relevance Estimates (IRE), no Action Queue, no product, no Exposure Graph. Every other bet sits downstream of this one. It is also the bet most in tension with our own privacy posture: we are asking people to photograph the inside of their homes. |
| **Current evidence / assumptions** | Yuka-style barcode scanning has reached tens of millions of users (pitch deck, Slide 4), proving people scan *products* for health reasons — but a barcode is not a photo of your home. We *assume* (untested) that photo-first capture, review-before-upload, visible privacy commitments, and no-raw-video-retention reduce hesitancy enough. No direct evidence yet. |
| **Validation method** | **Phase 0:** 10+ moderated walkthroughs (canon exit criterion) with a scripted probe: show the capture flow, ask participants to state whether they would photograph their own kitchen and what would stop them; log every hesitation verbatim. **Phase 1:** full funnel instrumentation on the invited alpha cohort — 30–60 households (**assumption**, from `BUILD-ROADMAP.md`; see BIZ-5 for the cohort-sizing question) — measuring invited → account → capture started → first Scan Session completed, with drop-off screen recorded (no camera-screen recordings; PostHog config per `SAFETY-PRIVACY-AND-COMPLIANCE.md`). |
| **Metric threshold** | ≥55% of invited users complete their first scan (Phase 1 exit criterion). Phase 0 leading indicator: a majority of walkthrough participants state unprompted willingness (**qualitative**, no hard threshold). |
| **Answer by** | Phase 1 exit (week 13). Directional read at Phase 0 exit (week 4). |
| **Owner** | FPE (instrumentation + walkthrough script) · Founder (go/no-go interpretation). |
| **Status** | Scheduled — Phase 0 walkthroughs are the first experiment on the roadmap. |

### MV-2 — Identification quality

> **Can the vision pipeline + confirmation UX reach ≥80% precision on the top-20 kitchen categories in real, cluttered kitchens?**

| Field | Answer |
|---|---|
| **Why it is existential** | The Exposure Graph and every score are built on Inventory Items. If identification is bad, either users spend their session correcting the AI (activation dies) or wrong items get scored (trust dies). Note the target is precision *after user confirmation* — the confirmation UX is part of the system under test, not a crutch to be ashamed of. |
| **Current evidence / assumptions** | Frontier multimodal models identify common kitchen objects well in benchmark-style images; real kitchens are cluttered, badly lit, and full of occluded and generic items. Structured output constrained to the curated catalog taxonomy (out-of-taxonomy → "unrecognized — ask user") should convert hallucinations into honest unknowns. All of this is assumption until measured on real user photos. |
| **Validation method** | **Phase 1:** build a labeled evaluation set from alpha Scan Sessions — target ≥500 confirmed Detected Objects across ≥30 real kitchens, stratified across the top-20 categories (**placeholder sample size**); measure per-category precision/recall pre- and post-confirmation; run the identification-correction review queue weekly and feed systematic errors into prompt/taxonomy fixes. **Phase 2:** continuous weekly precision review across 100–500 beta households (accuracy-gated wave expansion per BIZ-7). |
| **Metric threshold** | ≥80% identification precision on top-20 kitchen categories after user confirmation (Phase 1 exit criterion). Secondary guardrails (**placeholders**): median confirmation time ≤3 minutes per session; ≤20% of Detected Objects rejected as "not in my kitchen." |
| **Answer by** | Phase 1 exit; re-verified continuously through Phase 2. |
| **Owner** | FPE. |
| **Status** | Scheduled — evaluation-set design is a Phase 1 week-1 task. |

### MV-3 — Behavior change

> **Do ≥35% of scanners save or start a Swap within 30 days — does the Action Queue actually change behavior?**

| Field | Answer |
|---|---|
| **Why it is existential** | The north star is completed household improvements, not report views (deck, Slide 17). If people scan, read, and change nothing, UNSEEN is content, not an operating system — and the retention loop (scan → improve → rescan → share → subscribe) never starts. This is the difference between a viral quiz and a company. |
| **Current evidence / assumptions** | Deck's action-intent benchmark (>35%) is a target, not evidence. Supporting assumptions: budget-aware ranking ("spend $50 where it matters most") lowers the action barrier vs. "replace everything" advice; the Swap-tracking UX makes intent capturable. No behavioral data yet. |
| **Validation method** | **Phase 2:** instrument save-a-Swap and start-a-Swap events across the 100–500-household beta; measure the 30-day rate per activated household; segment by budget level, top-item IRE, and Confidence Band to learn *what kind* of recommendation converts. Qualitative follow-up interviews with 10–15 households (**placeholder**) who scanned but took no action. |
| **Metric threshold** | ≥35% of scanners save or start a Swap within 30 days (Phase 2 exit criterion). Distinguish saved vs. started vs. completed in reporting — completion rate is the honest number for the Phase 3 story. |
| **Answer by** | Phase 2 exit (month 6). |
| **Owner** | Founder (interpretation) · FPE (instrumentation). |
| **Status** | Scheduled — depends on swap tracking shipping in Private Beta scope (`MVP-SCOPE.md`). |

### MV-4 — Willingness to pay

> **Will 5–10% of active free households pay $15/mo — is this recurring value or a one-time novelty?**

| Field | Answer |
|---|---|
| **Why it is existential** | The entire venture math (deck, Slide 18) assumes recurring subscription at $15/mo. A kitchen scan has an obvious one-shot shape: scan once, fix three things, done. If the product is a $15-once novelty, the business model, the fundraising story, and the Phase 3 plan all change fundamentally. |
| **Current evidence / assumptions** | None yet. Assumed recurring-value drivers: rescan progress loop and Household Progress Score (HPS), evidence updates over time (Data Freshness), and later room expansion. Each is a hypothesis. The strongest early counter-signal to watch: month-1 retention collapsing after the first Action Queue is consumed. |
| **Validation method** | **Phase 1 leading indicator:** Stripe waitlist deposit conversion (deposit amount unset — BIZ-1). **Phase 2 leading indicators:** ≥40% month-1 retention (exit criterion) plus a stated-willingness pricing question at beta offboarding and month-2 tracking of the beta cohort (BIZ-8). **Phase 3 (the real test):** subscription launch at $15/mo Household tier with a limited Free tier; measure free→paid conversion and month-2 subscriber retention. |
| **Metric threshold** | 5–10% free→paid conversion and ≥35% month-2 subscriber retention (Phase 3 exit criteria). Retention is the novelty detector: conversion without retention = one-time novelty. |
| **Answer by** | Phase 3 exit (month 12). Leading reads at Phase 1 (deposits) and Phase 2 (retention). |
| **Owner** | Founder. |
| **Status** | Scheduled — deposit amount decision (BIZ-1) needed before Phase 1 waitlist launch. |

### MV-5 — Credible-yet-decisive scoring

> **Can scientific advisors sign off on a scoring framework that is still decisive enough to be useful (not diluted into "everything is uncertain")?**

| Field | Answer |
|---|---|
| **Why it is existential** | Trust is the product (deck, Slide 13). Without advisor sign-off we cannot honestly ship claims; but a framework diluted by expert caution into uniform "evidence is limited" shrugs cannot rank anything, and the product promise — *which changes may matter most* — fails. We must thread overclaiming and uselessness simultaneously. The canon's structural answer — Evidence Strength (E) is separate from Recommendation Priority (RP); relevance and confidence are carried separately — is a design for this, not proof it works. |
| **Current evidence / assumptions** | The scoring framework (`EXPOSURE-SCORING-SYSTEM.md`) is fully specified but every scientific value in it is a v0 placeholder. We assume advisors will accept "decisive about *priority under uncertainty*, humble about *evidence*" as a legitimate posture because Avoidability and cost can justify action even at moderate E. Untested with any actual scientist. |
| **Validation method** | **Phase 2:** recruit 2–3 scientific advisors (**assumption on count**; recruitment risk is DA-8); run an E-assignment calibration exercise on the ~250-item beta catalog with two advisors scoring independently and reconciling (inter-rater agreement measured); pre-agree decision rules for evidence conflicts *before* scoring starts (SCI-3); measure score dilution with a **placeholder dilution metric**: ≤25% of beta-catalog items landing in the "Requires Testing" Confidence Band, and the IRE distribution retaining useful spread (top-decile median IRE ≥ 2× catalog median). User-side decisiveness check already exists at Phase 0: ≥70% of walkthrough testers correctly restate why their top item was flagged. |
| **Metric threshold** | Advisor sign-off on Evidence Ledger v1 and all user-facing claim templates (Phase 2 exit criterion), achieved *without* breaching the placeholder dilution thresholds above. If sign-off is only achievable by breaching them, that is a finding, not a failure to hide — it triggers a founder-level product reframe. |
| **Answer by** | Phase 2 exit (month 6). Recruitment must start week 1 (DA-8, BIZ-4). |
| **Owner** | Founder (recruitment) · LSA (calibration) · FPE (dilution instrumentation). |
| **Status** | Blocked — on advisor recruitment. The single most schedule-critical dependency in the plan. |

---

## 2. The most dangerous assumptions

Rating scheme: **Likelihood** = chance the assumption is materially wrong (Low / Medium / High). **Impact** = damage if wrong (Medium / High / Critical — Critical means no straightforward pivot preserves the current plan). Ratings are founder-team judgment as of 2026-07-12, not data.

| ID | Assumption (what we are betting) | Likelihood wrong | Impact | Mitigation | Linked validation |
|---|---|---|---|---|---|
| DA-1 | **Privacy hesitancy loses to curiosity.** People will photograph the inside of their kitchens for a company they just met, despite the images being exactly the data class we ourselves rank as highly sensitive. | Medium | Critical | Photo-first with review-before-upload (user curates every frame); privacy commitments shown *before* capture, not buried; no raw-video retention; keyframes-only upload; deletion/export self-service; Phase 0 walkthroughs probe hesitancy before we build the real pipeline. | MV-1 |
| DA-2 | **Recurring value exists.** A kitchen scan is not a one-time novelty; rescans, progress (HPS), evidence updates, and future rooms create subscription-grade recurring value. | High | Critical | Design the rescan/progress loop into Private Beta (not bolted on at paywall time); track month-1 → month-2 retention bridge (BIZ-8); room expansion held ready as Later Expansion; if retention fails, fallback shapes exist (one-time paid report + testing upsell) but all change the venture math — surface early. | MV-4 |
| DA-3 | **The evidence base can carry a ranking.** Published evidence on kitchen materials × pathways is strong and differentiated enough to rank items credibly without overclaiming. | Medium | High | E0–E4 ordinal scale keeps weak evidence visibly weak; Confidence Bands and the four data classes (Evidence / Assumption / Estimate / Confirmed Lab Result) make uncertainty structural; Practical Avoidability and cost let RP stay decisive even at moderate E; "Requires Testing" band is an honest escape valve, with lab partnerships as the Later Expansion answer. | MV-5, SCI-1..SCI-4 |
| DA-4 | **Vision works in real kitchens.** Frontier-model identification plus confirmation UX reaches useful precision amid clutter, occlusion, steam, and bad lighting — at a viable unit cost. | Medium–High | High | Guided capture script (cabinet-by-cabinet prompts) engineered to produce identifiable frames; taxonomy-constrained structured output converts hallucination into "unrecognized — ask user"; confirmation UX is part of the measured system; correction review queue drives weekly fixes; unit cost tracked per scan from day one (TEC-1). | MV-2 |
| DA-5 | **$15/mo is the right price.** US households will pay Netflix-tier money for exposure decision-support. | Medium–High | High (not Critical — price is movable; the *recurring* bet is DA-2) | Waitlist deposits as an early revealed-preference signal; pricing question at beta offboarding; annual-plan and lower-tier options modeled before Phase 3; keep marginal cost per household low so price can move down without breaking unit economics. | MV-4, BIZ-1 |
| DA-6 | **We can stay on the right side of FTC/FDA lines.** Health-adjacent claims ("may matter most," relevance estimates) survive FTC substantiation scrutiny and stay inside the FDA general-wellness boundary — including what creators say on our behalf. | Low–Medium | High | Claims policy with banned words enforced in copy review; every user-visible claim traces to an Evidence Ledger row; canonical disclaimer verbatim on scores; general-wellness positioning documented; counsel review of claim templates before Phase 3; creator kit with bright-line rules (LEG-4); substantiation dossier per claim template (LEG-7). | LEG-4, LEG-7 |
| DA-7 | **Commercial independence survives revenue pressure.** An affiliate-free Alternatives database is buildable and sustainable, and we will not quietly drift toward pay-to-rank when growth slows. | Medium | Medium–High | Structural separation (scoring services have no read access to commercial data — enforced in the schema, not policy); published independence policy; subscription-first revenue so the business does not *need* affiliate money; any future marketplace revenue requires the separation architecture to pass review first; deck's own constraint ("marketplace commissions should never influence the score") treated as binding. | Phase 2 Alternatives DB v1; `COMPETITIVE-MOAT.md` (derived) |
| DA-8 | **Cautious experts will join a pre-revenue startup.** We can recruit 2–3 credible scientific advisors on our timeline — and Phase 2 exit is gated on their sign-off. | Medium | High | Start recruitment week 1, not month 3; compensation model decided by end of week 2 (BIZ-4); narrow the initial ask (kitchen materials only, bounded hours, published review workflow); our safety posture (no detection claims, no fear language, advisor veto on claim templates) *is* the recruiting pitch; maintain a pipeline of ≥6 candidates for 2–3 seats (**placeholder**). | MV-5, BIZ-4 |
| DA-9 | **Advisor caution won't dilute the score into mush.** Sign-off can be achieved while the ranking stays decisive — DA-8's success doesn't cause MV-5's failure. | Medium | High | Separate E from RP structurally (canon: evidence strength ≠ recommendation priority); frame advisor asks as "is this *priority under uncertainty* defensible," never "is this *proven*"; pre-agreed conflict decision rules before calibration (SCI-3); dilution metric monitored during Ledger v1 review (MV-5); advisors review claims and evidence — RP weighting stays a product decision made in the open. | MV-5, SCI-3 |

Reading of the board: DA-2 (recurring value) is the most likely-to-be-wrong Critical assumption, and DA-8 (advisor recruitment) is the most schedule-critical. Both get worked from week 1.

---

## 3. Open product questions

| ID | Question | Why it matters | How / when it gets answered | Status |
|---|---|---|---|---|
| PR-1 | **Scoring UX density:** how do we present IRE + Confidence Band + data-class chips on one card without overwhelming users — band-first, number-first, or progressive disclosure? | The whole trust posture lives or dies on this screen; too dense → ignored, too simple → overclaiming by omission. | Phase 0 walkthroughs A/B two card layouts; success = ≥70% restate-why criterion holds and testers correctly read the Confidence Band. Decide by Phase 0 exit. Owner: FPE. | Scheduled |
| PR-2 | **Score framing sweep:** the deck's "Exposure Score" language survives in early marketing sketches; all product and marketing surfaces must use IRE/HPS framing (HPS = progress/completeness, never health risk). | A single "your exposure score" phrase in a creator video undoes the compliance posture and hands regulators an overclaim. (From `MVP-SCOPE.md`.) | Copy audit checklist run on every marketing asset; hard gate before Phase 3 creator launch. Owner: Founder + FPE. | Scheduled |
| PR-3 | **Free-tier limits:** exact free scan count, starter-action count (deck says 3), history retention, and queue depth — balanced against the principle that we never paywall safety-relevant explanations. | Anchors pricing perception (MV-4) and defines the conversion lever; also an ethics line — "why was this flagged" must stay free. (Merged from `PRODUCT-REQUIREMENTS-DOCUMENT.md` + `MVP-SCOPE.md`.) | Decide provisionally before Phase 1 waitlist copy; finalize from beta usage distributions before Phase 3 paywall build. Owner: Founder. | Open |
| PR-4 | **Share-card content:** what may appear on the shareable score card — HPS number, top swaps, before/after? Every element needs an advisor-reviewed claim template and must survive out-of-context screenshots. | Sharing is the referral engine (≥0.25 invites/activated user, Phase 3) but the card is our most public claim surface. (Merged from `USER-FLOWS.md`; legal angle in LEG-4.) | Scope the claim-template set during Phase 2 advisor review so share doesn't slip Phase 3. Owner: FPE + LSA. | Blocked (advisor) |
| PR-5 | **Follow-up Question caps and fatigue:** per-session cap (5, binding across `USER-FLOWS.md` and `PRODUCT-REQUIREMENTS-DOCUMENT.md`), per-item cap (3), single-nudge rule — all placeholders. | Follow-ups drive Material Confidence and Knowledge Completeness, but interrogation kills completion. | Tune from Phase 1–2 completion vs. K-quality data. Owner: FPE. | Monitoring |
| PR-6 | **Guided video timing:** photo-first is Private Beta; guided video is optional/Public MVP. If photo-only hurts activation or video proves essential to creator content, does video pull forward? | Trades Phase 1 activation risk against Phase 3 go-to-market strength. (Merged from `PRODUCT-REQUIREMENTS-DOCUMENT.md` + `MVP-SCOPE.md`; technical half in TEC-2.) | Phase 1 activation data + TEC-2 keyframe results; decide at Phase 2 kickoff. Owner: Founder. | Scheduled |
| PR-7 | **Household progress comparison scope:** brief says "compare household progress"; PRD interprets as self-comparison over time. Is anonymized cohort comparison ("households like yours") ever wanted, given fear-framing and privacy risks and the excluded public leaderboards? | Cohort comparison could power retention (DA-2) but flirts with fear-based framing and leaderboard territory the canon excludes. | Hold at self-comparison through Phase 3; revisit at Phase 3 retro only if retention needs it. Owner: Founder. | Open |
| PR-8 | **Questionnaire length and placement:** ≤12 questions (hard cap) is an assumption; does it run before or after first capture to protect ≥55% activation? | Directly gates MV-1's funnel. | Phase 0 walkthroughs test both orderings; decide by Phase 0 exit. Owner: FPE. | Scheduled |
| PR-9 | **Goal-aware ranking:** should selected goals ever influence RP (not just presentation)? v1 is presentation-only by design. | Changing it alters the canonical RP formula and requires expert review + Scoring Rule Set version bump. (From `USER-FLOWS.md`.) | Deferred; revisit with advisors post-beta only if goal-mismatch complaints appear in feedback. Owner: FPE + LSA. | Open |
| PR-10 | **HPS snapshot cadence:** per completed Scan Session only, or also on every logged Swap? Users may expect the number to move on a swap — but that inflates HPS without rescan verification. | Progress integrity vs. gratification; wrong choice either frustrates users or cheapens the metric. (From `DATA-MODEL.md`.) | Prototype both in Phase 0 mock; validate against rescan behavior in Phase 2. Recommended default: provisional "pending rescan" delta shown, HPS moves on rescan. Owner: FPE. | Scheduled |
| PR-11 | **Geography for water context:** we collect no ZIP in Private Beta (minimization); Later Expansion water features want utility-level context. Minimum viable geography (ZIP3? utility picker?) and its consent framing? | Determines whether Phase 4 water features need retroactive data collection. (Merged from `DATA-MODEL.md` + `USER-FLOWS.md`; privacy default: hold at state-only.) | Decide before Phase 4 planning; no action earlier. Owner: Founder. | Open |
| PR-12 | **Placeholder UX thresholds bundle:** IDC triage cutoffs (0.75/0.4), minimum viable inventory (3 items), offline queue retention (14 days), deletion grace UX (14 days, per `SAFETY-PRIVACY-AND-COMPLIANCE.md` §4.6), rescan-nudge cadence (7 days). | All invented; each quietly shapes activation, trust, or annoyance. (From `USER-FLOWS.md`.) | Validate progressively across Phase 0–2 instrumentation; revisit as a bundle at each phase gate. Owner: FPE. | Monitoring |
| PR-13 | **Accidental-capture protection:** review-before-upload is the v1 control; should we add on-device face/document detection to warn before upload — and can copy describe that without over-claiming detection capability? | Privacy protection vs. the irony of adding a "detection" feature to a product whose brand is refusing detection claims. (From `USER-FLOWS.md`.) | Evaluate on-device (never server-side) options in Phase 2; copy review with the claims policy. Owner: FPE. | Open |

---

## 4. Open science / evidence questions

All owned jointly by FPE (framework) and LSA (scientific content); every item below feeds the MV-5 calibration exercise. Nothing here ships to users as validated until advisor-reviewed.

| ID | Question | Why it matters | How / when it gets answered | Status |
|---|---|---|---|---|
| SCI-1 | **Pathway weights (P):** are the v0 placeholders (ingestion 1.0, inhalation 0.8, dermal 0.5) defensible even as ordinal ordering? Canon requires expert review before beta. | P multiplies directly into every IRE; wrong ordering misranks whole categories (cleaners vs. cookware). | Advisor review in Ledger v1 calibration; answer by Phase 2 exit. | Blocked (advisor) |
| SCI-2 | **Use-Condition Modifier (U) calibration:** the 0.5–2.0 multiplier range, per-flag values (heating, abrasion/wear, age, fat/acid contact, aerosolization), and the cap are all invented. Do experts want condition-specific evidence instead of generic multipliers? | U is the "how you use it" half of the core insight (deck, Slide 6); miscalibration either ignores real usage differences or fabricates precision. | Advisor calibration alongside SCI-4; answer by Phase 2 exit. | Blocked (advisor) |
| SCI-3 | **Evidence taxonomy edge cases:** decision rules for E-assignment conflicts — regulatory concern (E3) vs. contradicting newer studies; strong animal + weak human evidence; formal regulation motivated by non-health reasons; evidence about a chemical class vs. a specific compound. | Without pre-agreed rules, every hard case becomes a negotiation, calibration stalls, and dilution (DA-9) wins by default. | Write the decision-rule draft before advisor calibration starts (Phase 2 week 1); ratify with advisors in the first calibration session. | Scheduled |
| SCI-4 | **Assessment dimensionality:** is material × pathway (with U in the rule set) the right Evidence Ledger grain, or do advisors need material × pathway × use-condition as first-class rows (e.g., PTFE normal vs. overheated)? | Affects `material_assessments` schema before Ledger v1 sign-off; changing grain later is a migration plus a full re-review. (From `DATA-MODEL.md`.) | First advisor calibration session; decide before Ledger v1 data entry at scale. | Blocked (advisor) |
| SCI-5 | **IRE top-end normalization:** v0 clamps `100 × norm(E) × norm(F) × U × P` at 100, which ties all extreme items; alternative rescales by U's cap, preserving order but halving typical scores. Canon fixes the formula but not the normalization method. | Changes how "maxed out" items rank against each other and how alarming top scores look. (From `EXPOSURE-SCORING-SYSTEM.md`.) | Advisor input + Phase 0 walkthrough perception testing; decide at Rule Set v1. | Scheduled |
| SCI-6 | **Multi-pathway aggregation:** v0 takes the max pathway IRE; a capped weighted sum would credit items relevant via several pathways at once. | Changes relative ranking of aerosolizing cleaners vs. cookware — a visible, contestable product outcome. (From `EXPOSURE-SCORING-SYSTEM.md`.) | Expert review in calibration; decide at Rule Set v1. | Blocked (advisor) |
| SCI-7 | **Confidence-band aggregation:** `min()` over (IDC, MC, DF, K) lets one stale evidence review drag a fully verified item to Medium; and HPS band attribution ("min band among items ≥10% of baseline") can show an unearned High for many-small-item households. Weakest-link conservatism or a two-worst-inputs function? | Bands are the product's honesty mechanism; too blunt reads as broken, too lenient overclaims. (Merged from `EXPOSURE-SCORING-SYSTEM.md`, two bullets.) | Simulate both functions on the mock catalog in Phase 0; advisor ratification at Ledger v1. | Scheduled |
| SCI-8 | **Data Freshness (DF) decay calibration:** the 12-month grace / 2%-per-month / 0.4-floor curve and 0.70/0.50 re-review triggers are invented; regulatory assessments age differently from active research areas. | DF silently reshapes bands over time; wrong decay either fakes staleness or hides it. (From `EXPOSURE-SCORING-SYSTEM.md`.) | Advisors calibrate per evidence domain during Ledger v1; revisit annually. | Blocked (advisor) |
| SCI-9 | **Catalog size vs. advisor throughput:** the ~250-item beta catalog assumes 25–40 expert assessments/week — both placeholders. If real throughput is lower, the Phase 3 1,000-item plan needs re-cutting. | Ledger coverage gates both beta usefulness and Phase 3 scope; throughput is the constraint we least control. (From `MVP-SCOPE.md`.) | Measure actual throughput in the first 4 weeks of advisor calibration; re-plan at Phase 2 mid-point. | Blocked (advisor) |
| SCI-10 | **Material inference limits — what genuinely cannot be determined visually:** resin type without a visible recycling code; nonstick coating chemistry (PTFE vs. ceramic vs. worn-unknown); can-liner composition (BPA/BPS — never visible); glaze composition on ceramics; "stainless" grade; bottle-liner materials; plastic age vs. wear. Which unknowns get a Follow-up Question, which honestly terminate at "Requires Testing," and is the boundary documented per category? | This boundary *is* the no-overclaiming promise made operational: pretending vision resolves these = fake detection; asking users unanswerable questions = fatigue and junk MC data. | Draft a per-category "visually determinable / follow-up-resolvable / testing-only" matrix in Phase 1 from real correction-queue data; advisor sign-off with Ledger v1. | Scheduled |
| SCI-11 | **Cost double-counting in RP:** cost appears in `cost_factor` (rank) and again in priority-per-dollar (budget selection) per the canonical definition — mid-cost swaps ($25–$100) may be over-penalized. | Distorts the Action Queue exactly in the "meaningful, affordable" middle band the product promise targets. (From `EXPOSURE-SCORING-SYSTEM.md`.) | Watch Phase 0/1 queue outputs for the pattern; if confirmed, fix in a Rule Set minor version (canon formula flagged rather than deviated from). | Monitoring |

---

## 5. Open technical questions

| ID | Question | Why it matters | How / when it gets answered | Status |
|---|---|---|---|---|
| TEC-1 | **Vision model choice and cost at scale:** frontier multimodal (Claude) at an estimated $0.05–$0.15/scan (**planning number**, ~10–20 keyframes) works for prototype/beta — but at what monthly-scan volume does a dedicated detection pipeline win on cost and/or precision, and which candidate (fine-tuned open detector, hybrid detector+LLM) do we bench first? | Per-scan COGS bounds the Free tier (PR-3) and Household-tier margin (MV-4); precision ceiling bounds MV-2. (Merged from `TECHNICAL-ARCHITECTURE.md` + `BUILD-ROADMAP.md`.) | Track per-scan unit cost from the first Phase 1 scan; review the cost curve monthly; set concrete revisit thresholds once Phase 1 produces measured cost + precision curves; formal pipeline evaluation scheduled Phase 3. Owner: FPE. | Monitoring |
| TEC-2 | **Keyframe vs. video tradeoffs:** client-side keyframe extraction on low-end Android is unproven for us. If extraction is unreliable, does photo-first fully absorb the gap — or do we face pressure for a server-side video fallback we currently refuse on privacy grounds (raw video would touch our servers)? | Determines whether guided video is shippable at all within the privacy posture, which feeds PR-6 and the creator strategy. (Merged from `TECHNICAL-ARCHITECTURE.md` + `MVP-SCOPE.md`.) | Device-matrix test in Phase 1 week 1 (**scheduled task**); decision rule: no reliable client-side extraction on mid-tier Android → video stays Public-MVP-optional and photo-first remains the primary path; server-side raw-video processing is not an acceptable fallback without a full privacy re-review. Owner: FPE. | Scheduled |
| TEC-3 | **Catalog seeding strategy:** how do the first ~250 (beta) and 1,000+ (Public MVP) catalog items get chosen and entered — manual curation of top categories, frequency-driven promotion from "unrecognized — ask user" logs, materials-first generic entries vs. brand-specific SKUs, and who does data entry vs. review? | Catalog coverage bounds identification usefulness (MV-2) and Ledger workload (SCI-9); seeding by *real-kitchen frequency* is also early Exposure Graph value. | Seed v0 = 20 mock items (Phase 0); beta catalog cut from top-20 categories + alpha unrecognized-object logs (Phase 1); promotion pipeline (unrecognized → catalog candidate → curated entry → advisor-assessed) designed by Phase 2 kickoff. Owner: FPE. | Scheduled |
| TEC-4 | **Supabase compliance fitness:** confirm Supabase's DPA terms, backup-retention windows, and SOC 2 scope satisfy the Phase 2 privacy review for sensitive home imagery — one of the explicit conditions that could reopen the backend decision. | The canon's Firebase→Supabase divergence rests partly on privacy enforceability; failure here forces an architecture revisit at the worst time. (From `TECHNICAL-ARCHITECTURE.md`.) | Vendor review during Phase 2 privacy review; backup-window answer also feeds LEG-1 deletion math. Owner: FPE (+ Counsel). | Scheduled |
| TEC-5 | **pgvector/RAG deferral:** is embedding-based retrieval needed before free-text Q&A ships, or does deterministic ledger lookup cover every Public MVP surface? | Avoids speculative infrastructure; but a late surprise need would land mid-launch. (From `TECHNICAL-ARCHITECTURE.md`.) | Defer until a concrete surface demands it; re-ask at Phase 3 scoping. Owner: FPE. | Open |
| TEC-6 | **Repository extraction:** extract `unseen/` into its own repo before Phase 1 (clean history, simpler CI, separate access control) or remain beside the DefianceOS app through the prototype? | Access control matters once real user data and secrets-adjacent config exist. (From `TECHNICAL-ARCHITECTURE.md`; leaning extract at Phase 1 start.) | Decide at Phase 1 kickoff. Owner: FPE. | Scheduled |
| TEC-7 | **Media-retention ops placeholders:** 90-day keyframe retention default and the 30-day row-tombstone after storage purge are operational assumptions — does support actually need the tombstone, or shorten to zero? | Every extra retention day is privacy surface we chose, not needed. (From `DATA-MODEL.md`.) | Confirm against real support cases by Phase 2 mid-point; default to shortening. Owner: FPE. | Monitoring |
| TEC-8 | **Consumer MFA timing:** Phase 3 assumes MFA availability — does it measurably hurt activation against the ≥55% first-scan target, and should it be optional-with-nudge instead of default? | Security posture vs. the single most fragile funnel step. (From `TECHNICAL-ARCHITECTURE.md`.) | A/B at Phase 3 onboarding; keep optional until data says otherwise. Owner: FPE. | Open |

---

## 6. Open legal / compliance questions

All items below need outside counsel, who is not yet retained; retaining privacy/advertising counsel is itself a Phase 2 prerequisite (owner: Founder).

| ID | Question | Why it matters | How / when it gets answered | Status |
|---|---|---|---|---|
| LEG-1 | **Deletion SLA vs. CCPA/CPRA:** the 14-day recovery grace + ≤35-day backup expiry (worst case ~49 days to full erasure) vs. CCPA's 45-day response framework and archive-system allowance — shorten the grace period, or disclose differently? Also: is immediate irreversible deletion more aligned with our posture than any grace period? | Deletion is a first-class product promise; getting the legal mechanics wrong turns a trust feature into a violation. (Merged from `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `DATA-MODEL.md`, `PRODUCT-REQUIREMENTS-DOCUMENT.md`; backup-window fact from TEC-4.) | Counsel review, Phase 2, before beta deletion pathway ships at scale. | Blocked (counsel) |
| LEG-2 | **MHMDA classification:** are household exposure-relevance inferences "consumer health data" under Washington's My Health My Data Act (and Nevada's analog)? If yes, do our consent screens satisfy its distinct consent requirements — noting the private right of action? | Beta cohort may include WA households; MHMDA's private right of action makes this the highest-stakes state-law question. (From `SAFETY-PRIVACY-AND-COMPLIANCE.md`.) | Counsel opinion before Phase 2 beta recruitment opens; interim option: geo-gate WA/NV out of beta if unresolved (**fallback, not preference**). | Blocked (counsel) |
| LEG-3 | **HBNR applicability:** is UNSEEN's data "PHR identifiable health information" post-2024 FTC rule expansion? Posture assumes yes; the answer changes breach-notification mechanics. | Determines incident-response plan mechanics before we hold real household data. (From `SAFETY-PRIVACY-AND-COMPLIANCE.md`.) | Counsel determination, Phase 2. | Blocked (counsel) |
| LEG-4 | **Creator-content boundary:** how far may paid-partnership creator content diverge in tone from the claims policy ("what shocked me"-style hooks) before it becomes an UNSEEN claim under FTC endorsement principles? Needs a bright-line rule in the creator kit. | The launch hook the deck proposes is exactly the tone the claims policy bans in our own copy; unresolved, this collides at Phase 3 launch week. (From `SAFETY-PRIVACY-AND-COMPLIANCE.md`.) | Founder + counsel produce the creator-kit bright lines before Phase 3 GTM; PR-4 share-card templates reviewed under the same rules. | Blocked (counsel) |
| LEG-5 | **Training-consent mechanics:** (a) if a user opts in to model-training use and later revokes, what happens to already-trained artifacts and what does the policy honestly promise? (b) In multi-adult households, is opt-in valid per-member or must consent be unanimous before any household media is eligible? (Recommendation on record: require unanimity.) | Consent that can't be honored honestly is worse than no training program; household media is inherently multi-person. (Merged from `SAFETY-PRIVACY-AND-COMPLIANCE.md` + `DATA-MODEL.md`.) | Counsel + ML-roadmap owner, before any training use at all (no training on customer content is the standing default). | Blocked (counsel) |
| LEG-6 | **Prototype link exposure:** should the Phase 0 shareable web prototype be public or invite-gated, given it displays simulated household data and pre-advisor-review claim wording (even with "Demo — simulated" badges)? | A public link with unreviewed claim wording is our first uncontrolled claim surface — before we have counsel or advisors. (From `MVP-SCOPE.md`.) | Founder decision at Phase 0 launch; recommended default: invite-gated until claim templates pass first review. | Scheduled |
| LEG-7 | **Substantiation dossier scope:** what substantiation standard applies to each user-facing claim-template family ("may matter most," relevance framing, alternative-product claims), and what does a defensible dossier per template contain? | FTC substantiation is judged claim-by-claim; building dossiers after a demand letter is too late. (Derived from canon §7 regulatory checklist.) | Counsel defines the standard Phase 2; dossiers assembled alongside Evidence Ledger v1 sign-off so every shipped template has one. | Blocked (counsel) |

---

## 7. Open business questions

| ID | Question | Why it matters | How / when it gets answered | Status |
|---|---|---|---|---|
| BIZ-1 | **Pricing mechanics:** waitlist deposit amount (unset); $15/mo anchor confirmation; annual plan (and discount) at launch or later; Free-tier generosity (with PR-3). | Deposit amount is our first revealed-preference price signal (MV-4); anchoring wrong pollutes the whole willingness-to-pay read. (Merged from `MVP-SCOPE.md`.) | Founder sets deposit before Phase 1 waitlist launch (recommend $5–$10, **placeholder**, credited to first subscription); pricing structure finalized from beta offboarding survey + conversion modeling before Phase 3. Owner: Founder. | Open |
| BIZ-2 | **Beta recruitment channel:** where do 100–500 committed households come from — founder network, waitlist from prototype shares, one or two cautious wellness communities, or micro-creator partnerships? Each channel biases the cohort differently (privacy tolerance, budget, motivation). | Channel choice silently shapes every Phase 2 metric (MV-1, MV-3); a fear-motivated cohort would inflate action intent and poison the read. | Test 2–3 channels during Phase 1 waitlist build; measure cost-per-committed-household and cohort survey mix; decide primary channel at Phase 2 kickoff. Owner: Founder. | Scheduled |
| BIZ-3 | **Creator strategy timing:** canon puts creator launch at Phase 3, but creators are also the obvious beta-recruitment engine (BIZ-2) — do we use micro-creators earlier under stricter rules, or keep all creator activity post-advisor-sign-off? | Early creator reach vs. LEG-4's unresolved claims boundary and pre-sign-off wording; the deck's launch hook cannot run before the claims policy has teeth. | Default: no paid creator content before Phase 2 advisor sign-off; organic/unpaid sharing allowed with the standard disclaimer. Founder revisits at Phase 2 mid-point with counsel input. Owner: Founder. | Open |
| BIZ-4 | **Advisor compensation model:** cash honorarium vs. advisor equity vs. both — directly gates the DA-8 recruitment timeline. | Every week undecided is a week of Phase 2's critical path burned. (From `BUILD-ROADMAP.md`; decision due end of week 2.) | Founder decision by end of week 2, informed by 3–5 exploratory advisor conversations. Owner: Founder. | Scheduled |
| BIZ-5 | **Alpha cohort sizing:** is 30–60 invited households enough to measure the ≥55% scan-completion criterion with useful confidence — and if the waitlist underdelivers, do we delay Phase 1 exit or accept a wider confidence interval? | At n=40, 55% carries roughly a ±15-point 95% interval (**rough planning math**) — enough for go/no-go directionality, not precision; pretending otherwise would corrupt MV-1. (From `BUILD-ROADMAP.md`.) | Pre-commit the decision rule at Phase 1 kickoff: point estimate ≥55% with lower bound ≥40% = pass; otherwise extend the cohort before calling it. Owner: Founder + FPE. | Scheduled |
| BIZ-6 | **Platform order:** iOS-first with Android fast-follow is assumed (creator-launch alignment, camera QA scope), but beta Android demand share should confirm or reverse this. | Wrong order strands part of the waitlist and skews cohort composition (BIZ-2). (Merged from `MVP-SCOPE.md` + `BUILD-ROADMAP.md`.) | Read device mix from waitlist signups (Phase 1) and beta demand (Phase 2); confirm at Phase 2 retro. Owner: Founder. | Monitoring |
| BIZ-7 | **Beta wave strategy:** fixed waves (50 → 150 → 500) vs. accuracy-gated expansion (expand only while weekly identification precision holds ≥80%). Plan assumes accuracy-gated; support-load tradeoff undecided. | Gating protects MV-2 integrity but can stall recruitment momentum; fixed waves risk scaling a broken pipeline. (From `BUILD-ROADMAP.md`.) | Decide at Phase 2 kickoff with Phase 1 precision data in hand. Owner: Founder + FPE. | Scheduled |
| BIZ-8 | **Month-1 → month-2 retention bridge:** Phase 2 exits on ≥40% month-1 retention; Phase 3 exits on ≥35% month-2 *subscriber* retention — no validated conversion factor connects them. | The gap is exactly where the novelty risk (DA-2) hides; discovering it at Phase 3 is too late. (From `BUILD-ROADMAP.md`.) | Track the Phase 2 beta cohort through month 2 (non-exit-blocking) to build the bridge factor before the Phase 3 target is bet on. Owner: FPE. | Scheduled |
| BIZ-9 | **(derived)** **Exposure Graph defensibility vs. privacy commitments:** the moat story says every scan compounds proprietary data, but we commit to minimization, deletion, and no training on customer content without opt-in. What exactly compounds — aggregate item-frequency statistics, swap-outcome patterns, catalog coverage — and is that honestly defensible in investor materials? | The moat narrative (deck, Slides 6/11) and the privacy posture must be reconciled in writing before either is pitched hard; `COMPETITIVE-MOAT.md` is not yet written. | Answer within `COMPETITIVE-MOAT.md` (next doc to draft); founder review of the reconciled story before any fundraising use. Owner: FPE (draft) + Founder. | Open |
| BIZ-10 | **(derived)** **B2B/brand-portal demand and timing:** the deck's Platform tier (brand disclosure portal, retailer insights, employer wellness) is Phase 4 — is there any cheap earlier demand signal worth collecting, and does courting brands early threaten the independence posture (DA-7)? | Premature brand relationships are the most likely vector for commercial-independence erosion; but zero signal until month 12 leaves Phase 4 planning blind. | Passive-only until Phase 3 (log inbound interest, no outreach); assess at Phase 3 retro. Owner: Founder. | Open |

---

## Appendix A — Aggregation map (sibling-doc open questions → register IDs)

Traceability for the de-duplication. "Merged" = multiple source bullets collapsed into one register entry.

| Source document | Source bullet (abbreviated) | Register ID |
|---|---|---|
| `PRODUCT-REQUIREMENTS-DOCUMENT.md` | Guided video timing | PR-6 (merged) |
| | Household progress comparison scope | PR-7 |
| | Free-tier limits | PR-3 (merged) |
| | Questionnaire length vs. activation | PR-8 |
| | Follow-up question caps | PR-5 (merged; cap discrepancy flagged) |
| | Deletion SLA placeholder | LEG-1 (merged) |
| `MVP-SCOPE.md` | Beta catalog size vs. advisor throughput | SCI-9 |
| | Guided video in beta / keyframe weight | PR-6 + TEC-2 (merged) |
| | Free-tier limits + deposit amount | PR-3 + BIZ-1 (merged) |
| | iOS-first vs. Android | BIZ-6 (merged) |
| | Prototype link exposure | LEG-6 |
| | "Exposure Score" language sweep | PR-2 |
| `USER-FLOWS.md` | Goal-aware ranking | PR-9 |
| | Geography for water context | PR-11 (merged) |
| | Follow-up fatigue threshold | PR-5 (merged) |
| | Accidental-capture protection | PR-13 |
| | Placeholder thresholds bundle | PR-12 |
| | Share-card claim review | PR-4 |
| `DATA-MODEL.md` | Region granularity | PR-11 (merged) |
| | Deletion grace period | LEG-1 (merged) |
| | Assessment dimensionality | SCI-4 |
| | Training-consent household scope | LEG-5 (merged) |
| | HPS snapshot cadence | PR-10 |
| | Keyframe tombstone window | TEC-7 |
| `TECHNICAL-ARCHITECTURE.md` | Repo extraction | TEC-6 |
| | Keyframe extraction on low-end Android | TEC-2 (merged) |
| | Detection-pipeline revisit thresholds | TEC-1 (merged) |
| | pgvector/RAG need | TEC-5 |
| | Consumer MFA friction | TEC-8 |
| | Supabase DPA/SOC 2 fitness | TEC-4 |
| `EXPOSURE-SCORING-SYSTEM.md` | IRE top-end normalization | SCI-5 |
| | Multi-pathway aggregation | SCI-6 |
| | Cost counted twice in RP | SCI-11 |
| | Band aggregation bluntness | SCI-7 (merged) |
| | HPS band attribution | SCI-7 (merged) |
| | DF decay calibration | SCI-8 |
| `SAFETY-PRIVACY-AND-COMPLIANCE.md` | CCPA deletion timing | LEG-1 (merged) |
| | MHMDA classification | LEG-2 |
| | HBNR applicability | LEG-3 |
| | Creator-content boundary | LEG-4 |
| | Training-consent retroactivity | LEG-5 (merged) |
| | Cross-reference fix (TECH-ARCH cites §12.4 vs. §4.6) | Editorial errata — not a register entry; fix at next `TECHNICAL-ARCHITECTURE.md` revision |
| `BUILD-ROADMAP.md` | Alpha cohort sizing | BIZ-5 |
| | Advisor compensation model | BIZ-4 |
| | Beta wave strategy | BIZ-7 |
| | Phase 3 platform order | BIZ-6 (merged) |
| | Month-1 vs. month-2 retention bridge | BIZ-8 |
| | Detection-pipeline trigger volume | TEC-1 (merged) |
| `COMPETITIVE-MOAT.md` | *(not yet written — entries derived from canon/brief/deck)* | BIZ-9, BIZ-10, DA-7 |

Register-only additions (no sibling source): MV-1–MV-5 detail blocks, DA-1–DA-6/DA-8/DA-9, PR-1, SCI-1–SCI-3, SCI-10, TEC-3, LEG-7, BIZ-1–BIZ-3.

---

## Open questions

Meta-questions about this register itself (per documentation convention — this document aggregates the others' open questions; these are the ones it alone owns):

- **Promotion rule:** what elevates a `PR-`/`SCI-`/`TEC-` question to dangerous-assumption (DA) status mid-flight — and who calls it? Proposed: any question whose worst-case answer would break a phase exit criterion gets a DA review at the next weekly skim. Needs founder ratification.
- **Tooling:** does this register stay a markdown file through Phase 2, or move to issue tracking once counsel and advisors (non-repo collaborators) need to own items? Markdown-first until an external owner actually blocks on access.
- **`COMPETITIVE-MOAT.md` closure:** BIZ-9/BIZ-10 and parts of DA-7 are placeholders for the unwritten moat doc; that document must adopt or amend them, and Appendix A must be updated when it lands.
- **Follow-up-cap discrepancy:** `USER-FLOWS.md` (5/session) and `PRODUCT-REQUIREMENTS-DOCUMENT.md` (10/session) disagree; PR-5 recommends 5 as binding — the losing doc needs a one-line correction at next revision.
- **Rating honesty:** the DA likelihood×impact ratings are unvalidated founder-team judgment; re-rate at every phase gate against actual data, and record rating changes so we can see our own calibration drift.
