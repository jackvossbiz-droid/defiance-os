# Competitive Moat

Status: Draft v0.1 — for founder review · Owner: Founding Product Engineer · Last updated: 2026-07-12 · Cross-references: PRODUCT-REQUIREMENTS-DOCUMENT.md, MVP-SCOPE.md, EXPOSURE-SCORING-SYSTEM.md, DATA-MODEL.md, TECHNICAL-ARCHITECTURE.md, SAFETY-PRIVACY-AND-COMPLIANCE.md, BUILD-ROADMAP.md, OPEN-QUESTIONS.md

This document answers one question: **if UNSEEN works, why doesn't someone bigger, faster, or louder take it from us?** It is written as strategy, not as a pitch. Section 5 in particular assumes the reader wants the uncomfortable version.

Scope notes:

- Market context is the United States, as of 2026-07-12, matching the v1 market assumption (US, English, single-kitchen households).
- Competitor descriptions in Section 1 are general, publicly known characterizations as of this date — **not** an audited feature matrix. Before Phase 2 (Private Beta) we should re-verify each row; competitors ship features faster than planning docs get updated.
- Glossary terms used here — **Exposure Graph** (the long-term connected dataset: products ↔ materials ↔ rooms ↔ usage ↔ evidence ↔ recommendations ↔ lab results ↔ outcomes), **Evidence Ledger** (the curated, versioned database of scientific/regulatory sources and expert assessments; the only source of scientific claims shown to users), **Kitchen Scan**, **Scan Session**, **Detected Object**, **Inventory Item**, **Item Relevance Estimate (IRE)**, **Confidence Band**, **Action Queue**, **Recommendation Priority (RP)**, **Swap**, **Household Progress Score (HPS)**, **Follow-up Question**, **Scoring Rule Set** — are defined canonically in EXPOSURE-SCORING-SYSTEM.md and DATA-MODEL.md.

---

## 1. Landscape: what exists, and what it structurally misses

The consumer "is this product okay?" market is crowded. The consumer "what should *my household* change first, given *my* budget?" market is empty. Every existing solution type answers a narrower question than the one users actually have.

