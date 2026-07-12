# UNSEEN — User Flows

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: `PRODUCT-REQUIREMENTS-DOCUMENT.md`, `MVP-SCOPE.md`, `DATA-MODEL.md`, `TECHNICAL-ARCHITECTURE.md`, `EXPOSURE-SCORING-SYSTEM.md`, `SAFETY-PRIVACY-AND-COMPLIANCE.md`, `BUILD-ROADMAP.md`, `OPEN-QUESTIONS.md`

This document specifies the end-to-end user flows for the **Private Beta** product (Phase 2 target), step by step, including unhappy paths, edge cases, and per-screen empty/loading/error state requirements. Where the Phase 0 Clickable Prototype mocks a flow differently, each flow ends with a **Prototype (Phase 0) differences** note. Feature-tier placement follows `MVP-SCOPE.md` exactly; scoring math referenced here is owned by `EXPOSURE-SCORING-SYSTEM.md`; storage, retention, and consent mechanics are owned by `SAFETY-PRIVACY-AND-COMPLIANCE.md` and `TECHNICAL-ARCHITECTURE.md`.

---

## 1. How to read this document

### 1.1 Scope and tier tags

Flows are written for the Private Beta app (Expo + React Native, Supabase backend — see `TECHNICAL-ARCHITECTURE.md`). Individual steps carry tier tags where they differ from Private Beta scope:

- **[Prototype]** — Required for Prototype (Phase 0 clickable web demo; mocked data, no accounts, no real AI).
- **[Private Beta]** — Required for Private Beta (default; untagged steps are this tier).
- **[Public MVP]** — Required for Public MVP (included here because the flow is incomplete without it; not built in beta).
- Later Expansion and Explicitly Excluded items are named only to mark boundaries.

### 1.2 Glossary usage

Canon glossary terms are used exactly and introduced on first use: **Kitchen Scan** (the guided photo/video capture flow), **Scan Session** (one capture + identification + confirmation pass), **Detected Object** (a raw AI identification candidate before user confirmation), **Inventory Item** (a user-confirmed object in the household inventory), **Follow-up Question** (targeted question asked when material/usage cannot be determined visually), **Item Relevance Estimate (IRE)** (per-item 0–100 deterministic estimate of potential exposure relevance — never called a "risk score"), **Confidence Band** (Low / Medium / High / Requires Testing), **Action Queue** (ranked list of recommended changes), **Recommendation Priority (RP)** (deterministic rank of an action), **Swap** (a completed replacement or habit change), **Household Progress Score (HPS)** (household-level 0–100 progress/completeness metric — never a health-risk measurement), **Evidence Ledger** (the curated, versioned database of scientific/regulatory sources — the only source of scientific claims shown to users).

### 1.3 Data-class chips (global UI rule)

Everywhere a fact about an item is displayed, it carries one of four visually and structurally distinct data-class chips. These are non-negotiable and appear in the evidence view, item cards, follow-up summaries, and export files:

| Chip | Meaning | Example |
|---|---|---|
| **Evidence** | Backed by an Evidence Ledger row (source, date, Evidence Strength E0–E4) | "Heating worn nonstick coatings is a studied exposure pathway (E3)" |
| **Assumption** | A default the system applied because the user skipped or answered "Not sure" | "Assumed: used a few times per week" |
| **Estimate** | A deterministic model output (IRE, RP, HPS, cost estimates) | "IRE 68 — Estimate" |
| **Confirmed Lab Result** | A validated laboratory measurement (Later Expansion; the chip exists from day one, mostly unused in beta) | "Water report on file" |

Chips must be distinguishable without color alone (icon + label) for accessibility.

### 1.4 The disclaimer (verbatim, fixed placement)

Wherever this document says "the disclaimer," it means this exact text, rendered verbatim:

> "UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."

Required placements: onboarding (Flow 1, step 4), first results screen per Scan Session, the "Why was this flagged" evidence view, the HPS display, the share card, and the app's About/Settings screen.

### 1.5 Global copy rules

