# Safety, Privacy, and Compliance

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `PRODUCT-REQUIREMENTS-DOCUMENT.md`, `MVP-SCOPE.md`, `USER-FLOWS.md`, `DATA-MODEL.md`, `TECHNICAL-ARCHITECTURE.md`, `EXPOSURE-SCORING-SYSTEM.md`, `BUILD-ROADMAP.md`, `OPEN-QUESTIONS.md`, `COMPETITIVE-MOAT.md`

This is the guardrails document for UNSEEN. Trust is the product: a Personal Exposure OS survives only if it never overclaims, never frightens, and never leaks. Everything below is written as **testable rules** — things a CI check, a release checklist, or an advisor review can verify — not aspirations. Where a rule is enforced by schema or code elsewhere, the enforcing document is cited. All costs, retention windows, and SLAs invented for planning are labeled **assumption** and require counsel or advisor confirmation where noted.

Scope note: US market, English, single-kitchen households (v1 assumption per `MVP-SCOPE.md`). This document governs product copy, marketing copy, the mobile app, the web prototype, the marketing site, share cards, and creator briefs we author. It does not attempt to govern what independent users say about us.

---

## 1. Claims policy

UNSEEN estimates **potential exposure relevance**. It never measures contamination, never detects anything microscopic, and never talks about disease. The five non-negotiable claim rules below (CP-1 through CP-5), plus the provenance rule (CP-6), apply to *every* user-facing string: app copy, push notifications, emails, share cards, App Store listings, SEO pages, ads, and creator briefs.

**Enforcement (all phases):**
1. Every scientific or evidence-bearing sentence shown to users comes from a **versioned claim template** filled only from Evidence Ledger retrievals (anti-hallucination architecture, `TECHNICAL-ARCHITECTURE.md`). Free-form LLM prose never carries a scientific claim.
2. A **banned-vocabulary lint** runs in CI over all copy string files and claim templates (list in §1.7). A banned term fails the build; a restricted term fails unless the string is on the reviewed-exceptions allowlist.
3. All claim templates require expert review before Private Beta exit (§7).
4. Marketing/creator materials go through the same lint plus founder sign-off until a dedicated reviewer exists (**assumption**: founder is claim-reviewer of last resort through Phase 3).

### 1.1 CP-1 — No detection claims

> **Rule:** Never state or imply that the camera, the app, or "AI" detects microplastics, PFAS, VOCs, chemical contamination, or any microscopic particle or substance. The camera identifies **visible products and probable materials only**. The word "detect" (any form) is banned for anything not visible to the naked eye.

**Testable form:** no user-facing string may combine a detection verb (detect/found/discovered/identified/measured/picked up) with a substance-class noun (microplastics, PFAS, BPA, phthalates, VOCs, lead, chemicals, particles, contamination) where the object is not a visible item.

| | Example copy |
|---|---|
| **DON'T** | "Our AI detected microplastics in your kitchen." |
| **DON'T** | "We found PFAS in your frying pan." |
| **DON'T** | "Scan complete — 4 sources of chemical contamination identified." |
| **DO** | "We identified 3 plastic food-storage containers and 1 non-stick pan. Tap each to see the evidence on why these materials may matter." |
| **DO** | "This looks like a non-stick pan with visible coating wear (Material confidence: Medium). Published regulatory reviews of PFAS-based coatings are part of why this item ranks high — see the evidence." |
| **DO** | "A camera can't see chemicals. UNSEEN identifies visible products and probable materials, then applies published evidence about those materials." |

### 1.2 CP-2 — No diagnosis or treatment

> **Rule:** UNSEEN never diagnoses, treats, mitigates, or prevents any disease or medical condition, never interprets symptoms, and never gives medical advice. Users who ask health questions are pointed to qualified professionals.

**Testable form:** no user-facing string may name a disease or medical condition as an outcome of using UNSEEN or completing a Swap. Disease names may appear **only** inside Evidence Ledger source descriptions ("this cohort study examined X") — never in recommendations, scores, notifications, or marketing.

| | Example copy |
|---|---|
| **DON'T** | "Frequent heating of plastic containers can cause hormone problems — replace them to protect your family's health." |
| **DON'T** | "Symptoms like headaches? Your kitchen might be why." |
| **DO** | "You told us you microwave food in these containers daily. Heating increases the potential for material transfer to food — that's why frequency and heat raise this item's relevance estimate." |
| **DO** | "UNSEEN is not medical advice. If you have health concerns, talk to a qualified professional." |

### 1.3 CP-3 — HPS is progress, never disease risk

> **Rule:** The Household Progress Score (HPS) is a **progress/completeness metric**: "how much of your identified, addressable exposure relevance you have addressed." It is never framed as a measurement of health, disease risk, safety, or bodily contamination. The same applies to the Item Relevance Estimate (IRE): it is a relevance estimate, never a "risk score" or "danger score."

**Testable form:** HPS and IRE strings may not contain "risk," "safe/safer/safety," "health/healthy/healthier," "protected," or any disease word. HPS is always displayed with its Confidence Band and the canonical disclaimer (§1.5).

| | Example copy |
|---|---|
| **DON'T** | "Your Household Progress Score is 58 — your family is 58% safer." |
| **DON'T** | "Kitchen risk score: 42/100." |
| **DO** | "Your Household Progress Score is 58 — you've addressed 58% of the identified, addressable exposure relevance in your kitchen. Confidence: Medium." |
| **DO** | "Relevance estimate: 68/100 — Estimate. This reflects evidence strength, how often you use this item, and how you use it. It is not a measurement of harm." |

### 1.4 CP-4 — No guaranteed-outcome claims

> **Rule:** Never claim or imply that replacing an item, completing the Action Queue, or reaching any HPS guarantees, delivers, or is likely to deliver a health outcome. Swaps address *estimated exposure relevance*, full stop.

| | Example copy |
|---|---|
| **DON'T** | "Complete these 3 swaps and eliminate your microplastic exposure." |
| **DON'T** | "Switching to glass storage reduces your cancer risk." |
| **DO** | "Swapping to glass storage addresses your #1-ranked item. Estimated cost: $25 ($). It removes this item's contribution to your kitchen's estimated exposure relevance." |
| **DO** | "These three changes address the largest share of your estimated, addressable relevance for the least money. What that means for any individual's health is not something UNSEEN — or anyone — can measure from a scan." |

### 1.5 CP-5 — No fear-based exaggeration