| Solution type | Named examples | What it does well | What it structurally misses |
|---|---|---|---|
| **Barcode product scanners** | Yuka; similar food/cosmetics scanner apps | Instant, satisfying per-product verdicts on packaged food and cosmetics; massive distribution (tens of millions of users per Yuka's public materials); has trained consumers to point a phone at products for health decisions | **Unbarcoded objects** — cookware, cutting boards, storage containers, utensils, sponges have no barcode and are invisible to the model. No concept of **rooms**, **habits**, or **combined exposure** (a pan only matters if used; a container matters more when heated). **No memory of the home**: every scan is a stateless lookup. No prioritization — 40 "bad" verdicts with no ranking, no budget awareness |
| **Product-rating databases** | EWG Healthy Living / Skin Deep–style consumer databases | Deep per-product and per-ingredient ratings; long editorial history; strong SEO presence; brand recognition in the "cleaner products" audience | Same product-centric frame: rates items in the abstract, not *your* items as *you* use them. No capture of the home, no usage/frequency/heat context, no household state, no scoring engine that ranks *next actions* under a budget. Methodology criticism (hazard vs. exposure conflation) also creates a trust opening for a restraint-first brand |
| **Ingredient-checker apps** | Think Dirty–style label/ingredient scanner apps | Decodes ingredient labels the average consumer cannot read; useful for cosmetics and cleaning products | Requires a label — so the entire category of materials-based exposure (cookware coatings, plastics in contact with hot food, worn surfaces) is out of scope. One product at a time; no household model, no prioritization, no follow-through tracking |
| **Consumer lab-testing services** | Tap Score (SimpleLab)–style mail-in water testing; retail water/dust/lead test kits | High-confidence *measurement* — the only category on this list that produces a Confirmed Lab Result; credible, quantitative, growing | Expensive, slow, fragmented (one medium per kit), and episodic — a test result is not a daily behavior-change product. No connection between the result and *which of your objects or habits to change*, in what order, at what cost. Structurally an input to a decision layer, not the decision layer — which is why they are a Later Expansion **partner** category for us, not a rival |
| **Generic AI chatbots** | ChatGPT, Claude, Gemini and other general assistants | Free, articulate, instant answers to "is nonstick cookware safe?"; genuinely good at explaining published science in plain English | **No memory of the home**, no persistent inventory, **no scoring engine**, no versioned evidence base with accountable expert review, no deterministic prioritization, no budget model, no progress tracking, and no liability-bearing editorial stance. Answers vary run to run; nothing accrues. A chat is a conversation; UNSEEN is a system of record |
| **Wellness influencers & "non-toxic home" blogs** | Individual creators, low-tox living blogs, affiliate listicles | Viral education; emotional resonance; drives real purchasing behavior; proof the demand exists | Generic (same advice for every household), frequently fear-based, unscored, unpersonalized, and commercially entangled (affiliate-ranked recommendations). "Replace everything" is the default output because nuance doesn't monetize. No confidence framing, no evidence provenance, no budget logic |
| **Smart-home air-quality hardware** | Airthings-, Awair-style monitors; air-quality features in premium appliances | Continuous, real sensor measurement of what sensors can measure (particulates, VOCs as a class, radon, CO₂, humidity); "set and forget" | Measures ambient air only — nothing about products, materials, food contact, water, or habits. Tells you *that* air quality dipped, rarely *which object or behavior* to change. Hardware cost limits reach; no household-wide exposure model; no prioritized, budget-aware plan |

**The shared structural gap.** Across all seven types, the same things are missing, and they are exactly the things the pitch deck identifies (Slide 5): unbarcoded objects, rooms, habits, combined exposure, memory of the home, a scoring engine, and prioritization under a budget. Each solution answers "what is this one thing?" or "what is in this one medium?" Nobody answers **"given everything in my home and how I actually live, what should I change first, why, with how much confidence, and for how little money?"** That question is the product.

---

## 2. Positioning: the missing decision layer

### 2.1 The one-sentence position

UNSEEN is the **decision layer** between household exposure anxiety and household action: it maps what you own, how you use it, and what published evidence says — then ranks the smallest set of changes that may matter most within your budget.

Positioning statement (for internal alignment; marketing copy lives elsewhere):

> For US households concerned about everyday environmental exposures, **UNSEEN** is a **Personal Exposure OS** that turns a Kitchen Scan into a personalized, budget-aware Action Queue — unlike barcode scanners, rating databases, chatbots, and lab kits, which evaluate single products or single media without any memory of the home, any scoring engine, or any prioritization under budget.

### 2.2 "Maps the home, not the barcode"

The deck's core insight (Slide 6) is the strategic wedge, and it deserves to be stated as doctrine: **exposure is not a single-product problem; it is a household system.** Room context, behavior, material + heat + frequency, and budget all change what the right next action is. A barcode lookup cannot represent any of that, no matter how large the product database behind it grows. The unit of analysis is the difference:

| | Barcode-centric products | UNSEEN |
|---|---|---|
| Unit of analysis | One SKU | One household |
| Input | A label | A Kitchen Scan + questionnaire + Follow-up Questions |
| State | Stateless lookup | Persistent Inventory Items with usage context |
| Output | A verdict | A ranked, budget-aware Action Queue with Confidence Bands |
| Progress | None | Swaps tracked; HPS as a progress/completeness metric |

Everything defensible about UNSEEN flows from choosing the household, not the product, as the unit of analysis. The IRE formula itself encodes this: `IRE = 100 × norm(E) × norm(F) × U × P` — evidence strength is only one factor; frequency of use and use conditions (heating, wear, fat/acid contact) are household facts no product database contains.

### 2.3 Trust-through-restraint as brand position

In a category built on anxiety, the dominant failure mode is overclaiming — and the deck is explicit that the strongest brand position is clarity, not fear (Slide 13). Our positioning deliberately *underclaims* relative to every fear-based competitor:

- We never claim the camera detects anything microscopic. The camera identifies visible products and probable materials only.
- Every IRE and every recommendation carries a Confidence Band (Low / Medium / High / Requires Testing); unknowns are shown, not hidden (the K factor is user-visible).
- Every user-visible claim traces to an Evidence Ledger row; the four data classes — **Evidence / Assumption / Estimate / Confirmed Lab Result** — are visually and structurally distinguished everywhere.
- The canonical disclaimer appears wherever relevance estimates are shown: *"UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure contamination, does not detect microscopic particles, and is not medical advice."*

This restraint is not just compliance (see SAFETY-PRIVACY-AND-COMPLIANCE.md) — it is **positioning**. Influencers cannot copy it without losing their engagement model. Fear-marketing competitors cannot copy it without rebuilding their brand. It is also the only position that survives regulatory scrutiny (FTC health-claims substantiation) and scientific advisor sign-off, which means the restraint compounds: every advisor who signs off, every claim template that survives review, widens the credibility gap. Calm, precise, empowering — never paranoid.

---

## 3. The primary moat: the Exposure Graph

### 3.1 What it connects

The Exposure Graph is the long-term connected dataset joining:

- **Products and objects** — confirmed Inventory Items, mapped to the curated catalog taxonomy
- **Materials** — probable and verified materials per item, with Material Confidence (MC) provenance
- **Rooms and usage contexts** — kitchen first; more rooms in Later Expansion
- **Behavior** — Frequency of Use (F), Use-Condition flags (heating, abrasion/wear, age, fat/acid contact, aerosolization), questionnaire and Follow-up Question answers
- **Geography** — coarse location context for future water/air relevance (ZIP-level, never precise address in analytics; see SAFETY-PRIVACY-AND-COMPLIANCE.md)
- **Evidence** — Evidence Ledger rows (expert-assigned E per material×pathway, versioned and dated)
- **Recommendations** — Action Queue entries, RP ranks, the Scoring Rule Set version that produced them
- **Lab data** — Confirmed Lab Results from future testing partnerships (Later Expansion)
- **Confirmations** — every user confirm/correct/add/remove action on Detected Objects
- **Swap outcomes and satisfaction** — which recommended actions were saved, started, completed, abandoned; at what cost; with what reported satisfaction

The relational schema in DATA-MODEL.md is deliberately built so these joins exist from day one, even while the graph is small; Postgres was chosen partly as a path toward graph-style queries over this data (TECHNICAL-ARCHITECTURE.md).

### 3.2 Why it compounds

Every unit of user activity writes at least one edge that no one else has:

| User action | What the graph learns |
|---|---|
| Completes a Scan Session | Which objects co-occur in a real kitchen; capture conditions that work; catalog gaps ("unrecognized — ask user" rates by category) |
| Confirms / corrects a Detected Object | Ground-truth labels for real-home, cluttered-scene identification — the exact distribution our vision pipeline must perform on |
| Answers a Follow-up Question | Material and usage facts that are *invisible* in any photo and absent from any product database (e.g., "do you heat food in this container?") |
| Sets a budget | Real willingness-to-spend distribution per household type |
| Saves / starts / completes a Swap | Which recommendations convert to action, at which price points, for which household types — and which stall |
| Rescans | Longitudinal household change; whether HPS motion correlates with retention |

The compounding loop: better data → better identification and better-calibrated RP ranking → more completed Swaps and more trust → more scans and confirmations → better data. Value accrues to the *system*, not to any single scan.

### 3.3 Proprietary signals competitors cannot scrape

The moat claim must be specific. These four signal classes cannot be scraped, licensed, or reconstructed from public data, because they only exist as a by-product of our capture → confirm → act loop:

| Proprietary signal | What it is | Why it cannot be scraped |
|---|---|---|
| **Real-home item co-occurrence** | Which products/materials actually appear together in real kitchens, by household type | Exists only inside private homes. Not in retail data (purchases ≠ current inventory), not in web data. Every Scan Session adds a sample |
| **Confirmation-corrected identification data** | Detected Object → user correction pairs on cluttered, real-kitchen imagery | Public vision datasets are staged or e-commerce imagery. The correction signal requires our confirmation UX and our catalog taxonomy. This is the training/eval asset for the ≥80% identification-precision target |
| **Completed-Swap outcomes by household type** | Which recommended actions get completed vs. abandoned, segmented by household profile, budget, and starting inventory | Requires owning the full recommend → act → verify loop. Influencers see clicks; retailers see purchases; only we see *recommendation → completion → rescan* |
| **Price-sensitivity of actions** | The relationship between Replacement Cost (C), user budget settings, and actual Swap completion | Requires the budget-aware RP engine plus outcome tracking. This calibrates `cost_factor(C, user budget)` against reality instead of guesswork |

**Hard constraint on this section:** customer content is never used for model training without explicit opt-in consent, and the graph must be built on consented, aggregated, minimized data (see SAFETY-PRIVACY-AND-COMPLIANCE.md). Two consequences we accept openly: (a) aggregate signals (co-occurrence statistics, correction rates, swap-completion rates) can improve the catalog, prompts, Scoring Rule Set calibration, and eval sets without touching raw customer imagery — design the pipelines that way; (b) the *opt-in rate* for contributing imagery to identification improvement is itself a strategic metric. A consent-built graph grows slower and survives regulation; a scraped-equivalent graph does not exist. This is a feature of the moat, not a bug — see Risk 4.

### 3.4 The flywheel

```mermaid
flowchart TD
    A[Kitchen Scan\ncompleted] --> B[Detected Objects\nconfirmed / corrected]
    B --> C[Exposure Graph grows:\nco-occurrence, corrections,\nusage context]
    C --> D[Better identification precision\n+ better-calibrated RP ranking]
    D --> E[Action Queue users trust:\nright items, right order,\nright budget]
    E --> F[Swaps completed\n+ rescans verify progress via HPS]
    F --> G[Outcome + price-sensitivity\ndata accrues]
    G --> C
    F --> H[Shares, referrals,\nsubscriptions]
    H --> A
    subgraph Consent boundary
        C
        G
    end
```

Two loops share one engine: an inner **data loop** (scan → confirm → graph → better recommendations → completed Swaps → outcomes → graph) and an outer **growth loop** (completed Swaps → visible progress → shares/referrals → new scans). The consent boundary marks that graph-side learning operates only on consented, aggregated data.

### 3.5 Honest maturity statement

The Exposure Graph is a **Phase 4 moat built on Phase 1–3 plumbing**. At 100–500 Private Beta households it is a dataset, not a defense (see Risk 5). What matters now is that every schema, consent flow, and event we ship makes the graph *possible* — the cheap decision today is designing the joins; the expensive mistake is shipping three phases of product that never wrote the edges.

---

## 4. Secondary moats

### 4.1 The Evidence Ledger as an accumulating editorial asset

The Evidence Ledger is not "a list of citations" — it is a versioned, expert-reviewed editorial product: an E assignment (0–4) per material×pathway pair, with review dates driving Data Freshness (DF), a draft → expert-reviewed → published workflow, and every user-facing claim template signed off by scientific advisors (a Phase 2 exit criterion). Reproducing it credibly requires recruiting cautious experts, building the review workflow, and accumulating the assessments item by item — slow by construction. Like EWG's database, it compounds with age; unlike EWG's, it is wired into a deterministic scoring engine and carries explicit uncertainty (Confidence Bands, DF decay) rather than standalone hazard ratings. The asset is *accountable judgment*, which LLMs cannot substitute for (see Risk 6). In Later Expansion it can stand alone as the Knowledge Layer content product.

### 4.2 Independence and trust brand

Commercial separation is structural, not aspirational: scoring services and tables have no read access to commercial/affiliate data, separate teams and approval paths, a published independence policy, and brands that can submit data but cannot buy scores. In a category where the default monetization is affiliate-ranked fear content, verifiable independence is rare and self-reinforcing — every year without a pay-to-rank scandal widens the gap, and the architecture (auditable SQL separation, per TECHNICAL-ARCHITECTURE.md) makes the claim checkable rather than rhetorical.

### 4.3 The confirmation loop improving identification

Generic vision models will keep improving for everyone (Risk 3). What stays ours is the *last mile*: mapping cluttered real-kitchen imagery onto our curated catalog taxonomy, knowing which categories confuse users and models, which Follow-up Question resolves which ambiguity cheapest, and where the taxonomy needs new nodes. The identification-correction review queue (admin tooling, Phase 1–2) turns every user correction into catalog and prompt improvements — a per-domain accuracy edge that survives model commoditization because it lives in the taxonomy, eval sets, and question-selection logic, not in the base model.

### 4.4 Category definition: Personal Exposure OS

We are naming the category — **Personal Exposure OS** — and the wedge phrase "scan your kitchen and receive a personalized, budget-aware plan showing which changes may matter most." Category creators get the durable benefits: the press shorthand, the SEO head-terms, the comparison-table frame ("does it map the home or just the barcode?"), and the default position in every "X vs. UNSEEN" article. This is the weakest moat on its own (categories get stolen by whoever has distribution — see Risks 1–2), but it multiplies the others: the restraint brand plus the category name is what makes UNSEEN the *reference implementation* competitors are measured against.

---

## 5. Honest moat risks and counters

This section is written to have teeth. Each risk includes a sober severity read, what we would actually do, and the tripwire that tells us it is happening.

### Risk 1 — Big-tech platform entry (Apple Health / Google ecosystem)

**The threat.** Apple owns the camera, the health data layer, the privacy brand, and distribution to every US household we want. Google owns search intent for "is X safe" and world-class vision models. Either could ship a "home wellness scan" feature and reach more households in a week than we will in five years.

**Why it's serious.** No counter-positioning survives an OS-level default. If Apple ships it, our consumer wedge is directly hit.

**The honest read.** Both companies are structurally conservative exactly where this product lives: environmental-exposure relevance claims are editorial, liability-adjacent, and require an accountable evidence stance — the opposite of platform-neutral features. Apple's health strategy has favored sensor-measured, clinically validated signals; a curated opinion about your frying pan is neither. The realistic big-tech version is shallow (generic object recognition + generic advice), because depth requires the Evidence Ledger, the expert review workflow, and the liability appetite.

**Counter-strategy.** (a) Be the depth layer they won't build: expert-reviewed evidence, deterministic scoring, budget-aware prioritization. (b) Move fast enough that by the time the category is proven, UNSEEN is the brand the press compares any platform feature against. (c) Accept that in the platform-entry world, the surviving positions are "the trusted independent" and "the acquisition" — both require the Evidence Ledger and Exposure Graph to be real, which is the same work either way.
**Tripwire.** Platform health-API expansions toward home/environment; camera-based home-inventory features in OS betas; hiring in environmental health at either company.

### Risk 2 — Yuka (or an EWG-class incumbent) expands beyond the barcode

**The threat.** The most credible direct threat in this document. Yuka has the users, the trust brand, the "point your phone at things" habit, and an obvious adjacency: "now scan your shelf, not just the label." EWG has the evidence brand and could bolt on capture.

**Why it's serious.** They start with distribution and consumer trust we have to earn from zero. If Yuka ships photo-based shelf scanning before our Phase 3 (Public MVP, months 6–12), we lose the "first" narrative entirely.

**The honest read.** Product-DNA transitions are hard but not impossible. What actually protects us is that "scan the room" is a different product, not a bigger scanner: it needs an unbarcoded-object taxonomy, a confirmation UX, Follow-up Questions for invisible attributes, usage/frequency modeling, a budget-aware ranking engine, and a household system of record. A barcode company's economics, UX, and database are all organized around the SKU lookup. Their fastest path dilutes their core simplicity ("green/red verdict") into exactly the uncertainty-laden territory where our restraint brand and Confidence Bands are native.

**Counter-strategy.** (a) Win on *prioritization depth*, not scanning — the defensible sentence is "UNSEEN told me the right three things for $50," which requires the whole engine. (b) Build the unbarcoded-kitchen catalog to 1,000+ scored items (Phase 3 target) before they care. (c) Treat their possible entry as validation in the press narrative, and be ready with the comparison frame from Section 2.2.
**Tripwire.** Yuka/EWG job postings or app permissions touching general camera capture beyond barcode/label; any "scan your kitchen" creator campaign from an incumbent.

### Risk 3 — Open-source and frontier vision commoditizes identification

**The threat.** Within the planning horizon, cheap open-weight multimodal models will identify kitchen objects roughly as well as anyone's pipeline. "AI that recognizes your stuff" becomes a weekend project, and a wave of thin clones launches.

**The honest read.** Correct, and we should plan as if it is already true. Identification was never the moat — the canon architecture already treats vision as a swappable commodity behind a model-agnostic adapter.

**Counter-strategy.** (a) Let commoditization cut our per-scan cost (the $0.05–$0.15/scan planning assumption should fall). (b) Keep the value in what clones cannot copy in a weekend: the Evidence Ledger, the deterministic Scoring Rule Set with expert sign-off, the confirmation-loop taxonomy edge (4.3), and the graph. (c) Expect clone-wave fear apps to overclaim, get burned by FTC substantiation standards, and make our restraint positioning more valuable — the counter to commoditized identification is *accountability*, which does not commoditize.
**Tripwire.** Open-weight models hitting our top-20-category precision bar on our own eval set (run this eval quarterly).

### Risk 4 — Data-privacy backlash undermines the graph

**The threat.** The moat is built from imagery of the inside of people's homes — among the most sensitive consumer data that exists. One scandal (ours *or a competitor's*) reframes the entire category as surveillance: "app that photographs your kitchen sells your data." Regulation (CCPA/CPRA and successors) could restrict exactly the aggregation the graph depends on. This risk attacks the primary moat directly: a graph we cannot ethically build is not a moat.

