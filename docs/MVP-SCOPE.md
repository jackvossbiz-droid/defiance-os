# MVP Scope — The Scope Knife

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `PRODUCT-REQUIREMENTS-DOCUMENT.md`, `BUILD-ROADMAP.md`, `EXPOSURE-SCORING-SYSTEM.md`, `USER-FLOWS.md`, `DATA-MODEL.md`, `TECHNICAL-ARCHITECTURE.md`, `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `OPEN-QUESTIONS.md`

---

## 1. Purpose and how to use this document

This document is the single source of truth for **what we are building, in what order, and — more importantly — what we are not building**. Every feature idea, whether from the pitch deck, an advisor, a beta user, or a 2 a.m. founder brainstorm, must land in exactly one of five buckets:

1. **Required for Prototype**
2. **Required for Private Beta**
3. **Required for Public MVP**
4. **Later Expansion**
5. **Explicitly Excluded for Now**

A feature not listed here is by default **not in scope**. Moving a feature between buckets requires a written change to this document, the Default-No Test in §9, and founder sign-off. If a bucket change affects a phase exit criterion, `BUILD-ROADMAP.md` must be updated in the same change.

Tier ↔ roadmap phase mapping (phases and exit criteria live in `BUILD-ROADMAP.md`):

| Scope tier | Roadmap phase(s) | Calendar (from 2026-07-12) |
|---|---|---|
| Required for Prototype | Phase 0 — Clickable Prototype | Weeks 1–4 |
| Required for Private Beta | Phase 1 — MVP Alpha + Phase 2 — Private Beta | Weeks 5–13, then months 3–6 |
| Required for Public MVP | Phase 3 — Public MVP | Months 6–12 |
| Later Expansion | Phase 4 — Expansion and beyond | Months 12–24+ |
| Explicitly Excluded for Now | No phase; requires a new founder decision to enter the roadmap | — |

---

## 2. What "narrow enough for a small founding team" means concretely

**Team-size assumption (planning assumption, not a hiring plan):** 2–3 full-time people — the founder (product, go-to-market, advisor recruiting) plus 1–2 founding product engineers (full-stack + AI integration) — supported by fractional advisors: 1–2 scientific advisors and part-time privacy/regulatory counsel. No dedicated ops, support, ML, or design hires before Public MVP.

That team size translates into hard constraints, not vibes:

| Constraint | Concrete rule |
|---|---|
| One room | Kitchen only until Phase 3 exit criteria are met. The data model may be room-agnostic (see `DATA-MODEL.md`), but no non-kitchen UI, catalog entries, or capture scripts are built. |
| One market | United States, English, single-kitchen households. No localization work of any kind. |
| One codebase per phase | Phase 0: one static React + Vite + Tailwind web app. Phase 1+: one Expo + React Native (TypeScript) app + one Supabase backend + one internal React admin. Nothing else. |
| No custom ML | Frontier multimodal model (Claude) behind our backend proxy for identification and explanation. No model training, no fine-tuning, no in-house detection pipeline before Phase 4 at the earliest. |
| No new infrastructure categories | If it isn't Supabase (Postgres/Auth/Storage/Edge Functions), Stripe, PostHog, or a static host, we don't run it. Adding an infrastructure category is a scope change. |
| 2-week slices | Every feature in the first three tiers must be buildable and testable by ≤2 engineers in ≤2-week increments. If a "smallest acceptable version" can't fit, it gets re-cut or re-tiered. |
| Expert review is the bottleneck | Every Evidence Strength (E) assignment, pathway weight, use-condition multiplier, and user-facing claim template requires expert/human review. Catalog size is therefore bounded by advisor throughput, not engineering speed. **Placeholder assumption:** a fractional advisor pair can review ~25–40 material×pathway assessments per week; this bounds the beta catalog at roughly 200–300 scored items. Validate with the first advisor hire. |
| Spend ceiling | **Placeholder assumption:** ≤ $1,000/month total infra + model spend through Private Beta. Vision-model identification is planned at ~$0.05–$0.15 per Scan Session (order-of-magnitude planning number, ~10–20 keyframes/scan) and tracked as a per-scan unit cost metric from day one. |
| Support by founders | Until Phase 3, all user support is the founder answering email. Any feature that would generate support load a founder can't personally absorb is too big. |

The single question that keeps scope honest: **does this feature produce evidence for one of the five must-validate questions** (scan willingness, identification quality, behavior change, willingness to pay, credible-yet-decisive scoring — canonical wording in `PRODUCT-REQUIREMENTS-DOCUMENT.md`)? If not, it does not belong in the first three tiers.

---

## 3. Required for Prototype (Phase 0 — Clickable Prototype)

**Goal:** a shareable, fully mocked web demo of the scan→score→plan experience, good enough to run 10+ moderated walkthroughs and test whether ≥70% of testers can correctly restate why their top item was flagged. **No accounts, no camera, no real AI, no backend.** All data is mocked and labeled as mocked.

Glossary terms used below (defined in `PRODUCT-REQUIREMENTS-DOCUMENT.md`): a **Kitchen Scan** is the guided photo/video capture flow for the kitchen; a **Scan Session** is one capture + identification + confirmation pass; a **Detected Object** is a raw AI identification candidate before user confirmation; an **Inventory Item** is a user-confirmed object in the household inventory; the **Item Relevance Estimate (IRE)** is a per-item 0–100 deterministic estimate of potential exposure relevance (never a "risk score"); the **Confidence Band** (Low / Medium / High / Requires Testing) is attached to every IRE and recommendation; the **Action Queue** is the ranked list of recommended changes ordered by **Recommendation Priority (RP)**; a **Swap** is a completed replacement or habit change; the **Household Progress Score (HPS)** is the household-level 0–100 progress/completeness metric; the **Scoring Rule Set** is the versioned, deterministic JSON rules powering the scoring engine; the **Evidence Ledger** is the curated, versioned database of scientific/regulatory sources — the only source of scientific claims shown to users; a **Follow-up Question** is a targeted question asked when material/usage cannot be determined visually.

| Feature | Rationale | Smallest acceptable version |
|---|---|---|
| Mocked end-to-end kitchen flow (scan → identify → confirm → score → plan) | The entire prototype exists to test comprehension and trust of this one flow. | Static React + Vite + Tailwind web app, deployed to a shareable link. "Scan" is a simulated Scan Session using pre-selected stock kitchen photos; Detected Objects appear with fake-but-plausible confidence values, clearly labeled "Simulated data." |
| Kitchen-scan script (capture choreography) | Tests whether people understand what to photograph ("open the cabinet," "show cookware," "show storage") before we build a camera. Feeds directly into beta capture UX. | Written script rendered as an in-flow walkthrough of 6–10 capture prompts with example photos. No camera integration. |
| 20-item mock catalog | Enough coverage to make a demo kitchen feel real; small enough to hand-craft carefully. | 20 common kitchen items (e.g., nonstick pan, plastic cutting board, plastic storage containers, kettle, sponges) with plausible-but-placeholder material data, each row flagged `mock: true`. Seeds the real catalog taxonomy — category IDs carry forward. |
| Scoring Rule Set v0 | The scoring math must be real even when the data is mocked — it is what advisors and testers react to. | Versioned JSON rule set implementing IRE = 100 × norm(E) × norm(F) × U × P, Confidence Band banding, and RP ranking exactly as specified in `EXPOSURE-SCORING-SYSTEM.md`, with unit tests. Placeholder weights explicitly labeled as unvalidated. |
| Confirm/correct interaction (mocked) | User control over identifications is a core trust behavior; we must observe whether people actually correct. | Tap-to-confirm / tap-to-correct on each Detected Object, converting it to an Inventory Item. Corrections update the mocked scores live. |
| Action Queue + budget selector (mocked) | "Which changes may matter most within my budget" is the product promise; testers must experience budget-aware re-ranking. | Ranked Action Queue of 5–8 actions driven by real RP math over mock data; a budget slider ($25/$50/$100) that visibly re-selects actions. |
| "Why flagged" explanation UI with four data classes | Trust hinges on explainability; also tests the Phase 0 exit criterion directly. | Per-item detail view showing the factors behind the IRE, the Confidence Band, and every statement tagged as one of **Evidence / Assumption / Estimate / Confirmed Lab Result** with distinct visual treatment. Evidence entries cite mock ledger rows labeled as placeholders. |
| Canonical disclaimer + uncertainty presentation | Safety boundary from day one; testers should never leave believing the camera measures contamination. | The fixed disclaimer rendered verbatim on the score screen and item detail: "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice." Unknown factors shown explicitly ("we don't know this yet"). |
| Brand system basics | Voice (calm, precise, empowering) must be tested with the flow, not bolted on later. | Logo/wordmark, one type scale, one color system, copy tone guide applied to all prototype screens. No brand website. |
| Walkthrough instrumentation | Phase 0 exit is measured, not felt. | A moderator script + note template covering the ≥70% restate-why test; optional minimal client-side event log (screen views, corrections made). No analytics vendor required in Phase 0. |

**Deliberately absent from the prototype:** accounts, camera access, real AI calls, backend, persistence beyond localStorage, mobile app, payments, sharing images. Each of these was cut because it adds build time without adding comprehension signal.

---

## 4. Required for Private Beta (Phases 1–2 — MVP Alpha + Private Beta)

**Goal:** 100–500 real households complete real Kitchen Scans of real, cluttered kitchens, and we measure scan completion, identification precision, explanation engagement, and Swap intent. This is where the five must-validate questions get their first real answers. (The deck's 500–2,000 testers is treated as a stretch ceiling; committed target is 100–500.)

| Feature | Rationale | Smallest acceptable version |
|---|---|---|
| Accounts & auth | Real household data requires real access control. | Supabase Auth, passwordless: email magic link/OTP plus Apple and Google sign-in (Sign in with Apple is an App Store expectation once any third-party sign-in ships). No teams, no roles, one login per household. |
| Household profile | Scoring needs household context (budget, goals); privacy design needs a clear data owner. | Single profile per account: US state (optional) — no street address and no ZIP code collected in Private Beta (data minimization; see `OPEN-QUESTIONS.md` PR-11), household size, primary goal, budget. Single-kitchen households only. |
| Lifestyle & habits questionnaire | Frequency of Use (F) and use-condition flags can't be inferred from photos alone. | ≤12 questions (hard cap — see tripwires §9), each mapped to a named scoring factor in `EXPOSURE-SCORING-SYSTEM.md`. Skippable; skipped answers lower Knowledge Completeness (K) visibly rather than blocking. |
| Photo-first Kitchen Scan capture | The cheapest credible test of scan willingness (must-validate question 1). | Guided photo capture in the Expo app following the Phase 0 script: 6–10 prompted shots, retake support, upload to private Supabase Storage over signed URLs. Offline-tolerant queueing can slip; a stable foreground upload cannot. |
| Guided video capture — **optional, not required** | Video is the deck's headline UX but is not required to validate anything photos can't. See cut line §8.1. | If (and only if) photo capture ships early and stable: client-side keyframe extraction, keyframes uploaded (never raw video server-side), video discarded after extraction. Otherwise slips to Public MVP without renegotiation. |
| AI identification behind backend proxy | Must-validate question 2 (≥80% precision on top-20 kitchen categories after user confirmation). | Frontier multimodal model (Claude) called from a Supabase Edge Function only — never from the client. Structured JSON output constrained to the catalog taxonomy via Zod validation; out-of-taxonomy results map to "unrecognized — ask user." Produces Detected Objects with Identification Confidence (IDC). |
| Confirm / correct / add / remove loop | User control is a non-negotiable principle and the mechanism that gets precision to 80%. | Per-object confirm (IDC → 1.0), correct (pick from catalog), remove, and manual add (user-added items get IDC 1.0). Every correction is stored for the admin review queue. |
| Follow-up Questions | Material Confidence (MC) from visual inference alone is weak; targeted questions are the cheap upgrade path. | 1–3 Follow-up Questions per flagged item where material/usage is undetermined (e.g., "Is the coating scratched or flaking?"). AI may choose which question to ask; the question bank itself is curated and expert-reviewed. Unanswered → Confidence Band capped per banding rules, shown honestly. |
| Scoring engine v1 (IRE, Confidence Band, RP) | The deterministic core of the product. | Scoring Rule Set v1 as versioned JSON: all ten factors from `EXPOSURE-SCORING-SYSTEM.md`, deterministic and unit-tested; every score reproducible from (rule set version, inputs). AI never computes scores. |
| Budget setting + budget-aware Action Queue | The product promise is budget-aware ("spend $50 where it matters most"). | User-set budget; RP ranking with greedy priority-per-dollar selection within budget, diversity guard (max 2 actions per category in top 5). Replacement Cost (C) shown as $ / $$ / $$$ buckets with USD estimates labeled as estimates. |
| "Why flagged" evidence view (real) | Must-validate question 5; also the trust behavior we measure (≥60% open an explanation). | Item detail backed by real Evidence Ledger rows: factor breakdown, Confidence Band, Evidence Strength (E) level in plain English, source citations with dates, four data classes distinguished, canonical disclaimer verbatim. Explanation text is templated and filled only from ledger retrievals — the LLM never generates citations or claims from memory. |
| Evidence Ledger v1 + review workflow (internal) | The only permitted source of scientific claims; advisor sign-off on it is a Phase 2 exit criterion. | Internal React admin on the same Postgres: ledger editor with draft → expert-reviewed → published states; every published row has source, date, reviewer, and version. No public surface. |
| Catalog v1 — top-20 kitchen categories | Precision target is defined over top-20 categories; catalog breadth beyond that is Phase 3 work. | **Placeholder assumption:** ~250 scored items covering the top-20 kitchen categories (bounded by advisor throughput, §2). Catalog editor in the internal admin. |
| Alternatives database v1 (affiliate-free) | Action Queue entries need a concrete, affordable next step; independence must be structural from the first row. | Curated alternatives per category (not per SKU where avoidable): what to switch to, why, cost bucket. No affiliate links, no checkout, no retailer integrations. Stored in tables with no read access from any commercial/affiliate data (none exists yet — keep it that way). |
| Swap tracking + HPS | Must-validate question 3 (≥35% save or start a Swap within 30 days). | Mark an action "saved" or "done" → recorded as a Swap; HPS = 100 × (addressed IRE-weighted total ÷ baseline IRE-weighted total), displayed with its Confidence Band and the fixed disclaimer, framed strictly as progress/completeness — never as a health-risk measurement. |
| Expert-reviewed claim templates | Every user-facing claim template requires expert review before beta users see it — Phase 2 exit criterion. | All user-visible claim/explanation templates versioned in the repo, each carrying reviewer + date metadata; release blocked on unreviewed templates. Banned-word lint (no "toxic," "poison," "dangerous," "contaminated" about a user's items, no "detected" for anything microscopic, no disease-prevention promises). |
| Deletion & export self-service | Privacy promise and Phase 2 exit criterion; also table stakes under CCPA/CPRA. | In-app "delete my account and data" (cascading, including storage objects) and "export my data" (JSON + images archive, emailed link). Verified by automated test, not by hand. |
| Privacy baseline | Home photos are the most sensitive thing we hold. | Postgres Row Level Security per household; private storage buckets with short-lived signed URLs; keyframes retained 90 days after confirmation then reduced to derived inventory data unless the user opts to keep photos; raw video never retained server-side; no customer content used for model training without explicit opt-in; secrets never in source control. Details in `SAFETY-PRIVACY-AND-COMPLIANCE.md`. |
| Identification-correction review queue (internal) | Corrections are the flywheel that improves prompts and catalog coverage. | Admin queue of user corrections; weekly founder/engineer triage; changes feed prompt and catalog updates. No automation. |
| Stripe waitlist deposits | Early, cheap willingness-to-pay signal (must-validate question 4) without building subscriptions. | One Stripe payment link for a refundable deposit on the paid tier waitlist. Deposit amount TBD (open question). No entitlement logic. |
| Analytics baseline | Phase 1–2 exit criteria are quantitative. | PostHog with privacy-respecting config: funnel events for scan start/completion, explanation opens, Swap saves; no session recordings of camera screens; no third-party ad SDKs. |

---

## 5. Required for Public MVP (Phase 3 — Public MVP)

**Goal:** open the doors, charge money, and prove retention + referral: 5–10% free→paid conversion, ≥35% month-2 subscriber retention, ≥0.25 invites per activated user.

| Feature | Rationale | Smallest acceptable version |
|---|---|---|
| Subscription — Household tier, $15/mo | The business model. Waitlist deposits convert here. | Stripe subscription (monthly only at launch), entitlement checks in RLS-backed tables, cancel/renew self-service, dunning via Stripe defaults. No annual plan, no promo-code engine beyond Stripe's built-in coupons. |
| Limited Free tier | Top of funnel and the referral engine; deck framing: limited scans, basic kitchen score, 3 starter actions, shareable score. | Free tier = 1 kitchen Scan Session, HPS + top-3 Action Queue entries, share image. Exact limits are placeholders pending pricing review (open question). Paywall on rescans, full Action Queue, and Swap tracking history. |
| Referral / share — score card share image | The growth loop ("my score went from 42 to 73") with zero marketplace risk. | Server-rendered share image: HPS, Confidence Band, top-3 completed Swaps, no kitchen photos, no personal data, disclaimer footer. One share sheet + referral link attribution in PostHog. |
| Rescan progress loop | Retention mechanic: scan → improve → rescan → share. Beta users tracked Swaps manually; Public MVP closes the loop with rescans. | Rescan flow that diffs the new Scan Session against the existing inventory, confirms Swaps, and recomputes HPS with a before/after view. No fancy visual diffing — item-list comparison is enough. |
| Catalog at 1,000+ scored items | Public traffic will surface long-tail items immediately; "unrecognized" everywhere kills trust. | 1,000+ scored catalog items, every E assignment expert-reviewed through the ledger workflow; "unrecognized — ask user" path remains for the tail. Requires advisor throughput scaling — this is the schedule risk of Phase 3, planned in `BUILD-ROADMAP.md`. |
| Support tooling | Paying strangers need help without a support hire. | In-app help center (static FAQ), contact form into a shared inbox, refund runbook, status page. No ticketing system, no chat widget. |
| Hardened privacy ops | Public launch multiplies privacy exposure; beta-grade manual processes won't hold. | Automated retention jobs (90-day keyframe reduction), deletion/export SLA (≤30 days, target ≤7), incident response runbook, access logging on storage and admin, pre-launch privacy review with counsel; zero unresolved critical privacy findings carried over from Phase 2. |
| Onboarding + paywall polish | Conversion is an exit criterion; first-session experience is the lever. | Tightened first-run flow (goal → scan → score in under 10 minutes), one paywall screen, empty/loading/error states audited across the app. |
| Reliability & unit-cost ops | Real traffic, real model bills. | Per-scan unit cost dashboard (target band $0.05–$0.15/scan, planning number), error alerting on Edge Functions, model-call timeout/retry policy, app-store release process (Expo EAS). |

---

## 6. Later Expansion (Phase 4+ — not before Phase 3 exit)

No "smallest acceptable version" is defined for this tier on purpose: defining one is how deferred features sneak into sprints.

| Feature | Why deferred | Earliest sensible trigger |
|---|---|---|
| Additional rooms (bathroom, laundry, bedroom, closet) | Each room needs its own capture script, catalog categories, evidence review, and Follow-up Question bank — a full content cycle per room. Kitchen must prove the loop first. | Phase 3 exit criteria met; advisor throughput supports a second catalog. |
| Barcode scanning | See cut line §8.2. Competes with incumbents' strength, misses our unbarcoded wedge, and adds product-database licensing. | Users demonstrably stall on packaged-goods identification, and MC gains justify the integration cost. |
| Receipt integrations | High privacy sensitivity (purchase history), parsing complexity, and no contribution to the five must-validate questions. | Exposure Graph work begins and users ask for passive inventory updates. |
| Water / air / product lab-testing partnerships (Pro/Testing tier, $49–$299+) | Fulfillment, partner QA, and result interpretation are a second business. "Requires Testing" Confidence Band creates the future hook honestly without fulfillment. | Recurring demand visible from "Requires Testing" items; a credible lab partner secured. |
| Family Mode (multi-profile households) | See cut line §8.3. Multi-profile data model, consent complexity, COPPA exposure, and adjacency to excluded pregnancy guidance. | Post-Phase 3, with counsel review; pregnancy-specific guidance stays excluded regardless. |
| Brand disclosure portal | Requires the commercial-separation architecture to be battle-tested and legally reviewed before any brand data enters the building. Brands can submit data but can never buy scores. | B2B interest + published independence policy + separated approval paths staffed. |
| B2B platform (employer wellness, retailer insights, anonymized market data) | Different buyer, different sales motion, heavy anonymization/aggregation obligations. | Consumer retention proven; data volume makes aggregate insights meaningful. |
| Knowledge Layer as a standalone content product | Valuable for SEO and trust, but a content operation is a separate headcount reality. | Post-Phase 3; can begin as ledger-backed public explainer pages. |
| SEO content engine (ledger-backed material/product explainer pages, e.g., "What is [product] made of, and when does it matter?") | Compounds only once the catalog and Evidence Ledger are large and reviewed; premature pages risk claim-quality failures. "Is [product] safe?" is a search-intent keyword target only — every on-page title and copy string is a claims surface and must pass the restricted-vocabulary rules in `SAFETY-PRIVACY-AND-COMPLIANCE.md` §1.7 (no "safe" as a health-outcome claim). | Catalog ≥1,000 items and claim-template review process proven. |
| Android/iOS parity extras (platform-specific polish, widgets, etc.) | Expo gives both platforms functionally; pixel-parity gold-plating burns weeks. **Assumption:** beta targets iOS-first with Android best-effort via Expo (open question). | Post-Phase 3, driven by platform-split metrics. |
| Guided-video-first capture + dedicated detection pipeline | Video-first UX and an in-house detection model only pay off at volume; frontier-model unit costs are acceptable until then. | Scan volume where per-scan model costs materially exceed the $0.05–$0.15 planning band, or precision plateaus below target. |
| Household challenges / family invites beyond simple referral | Multiplayer mechanics before single-player retention is proven is a classic failure mode. | Referral exit criterion (≥0.25 invites/activated user) met and stable. |
| Exposure Graph analytics (cross-household patterns) | The long-term connected dataset (products ↔ materials ↔ rooms ↔ usage ↔ evidence ↔ recommendations ↔ lab results ↔ outcomes) needs data volume that only Phases 1–3 generate. The schema is designed for it now (see `DATA-MODEL.md`); the analytics are built later. | Phase 4 kickoff per `BUILD-ROADMAP.md`. |

---

## 7. Explicitly Excluded for Now

These are not deferred — they are decisions. Re-opening any of them requires a founder decision documented here, and for the safety-adjacent rows, advisor and counsel review first.

| Feature | Why excluded | What would reopen it |
|---|---|---|
| Any hardware (sensors, test devices, accessories) | A hardware company inside a 3-person software company is how both die. Deck vision is served by lab *partnerships* (Later Expansion), not devices. | A separate funded initiative post-scale; not a product decision this team makes. |
| In-app marketplace / affiliate checkout | Structural commercial-separation risk: the moment revenue depends on which product is recommended, the scoring system's independence is compromised in fact or in appearance. Alternatives stay affiliate-free. | Only with a fully separated commercial architecture (no scoring-table read access, separate approval paths), a published independence policy, and advisor sign-off — realistically post-Phase 4. |
| Medical or pregnancy-specific guidance | Hard safety boundary: UNSEEN is a general-wellness decision-support tool, not a medical device; no diagnosis, no treatment, no disease-risk measurement. Pregnancy guidance invites exactly the claims we must never make. | Clinical/regulatory expertise and a deliberate FDA-boundary strategy — out of scope for the foreseeable product. |
| Social feed | Feeds reward fear-bait content, which violates brand voice (calm, precise, empowering) and invites third-party claims we can't review. | Nothing on the current horizon. |
| Gamified public leaderboards | Ranking households publicly turns a progress metric into a status competition and pressures users toward oversharing home data. HPS is personal progress, not a scoreboard. | Nothing on the current horizon. |
| International localization | Different languages, units, regulations (GDPR et al.), product markets, and evidence contexts. US/English/single-kitchen is the v1 assumption. | Post-Phase 4 with GDPR-readiness work already noted in `SAFETY-PRIVACY-AND-COMPLIANCE.md`. |
| Real-time air/water sensing claims | The camera identifies visible products and probable materials only. Never claim detection of microplastics, PFAS, VOCs, contamination, or microscopic particles — no phone sensor makes this true. | Never in this form. Higher-confidence measurement arrives only via validated lab partnerships (Later Expansion), clearly labeled as Confirmed Lab Results. |
| Open-ended AI chatbot ("ask anything about your kitchen") | Free-form chat bypasses the anti-hallucination architecture: templated explanations filled only from Evidence Ledger retrievals. An open chat surface would let the model make unreviewed claims. "The world does not need another chatbot." | Only if constrained-retrieval chat can be shown to never emit unreviewed claims — a research question, not a roadmap item. |
| Training models on customer content without opt-in | Privacy commitment; also a trust-brand cornerstone. | Explicit, granular, revocable user opt-in flow — and even then, opt-in only. |

---

## 8. Cut lines: the controversial calls, argued

### 8.1 Guided video is optional in beta; photo-first is required

The deck's signature UX is the 60-second guided video scan. We are shipping guided **photos** first and treating video as an optional beta add-on that slips without renegotiation. Reasons:

1. **Validation math.** Must-validate question 1 is "will people photograph/video their kitchens at ≥55% completion despite privacy hesitancy?" Photos answer it for a fraction of the build cost. Video adds production polish, not validation signal.
2. **Privacy surface.** Our retention rule is that raw video is never retained server-side; video therefore *requires* client-side keyframe extraction before anything ships — a meaningful engineering project (device performance variance, frame selection quality) sitting in front of the first user test.
3. **Identification quality.** 6–10 deliberate, prompted photos following the Phase 0 script likely beat blurry pan-shot keyframes for precision (assumption to verify in beta). Precision ≥80% on top-20 categories is a Phase 1 exit criterion; we should not handicap it with motion blur.
4. **Cost.** More keyframes per session pushes against the $0.05–$0.15/scan planning band.

The Kitchen Scan flow, capture script, and data model are built video-ready (a Scan Session ingests N images regardless of source), so adding video later is additive, not a rewrite.

### 8.2 Barcode scanning is deferred

Barcode scanning feels cheap ("it's one library") and tempting (Yuka proves the behavior). Deferred anyway:

1. **Wrong wedge.** Our differentiation is exactly the objects barcode scanners miss: cookware, cutting boards, storage containers, sponges, habits, heat. Leading with barcodes makes us a worse Yuka instead of the first UNSEEN.
2. **Hidden iceberg.** Useful barcode support means product-database licensing or scraping, SKU-level catalog entries, and brand-level evidence mapping — each a content and legal project, none needed to validate the five questions.
3. **The scoring system doesn't need it yet.** Barcode/product match sits above follow-up answers on the Material Confidence ladder, so it's a genuine future MC upgrade — which is why it's Later Expansion, not excluded.

### 8.3 Family Mode is deferred

1. **Data-model and consent complexity.** Multi-profile households mean per-person data, invitations, and shared-custody-of-data questions a 3-person team should not litigate pre-revenue.
2. **COPPA.** No child profiles with PII in v1 — child profiles are most of Family Mode's appeal, making a v1 Family Mode mostly hollow.
3. **Adjacency to excluded territory.** The deck's Family Mode includes pregnancy planning; medical/pregnancy-specific guidance is Explicitly Excluded for Now. Shipping Family Mode without its most-requested use case invites exactly the scope fight we're avoiding.
4. **Market assumption.** V1 is single-kitchen households; the household *is* the profile. Nothing in Phases 0–3 breaks when Family Mode arrives later.

### 8.4 Other cuts worth writing down

| Cut | Reasoning |
|---|---|
| No accounts in the prototype | Accounts add a week and zero comprehension signal. Walkthroughs are moderated; localStorage is enough. |
| Web prototype, not native | Static web deploy = shareable link, no app-store friction, hallway-testable same day. The Expo app starts in Phase 1. |
| 20 items in the prototype catalog, ~250 (placeholder) in beta | Expert review is the bottleneck (§2). A big unreviewed catalog is a liability, not an asset — every E assignment needs expert review before users see it. |
| Rescan progress loop is Public MVP, not beta | Beta measures Swap *intent* (save/start), which needs only manual Swap tracking. The rescan-verified loop is a retention mechanic, and retention is Phase 3's question. |
| Waitlist deposits in beta, subscriptions at Public MVP | A Stripe payment link tests willingness to pay for ~1% of the effort of entitlements, paywalls, and dunning. |
| Alternatives are category-level, curated, affiliate-free | SKU-level alternative reviews are a content treadmill; category-level guidance ("glass storage set, $–$$") answers "what's my affordable next step" without ranking brands we haven't reviewed — and keeps commercial separation trivially true because there is no commercial data at all. |

---

## 9. Scope creep tripwires

The expansions most likely to derail a 2–3 person team, ranked by seductiveness. When one comes up (it will), the response is written here in advance.

| # | Tripwire | Why it's tempting | Pre-committed answer |
|---|---|---|---|
| 1 | "Just add the bathroom — users are asking" | Feels like one more room; users genuinely will ask. | No new rooms before Phase 3 exit. Each room is a full catalog + evidence + script + review cycle (§6). Log demand in PostHog; use it to sequence Phase 4. |
| 2 | "Barcode scanning is one library" | Yuka-envy; demo appeal. | §8.2. Later Expansion. The library is 5% of the cost; the product database and SKU evidence mapping are the other 95%. |
| 3 | "Let users chat with the AI about their kitchen" | Cheap to prototype; users love chat. | Explicitly Excluded (§7). It bypasses the anti-hallucination architecture. The LLM explains from templates + ledger retrievals only. |
| 4 | "Add affiliate links — we're leaving money on the table" | Real revenue pressure pre-subscription. | Explicitly Excluded (§7). Commercial separation is structural, not aspirational. Waitlist deposits and the subscription are the revenue plan. |
| 5 | "The catalog needs thousands of items before beta" | Coverage anxiety; "unrecognized" feels embarrassing. | Beta needs top-20 category *precision*, not breadth. "Unrecognized — ask user" is a designed state, not a failure. 1,000+ items is a Phase 3 deliverable behind the ledger review workflow. |
| 6 | "Pregnancy mode would be our killer feature" | It genuinely would drive demand. | Explicitly Excluded (§7). Hard medical boundary. Not negotiable at this team size or any near-term one. |
| 7 | "One more questionnaire question" (×10) | Every factor wants more input data. | Hard cap: ≤12 questions. A new question must evict an old one and must map to a named scoring factor. Activation (≥55% scan completion) outranks marginal Knowledge Completeness. |
| 8 | "Let's train our own detection model" | Engineering pride; unit-cost anxiety. | Later Expansion trigger is cost- or precision-driven (§6). At beta volume the frontier model inside $0.05–$0.15/scan is fine. |
| 9 | "Polish the share loop into challenges/leaderboards" | Growth-hack energy. | Household challenges are Later Expansion; public leaderboards are Explicitly Excluded. Ship the score-card share image; measure invites/activated user first. |
| 10 | "Android and iOS must both be perfect at beta" | Completeness instinct. | Expo gives both functionally. Parity extras are Later Expansion; pick the primary platform from waitlist device data (open question). |

**The Default-No Test.** Any scope addition to the first three tiers must pass all four; failing any one sends it to Later Expansion or Explicitly Excluded:

1. **Validation:** Does it produce direct evidence for one of the five must-validate questions?
2. **Capacity:** Can ≤2 engineers build and test the smallest acceptable version in ≤2 weeks — and what existing item leaves the tier to make room (one-in, one-out)?
3. **Boundaries:** Does it leave every safety, privacy, and commercial-separation boundary untouched (no new claims surface, no new sensitive-data class, no commercial coupling)?
4. **Bottleneck:** Does it require zero additional expert-review throughput, or is that throughput explicitly bought and scheduled?

Founder sign-off is recorded as an edit to this file; disagreements and pending decisions go to `OPEN-QUESTIONS.md`.

---

## 10. Dependencies between tiers

What each tier hands to the next — and therefore what cannot be skipped:

```mermaid
graph TD
    subgraph P0 [Required for Prototype]
        A[Scoring Rule Set v0] --> B[Scoring engine v1]
        C[Kitchen-scan script] --> D[Photo-first capture UX]
        E[20-item mock catalog taxonomy] --> F[Catalog v1 top-20 categories]
        G[Why-flagged UI + 4 data classes] --> H[Evidence Ledger-backed explanations]
        I[Phase 0 exit: 70% restate-why] -->|go/no-go gate| P1init[Beta build starts]
    end
    subgraph P1 [Required for Private Beta]
        B --> J[Action Queue + budget selection]
        D --> K[Real Scan Sessions]
        K --> L[AI identification + confirm loop]
        L --> M[Correction review queue]
        F --> L
        H --> N[Expert-reviewed claim templates]
        J --> O[Swap tracking + HPS]
        P[Deletion/export + privacy baseline] --> Q[Hardened privacy ops]
        R[Stripe waitlist deposits] --> S[Subscription launch]
        T[Evidence Ledger v1 + review workflow] --> U[1,000+ item catalog scale-up]
        N -->|advisor sign-off gate| MVPinit[Public MVP launch]
        T -->|advisor sign-off gate| MVPinit
    end
    subgraph P3 [Required for Public MVP]
        O --> V[Rescan progress loop]
        V --> W[Score-card share image / referral]
        S --> X[Free tier + paywall]
    end
    subgraph P4 [Later Expansion]
        M --> Y[Dedicated detection pipeline]
        U --> Z[SEO / Knowledge Layer]
        O --> AA[More rooms, testing partnerships, Exposure Graph analytics]
    end