> **Rule:** Brand voice is calm, precise, empowering — never paranoid, never fear-based. No alarmist framing, no urgency theater, no "hidden dangers in your home" hooks, no shock counts. The product answer to anxiety is *ranking the next best action*, not amplifying the anxiety.

**Testable form:** fear vocabulary is banned (§1.7); notifications and results screens never lead with counts of "problems"; every flagged item is paired with its evidence link and at least one affordable next step; copy review rejects any string whose emotional effect is alarm rather than orientation.

| | Example copy |
|---|---|
| **DON'T** | "⚠️ ALERT: 12 dangerous items found in your kitchen!" |
| **DON'T** | "You won't believe what's hiding in your cabinets." |
| **DO** | "Scan complete. We identified 24 items; 3 are likely worth addressing first. Here's why, and what each would cost." |
| **DO** | "Most items in your kitchen are low relevance. Focus on these three — the rest can wait." |

Marketing note: the pitch deck's creator hook ("Here is what shocked me") is creator-voice illustration, not approved UNSEEN copy. Creator briefs we author must carry this claims policy; UNSEEN-supplied captions, scripts, and share cards never use fear language (§3.2 covers the FTC endorsement side).

### 1.6 CP-6 — Every claim traces to the Evidence Ledger

> **Rule:** No user-visible scientific statement exists without a traceable Evidence Ledger row ID. The LLM explains; the Evidence Ledger decides. Citations are never generated from model memory. Fabricating a reference, ingredient, material, certification, or lab result is a fire-the-code-path offense: the release is blocked until the path that produced it is removed.

**Testable form:** claim-template rendering fails closed — a template that cannot resolve its ledger references renders the evidence-limitation fallback ("We don't have reviewed evidence for this yet"), never a model-generated substitute. Zod-validated structured outputs reject out-of-catalog products and materials (`TECHNICAL-ARCHITECTURE.md`).

### 1.7 Banned and restricted vocabulary

Per canon, in all user-facing copy:

| Term | Status | Rule |
|---|---|---|
| "toxic," "toxin," "poison(ous)" | **Banned** | Never, in any user-facing context. |
| "dangerous," "danger" | **Banned** | Never as a description of the user's items or home. |
| "contaminated," "contamination" | **Banned as a claim about the user's items** | Allowed only in the disclaimer's negation ("does not measure contamination") and in ledger source descriptions of studies. |
| "detect(ed/s/ion)" | **Banned for anything microscopic** | Allowed only for visible-object identification, and even there prefer "identify." |
| Disease-prevention promises (any phrasing) | **Banned** | Includes "prevents," "protects against," "lowers your risk of" + any condition. |
| "risk score," "danger score" | **Banned** | The metric is the Item Relevance Estimate (IRE). |
| "safe," "safer," "safest" | **Restricted** | Never as a health claim about outcomes. Allowed only in narrowly reviewed comparative-material templates (e.g., quoting a regulator's own designation), each on the exceptions allowlist. |
| "risk" (noun) | **Restricted** | Not used to describe the user's items or scores. Permitted in regulatory-quote templates and legal documents. |
| Disease/condition names | **Restricted** | Only inside Evidence Ledger source descriptions; never in scores, recommendations, notifications, or marketing. |
| "shocking," "alarming," "hidden dangers," "silent threat," "lurking" | **Banned** | Fear framing (CP-5). |
| "clean," "non-toxic," "chemical-free" | **Banned** | Unfalsifiable wellness-marketing terms; we don't certify products. |

The lint list is a source-controlled file; additions require the same review as claim templates. The allowlist of reviewed exceptions is versioned alongside it.

### 1.8 The canonical disclaimer — verbatim text and required placements

The disclaimer is a single source-controlled string constant. Paraphrased near-copies are lint failures — the exact text, everywhere:

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

Required placements (aligned with `USER-FLOWS.md` §1.4):

| # | Surface | Notes |
|---|---|---|
| 1 | Onboarding privacy-commitments screen | Shown before first scan; acknowledgment recorded with timestamp + policy version (`DATA-MODEL.md` ConsentRecord) |
| 2 | First Scan Session results screen | Above the fold or one scroll below the Inventory summary |
| 3 | Every item detail / "Why was this flagged?" screen | Fixed final section |
| 4 | Every render of the HPS (Progress screen, rescan results) | Adjacent to score + Confidence Band |
| 5 | Share card footer | Verbatim, legible at rendered size |
| 6 | App Store / Google Play listing description | Final paragraph |
| 7 | Marketing site footer + every SEO/Knowledge page | Site-wide component |
| 8 | Data-export archive | In the export README |
| 9 | Terms of Service and Privacy Policy | Quoted in the product-description section |
| 10 | Any email or push digest containing scores or recommendations | Footer (Phase 3+) |

---

## 2. Uncertainty and evidence presentation standards

Honest uncertainty is a feature, not a hedge. These are display **requirements**, enforced by the shared UI components (`USER-FLOWS.md` §8) and by the `data_class` enum in the schema (`DATA-MODEL.md` §6).

### 2.1 The four data classes

Every fact shown to a user carries exactly one of four classes, distinguished visually (chip: icon + text label — never color alone, per accessibility rules) and structurally (enum on the row that stores it):

| Class | Definition | Example | Display rule |
|---|---|---|---|
| **Evidence** | A statement traceable to a published scientific/regulatory source in the Evidence Ledger, with its E-level (E0–E4) and review date | "FDA and EPA have taken regulatory action on several PFAS compounds used in coatings (E3, reviewed 2026-05)" | Always shows E-level in plain language + source link + "last reviewed" date |
| **Assumption** | A default we applied because the user hasn't told us otherwise | "We assumed you use this pan a few times a week (you can correct this)" | Always paired with the one-tap correction path (Follow-up Question or item edit) |
| **Estimate** | A deterministic computed value from the Scoring Rule Set (IRE, RP, HPS, cost estimates) | "Relevance estimate: 68/100 — Estimate" | Always labeled "Estimate," always accompanied by its Confidence Band |
| **Confirmed Lab Result** | A validated laboratory measurement from a testing partner (Later Expansion) | "Water test result: [analyte] at [value] — Confirmed Lab Result, [lab], [date]" | Only class permitted to use measurement language; never available in v1, and copy must not promise it for beta |

Class-mixing is prohibited: an Estimate never borrows Evidence's authority ("studies show your score…"), and Assumptions are never silently absorbed into Estimates — the item detail screen lists which inputs were assumed.

### 2.2 Confidence Band display rules

The Confidence Band (Low / Medium / High / Requires Testing) is attached to **every IRE and every recommendation**, no exceptions.

1. **Never orphan a score.** IRE, RP-ranked actions, and HPS never render without their band. A component that receives a score without a band must not render the score.
2. **Identical rendering everywhere.** One shared component: band label + icon, one-tap explainer describing what the band means and what would raise it.
3. **Capping rules are visible, not silent** (canon banding function over IDC, MC, DF, K): any unknown factor caps the band at Medium, and the explainer says which factor is unknown. Material unverifiable visually with no Follow-up Question answered → **Requires Testing**, with plain language on what lab testing would resolve — and an explicit note that testing partnerships are not yet available (Later Expansion; no promises).
4. **Bands never average away.** Aggregations (HPS, category rollups) display the band of the aggregate, computed by the banding function — never a visual smoothing that hides low-confidence inputs.
5. **Low confidence is respectful, not broken.** When most identifications are low confidence, the UI reframes toward correction ("your confirmations will do the heavy lifting"), and the Action Queue may rank "answer follow-ups" above purchases (deliberately anti-upsell, per `USER-FLOWS.md`).

### 2.3 Evidence-limitation display

Every "Why was this flagged?" screen follows a fixed three-part pattern:

1. **What we know** — Evidence-class statements with E-level, source, and review date (Data Freshness shown as "last reviewed").
2. **What we're assuming** — Assumption-class inputs (frequency, use conditions) with correction paths; Knowledge Completeness (K) unknowns listed explicitly ("We don't know this container's material — that's capping confidence at Medium").
3. **What would sharpen this** — the specific Follow-up Question, confirmation, or (future) test that would move the band.

E-levels are always translated: "E2 — limited animal or observational studies," never a bare number. Where the Evidence Ledger has no reviewed entry, the screen says so ("We don't have reviewed evidence for this yet") rather than filling the gap with model text (CP-6). Pathway weights (P) carry a "preliminary — pending expert review" label until the §7 gate clears (**the v0 values ingestion 1.0 / inhalation 0.8 / dermal 0.5 are placeholders, not validated science**).

---

## 3. Regulatory posture

Planning-level analysis by a non-lawyer founder-engineer. **Counsel review is a Phase 2 launch gate (§8).** Nothing here is legal advice; it is the posture we design to.

### 3.1 FDA — staying inside the general-wellness boundary

Reference: FDA guidance, *General Wellness: Policy for Low Risk Devices*. FDA does not regulate low-risk products with **general wellness intended uses** — those that (a) relate to maintaining or encouraging a general state of health or healthy activity without referencing diseases or conditions, and (b) present low risk to safety.

**Why UNSEEN qualifies (by design, not accident):**

- Intended use: helping households understand and organize everyday environmental choices — awareness and lifestyle prioritization. We take the *strict* branch of the test: **no disease references at all** in product claims (CP-2/CP-3), not even the "well-known association" carve-out the guidance permits.
- No measurement function: the app performs no biological or environmental measurement; it identifies visible objects (CP-1).
- Low risk: software only; no hardware (Explicitly Excluded for Now), no invasive anything, no treatment direction.
- Not Software as a Medical Device: no medical purpose in the intended use; not clinical decision support.

**Feature choices that would cross the line** (each is either Explicitly Excluded for Now or gated on regulatory counsel before any Later Expansion work):

| Would-cross feature | Why it crosses | Status |
|---|---|---|
| Pregnancy-, fertility-, or child-development-specific guidance | Condition-specific intended use | Explicitly Excluded for Now (canon); Family Mode (Later Expansion) must be scoped with counsel to stay wellness-only |
| Interpreting lab results against clinical/diagnostic thresholds | Diagnostic function | Testing partnerships (Later Expansion) must present Confirmed Lab Results with reference information from the accredited lab, not UNSEEN clinical interpretation |
| Symptom tracking correlated to exposures | Diagnosis-adjacent; disease reference | Not planned; would require full regulatory re-analysis |
| "Reduces your risk of [disease]" claims anywhere | Disease-mitigation claim → medical-device intended use (and an FTC problem) | Banned (CP-2, CP-4) |
| Real-time air/water sensing or contamination measurement claims | Measurement function + overclaim | Explicitly Excluded for Now (canon) |
| Marketing that cites disease outcomes, even via testimonials we solicit | Intended use is judged partly on promotional claims | Banned; creator briefs carry CP rules |

### 3.2 FTC — health-claims substantiation and adjacent duties

FTC Act §5 (deception/unfairness) plus the *Health Products Compliance Guidance* (2022) apply regardless of FDA status: health-adjacent claims require **competent and reliable scientific evidence**, and disclosure duties attach to endorsements and subscriptions.

| Claim type we will make | Substantiation duty | Our control |
|---|---|---|
| Descriptions of published evidence ("regulatory reviews of X exist") | Accurate representation of the cited source | Evidence Ledger provenance: every statement carries source + E-level + review date; expert review of E assignments (§7); no model-generated citations (CP-6) |
| Product-function claims ("identifies visible kitchen items") | Must reflect measured performance | No public precision/accuracy marketing numbers until measured on real cluttered-kitchen distributions (Phase 1 exit metric is internal, not ad copy); uncertainty always displayed |
| "Budget-aware plan" / prioritization claims | Truthful description of deterministic mechanics | RP formula is published in-app ("why this ranks here"); no efficacy implication |
| Claims we will NOT make | — | Health outcomes, disease risk reduction, contamination measurement, "safe/non-toxic" certifications (§1.7) |

Adjacent FTC obligations:

- **Endorsement Guides:** creator GTM (Phase 3) requires clear material-connection disclosures (#ad), no atypical-results implications, and creators may not make claims UNSEEN itself couldn't make. A one-page creator claims kit ships with every partnership (Phase 3 gate, §8).
- **ROSCA / Negative Option ("click-to-cancel"):** the $15/mo Household subscription needs clear pre-enrollment disclosure, express informed consent, and cancellation as easy as sign-up, in-app (Phase 3 gate).
- **Health Breach Notification Rule (HBNR):** post-2024 expansion, HBNR reaches consumer health apps that draw from multiple sources. Whether UNSEEN's exposure-relevance data is "PHR identifiable health information" is unsettled — **posture: assume covered** (notification duties folded into §4.8) and get a counsel determination in Phase 2. Related enforcement (GoodRx, Easy Healthcare) also makes one thing categorical: **no sharing of health-adjacent data with advertising platforms, ever** — enforced by having no third-party ad SDKs at all (`PRODUCT-REQUIREMENTS-DOCUMENT.md` NFR-1).
- **Dark patterns:** consent toggles default OFF, no confirm-shaming, deletion is self-service (§4.6).

### 3.3 State privacy laws

We likely sit **below** the applicability thresholds of most comprehensive state acts at beta scale (CCPA: $25M revenue or 100k consumers; VCDPA/CPA similar) — but we build to comply from Phase 2 anyway, because (a) thresholds arrive faster than refactors, and (b) one act probably applies regardless of size:

| Law | Posture |
|---|---|
| **CCPA/CPRA (California)** | Full rights support regardless of threshold: access/export (§4.6), deletion (§4.6), correction (item edit + profile edit), opt-out of sale/share (**we do not sell or share personal information** as defined — no ad-tech, no data sales; stated in the privacy policy), purpose limitation and data-minimization mapping (§4.1). Sensitive-PI handling: kitchen imagery treated at the strictest tier even though home photos aren't enumerated SPI. 45-day response window drives the §4.6 SLA. |
| **Washington My Health My Data Act (MHMDA)** | The sharp one: "consumer health data" is defined broadly, applies with **no revenue/volume threshold**, and includes a private right of action. Exposure-relevance inferences about a household plausibly qualify. Posture: treat household exposure data as MHMDA consumer health data — separate consent for collection beyond what's necessary for the requested service, no sharing without consent (we share with no one), geofencing provisions N/A. Counsel confirmation is a Phase 2 gate. Nevada's SB 370 analog gets the same treatment. |
| **VCDPA (VA), CPA (CO), CTDPA (CT), UCPA (UT), + the 2024–2026 wave (TX, OR, MT, etc.)** | Common-denominator compliance: rights portal (in-app + email), no targeted advertising, no profiling with legal/significant effects, data-protection assessment written once (Phase 2) and maintained. |
| **Universal opt-out signals (GPC)** | Honored on web properties. Trivial for us — nothing to opt out of — but the header must be respected and the policy must say so. |
| **State breach-notification laws (all 50)** | Folded into §4.8. |

### 3.4 COPPA

- Accounts are adults-only: Terms require account holders to be 18+ (**assumption**; 16+ with different mechanics is an alternative for counsel).
- **No child profiles with PII in v1** (canon): the household profile stores a size bucket and age-bracket flags at most — never children's names, birthdates, or photos of children as data subjects. Scan guidance tells users to keep people out of frame; frames with people can be flagged and excluded from processing (**assumption**: person-detection pre-filter at Phase 2 hardening — see Open questions in `TECHNICAL-ARCHITECTURE.md`).
- We do not direct the service to children and do not knowingly collect children's personal information → COPPA's operator obligations are not triggered. If a user self-identifies as under 13, the operational path is account deletion per `USER-FLOWS.md` §Edge cases.
- **Family Mode (Later Expansion)** re-opens this entirely: multi-profile households with child profiles require COPPA counsel, verifiable parental consent design, or a PII-free child-profile architecture before any build.

### 3.5 GDPR-readiness (later expansion note)

International localization is post-Phase 4 (`MVP-SCOPE.md`). Design choices already GDPR-shaped: minimization by schema, versioned consent records, self-service export (portability) and deletion (erasure), purpose limitation per data category (§4.1), processor DPAs (§5.4). Gaps to close before any EU launch, not before: legal-basis mapping per processing activity (the §4.1 table carries a forward-compatible column), EU representative + supervisory-authority determination, DPIA (home imagery processing almost certainly qualifies as requiring one), SCCs/adequacy review for US processors, and a DPO decision. No EU personal data is knowingly processed until then; the app is US-store-only at launch.

### 3.6 App Store and Google Play health-app policies

| Requirement | Our position |
|---|---|
| Apple 5.1.3 (Health): no health data for advertising; no false/misleading health claims | No ad use of any data (no ad SDKs); claims policy (§1) is stricter than Apple's bar |
| Apple: in-app account deletion required for apps with accounts | Shipped as the §4.6 self-service flow (Phase 2, before any App Store submission) |
| Apple privacy nutrition labels / Play Data safety form | Generated from the §4.1 data classification table — the table is the single source of truth so the labels can't drift from reality |
| Play Health apps declaration | Declared as wellness; claims policy excerpt included in review notes |
| Both stores: no medical-device functionality claims | CP-1/CP-2 compliance; the disclaimer appears in both listings (§1.8) |

Review-rejection risk is real for health-adjacent apps that overclaim; our claims policy is the mitigation. Store submission checklists live in the Phase 3 gate (§8).

---

## 4. Privacy architecture

Kitchen photos are photos of the inside of someone's home. We treat them — and everything derived from them — as the most sensitive asset we hold. Schema-level enforcement lives in `DATA-MODEL.md` (§7 RLS, §8 retention/deletion); infrastructure enforcement in `TECHNICAL-ARCHITECTURE.md` (§16). This section is the policy layer both implement.

### 4.1 Data classification table

Sensitivity tiers: **Critical** (breach = intimate exposure of a home/household), **High** (breach = sensitive behavioral/health-adjacent inference), **Medium** (breach = ordinary PII), **Low** (breach = minimal harm). "Legal basis" is the forward-compatible GDPR mapping (§3.5); the operative US rule is the **purpose** column — nothing is collected without a named consumer.

| Data category | Examples | Sensitivity | Purpose (named consumer) | Retention | Legal basis (fwd-mapping) |
|---|---|---|---|---|---|
| Auth identity | Email, magic-link/auth tokens | Medium | Account access, deletion/export identity verification | Life of account → deletion cascade | Contract |
| Household profile | State/region bucket (not address), household-size bucket, stated goals | Medium | Scoring context (P, A), plan personalization | Life of account | Contract |
| Questionnaire + habits | Frequency answers, heating/storage habits | High | Scoring factors F and U | Life of account | Contract |
| **Kitchen imagery (keyframes)** | Guided-capture keyframes, uploaded photos | **Critical** | Object identification only | **90 days after confirmation** (canon default) → derived inventory only, unless `photo_retention_extended` consent | Contract + consent for extension |
| Detected Objects / bounding refs | AI candidates, coordinates, IDC | High | Confirmation UX, accuracy audits | Follows media retention; coordinates may outlive imagery (useless without it, per `DATA-MODEL.md`) | Contract |
| Inventory Items + Follow-up answers | Confirmed items, materials, MC | High | Scoring, Action Queue | Life of account | Contract |
| Scores & snapshots | IRE, RP, HPS history | Medium | Product function, progress loop | Life of account | Contract |
| Swaps + budget | Completed changes, budget setting | Medium | RP budget selection, HPS | Life of account | Contract |
| Consent records | Versioned grants/revocations | Medium | Compliance proof | Life of account → cascade (deletion receipt + pseudonymized audit rows survive as legal proof) | Legal obligation |
| Payment data | Stripe customer ID only — **card data never touches our systems** | High | Subscription | Stripe-held per financial regulation (their retention; disclosed in deletion flow) | Contract / legal obligation |
| Analytics events | Pseudonymous IDs, enum/boolean/count properties only; IP discarded | Low–Medium | Product improvement, exit-criteria metrics | 12 months rolling (**assumption**); person-deletion on account deletion | Legitimate interest (fwd) |
| Support communications | Emails, verification exchanges | Medium | Support | 2 years (**assumption**) | Legitimate interest (fwd) |
| Lab results (Later Expansion) | Water/dust test results | **Critical** | Confirmed Lab Result data class | Policy set with partner + counsel before launch | Consent |
| Audit log (`ops.audit_log`) | Privacy-relevant events, admin actions | Medium | Security, compliance | 2 years (**assumption**); actor pseudonymized after account deletion | Legal obligation |

**Explicitly not collected, v1:** full street address; precise geolocation; names/birthdates of children; contacts; advertising identifiers; biometric data; medical records or symptoms; raw video server-side (§4.7); background location; microphone audio (capture prompts are visual/text).

### 4.2 Minimization commitments

1. **Named-consumer rule:** every field collected maps to a named scoring factor, feature requirement, or legal obligation (the table above is exhaustive; adding a row requires updating this doc + the store privacy labels).
2. **Bucket, don't identify:** region not address; size bucket not roster; age brackets not birthdates (`DATA-MODEL.md` §"privacy by schema").
3. **Degrade over time:** imagery reduces to derived inventory on schedule (§4.7); the durable asset is the confirmed inventory and the de-identified Exposure Graph, not photos.
4. **EXIF/GPS stripped client-side** before any upload.
5. **Analytics carries no content:** no media, no free text, no PII in event payloads; no session recordings of camera screens, ever.
6. **AI calls carry the minimum:** the identification pipeline receives keyframes and catalog taxonomy — never name, email, or address; the explanation pipeline receives item/ledger context, not household identity (`TECHNICAL-ARCHITECTURE.md` AI proxy).

### 4.3 Private-by-default storage

- All media lives in **private buckets**; object paths are household-prefixed and storage policies check household membership (`DATA-MODEL.md` §7).
- **No public URLs exist.** Access is exclusively via short-lived signed URLs minted server-side. An automated test asserts no public bucket and attempts unauthorized object access in CI (Phase 1 gate, §8).
- Share cards contain no photos by default and are generated server-side from score data only (`USER-FLOWS.md`).
- No production data in development or staging environments; synthetic fixtures only.

### 4.4 Consent model

Consent is granular, versioned, append-only (`DATA-MODEL.md` ConsentRecord), and every toggle defaults OFF. Consent is never bundled: declining any optional consent leaves the core product fully functional.

| Consent | Default | Grants | Revocation effect |
|---|---|---|---|
| ToS + Privacy acknowledgment (incl. disclaimer) | Required to proceed | Core service | Account closure path |
| **Model-training use of customer content** | **OFF** | Explicit opt-in before ANY customer content (imagery, corrections, text) is used to train or fine-tune any model, ours or a vendor's | Immediate stop for future use; prior de-identified training artifacts disclosed honestly in policy (**counsel input needed on retroactivity language**) |
| Photo retention beyond 90 days (`photo_retention_extended`) | OFF | Keeps keyframes past the default window | Assets fall back into the routine retention purge |
| De-identified research aggregates (`anonymized_research_aggregates`) | OFF | Household's de-identified buckets may enter aggregate analyses (Exposure Graph statistics) | Future aggregates exclude the household; existing aggregates contain no household identifiers by construction |
| Marketing email | OFF | Non-transactional email | Immediate unsubscribe |

The vendor dimension of training consent: our AI subprocessor terms must contractually prohibit training on our API traffic (§5.4). User opt-in governs *our* use; vendor terms must independently guarantee *their* non-use.

### 4.5 Model-training boundary (restated as a testable rule)

> No customer content — images, video, corrections, questionnaire answers, free text — is used to train or fine-tune any model without the explicit, default-OFF, separately-recorded opt-in above. Aggregate, de-identified statistics used to improve *rules* (e.g., which Follow-up Questions resolve unknowns fastest) are permitted under the research-aggregates consent, and never contain imagery.

### 4.6 Deletion and export flows

Both are **self-service, in-app, Phase 2 requirements** (canon). Mechanics: `DATA-MODEL.md` §8 (FK-driven cascade, `ops.deletion_requests` lifecycle, completion receipt); UX: `USER-FLOWS.md` §Deletion/Export. Policy layer:

**Deletion SLA (reconciled across the doc suite — see Open questions):**

| Step | Timing | Note |
|---|---|---|
| Request acknowledged; account inaccessible (soft-delete) | Immediate | `deleted_at` stamped; sessions revoked |
| Recovery grace period | 14 days (**assumption**, per `DATA-MODEL.md`; supersedes the PRD's 30-day placeholder) | Re-auth within window cancels the request |
| Hard-delete cascade executes | Day 14 | One household delete → FK cascade wipes all `app.*` rows; storage objects purged; Supabase auth users deleted; PostHog person-deletion API called |
| Verification | Day 14 | Automated query proves zero residual household rows; counts written to the completion receipt |
| Backups age out | ≤35 additional days (**assumption**, PITR window per `TECHNICAL-ARCHITECTURE.md`) | Worst-case full erasure ≤49 days from request — inside CCPA's 45-day *response* window (the response confirms deletion from live systems; backup lag is disclosed per CCPA regs' archive allowance). Counsel confirms. |

**What survives (disclosed in plain language before the user confirms):** the deletion-request row with its completion receipt (counts, no content — our legal proof of erasure), pseudonymized audit-log rows for privacy-relevant events, Stripe payment records held by Stripe under financial regulation, and any previously-derived de-identified aggregates (no household identifiers by construction). Nothing else.

**Scoped deletion** is offered, not just nuclear: delete one Scan Session's media + detections while keeping confirmed inventory, or purge all media now (`DATA-MODEL.md` scopes) — because "I want the photos gone" is the most common real request.

**Export:** self-service archive of all household-scoped rows (JSON) plus signed URLs for still-retained media, with a README explaining each file and carrying the disclaimer. Fulfillment target: link within 24 hours, typically minutes (**assumption**). Identity verification: active authenticated session; for users who lost email access, a support-mediated verification path — documented here as: support verifies control of the original email OR two account-knowledge factors (registered region + last-4 of payment method via Stripe, never full card data), founder-approved until a support role exists (**assumption**; formalize in Phase 3 support tooling).

### 4.7 Raw-video non-retention policy

> Raw video is never retained server-side. The client extracts keyframes on-device from guided capture; only keyframes upload. The raw video never leaves the device through our pipeline — enforced in the client and validated by upload type checks; a server-side upload validator rejects video MIME types on the media bucket.

Keyframes then follow the 90-day-after-confirmation reduction (canon): nightly job purges expired assets, leaving derived inventory data. This is both a privacy commitment and a breach-surface reduction: at any moment we hold the minimum imagery the product needs.

### 4.8 Breach and incident response outline

Full runbook is a Phase 2 deliverable; the skeleton:

**Severity classes:**

| Class | Definition | Example |
|---|---|---|
| SEV-1 | Confirmed unauthorized access to Critical-tier data (imagery, lab results) or credentials | Signed-URL scope bug exposing another household's photos |
| SEV-2 | Confirmed unauthorized access to High/Medium PII, or vulnerability with plausible exploitation | RLS policy gap found exploited |
| SEV-3 | Vulnerability found before exploitation; vendor incident with possible exposure | Subprocessor breach notice |

**Response steps:** (1) Contain — revoke keys/URLs, disable affected path, preserve forensics; (2) Assess within 24h — scope, households affected, data classes; (3) Engage counsel for notification determination; (4) Notify — affected users without unreasonable delay (internal target ≤72h from confirmation for SEV-1, **assumption**, stricter than most statutes); regulators per state breach laws' clocks; FTC + individuals within 60 days if HBNR applies (§3.2); state AGs where thresholds trigger; (5) Post-incident review written within 7 days, remediation tracked in the audit log.

**Preparation gates:** incident contact + on-call defined at Phase 1; tabletop drill of a SEV-1 (kitchen-imagery exposure scenario) before Phase 2 exit; runbook reviewed annually.

---

## 5. Security controls

Implementation detail lives in `TECHNICAL-ARCHITECTURE.md` §16; this is the control inventory and its gates.

| Control | Requirement | Verification |
|---|---|---|
| Encryption in transit | TLS 1.2+ on every hop, including internal service calls and webhook endpoints | Config review + automated TLS scan (Phase 1) |
| Encryption at rest | AES-256 via Supabase/underlying cloud, platform-managed keys through beta (**assumption**; customer-managed keys revisited at Phase 3 hardening) | Vendor attestation + Phase 2 privacy review |
| Row Level Security | RLS on every household-scoped table; `ops.*`/`ledger.*` have no client policies; storage policies check household prefix | **Automated RLS test suite from Phase 1**: cross-household read/write attempts must fail; runs in CI on every migration |
| Secrets management | No secrets, tokens, keys, or credentials in source control — ever. Secrets live in Supabase/EAS secret stores; server-side only; rotation on any suspected exposure and on team offboarding | Secret-scanning in CI + repo history scan (Phase 1); rotation drill (Phase 2) |
| Access control | Least-privilege Postgres roles per service (scoring, ai-proxy, export, deletion); service-role key confined to Edge Functions; admin access requires TOTP MFA; production access limited to named individuals | Role-grant audit query (same mechanism as §6); access review each phase |
| Audit logging | Append-only `ops.audit_log` for all ledger mutations, admin actions, rule-set publications, consent/deletion/export events | Log-completeness checks in the Phase 2 privacy review |
| Client hardening | Certificate pinning considered at Phase 3 (**assumption: not before**); no sensitive data in device logs; secure storage for tokens | Mobile security checklist at store submission |
| Dependency & supply chain | Automated dependency scanning; lockfiles committed; CI import-boundary check (commercial separation, `TECHNICAL-ARCHITECTURE.md` §15.4) | CI, continuous |
| **Pen test before public MVP** | Independent third-party penetration test covering app, API, storage, RLS, and signed-URL handling; all critical/high findings remediated and retested | **Hard Phase 3 entry gate (§8)**; budget placeholder $15–30k (**assumption**) |

### 5.4 Vendor / subprocessor discipline

Rules: (1) a subprocessor register is maintained in this repo and mirrored in the privacy policy; (2) **no production data flows to a vendor before a DPA is signed**; (3) AI vendors must contractually commit to no training on our API traffic and zero/minimal retention; (4) annual review of each vendor's posture; (5) additions require a founder-approved register update, which is a release-checklist item.

| Vendor | Role | Data touched | Required terms | Status |
|---|---|---|---|---|
| Supabase | Postgres, Auth, private Storage, Edge Functions | All household data | DPA; US region; SOC 2 | Pending signature — Phase 1 gate |
| Anthropic | Vision identification + explanation generation (via our proxy) | Keyframes (transient), item/ledger text; never name/email/address | DPA; no-training-on-API-inputs; zero-retention or minimal-retention tier (**assumption**: commercial API terms suffice; verify) | Pending — Phase 1 gate |
| Stripe | Payments (waitlist deposits → subscriptions) | Payment credentials (Stripe-held), email | Standard Stripe DPA; PCI-DSS is theirs — card data never touches us | Phase 1 (waitlist) |
| PostHog (US Cloud) | Product analytics | Pseudonymous IDs, enum-only events; IP discarded | DPA; person-deletion API in cascade | Phase 1 gate |
| Expo / EAS | Build + OTA updates | No user data | Standard terms | Phase 1 |
| Sentry | Crash reporting | Scrubbed reports — PII scrubbing on, no imagery | DPA | Phase 1 gate |
| Email delivery (Supabase built-in or Resend/Postmark — **TBD**) | Magic links, transactional email | Email addresses | DPA | Decide by Phase 1 |
| Static hosting (Vercel/Netlify — **TBD**) | Phase 0 prototype only | No user data (fully mocked) | Standard terms | Phase 0 |

---

## 6. Commercial independence

Canon rule: **brands can submit data but cannot buy scores.** The separation is structural — provable by inspection, not promised by policy.

### 6.1 Structural separation design

1. **Schema-level isolation:** scoring runs as a dedicated Postgres role with grants on `app` + `ledger` only and **no grant on `commerce`** (when that schema exists); commerce roles get no write grants on `ledger` and no grants on `app`. One SQL query proves it to an advisor or auditor (`DATA-MODEL.md` §7, `TECHNICAL-ARCHITECTURE.md` §"SQL auditability").
2. **CI enforcement:** an automated check asserts the grant matrix and the code-level import boundary (scoring modules cannot import commerce modules) on every merge — the separation cannot erode silently.
3. **No commercial fields in scoring inputs:** the Scoring Rule Set schema has no field where a brand relationship *could* be expressed; Alternatives data is affiliate-free by schema (no affiliate URLs, no commission fields in `catalog`/`ledger` — such fields may someday exist only in `commerce`, unreadable by scoring).
4. **Organizational separation:** while the team is tiny, separation is by role and approval path — the person negotiating any commercial relationship (founder, initially) cannot solo-approve ledger or rule-set changes; every E assignment and rule-set publication requires the §7 expert-review path with audit-log evidence. As the team grows, this hardens into separate teams with no shared reporting line below the CEO (**assumption**; revisit at first commercial hire).
5. **Ranking neutrality is testable:** RP depends only on (IRE, A, band_weight, C, user budget) — a property test asserts that adding/altering any commercial record leaves all RP outputs unchanged.

### 6.2 Published independence policy

A public page, launched with Phase 3 (§8), stating in plain language: how scoring works (deterministic, versioned, expert-reviewed); that no payment, partnership, or affiliate arrangement can affect any score or ranking; that Alternatives are affiliate-free in v1 and marketplace commissions, if ever introduced, will be disclosed per-item and provably isolated from scoring; how brands can submit data (§6.3); and how to report a suspected violation. The policy page links the current Scoring Rule Set version.

### 6.3 Brand data submission path (cannot touch scores)

The brand disclosure portal is **Later Expansion**, but the intake rule is set now so early ad-hoc submissions don't create precedent:

1. Brand submissions (material declarations, test reports, certifications) land in an **intake queue** in the admin tool — a holding area with zero connection to live scoring.
2. Submissions are treated as *candidate evidence*: an expert reviewer evaluates them under the same Evidence Ledger workflow as any other source (draft → expert-reviewed → published), with provenance labeled `brand-submitted` and shown to users as such.
3. A brand-submitted document can therefore *improve data quality* (e.g., resolving a material unknown, raising MC) but moves a score only through the same reviewed, versioned, audited path as any independent source — there is no expedited lane, no fee-for-review, and no channel from any commercial agreement into the queue's prioritization.
4. Every intake and disposition is audit-logged; the independence policy commits to this publicly.

---

## 7. Expert and human review gates

Canon: the model explains; the evidence engine decides; **experts review the evidence engine.** AI is never the final authority on identifications (users are) or on science (advisors are).

### 7.1 What must be expert-reviewed, and by when

| Artifact | Reviewer | Gate |
|---|---|---|
| Every Evidence Strength (E) assignment per material×pathway pair | Scientific advisor(s) | Advisor sign-off on Evidence Ledger v1 = **Phase 2 exit criterion**. Before advisors exist (Phase 1 alpha), entries are founder-authored from real published sources only (never fabricated — CP-6), and display a "Preliminary — pending independent expert review" label |
| Exposure Pathway Weights (P) | Scientific advisor(s) | **Before Private Beta (Phase 2 entry)** — canon: v0 placeholder values must not reach beta unreviewed |
| Use-Condition Modifiers (U) and category rules | Scientific advisor(s) | With the Scoring Rule Set version that carries them; first full review at Phase 2 |
| All user-facing claim templates | Scientific advisor(s) + founder | **Phase 2 exit criterion** (canon); share-card templates specifically before any share feature ships (Phase 3) |
| Scoring Rule Set — every version before release | Advisor approval once advisors exist; before that, founder approval with documented rationale | Every publication; rule-set diff viewer + fixture-set impact simulation must be reviewed before approval (`TECHNICAL-ARCHITECTURE.md` admin tools) |
| Privacy policy, ToS, deletion/consent language | Counsel | Phase 2 gate (§8) |
| Identification-correction patterns (systematic errors) | Founder/eng via review queue; escalation to advisors if a category's error pattern affects scoring validity | Continuous from Phase 1 |
| Anything with medical, scientific, legal, privacy, or security risk ambiguity | Human review before ship — the standing rule from `CLAUDE.md`; when in doubt, it queues | Continuous |

Advisor requirements: relevant credentials (environmental health, toxicology, or exposure science; **assumption**: 2–3 advisors by Phase 2 per the deck's ask), signed conflict-of-interest disclosure, no compensation contingent on review outcomes, named (with consent) in the independence policy.

### 7.2 Review workflow states

Core states per canon (`draft → expert-reviewed → published`), elaborated with a rejection loop and end-of-life:

| State | Meaning | Who transitions |
|---|---|---|
| `draft` | Authored, source-linked, not user-visible | Author (founder/eng/curator) |
| `changes_requested` | Reviewer returned it with required edits | Expert reviewer |
| `expert-reviewed` | Approved by a qualified reviewer; reviewer + date recorded | Expert reviewer |
| `published` | Live; user-visible; version-stamped; feeds Data Freshness (DF) from its review date | Admin, only from `expert-reviewed`; audit-logged |
| `deprecated` | Superseded or withdrawn; retained for provenance of historical scores | Admin; audit-logged |

Rules: nothing user-visible from any state except `published`; every transition is audit-logged with actor and timestamp; `published` entries carry review dates that drive DF decay, so stale science demotes itself; re-review is triggered by DF decay below threshold (**placeholder**: review older than 24 months flags for re-review — advisors to set the real cadence).

---

## 8. Launch-blocking checklist per roadmap phase

Each phase's list must be 100% complete before the phase's launch event (walkthroughs / invites / beta cohort / public availability). "Blocking" means exactly that. Phases per `BUILD-ROADMAP.md`.

### Phase 0 — Clickable Prototype (weeks 1–4) — before moderated walkthroughs

- [ ] All demo data visibly labeled as mocked/simulated (canon: no real AI required; nothing may *appear* real)
- [ ] Canonical disclaimer present verbatim in the demo flow (results, item detail, HPS screens)
- [ ] Banned-vocabulary lint running over prototype copy; zero violations
- [ ] No real user data collected by the prototype (fully mocked; static deploy; no accounts)
- [ ] Walkthrough participants consent to session recording (if recorded); recordings stored privately, deleted after analysis (**assumption**: 90 days)

### Phase 1 — MVP Alpha (weeks 5–13) — before first invited users

- [ ] RLS enabled on every household-scoped table; automated cross-household access test suite green in CI
- [ ] Private storage buckets only; automated no-public-URL + unauthorized-access test green
- [ ] EXIF/GPS stripping verified on real device uploads
- [ ] Raw-video non-retention enforced: client extracts keyframes; server rejects video uploads
- [ ] All AI calls behind the backend proxy; no model keys or direct model calls in the client build (build inspection)
- [ ] Secret scanning in CI + full repo-history scan clean; secrets in managed stores only
- [ ] Consent screens live: ToS/privacy acknowledgment recorded; model-training opt-in present and **default OFF**
- [ ] Preliminary-evidence labeling live ("pending independent expert review") on all E-derived displays
- [ ] Confidence Bands and the four data-class chips rendering on every score and claim
- [ ] Privacy policy + ToS v1 published (counsel-reviewed if feasible; **assumption**: full counsel pass may land in Phase 2)
- [ ] DPAs signed: Supabase, Anthropic, PostHog, Sentry; email vendor decided; register current
- [ ] Anthropic no-training / retention terms verified in writing
- [ ] Incident contact + on-call rotation (founders) defined; SEV classes adopted
- [ ] Stripe waitlist flow reviewed for clear disclosure (what the deposit is, refundability)

### Phase 2 — Private Beta (months 3–6) — before the 100–500-household cohort completes onboarding, and as exit gates

- [ ] Scientific advisors onboarded with signed conflict-of-interest disclosures
- [ ] **Pathway Weights (P) expert-reviewed before beta entry** (canon)
- [ ] Advisor sign-off: Evidence Ledger v1 + all user-facing claim templates (exit criterion)
- [ ] Deletion self-service shipped and verified end-to-end: cascade + storage purge + auth deletion + PostHog person-deletion + completion receipt with zero-residual verification query
- [ ] Export self-service shipped; archive contents verified against the §4.1 table
- [ ] 90-day retention-reduction job live and observed purging on schedule
- [ ] Counsel review complete: privacy policy, ToS, deletion SLA vs CCPA timing, MHMDA classification, HBNR applicability, COPPA posture (§3)
- [ ] Data-protection assessment written (state-law common denominator, §3.3)
- [ ] Audit logging verified across ledger mutations, consent, deletion, export, admin actions
- [ ] Breach runbook written; SEV-1 tabletop drill (kitchen-imagery exposure scenario) completed
- [ ] Secrets rotation drill completed
- [ ] **Zero unresolved critical privacy findings** (exit criterion, canon)

### Phase 3 — Public MVP (months 6–12) — before public availability

- [ ] **Independent penetration test complete; all critical/high findings remediated and retested** (hard gate)
- [ ] Independence policy page published; current Scoring Rule Set version linked
- [ ] Subscription flow ROSCA/click-to-cancel compliant: disclosure, express consent, in-app cancellation as easy as sign-up
- [ ] Share-card claim templates advisor-reviewed before share ships; disclaimer verbatim in card footer; no photos on cards by default
- [ ] App Store / Play submissions: privacy labels + Data safety form generated from §4.1 and verified against it; disclaimer in both listings; in-app account deletion demonstrated
- [ ] Creator claims kit finalized (CP rules + FTC endorsement disclosures); every paid creator signs it
- [ ] Privacy-rights request intake live (in-app + email) with response tracking against the 45-day clock; GPC honored on web
- [ ] Support tooling includes the identity-verification path (§4.6) and privacy-request workflows
- [ ] Commercial-separation CI checks (grants + import boundary) green and required on merge
- [ ] HBNR notification readiness folded into the runbook (if counsel determined applicability — else documented determination on file)

### Phase 4 — Expansion (months 12–24) — gate per feature, set at Phase 3 retro; standing minimums

- [ ] Testing partnerships: accredited labs only; results displayed as Confirmed Lab Results without UNSEEN clinical interpretation; partner data-handling terms + counsel review before launch
- [ ] Family Mode: COPPA counsel engagement **before design**, not after build
- [ ] Brand disclosure portal: §6.3 intake path implemented; separation audit (grants + neutrality property test) re-run and published
- [ ] Any international step: GDPR program per §3.5 before the first EU user
- [ ] Exposure Graph analytics: only over de-identified buckets under `anonymized_research_aggregates` consent (`DATA-MODEL.md`)

---

## Open questions

- **Deletion timing vs CCPA:** does the 14-day recovery grace + ≤35-day backup expiry (worst case ~49 days to full erasure) sit correctly within CCPA's 45-day response framework and its archive-system allowance — or should we shorten the grace period / disclose differently? (Absorbs `DATA-MODEL.md`'s open question; counsel, Phase 2.)
- **MHMDA classification:** are household exposure-relevance inferences "consumer health data" under Washington's My Health My Data Act (and Nevada's analog)? If yes, do our consent screens satisfy its distinct consent requirements, given the private right of action? (Counsel, before Phase 2 — beta cohort may include WA households.)
- **HBNR applicability:** formal determination needed on whether UNSEEN's data is "PHR identifiable health information" post-2024 rule expansion; posture assumes yes, but the answer changes notification mechanics. (Counsel, Phase 2.)
- **Creator-content boundary:** how far may creator content diverge in tone from the claims policy while under paid partnership ("what shocked me"-style hooks) before it becomes an UNSEEN claim under FTC endorsement principles? Need a bright-line rule in the creator kit. (Founder + counsel, before Phase 3 GTM.)
- **Training-consent retroactivity:** if a user opts in to model-training use and later revokes, what happens to already-trained artifacts, and what does the policy honestly promise? (Counsel + ML roadmap owner, before any training use at all.)
- **Cross-reference fix:** `TECHNICAL-ARCHITECTURE.md` cites "§12.4, SAFETY-PRIVACY-AND-COMPLIANCE.md" for the deletion cascade; the section here is §4.6 — sibling doc needs a one-line correction at next revision.