**The honest read.** The tension is real and permanent: the graph wants data; the brand promise is restraint. Any strategy that resolves this by quietly maximizing collection destroys the trust asset that makes the graph worth building.

**Counter-strategy.** (a) Privacy as architecture, not policy: private-by-default storage, no public storage URLs, raw video never retained once keyframes are processed, deletion/export self-service, no training on customer content without explicit opt-in (all committed in SAFETY-PRIVACY-AND-COMPLIANCE.md). (b) Build graph learning on aggregates and consented contributions from day one, so a regulatory tightening is a non-event for us and a crisis for scraped-data competitors. (c) Make privacy posture a *marketed* differentiator, so a category scandal drives users toward us. (d) Track opt-in contribution rate as a strategic KPI; if it is too low to compound the graph, that is an existential product problem to solve with value exchange (e.g., better identification for contributors), never with dark patterns.
**Tripwire.** Opt-in rate below viability threshold in Private Beta (threshold to be set in Phase 2 — open question); any state AG action against a home-scanning app; app-store policy changes on home imagery.

### Risk 5 — Cold start: the graph is only a moat at scale

**The threat.** Sections 3 and 4 describe assets that mostly do not exist yet. At Phase 2 scale (100–500 households) the Exposure Graph is a small table, the Evidence Ledger covers one room, and "category definition" is a phrase in our own documents. A well-funded fast-follower entering at month 9 with $5M starts roughly even on data and can outspend us on everything else.