All copy in every flow follows the safety framing in `SAFETY-PRIVACY-AND-COMPLIANCE.md`: calm, precise, empowering; no fear language; banned words in user-facing copy: "toxic," "poison," "dangerous," "contaminated" (as a claim about the user's items), "detected" (for anything microscopic), and any disease-prevention promise. The camera identifies visible products and probable materials only. "Detected Object" is an internal/UI term for a visible object candidate — copy never says anything microscopic was detected.

### 1.6 Global screen-state requirements

Every screen in every flow must implement all four states. Section 12 gives the per-screen matrix; these are the universal patterns:

- **Loading:** skeleton placeholders (not spinners alone) for content areas; determinate progress where the backend reports it (upload, identification); every loading state has copy saying what is happening ("Identifying visible items…"), and any operation > 10 s offers "This is taking longer than usual" with a retry/back-off path after 30 s. Never block the whole app for a background operation.
- **Empty:** every list screen has a designed empty state with (a) one sentence of honest explanation, (b) the single most useful next action as a button, (c) no fake data.
- **Error:** human-readable message (no raw error codes as primary text), a retry action, and a "what you can do instead" path (e.g., photo upload when camera fails). Errors during capture never lose already-taken photos. All errors are logged with a support reference ID shown to the user.
- **Offline:** see §1.7.

### 1.7 Global offline model

- Capture (photos) and questionnaire answers work fully offline and queue locally on device.
- Upload, identification, scoring, Action Queue refresh, export, and deletion require connectivity; screens that need them show a persistent, dismissible offline banner ("You're offline — your photos are saved on this device and will upload when you're back online").
- Last-synced results (Inventory, scores, Action Queue) are cached read-only and clearly stamped "Last updated ".
- Queued-but-unuploaded photos are visible in the Scan screen with a badge; the queue retention window on device is 14 days before a reminder prompt (**assumption — placeholder**, see Open questions).

### 1.8 Accessibility baseline (all flows)

Dynamic type support; screen-reader labels on every interactive element and every Detected Object card; Confidence Bands and data-class chips encoded by icon + text, never color alone; capture voice prompts also shown as on-screen text captions; all timed capture prompts skippable/pausable; minimum touch targets 44 pt; questionnaire operable entirely by keyboard/switch control.

---

## 2. Journey overview

The Private Beta journey, end to end (the deck's retention loop — scan → improve → rescan → share → subscribe — with the beta boundary marked):

```mermaid
flowchart TD
    A["Flow 1: Onboarding + household profile + goals"] --> B["Flow 2: Lifestyle and habits questionnaire"]
    B --> C["Flow 3: Guided Kitchen Scan"]
    C --> D["Flow 4: Identification review - confirm, correct, add, remove"]
    D --> E["Flow 5: Follow-up Questions"]
    E --> F["Scoring engine runs - deterministic"]
    F --> G["Results: Inventory with IRE + Confidence Bands"]
    G --> H["Flow 6: Why was this flagged - evidence view"]
    G --> I["Flow 7: Budget + Action Queue"]
    I --> J["Flow 8: Swap tracking"]
    J --> K["Rescan progress loop - Public MVP"]
    K --> L["Progress sharing - Public MVP"]
    K --> C
    M["Flow 9: Export and deletion - always available from Settings"]
```

A first-time user should reach their first Action Queue in **under 15 minutes** (target: ~2 min onboarding, ~3 min questionnaire, ~3 min capture, ~4 min review + follow-ups, ~1 min processing). This budget is a design constraint, not a hope — every added question or step must justify its cost against the ≥55% first-scan completion exit criterion in `BUILD-ROADMAP.md`.

---

## 3. Flow 1 — Onboarding, private household profile, goal setting

**User outcome:** a signed-in user with a private household profile and 1–2 stated goals, who understands what UNSEEN does and does not do, in under 2 minutes.

### 3.1 Steps

1. **Welcome (unauthenticated).** Value proposition in three lines: scan your kitchen → see which changes may matter most → get a budget-aware plan. Tagline: "Know what you're living with." One primary button ("Get started"), one secondary ("I have an account").
2. **What UNSEEN is — and is not.** One screen, mandatory scroll-through, three plain statements: (a) the camera identifies visible products and probable materials — it cannot see chemicals or microscopic particles; (b) every AI identification is yours to confirm or correct; (c) we show evidence quality and uncertainty rather than hiding it. This screen exists because trust-by-honesty is the brand (deck slide 13) and it pre-frames the confirmation work in Flow 4.
3. **Account creation.** Supabase Auth: email magic link, Sign in with Apple, Sign in with Google. No password flow in beta (fewer states, fewer resets). Collect nothing but the auth identity at this step.
4. **Privacy commitments + disclaimer.** Screen listing: photos are private by default, never public URLs, never used for model training without explicit opt-in (a separate, default-OFF toggle presented here), deletion and export are self-service in Settings. The disclaimer (§1.4) is shown verbatim here. Single "I understand" acknowledgment (recorded with timestamp and policy version — see `DATA-MODEL.md`).
5. **Household profile creation.** Minimal by design (data minimization): household nickname (optional, defaults to "My kitchen"), household size (optional dropdown, "Prefer not to say" default), whether children live in the home (optional yes/no — used only to tailor copy emphasis, never for scoring in v1; **no child profiles, no child PII** per COPPA posture in `SAFETY-PRIVACY-AND-COMPLIANCE.md`). No street address, no ZIP code collected in Private Beta (see Open questions). One household per account in v1 (single-kitchen assumption per canon).
6. **Goal setting.** "What matters most to you right now?" — select up to 2:
   - Reduce plastics in food contact
   - Address worn nonstick and coated cookware
   - Improve my drinking-water setup
   - Balanced — show me what matters most overall (default if nothing selected)

   Goals personalize **presentation only**: grouping, copy emphasis, and which explanations lead. Goals never alter IRE, RP, or any deterministic score in v1 — the ranking math is goal-independent by design (see `EXPOSURE-SCORING-SYSTEM.md` and Open questions). The UI says so in one line: "Your goals shape how we present your plan — the scoring itself stays the same for everyone."
7. **Handoff.** "Next: a few questions about how your kitchen gets used (about 3 minutes)." → Flow 2.

### 3.2 Flowchart

```mermaid
flowchart TD
    A["Welcome"] --> B["What UNSEEN is and is not"]
    B --> C["Sign up: magic link / Apple / Google"]
    C -->|auth success| D["Privacy commitments + disclaimer + training opt-in default OFF"]
    C -->|auth failure| C2["Error state: retry, switch method, contact support"]
    C2 --> C
    D --> E["Household profile - all fields optional"]
    E --> F["Goal setting - up to 2, default Balanced"]
    F --> G["Handoff to questionnaire"]
```

### 3.3 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| Magic-link email never arrives | Resend after 30 s cooldown; offer Apple/Google instead; link expiry copy ("links work for 15 minutes") |
| Magic link opened on a different device | Standard Supabase OTP fallback: 6-digit code shown in email, enterable on the original device |
| User declines the training opt-in (expected majority) | No nagging, no re-prompt; toggle remains in Settings |
| User abandons mid-onboarding | Auth state persists; on return, resume at the first incomplete step (profile or goals), never restart |
| Offline during onboarding | Auth requires connectivity: show offline state with retry; the "what UNSEEN is/is not" screens are viewable offline |
| User under 13 self-identifies in support contact | Account deletion path per COPPA posture — handled operationally, see `SAFETY-PRIVACY-AND-COMPLIANCE.md` |

### 3.4 Screen states

Welcome/auth: loading (auth in flight, button-level spinner), error (auth failure with retry + method switch). Profile/goals: no empty state needed (forms); save failures retry silently once, then show inline error and keep local values.

### 3.5 Prototype (Phase 0) differences

No accounts, no auth, no profile persistence. The web prototype shows the same Welcome, is/is-not, and goal screens; goal selection is stored in memory/localStorage; the privacy screen is present (the trust framing is part of what Phase 0 walkthroughs test) but the opt-in toggle is decorative and labeled "demo."

---

## 4. Flow 2 — Lifestyle and habits questionnaire

**User outcome:** the scoring engine has household-level Frequency of Use (F) priors and Use-Condition Modifier (U) flags before any item exists, so first scores are meaningful; the user has spent ≤ 3–4 minutes and never felt interrogated.

### 4.1 Design rules

- 12 questions — the ≤12 hard cap in `MVP-SCOPE.md` (§9 tripwire #7: a new question must evict an old one) — one question per screen, large tap targets, progress indicator ("6 of 12").
- Every question offers **"Not sure"** and is individually skippable. Skipping or "Not sure" lowers Knowledge Completeness (K) for affected items and applies a neutral conservative default that is thereafter displayed with an **Assumption** chip — the system never silently invents an answer (canon: unknowns are shown explicitly).
- Answers are editable anytime from Settings → "Your kitchen habits"; edits trigger deterministic rescoring.
- No health, medical-history, or pregnancy questions. Pregnancy-specific guidance is Explicitly Excluded for Now.

### 4.2 The questions (v1 canonical list)

| # | Topic | Question (short form) | Answer type | Feeds |
|---|---|---|---|---|
| Q1 | Cooking frequency | How many meals per week get cooked at home? | 0–2 / 3–7 / 8–14 / 15+ | F prior for cookware/utensils |
| Q2 | Heating methods | Which do you use weekly? | multi: stovetop / oven / microwave / air fryer / toaster oven / kettle | U heating flags; routes Q4, Q5 |
| Q3 | High-heat habits | Do you sear/fry at high heat or preheat empty pans? | often / sometimes / never / not sure | U heating for cookware |
| Q4 | Hot food and plastic | Do you microwave food in plastic (containers or wrap)? Does still-hot food go into plastic containers? | often / sometimes / never pair (microwave half gated on Q2) | U heating for plastic storage |
| Q5 | Water at home | Main source at home? Plastic-bodied kettle or hot tap water used for cooking/drinks? | source select + yes/no pair | context for water-related items; F for bottles; U heating |
| Q6 | Dishwashing | Dishwasher use, and do plastics go in it? | no dishwasher / plastics never / top rack only / anywhere | U heat + abrasion for plastic items |
| Q7 | Sponges and scrubbers | What do you scrub with, and how often is it replaced? | multi: cellulose sponge / plastic scrub sponge / steel wool / silicone / brush + cadence | item F and wear priors |
| Q8 | Cutting boards | Which materials, and are any deeply knife-scarred? | multi: plastic / wood / bamboo / glass / composite + wear yes/no | Material Confidence (MC) prior; U abrasion |
| Q9 | Food storage mix | Mostly plastic, mostly glass, or mixed? Cling wrap / single-use bag frequency? | select + often/sometimes/never | F for storage category |
| Q10 | Canned and packaged food | How often do canned goods / shelf-stable packaged meals feature? | daily / few times weekly / rarely | packaging contact context |
| Q11 | Beverage containers | Single-use bottled drinks per week? Reusable bottle material? | 0 / 1–5 / 6+ ; steel / glass / plastic / none | F for bottles |
| Q12 | Cleaning and ventilation | Spray cleaner use in the kitchen; range hood or window use while cooking? | often/sometimes/never pair | inhalation pathway context; U aerosolization |

The list deliberately fills the hard cap — adding a question means evicting one (`MVP-SCOPE.md` §9 tripwire #7). Household size and children at home are not re-asked here: Flow 1's household profile (step 5) already collects them optionally.

Question-to-factor mappings are fixed in the Scoring Rule Set (versioned JSON — see `EXPOSURE-SCORING-SYSTEM.md`); the questionnaire renders from that rule set so questions and scoring can never drift apart.

### 4.3 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| User skips everything | Allowed. Proceed to scan; all habit-dependent values become Assumptions; Confidence Bands cap at Medium for affected items (canon banding rule); a persistent, gentle card on results: "Answer 5 quick questions to sharpen these estimates" |
| Contradictory answers (e.g., "no microwave" in Q2, "often" in Q4) | Q4 is gated on Q2; if state becomes contradictory via later edits, the more specific/recent answer wins and the older one is flagged for re-confirmation |
| Offline | Fully functional; answers queue locally and sync later |
| Save failure | Answers persist locally; silent retry; inline banner only if sync fails > 60 s |
| User returns weeks later and habits changed | "Review your habits" entry point on the progress screen after each rescan [Public MVP] and always in Settings |

### 4.4 Screen states

Loading: none required (local-first). Empty: n/a. Error: sync-failure banner (non-blocking). A summary screen at the end lists all answers with edit links and marks every skipped item "Not answered — we'll use a labeled assumption."

### 4.5 Prototype (Phase 0) differences

Same 12 questions rendered from the same rule-set JSON v0, stored client-side only; answers visibly change the mocked scores in the demo to make the deterministic wiring legible in walkthroughs.

---

## 5. Flow 3 — Guided Kitchen Scan

**User outcome:** 10–20 useful keyframes/photos of the kitchen's exposure-relevant zones, captured in ≤ 3 minutes, uploaded privately, with the user never feeling surveilled.

### 5.1 Capture modes

Per canon, Private Beta is **photo-first: guided photo capture is the default path; the 60-second guided video is the optional enhanced mode.** Both modes share one canonical shot list, so identification quality and coverage are comparable. (The pitch deck leads with guided video; `MVP-SCOPE.md` places photo-first for beta because it is simpler, cheaper, more privacy-legible, and produces better frames. The video mode ships behind a "Try guided video" option.)

### 5.2 The canonical shot list (both modes)

| Shot | Prompt (voice + on-screen caption) | Target | Why |
|---|---|---|---|
| S1 | "Start with a wide shot of your countertop." | counters + small appliances | context, kettles, air fryers, visible bottles |
| S2 | "Open the cabinet or drawer where your pots and pans live." | cookware | coating type/wear is the top score driver |
| S3 | "Show the cooking surface of the pan you use most." | close-up of most-used pan | wear/abrasion visible only up close |
| S4 | "Open the cabinet where your food storage containers are — show the stack." | storage containers | plastic vs glass mix |
| S5 | "Open your utensil drawer." | utensils | plastic/nylon vs wood/steel |
| S6 | "Show your sink area — cutting boards, sponges, brushes." | sink zone | sponge/board condition |
| S7 | "Show how you handle water — kettle, filter, pitcher, bottles." | water setup | ties to Q5 |
| S8 | "Open the cabinet under the sink." (skippable, marked optional) | cleaning products | inhalation-pathway items; most privacy-sensitive shot, hence optional |

Every shot is individually skippable ("Skip this area"); skipped zones are recorded so coverage gaps are honest in results ("We didn't see under your sink — cleaning products aren't included").

### 5.3 Photo-first path (default)

1. **Camera priming screen** (before the OS permission prompt): "UNSEEN needs your camera to photograph kitchen areas you choose. Photos are private, encrypted, and reviewable by you before anything is scored." Then request permission.
2. Checklist UI shows the 8 shots as cards; tapping a card opens the camera with the prompt overlaid; captured photos show as thumbnails on the card (retake/delete per shot). Multiple photos per shot allowed (cap 3/shot, 24/session — **placeholder assumption**).
3. **Client-side quality check** per photo: brightness and blur heuristics run on-device; a too-dark/too-blurry photo gets an immediate inline nudge ("Quite dark — try turning on the light") with a one-tap retake. Never a hard block — the user can keep any photo.
4. **Review-before-upload screen:** contact sheet of all photos; delete any; explicit "Upload and identify" button. Nothing uploads before this consent moment.
5. **Upload:** background, resumable, determinate progress. Photos go to a private Supabase Storage bucket (short-lived signed upload URLs; no public URLs — see `TECHNICAL-ARCHITECTURE.md`).
6. **Processing:** "Identifying visible items…" with staged progress (upload → identification → scoring prep). Typical target < 60 s per session (**assumption** at ~10–20 frames and the canonical $0.05–$0.15 per-scan cost planning number). The user can leave; a push notification (opt-in) announces completion.

### 5.4 Guided 60-second video mode (optional)

A timed, paced capture with voice prompts and on-screen captions. Segments (total 60 s):

| Time | Prompt |
|---|---|
| 0–8 s | "Slowly pan across your countertop." |
| 8–18 s | "Open the cabinet with your pots and pans. Hold on the stack." |
| 18–26 s | "Show the inside surface of the pan you use most." |
| 26–36 s | "Open your food-storage cabinet. Hold on the containers." |
| 36–42 s | "Open your utensil drawer." |
| 42–50 s | "Show the sink area — boards, sponges, brushes." |
| 50–56 s | "Show your water setup — kettle, filter, bottles." |
| 56–60 s | "Optional: open the cabinet under the sink, or tap Skip." |

Pace is user-controlled: each segment has "Next" and "Hold on, redo that" controls; the 60 seconds is a script length, not a countdown the user can fail. **Keyframes are extracted client-side; only keyframes upload — raw video never leaves the device and is deleted from the device cache once frames are extracted and confirmed** (canon media-handling rule). The review-before-upload contact sheet (5.3 step 4) applies identically to extracted keyframes.

Analytics note: per `TECHNICAL-ARCHITECTURE.md`, PostHog is configured with **no session recordings of camera screens**.

### 5.5 Flowchart

```mermaid
flowchart TD
    A["Scan intro + coverage checklist"] --> B{"Camera permission?"}
    B -->|granted| C{"Mode choice"}
    B -->|denied| P["Fallback: upload from photo library + settings deep link"]
    C -->|photo-first default| D["Guided photo checklist S1-S8"]
    C -->|guided video optional| E["60s scripted video, client-side keyframe extraction"]
    D --> F["Per-photo quality check: dark/blurry nudge, retake"]
    E --> F
    P --> F
    F --> G["Review before upload - contact sheet, delete any"]
    G -->|user confirms| H{"Online?"}
    H -->|yes| I["Resumable upload to private bucket"]
    H -->|no| J["Local queue + offline banner, auto-upload later"]
    I --> K["Processing: identification"]
    J --> I
    K -->|success| L["Flow 4: Identification review"]
    K -->|failure| M["Error: retry identification, photos preserved"]
    M --> K
```

### 5.6 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| **Camera permission denied** | Never dead-end. Fallback path: upload existing photos from the photo library against the same 8-shot checklist; plus a deep link to OS settings with instructions. The priming screen (5.3.1) exists to minimize this case. |
| **Poor lighting / blur** | On-device heuristic nudges at capture time (never blocks); server-side, low-quality frames yield low-IDC Detected Objects which surface in Flow 4's "needs your help" group; if > 50% of frames are low quality, results open with a "Retake in better light" suggestion card. |
| **Empty kitchen / minimal kitchen** (dorm, new move-in, minimalist) | If confirmed Inventory < 3 items (**placeholder threshold**), results show an honest state: "Not enough items to rank meaningfully" + manual-add entry + habit-only guidance derived from questionnaire answers (habit changes need no inventory). Never pad with fake items. |
| **Offline at capture time** | Full capture works; photos queue locally (§1.7); "will upload automatically" banner. |
| **Upload interrupted** (app killed, network drop) | Resumable uploads; on next launch, a "Finish your scan" card resumes without re-taking photos. |
| **Processing timeout / model failure** | Photos are preserved; error state offers retry; after 2 failed retries, "We'll process this automatically and notify you" (server-side retry queue) so the user is never stuck watching a spinner. |
| **User photographs something sensitive by accident** (mail with address, a person) | Review-before-upload is the primary control; additionally, item detail and contact-sheet screens always allow deleting any photo after upload, which also deletes the stored object and any Detected Objects derived solely from it. |
| **Pet/child wanders into frame** | Same control as above; copy in the scan intro suggests scanning when the kitchen is empty. No face detection in v1 (avoids over-claiming; see Open questions on automated redaction). |

### 5.7 Screen states

Capture: loading (camera init), error (camera unavailable → library fallback), offline (fully functional). Upload/processing: determinate progress, staged copy, cancel ("Save photos, process later"), error with retry and support reference. Contact sheet: empty state impossible by construction (button disabled until ≥ 1 photo).

### 5.8 Prototype (Phase 0) differences

No camera, no upload. The web prototype shows the checklist and script UI, then a simulated 8-second "Identifying…" delay, then canned Detected Objects from the 20-item mock catalog. A visible "Demo — simulated identification" badge stays on screen (canon: mocked data must be clearly identified). The Phase 0 walkthrough script tests whether people *say* they would photograph their kitchen (must-validate question 1: scan willingness).

---

## 6. Flow 4 — Identification review (Detected Objects → Inventory Items)

**User outcome:** the user has confirmed, corrected, added, or removed every identification in ≤ 3 minutes of tapping; the resulting Inventory is user-owned; every AI output was correctable (non-negotiable canon principle).

### 6.1 Steps

1. **Results arrive** grouped by shot zone (cookware, storage, sink…). Header: "We think we saw 14 items. You're the editor — confirm or fix each one."
2. Each **Detected Object card** shows: cropped thumbnail, proposed category ("Nonstick frying pan"), proposed probable material ("Probable coating: PTFE nonstick — Assumption until confirmed"), and Identification Confidence (IDC) rendered as a plain-language chip ("Fairly sure" / "Not sure") — raw probabilities are available behind a detail tap, not headline UI.
3. **Triage order:** high-IDC items (≥ 0.75 — **placeholder threshold**) first as quick confirms; low-IDC items (< 0.4 — **placeholder**) grouped last under "Needs your help." Identifications outside the curated catalog taxonomy are never shown as guesses — the vision layer maps them to **"unrecognized — ask user"** cards (canon anti-hallucination rule).
4. **Per-card actions:**
   - **Confirm** (single tap) → becomes an Inventory Item; IDC → 1.0 (canon).
   - **Correct** → category picker (searchable, catalog taxonomy only) and/or material picker; correction stored; the original and corrected values are logged to the **identification-correction review queue** (admin tool — this is training signal and QA, see `TECHNICAL-ARCHITECTURE.md`).
   - **Remove** ("Not an item" / "Not mine" / "Don't include this") → excluded, reason logged; removal is never argued with.
   - **Merge** — duplicate detections of the same physical object across frames are pre-merged by the pipeline; a manual "This is a duplicate" action covers misses.
5. **Add manually:** "Add something we missed" → catalog-searchable picker (+ optional photo). User-added items get IDC = 1.0 (canon).
6. **Batch affordance:** "Confirm all in this group" exists only for the high-IDC group, and each card remains individually editable afterward — bulk convenience must not erode per-item control.
7. **Done → scoring.** On "Looks right — continue," confirmed Inventory Items go to the deterministic scoring engine; unresolved low-IDC cards can be deferred ("Skip for now — you can finish anytime"), and deferred cards are excluded from scoring, never guessed at.

### 6.2 Flowchart

```mermaid
flowchart TD
    A["Detected Objects grouped by zone"] --> B{"Per card"}
    B -->|confirm| C["Inventory Item, IDC = 1.0"]
    B -->|correct| D["Pick catalog category/material"]
    D --> D2["Log to correction review queue"] --> C
    B -->|remove| E["Excluded, reason logged"]
    B -->|defer| F["Skipped - excluded from scoring, resumable"]
    A --> G["Add item manually from catalog"]
    G --> C
    C --> H{"All cards resolved or deferred?"}
    H -->|yes| I["Run scoring - Flow 5 follow-ups may trigger"]
    H -->|no| B
```

### 6.3 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| **Nothing identified** (0 Detected Objects) | Honest empty state: "We couldn't identify anything in these photos." Offers: retake tips (light, distance, open cabinets), manual add, and "Send for review" (opt-in: flags the Scan Session for internal QA — human review only with this explicit consent). Logged as a quality event. |
| **All results low confidence** | Banner reframes the screen: "We're not confident about these — your corrections will do the heavy lifting this time." All cards route through the correct/confirm picker; Confidence Bands downstream reflect low IDC/MC honestly. This state is expected in beta and must feel respectful, not broken. |
| **User disputes an identification** ("that's not a nonstick pan, it's carbon steel") | The Correct action is the dispute mechanism — no separate ticket flow. The correction wins immediately and permanently for that item (user authority is absolute); the dispute is logged to the correction review queue; if the same correction recurs across users, the catalog/prompting gets fixed. |
| User confirms something wrong by accident | Every Inventory Item remains editable forever from its detail screen (change category/material/remove); rescoring is deterministic and instant. |
| Two households' items in frame (roommates) | "Not mine" removal reason exists for this; no shared-household modeling in v1 (single-profile assumption). |
| Very cluttered kitchen, 60+ detections | Pagination by zone; "Confirm all" per high-IDC group; session progress saved continuously; resumable from home screen card ("12 of 63 reviewed"). |
| Offline | Review of already-downloaded results works offline; confirmations queue and sync. |

### 6.4 Screen states

Loading: skeleton cards while results download. Empty: the "nothing identified" state above. Error: results-fetch failure → retry with cached fallback if a previous Scan Session exists. Progress is autosaved every action — an app kill loses nothing.

### 6.5 Prototype (Phase 0) differences

Canned Detected Objects (mock catalog of 20 items) with scripted confidence values, including deliberately one wrong identification and one low-confidence identification, so Phase 0 walkthroughs test whether users notice, correct, and trust the correction UX (must-validate question 2 setup).

---

## 7. Flow 5 — Follow-up Questions

**User outcome:** where a photo cannot determine material or usage, the system asks instead of guessing — the user answers ≤ 5 targeted questions and sees their answers change confidence, not just numbers.

### 7.1 Trigger logic

After confirmation, the scoring engine computes Material Confidence (MC) and Knowledge Completeness (K) per Inventory Item. A Follow-up Question is generated when (a) a required field is unknown and (b) the answer is user-knowable (vs. lab-only). The AI layer may **choose which Follow-up Question to ask** (canon: AI-assisted, never final authority) from a fixed, expert-reviewed question bank in the Scoring Rule Set — the AI never authors free-form questions.

Examples:

| Situation | Follow-up Question | Effect |
|---|---|---|
| Container could be polypropylene or polycarbonate | "Check the recycling symbol on the bottom — what number is in the triangle?" (with photo helper) | MC ↑ (follow-up answer > visual inference, per canon MC hierarchy) |
| Pan coating age/wear not visible | "Is the coating scratched, flaking, or worn through anywhere?" | U abrasion/wear flag |
| Usage frequency unknown for a second kettle | "How often does this one get used?" | F for the item |
| Cutting board material ambiguous (bamboo vs wood composite) | "Any glue lines or a printed brand on the edge?" | MC ↑ or stays; honest "can't tell" path |
| Material genuinely not user-determinable (unmarked plastic, no symbols) | none — question suppressed | Confidence Band → **Requires Testing** where lab testing is the only resolution (canon banding rule) |

### 7.2 UX rules

- **Cap of 5 questions per session** (**placeholder assumption** — see Open questions), ranked by expected impact on Confidence Bands of the highest-IRE items. Remaining questions live on each item's detail screen ("2 questions could sharpen this estimate") — deferrable forever.
- Every question offers **"I don't know"** and **"Skip."** "I don't know" is a stored, respected answer: K stays low, the value renders with an Assumption chip, and the band caps at Medium (canon: any factor unknown → band capped at Medium).
- Each answer shows its consequence immediately and honestly: "Thanks — material confidence for this container went from Low to High." Confidence moves; IRE may or may not (canon: relevance and confidence are carried separately).
- Questions arrive in context: interleaved at the end of Flow 4 (the "sharpening" step), never as a surprise interrogation later. Push/notification nudges about unanswered follow-ups: max 1, ever (**assumption**).

### 7.3 Edge cases

| Case | Behavior |
|---|---|
| User answers, then physically checks and wants to change | Answers editable from item detail; deterministic rescore |
| Answer contradicts visual inference (user says "glass," model saw plastic) | User wins (authority rule); mismatch logged to correction review queue |
| All questions skipped | Fine — bands stay capped, Action Queue still generates with visible uncertainty |
| Question bank has no question for the unknown | Item shows "Requires Testing" band with plain-language explanation of what testing would resolve (Testing partnerships are Later Expansion — copy must not promise them for beta) |
| Offline | Question bank ships with the rule set; answering works offline; rescoring queues |

### 7.4 Screen states

Loading: question selection is near-instant (local rule set) — skeleton only on first rule-set fetch. Empty: "No open questions — nice" state on the follow-ups tab. Error: rescore failure retries silently; answers never lost.

### 7.5 Prototype (Phase 0) differences

Two scripted Follow-up Questions (recycling-symbol and coating-wear) wired to visibly change the mocked Confidence Band in the demo — this is one of the "aha" moments Phase 0 walkthroughs must test.

---

## 8. Flow 6 — "Why was this flagged" (evidence view)

**User outcome:** any user can open any scored item and correctly restate why it ranks where it does — this UX directly serves the Phase 0 exit criterion (≥ 70% of testers restate their top item's reason) and the Phase 1 trust metric (≥ 60% open at least one score explanation).

### 8.1 Entry points

"Why?" affordance on: every Inventory Item card, every Action Queue card, the HPS display, and every IRE shown anywhere. No score without a reachable explanation (canon: every score must be explainable).

### 8.2 Screen anatomy (top to bottom)

1. **Item header:** photo, confirmed category/material, Confidence Band chip (icon + label), IRE with **Estimate** chip ("Relevance estimate: 68/100 — Estimate").
2. **Plain-English summary** (2–3 sentences): LLM-phrased from a claim template, filled **only** from Evidence Ledger retrievals — the LLM explains; the evidence engine decides (canon anti-hallucination rule). All claim templates are expert-reviewed before beta (Phase 2 exit criterion). Example register: "This pan ranks high for your kitchen because worn nonstick coatings are a studied exposure pathway when heated, and you told us it's used most days. A practical alternative exists in your budget."
3. **Factor breakdown table** — the deterministic inputs, each with its data-class chip and source:

   | Factor | Value shown | Chip |
   |---|---|---|
   | Evidence Strength (E) | "E3 — substantial human evidence or formal regulatory concern" + source list | Evidence |
   | Frequency of Use (F) | "Most days — from your answers" | Evidence (user-stated) or Assumption |
   | Use conditions (U) | "Heated regularly; visible wear (you confirmed)" | Evidence / Assumption |
   | Pathway (P) | "Ingestion — food contact" | Evidence |
   | Material Confidence (MC) | "High — you checked the marking" | — |
   | What we don't know (K) | explicit unknowns list | Assumption |

4. **Evidence list:** each supporting claim as a row → source name, publisher type (regulatory / peer-reviewed / expert assessment), assessment date, Evidence Strength, and a tap-through to the citation. Every row maps to an Evidence Ledger row ID (traceability is structural — see `DATA-MODEL.md`). The app never displays a scientific claim that lacks a ledger row.
5. **Evidence limitations box** (always present, never collapsed by default): what this evidence does *not* establish — e.g., "This is evidence about a class of materials under specific conditions. It is not a measurement of your pan, and no photo can measure chemical exposure." Data Freshness (DF) is surfaced here when stale: "This assessment was last reviewed 14 months ago."
6. **The disclaimer**, verbatim (§1.4).
7. **Actions:** "See what to do about it" → Flow 7 detail; "Something wrong here?" → correction path (Flow 4 semantics).

### 8.3 Confidence Band rendering (global rule)

Bands render identically everywhere: `Low / Medium / High / Requires Testing`, icon + label, with a one-tap explainer per band. "Requires Testing" explicitly says lab testing is the only resolution and that testing partnerships are not yet available in beta.

### 8.4 Edge cases

| Case | Behavior |
|---|---|
| Ledger retrieval fails | The screen renders the deterministic factor table and withholds the plain-English summary ("Explanation temporarily unavailable") — never an unsourced LLM fallback |
| Evidence updated since last view (ledger version bump) | "Updated since your last visit" pill + changelog line ("Assessment reviewed 2026-06; strength unchanged") |
| Item with E0/E1 evidence ranks low but user expected it flagged | The explanation view is symmetric: low-ranked items explain *why they rank low* ("evidence is emerging/limited") — trust requires explaining non-flags too |
| Offline | Cached explanations render read-only with "Last updated" stamp |

### 8.5 Screen states

Loading: skeleton for summary + factor table. Empty: impossible (screen only reachable from a scored item). Error: ledger-fetch failure per above.

### 8.6 Prototype (Phase 0) differences

Fully mocked but structurally identical — real factor table, real chips, mock ledger rows clearly labeled "Sample evidence — illustrative for demo." Getting this screen legible is a primary purpose of Phase 0.

---

## 9. Flow 7 — Budget setting + Action Queue consumption

**User outcome:** the user sets what they're willing to spend, and receives the deck's promise — "Do these three things first" — as a ranked, budget-aware, explainable plan mixing purchases and free habit changes.

### 9.1 Budget setting

1. Prompted after first scoring completes (and editable anytime from the Action Queue header).
2. Presets: **$0 (habit changes only) / $25 / $50 / $100 / $250 / custom**. Framing honors the deck's "Spend $50 where it matters most" and persona Jordan's constraint: a $0 budget is a fully valid, first-class choice that yields a habit-only queue — the product must never feel like a shopping funnel.
3. Budget feeds the deterministic RP selection: rank by `(IRE × A × band_weight) / cost_factor(C, user budget)`, greedy by priority-per-dollar within budget, with the diversity guard (max 2 actions per category in top 5) — math owned by `EXPOSURE-SCORING-SYSTEM.md`.

### 9.2 Action Queue anatomy

1. **Top 3 spotlight** ("Start here") + full ranked list below, grouped visually by free vs. paid.
2. **Each action card:** action type (Swap purchase or habit change), the Inventory Item(s) it addresses, one-line reason, cost bucket ($ / $$ / $$$) with USD estimate labeled **Estimate**, Confidence Band, and buttons: **Save**, **Start Swap**, **Why this ranks here** (→ RP explanation: the same factor-table pattern as Flow 6, plus avoidability and cost inputs), **Not for me**.
3. **"Not for me"** asks an optional one-tap reason (too expensive / don't believe it matters / can't change this / other) → suppresses the action, logs the reason (this is core behavior-change learning data), and re-runs selection so the freed budget surfaces the next action.
4. **Alternatives** ("See replacement options") on purchase actions: the affiliate-free Alternatives database v1 (Phase 2) — independently scored options with the independence note rendered on-screen: "Brands cannot pay to appear or rank here." No in-app checkout (Explicitly Excluded: in-app marketplace/affiliate checkout); outbound links are plain, untagged links in beta.
5. Habit-change actions link back to the questionnaire answer they would change ("You said hot food goes into plastic often — this action changes that") and complete via self-report.

### 9.3 Flowchart

```mermaid
flowchart TD
    A["Scoring complete"] --> B["Budget setting - presets or custom, $0 valid"]
    B --> C["Deterministic RP selection within budget"]
    C --> D["Action Queue: top 3 spotlight + full list"]
    D -->|save| E["Saved list"]
    D -->|start swap| F["Swap in progress - Flow 8"]
    D -->|not for me + reason| G["Suppressed + logged"] --> C
    D -->|why this ranks here| H["RP explanation - factor table"]
    D -->|see alternatives| I["Affiliate-free alternatives, independence note"]
    B -. edit anytime .-> C
```

### 9.4 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| Budget lower than every purchase action | Queue shows habit actions + "Within your budget today" honesty line + the cheapest future purchase as a "when you're ready" card (never pressure copy) |
| Everything suppressed via "Not for me" | Empty-queue state: acknowledges their choices, offers to revisit suppressed items, and surfaces evidence-view links ("understanding first, action later is fine") |
| All items Low band / Requires Testing | Queue still generates (RP's band_weight handles ordering) with a banner: "Confidence is low across the board — answering follow-ups will sharpen this plan more than spending money will." Actions that would resolve unknowns (answer follow-ups) can outrank purchases; deliberately anti-upsell |
| Inventory < 3 items | Same minimal-inventory state as Flow 3 (habit-only guidance) |
| Price estimate feels wrong to user | Cost is labeled Estimate with bucket; user can edit expected cost on a saved action, which re-runs selection |
| Offline | Cached queue read-only; Save/Not-for-me queue locally and sync |

### 9.5 Screen states

Loading: skeleton cards + "Ranking your plan…" (selection is fast; the state exists for cold loads). Empty: the two designed empty states above (all-suppressed; minimal inventory). Error: selection failure → retry; last good queue shown with staleness stamp.

### 9.6 Prototype (Phase 0) differences

Mocked queue over the 20-item catalog with Scoring Rule Set v0; budget slider visibly re-ranks the mocked queue in real time — demonstrating budget-awareness is a Phase 0 walkthrough moment.

---

## 10. Flow 8 — Swap tracking, rescan progress loop, progress sharing

**User outcome:** completed changes are recorded, progress is visible and honest (HPS), and — at Public MVP — progress is shareable without ever being framed as a health or medical outcome. This flow operationalizes must-validate question 3 (≥ 35% save or start a Swap within 30 days).

Tier note: **Swap tracking is [Private Beta]; the rescan progress loop and share card are [Public MVP]** (per `MVP-SCOPE.md`). All three are specified here because the loop is designed as one system.

### 10.1 Swap tracking [Private Beta]

1. **Swap states:** `Suggested → Saved → In progress → Completed (self-reported) → Verified by rescan (optional, Public MVP)`.
2. **Start Swap** from an action card → the item's swap sheet: what to change, alternatives link, "Mark completed" button, optional "what did you choose?" (free text / pick from alternatives — feeds outcome data for the Exposure Graph, see `COMPETITIVE-MOAT.md`).
3. **Mark completed:** for purchases — "Did you replace it or remove it?"; the old Inventory Item is archived (not deleted — history matters for HPS), the replacement is optionally added as a new Inventory Item (catalog picker, IDC = 1.0). For habit changes — the linked questionnaire answer updates, rescore runs.
4. **HPS updates** deterministically: HPS = 100 × (addressed IRE-weighted total ÷ baseline IRE-weighted total), displayed with its Confidence Band and the disclaimer verbatim (canon). Framing everywhere: "how much of your identified, addressable exposure relevance you have addressed" — a progress/completeness metric. Copy never says "healthier," "safer" as a medical claim, or any disease-related outcome.
5. **Progress screen:** HPS with band + disclaimer, completed Swap timeline, remaining top actions, "what changed your score" explanation link (Flow 6 pattern applied to HPS).

### 10.2 Rescan progress loop [Public MVP]

1. Entry: "Rescan to verify your progress" card appears 7 days after a completed purchase Swap (**placeholder cadence**), and always available from the progress screen.
2. Rescan = a new Scan Session (Flow 3, same shot list) → identification → **diff view**: "Since your last scan: 2 items gone, 1 new item, 9 unchanged."
3. For each disappeared item: "Did you replace or remove this, or was it just not visible?" (not-visible must be a first-class answer — cabinets happen). Confirmed removals flip matching Swaps to **Verified by rescan**.
4. New items enter the normal Flow 4 review. HPS recomputes; the progress screen shows before → after with dates and the rule-set version stamp (score comparability requires same-version note when the Scoring Rule Set has changed between scans: "Scoring rules were updated between these scans — see what changed").

### 10.3 Progress sharing [Public MVP]

1. **Share card** = a generated image: HPS before → after, count of completed Swaps, top swap category (e.g., "food storage"), UNSEEN brand, and the disclaimer verbatim in the footer. Never framed as medical: no health outcomes, no disease words, no "safer/protected" claims — copy on the card is drawn only from advisor-reviewed claim templates (Phase 2 exit criterion applies to these templates before any share ships).
2. **Privacy defaults:** no kitchen photos on the card by default (opt-in to include one user-chosen photo); no household name unless typed by the user; share is generated locally and goes through the OS share sheet — UNSEEN hosts nothing public.
3. Share never gates features (no "share to unlock"). Referral attribution is a plain invite link appended by the share sheet (referral loop mechanics live in `BUILD-ROADMAP.md` Phase 3).

### 10.4 Flowchart

```mermaid
flowchart TD
    A["Action card: Start Swap"] --> B["Swap: In progress"]
    B --> C["Mark completed - replaced or removed?"]
    C --> D["Archive old item, optionally add replacement"]
    D --> E["Deterministic HPS update + band + disclaimer"]
    E --> F["Progress screen"]
    F --> G["Rescan - Public MVP"]
    G --> H["Diff: gone / new / unchanged / not visible"]
    H -->|confirmed gone| I["Swap: Verified by rescan"]
    H -->|new items| J["Flow 4 review for new items"]
    I --> E
    J --> E
    F --> K["Share card - Public MVP, disclaimer footer, no photos by default"]
```

### 10.5 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| User marks a Swap complete but rescan still shows the item | Not accusatory. "We still spotted something similar — is this the old one, the new one, or something else?" User's answer wins; Swap stays Completed (self-reported) unless the user reverts it |
| HPS goes *down* after rescan (new items added) | Expected and honest: "Your kitchen changed — 1 new item added relevance. Here's the updated picture." Never hide regressions; never shame |
| User un-completes a Swap | Allowed from the timeline; deterministic recompute |
| Nothing to verify (habit-only Swaps) | Rescan card suppressed; habit Swaps show "self-reported" status permanently — copy is transparent that habits aren't camera-verifiable |
| Share attempted in Private Beta | Entry point hidden entirely in beta builds (not "coming soon" teasing) |
| Rule set version changed between scans | Comparability note as in 10.2.4; both scores retain their version stamps (see `DATA-MODEL.md`) |

### 10.6 Screen states

Progress screen — loading: skeleton HPS + timeline; empty: pre-first-swap state ("Your plan is ready — your first completed change will start your progress line"); error: recompute failure shows last good HPS with staleness stamp. Diff view — loading: identification progress (same as Flow 3); empty: "No changes since last scan" is a designed, positive state; error: same retry pattern as Flow 3.

### 10.7 Prototype (Phase 0) differences

A scripted "mark this swap complete" interaction animates the mocked HPS from 41 → 58 with the disclaimer visible — testing whether progress framing lands as motivating-but-honest. No rescan or share in the prototype.

---

## 11. Flow 9 — Account data export and deletion

**User outcome:** any user can take their data with them or erase it, self-service, without support tickets. This is a Private Beta requirement (Phase 2 exit criterion: deletion/export shipped) and a trust feature, not a legal checkbox.

### 11.1 Export

1. Settings → Privacy & data → **"Export my data."**
2. Contents of the export bundle (zip): household profile + goals (JSON), questionnaire answers with timestamps (JSON + CSV), Inventory Items with full factor values, IRE, bands, and Scoring Rule Set version per item (JSON + CSV), Swap history, Action Queue history with suppression reasons, Evidence references (ledger row IDs + human-readable citation list), consent/acknowledgment log, and all stored photos/keyframes.
3. Delivery: generated asynchronously; in-app notification + email when ready ("usually within minutes, up to 24 hours" — **assumption**); download via a short-lived signed URL (canon: no public storage URLs); link expires in 24 hours and is re-generatable.
4. Export is free, unlimited-frequency (rate-limited to 1 concurrent job), and never gated on subscription state.

### 11.2 Deletion

1. Settings → Privacy & data → **"Delete my account and data."**
2. **Step 1 — explain:** exactly what is deleted (everything in the export list, plus auth identity), what is *not* (records we must keep: payment records at Stripe per financial regulation; de-identified operational logs — spelled out in plain language per `SAFETY-PRIVACY-AND-COMPLIANCE.md`), and the timeline.
3. **Step 2 — offer export first** (one tap, skippable).
4. **Step 3 — re-authenticate** (fresh magic link / OS biometric via Apple/Google re-auth) — deletion is a destructive action requiring fresh proof of identity.
5. **Step 4 — confirm:** type-to-confirm ("DELETE") or platform-equivalent; immediate sign-out on confirmation.
6. **Execution:** account enters a **14-day grace period** (**assumption** — the SLA reconciled across the doc suite in `SAFETY-PRIVACY-AND-COMPLIANCE.md` §4.6 and `DATA-MODEL.md` §8) during which sign-in offers a single "Cancel deletion" path; at day 14, hard delete of all rows and storage objects; backups age out within ≤35 additional days (**assumption** — PITR window; mechanics in `TECHNICAL-ARCHITECTURE.md`). Confirmation email at request time and at completion.
7. Photos/keyframes already past the 90-day retention window (canon media rule) will have been reduced to derived inventory data regardless of deletion — deletion removes that derived data too.

### 11.3 Flowchart

```mermaid
flowchart TD
    A["Settings: Privacy and data"] --> B["Export my data"]
    B --> C["Async bundle build"] --> D["Notify + signed URL, 24h expiry"]
    A --> E["Delete my account"]
    E --> F["Explain scope + what is retained and why"]
    F --> G["Offer export - skippable"]
    G --> H["Re-authenticate"]
    H --> I["Type-to-confirm"]
    I --> J["Sign out + 14-day grace period"]
    J -->|user returns, cancels| K["Deletion canceled, account restored"]
    J -->|day 14| L["Hard delete rows + storage; backups age out within 35 more days"]
    L --> M["Completion email"]
```

### 11.4 Edge cases and unhappy paths

| Case | Behavior |
|---|---|
| Export job fails | Retry automatically; user-visible failure only after 3 attempts, with support reference |
| Export requested, then deletion requested | Deletion waits for the export job to finish or 24 h, whichever first (**assumption**) |
| Deletion requested while offline | Blocked with clear copy (destructive server action requires connectivity) |
| User lost email access (magic-link re-auth impossible) | Support-mediated identity verification path — documented in `SAFETY-PRIVACY-AND-COMPLIANCE.md`; the app links to it |
| Signed URL shared accidentally | 24 h expiry limits exposure; regeneration invalidates prior links |
| Subscriber deletes account [Public MVP] | Deletion flow surfaces subscription cancellation state first (Stripe), then proceeds |

### 11.5 Screen states

Export: loading (job progress), empty (no prior exports — first-run copy), error (per above). Deletion: each step blocks on server confirmation with inline loading; failure at any step is safe (nothing partial happens before final confirm).

### 11.6 Prototype (Phase 0) differences

Not present (no accounts, no data). The privacy screen in the prototype states that the demo stores nothing server-side.

---

## 12. Screen-state matrix

Consolidated per-screen requirements (build checklist; ✓ = designed state required, n/a = state impossible by construction):

| Screen | Loading | Empty | Error | Offline behavior |
|---|---|---|---|---|
| Welcome / auth | button-level (auth in flight) | n/a | auth failure, retry + method switch | blocked, retry state |
| Profile / goals | inline save | n/a | inline save error, values kept | local-first, sync later |
| Questionnaire | n/a (local) | n/a | sync banner (non-blocking) | fully functional |
| Scan intro / checklist | camera init | n/a | camera unavailable → library fallback | fully functional |
| Capture (camera) | shutter/processing | n/a | capture failure, photos preserved | fully functional |
| Contact sheet / review-before-upload | thumbnail gen | n/a (gated) | thumbnail failure per-cell | fully functional |
| Upload / processing | determinate, staged, cancelable | n/a | retry ×2 → server-side queue + notify | queued banner |
| Identification review | skeleton cards | "nothing identified" designed state | fetch retry + cached fallback | cached review works; syncs |
| Item detail / evidence view | skeleton summary + table | n/a | ledger failure → factors only, no LLM fallback | cached read-only + stamp |
| Follow-up Questions | first rule-set fetch only | "no open questions" | silent rescore retry | fully functional |
| Budget setting | n/a | n/a | inline save error | local-first |
| Action Queue | skeleton + "Ranking your plan…" | all-suppressed; minimal-inventory | retry + last good queue with stamp | cached read-only |
| Action detail / alternatives | skeleton | no alternatives available ("none meet our independence bar yet") | retry | cached read-only |
| Progress / HPS | skeleton HPS + timeline | pre-first-swap designed state | last good HPS + stamp | cached read-only |
| Rescan diff [Public MVP] | identification progress | "no changes" positive state | retry per Flow 3 | capture works; diff deferred |
| Share [Public MVP] | card render | n/a | render retry | works (local generation) |
| Settings / privacy | inline | n/a | inline | read cached; writes queue |
| Export | job progress | first-run copy | retry ×3 + support ref | blocked with copy |
| Deletion | per-step confirmation | n/a | safe failure, nothing partial | blocked with copy |

---

## 13. Open questions

- **Goal-aware ranking:** should selected goals ever influence RP (not just presentation)? Doing so would change the canonical RP formula and requires expert review + a Scoring Rule Set version bump — deferred; presentation-only in v1.
- **Geography for water context:** we collect no ZIP in Private Beta (data minimization), but Later Expansion water features want utility-level context. Decide the minimum viable geography (ZIP3? utility picker?) and its consent framing before Phase 4.
- **Follow-up fatigue threshold:** the 5-questions-per-session cap and single-nudge rule are placeholders — what completion drop-off in Phase 1/2 data justifies raising or lowering the cap?
- **Accidental-capture protection:** review-before-upload is the v1 control; should we add on-device face/document detection to warn before upload, and can we do that without over-claiming detection capabilities in copy?
- **Placeholder thresholds needing validation:** IDC triage cutoffs (0.75 / 0.4), minimum viable inventory (3 items), offline queue retention (14 days), deletion grace period (14 days, per `SAFETY-PRIVACY-AND-COMPLIANCE.md` §4.6), rescan-nudge cadence (7 days) — all assumptions to validate in Phase 0–2.
- **Share-card claim review:** the exact advisor-reviewed claim-template set for the share card [Public MVP] must be scoped during Phase 2 so sharing doesn't slip Phase 3 — owned jointly with `SAFETY-PRIVACY-AND-COMPLIANCE.md`.