```

Key gating dependencies in words:

| Downstream item | Depends on | Consequence if skipped |
|---|---|---|
| Beta build start | Phase 0 exit (10+ walkthroughs, ≥70% restate-why, founder go/no-go) | We build a camera and backend for a flow people don't understand. |
| Scoring engine v1 | Rule Set v0's JSON shape and unit tests | Rewriting scoring mid-beta invalidates early score comparisons. |
| AI identification | Catalog taxonomy (from the mock catalog's category IDs) | Without a closed taxonomy, structured output can't be validated and hallucinated items reach users. |
| Public catalog scale-up (1,000+) | Evidence Ledger v1 review workflow + advisor throughput | Unreviewed E assignments at public scale = the exact overclaiming failure that kills health apps. |
| Subscription launch | Waitlist deposit signal + expert sign-off on templates/ledger + zero unresolved critical privacy findings | Charging the public before trust and privacy gates clear risks the brand permanently. |
| Rescan progress loop | Swap tracking data model from beta | Rescan diffing needs a stable inventory + Swap history to diff against. |
| Later rooms / Exposure Graph | Room-agnostic data model decisions made now (see `DATA-MODEL.md`) | Schema rework tax on every expansion. Designing for rooms ≠ building rooms. |

---

## Open questions

- **Beta catalog size vs. advisor throughput:** the ~250-item beta catalog and the 25–40 assessments/week advisor throughput are both placeholders — validate with the first scientific advisor and re-cut the Phase 3 1,000-item plan if throughput is materially lower.
- **Guided video in beta:** if keyframe extraction proves heavy, does video slip to Public MVP entirely, and does that weaken creator-led go-to-market enough to matter?
- **Free tier limits and waitlist deposit amount:** exact free-scan count, starter-action count, and deposit price are unset; they anchor pricing perception and need a deliberate decision before Phase 1 waitlist launch.
- **iOS-first vs. simultaneous Android at beta:** Expo supports both, but test-device coverage and camera QA effort differ; decide from waitlist device data.
- **Prototype link exposure:** should the Phase 0 shareable link be public or invite-gated, given it displays simulated household data and pre-review claim wording?
- **Tension to resolve with advisors:** the deck's "Exposure Score" language survives in early marketing sketches; all product surfaces must use IRE/HPS framing — confirm marketing assets are swept before creator launch.
- **SEO vocabulary tension (flagged, unresolved):** the Later Expansion SEO engine targets "is [product] safe?" search intent, but "safe/safer/safest" is restricted vocabulary per `SAFETY-PRIVACY-AND-COMPLIANCE.md` §1.7 — on-page titles and copy must use relevance framing and pass the claim-template lint; `BUILD-ROADMAP.md`'s Phase 2/3 SEO prep carries the same tension until resolved with advisors.