**The honest read.** For the first 12–18 months, the moat is **not data**. Anyone on the team who says otherwise is confusing the destination with the road. Pre-scale, our actual defenses are: (a) *speed and focus* — a narrow wedge, a small team, and AI-accelerated development against incumbents' committee timelines; (b) *the Evidence Ledger head start* — expert recruitment and review workflows take calendar time that money compresses poorly, and advisor sign-off is a Phase 2 exit criterion precisely so the asset is real before launch; (c) *craft in the confirmation UX* — the ≥80%-precision-with-confirmation loop is earned iteration in real cluttered kitchens, which requires beta households, which requires trust; (d) *the restraint brand* — cheap to copy in words, expensive to copy in behavior, because it forecloses the fear-marketing growth shortcuts a funded competitor will be pressured to take.

**Counter-strategy.** Sequence the moats: Phases 0–2 defend with speed, evidence credibility, and UX craft; Phase 3 adds the catalog (1,000+ scored items) and brand; Phase 4 is when the graph starts to defend itself. Instrument graph growth from Phase 1 so we know whether the destination moat is actually accruing — scans with confirmations, opt-in rate, Swap-outcome coverage per household type.
**Tripwire.** A funded competitor cloning the wedge with fear marketing and outgrowing us on installs — expected, survivable, and the moment to double down on trust rather than chase their tactics.

### Risk 6 — Evidence commoditization

**The threat.** Plain-English science summaries are now free: any chatbot summarizes the microplastics literature on demand; regulators (EPA/HHS activity on microplastics and PFAS) may publish consumer-facing guidance; rating databases keep expanding. If "the evidence" is free, why pay $15/mo?

**The honest read.** Raw evidence *is* a commodity and will get more so. If our value proposition were "we summarize studies," we would already be dead.

**Counter-strategy.** The paid product is not evidence — it is the *application* of evidence to your specific inventory, usage, budget, and uncertainty: `IRE = 100 × norm(E) × norm(F) × U × P` needs F and U, which only the household model has; RP needs A, C, and the user's budget. A chatbot can restate what E4 consensus says about a material; it cannot tell you it is *your* third-most-relevant item, that a $22 alternative exists, and that resolving its Material Confidence needs one Follow-up Question. Free regulator guidance is an *input* we ingest into the Ledger (raising E where warranted), not a substitute. The Ledger's defensible core is accountable, versioned, dated expert judgment wired to a deterministic engine — a chatbot answer has no version, no reviewer, and no accountability. If commoditized evidence erodes willingness to pay anyway, that surfaces in must-validate question 4 (willingness to pay), and we would learn it in Phase 3, not after scaling.
**Tripwire.** Beta interviews where users say "I just ask ChatGPT" *after* seeing their Action Queue — that specific comparison is the signal to watch in Phase 2 research.

---

## 6. What we must NOT do (moat-preserving constraints)

Each of these would buy short-term revenue or growth by liquidating the asset this entire document is about. They are standing constraints, not preferences; several are already structural commitments in SAFETY-PRIVACY-AND-COMPLIANCE.md.

| Prohibited action | Why it destroys the moat |
|---|---|
| **Sell scores or ranking influence** — affiliate commissions, brand payments, or partnerships affecting IRE, RP, or Alternatives ordering in any way | The independence brand (4.2) is binary: one credible pay-to-rank incident and it is gone, retroactively poisoning every recommendation ever made. Structural separation (no read access from scoring to commercial data, separate approval paths, published policy) exists so this is *impossible*, not merely disallowed |
| **Train on customer content without explicit opt-in consent** — including "anonymized" raw imagery shortcuts | Converts our largest data asset into our largest liability (Risk 4), invites regulatory action, and breaks the consent-built-graph advantage that makes the moat regulation-proof. All graph learning flows through the consent boundary in 3.4 |
| **Fear marketing** — banned words ("toxic," "poison," "dangerous," "contaminated" as claims about a user's items, "detected" for anything microscopic), disease-prevention promises, alarm-first creative | Trust-through-restraint (2.3) is the brand position; fear is the competitor's commodity playbook and the FTC's enforcement target. One panic-bait campaign converts us from "the trusted decision layer" into one more influencer with an app |
| **Claim detection or diagnosis** — implying the camera measures contamination, or that HPS measures disease risk | Breaks the general-wellness regulatory positioning, voids advisor sign-off, and hands every competitor the "UNSEEN overclaims" narrative. The canonical disclaimer is non-negotiable copy |
| **Let the LLM become the source of scientific truth** — generating claims or citations from memory instead of templated Evidence Ledger retrievals | Dissolves the Evidence Ledger's accountability (4.1) — the one property that survives evidence commoditization (Risk 6). The model explains; the evidence engine decides |
| **Chase breadth before the wedge works** — rooms, hardware, marketplace, B2B data sales before Phase 3 exit criteria are met | Every premature surface dilutes the small team's execution speed, which is the *actual* moat pre-scale (Risk 5). B2B data products in particular must wait until the consent, aggregation, and anonymization posture is proven — selling household-derived insights early is Risk 4 self-inflicted |

---

## Open questions

- **Opt-in economics of the graph:** what opt-in contribution rate do we need for the Exposure Graph to compound meaningfully, and what value exchange (better identification? early features?) earns it without dark patterns? Threshold must be set before Phase 2. (Feeds OPEN-QUESTIONS.md.)
- **Category defense:** should we invest in defensive naming assets for "Personal Exposure OS" (trademark screening, definitional content/SEO), or is category naming not worth defending until Phase 3?
- **B2B graph monetization boundary:** the deck's Platform tier (retailer insights, anonymous market data) is Later Expansion — what governance test must anonymized/aggregate data products pass before they are compatible with the privacy positioning, and who signs off (advisors? external audit?)?
- **Testing partnerships as moat vs. commodity:** do Phase 4 lab partnerships need any exclusivity to contribute to defensibility, or is the graph integration of Confirmed Lab Results defensible with fully non-exclusive partners?
- **Competitive watch cadence:** Section 5 tripwires (Yuka capture features, platform health APIs, open-weight vision evals, opt-in rates) need an owner and a review cadence — proposing quarterly, at each phase-gate retro at minimum.
- **Canon tension (minor):** the canon lists Mermaid as encouraged in USER-FLOWS.md, TECHNICAL-ARCHITECTURE.md, and DATA-MODEL.md; this document includes the flywheel diagram (Section 3.4) because the moat brief requires it. Confirm the canon's Mermaid list is permissive, not exclusive.
