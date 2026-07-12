# UNSEEN Claude Code Build Prompt

## Public name

**UNSEEN**

**Tagline:** Know what you're living with.

**Category:** Personal Exposure OS

**Core wedge:** Scan your kitchen and receive a personalized, budget-aware plan showing which changes may matter most.

---

## First Claude Code prompt

You are joining me as the founding product engineer and technical strategist for a company called UNSEEN.

UNSEEN is a Personal Exposure Operating System. It helps households identify, understand, prioritize, and reduce potentially concerning environmental exposures associated with products, materials, water, air, packaging, cookware, clothing, cleaning products, household habits, and other parts of daily life.

Read every file inside the `/docs` and `/references` folders before responding. The UNSEEN pitch deck communicates the long-term company vision, but it is not yet a complete technical specification.

Do not write application code yet.

Your first assignment is to transform the company vision into a complete, realistic product plan.

Create the following files:

1. `/docs/PRODUCT-REQUIREMENTS-DOCUMENT.md`
2. `/docs/MVP-SCOPE.md`
3. `/docs/USER-FLOWS.md`
4. `/docs/DATA-MODEL.md`
5. `/docs/TECHNICAL-ARCHITECTURE.md`
6. `/docs/EXPOSURE-SCORING-SYSTEM.md`
7. `/docs/SAFETY-PRIVACY-AND-COMPLIANCE.md`
8. `/docs/BUILD-ROADMAP.md`
9. `/docs/OPEN-QUESTIONS.md`
10. `/docs/COMPETITIVE-MOAT.md`

The initial product wedge is:

“Scan your kitchen and receive a personalized, budget-aware plan showing which changes may matter most.”

The initial user experience should allow a household to:

- Create a private household profile.
- Complete a short lifestyle and habits questionnaire.
- Record a guided video or upload photographs of a kitchen.
- Identify visible household objects and probable product categories.
- Confirm, correct, add, or remove identified objects.
- Answer follow-up questions when an object's material or usage cannot be determined visually.
- See why an item was flagged.
- See the quality and limitations of the supporting evidence.
- Receive a prioritized action plan based on estimated relevance, frequency of use, method of use, cost, confidence, and ease of replacement.
- Set a replacement budget.
- Track completed changes over time.
- Compare household progress without presenting the score as a medical diagnosis.

Non-negotiable product principles:

- The app must never claim that a phone camera can directly detect microplastics, PFAS, VOCs, contamination, or microscopic particles.
- Computer vision may identify visible products and probable materials, but uncertain classifications must be presented as uncertain.
- Users must be able to correct every AI-generated identification.
- The system must distinguish evidence, assumptions, estimates, and confirmed laboratory results.
- The system must not diagnose disease or claim that replacing an item will prevent or cure a medical condition.
- Recommendations must avoid fear-based exaggeration.
- Every score must be explainable.
- Recommendations should prioritize meaningful, affordable changes instead of encouraging users to replace everything.
- Product scoring and commercial revenue must remain structurally separated.
- Private home photographs, videos, receipts, addresses, and household information must receive strong privacy protections.
- The product should be designed to support future water testing, air testing, laboratory partnerships, receipt integrations, barcode scanning, and additional household rooms.
- The long-term defensible asset is the Exposure Graph connecting products, materials, rooms, usage patterns, evidence, recommendations, laboratory results, and outcomes.

For the technical architecture, compare at least two credible implementation options and recommend one. Consider:

- React Native with Expo versus Flutter.
- A web-based prototype versus a native mobile application.
- Firebase versus Supabase.
- Object storage for private images and videos.
- Authentication.
- A relational product and evidence database.
- Computer-vision model integration.
- Retrieval of scientific evidence.
- Analytics.
- Human review and expert administration tools.
- Security, deletion, consent, encryption, and data retention.
- The future cost of processing images and video.
- How to prevent an AI model from inventing evidence or product information.

For the exposure scoring system, do not invent scientific certainty. Design a transparent decision-support framework with separate values for:

- Evidence strength.
- Identification confidence.
- Material confidence.
- Frequency of contact or use.
- Relevant use conditions, such as heating, abrasion, age, or food contact.
- Potential exposure pathway.
- Practical avoidability.
- Replacement cost.
- Recommendation priority.
- Data freshness.
- Unknown or missing information.

Explain which calculations should be deterministic, which may use AI assistance, and which require scientific or expert review.

The MVP must be narrow enough for a small founding team to test. Separate all features into:

- Required for prototype.
- Required for private beta.
- Required for public MVP.
- Later expansion.
- Explicitly excluded for now.

Produce a phased roadmap with measurable exit criteria for each phase.

When the documentation is complete, give me:

1. A concise summary of the recommended product.
2. The most dangerous assumptions in the business.
3. The five questions that must be validated before substantial development.
4. The exact first prototype that should be built.
5. A proposed repository structure.
6. A recommended technology stack.
7. A realistic list of what Fable 5 and Claude Code can build autonomously and where qualified human review will still be required.

Do not begin implementation until I review and approve the resulting plan.

---

## CLAUDE.md

# UNSEEN Project Instructions

## Company

UNSEEN is building a Personal Exposure Operating System that helps households identify, prioritize, and reduce potentially concerning environmental exposures in daily life.

The first product focuses exclusively on kitchens.

## Current Goal

Build and validate a trustworthy kitchen-scanning prototype before expanding into a complete household platform.

## Core Product Promise

Help users understand which changes may matter most, why they matter, how confident the system is, and what the most affordable next step is.

## Required Behavior

- Read the relevant product documentation before implementing features.
- Plan meaningful changes before editing code.
- Keep the prototype narrow.
- Prefer simple, testable systems over unnecessary infrastructure.
- Write maintainable, typed, documented code.
- Include input validation, error handling, loading states, empty states, and accessibility.
- Write tests for important scoring, privacy, authentication, and data-processing logic.
- Never fabricate scientific references, product ingredients, materials, certifications, or laboratory results.
- Clearly identify mocked, placeholder, estimated, or simulated data.
- Preserve user control over all AI-generated object identifications.
- Record confidence and source information with important classifications.
- Ask for human review when a decision could create medical, scientific, legal, privacy, or security risk.

## Scientific and Safety Boundaries

- Never claim that a camera directly detects microscopic particles or chemical contamination.
- Never provide medical diagnosis or treatment.
- Never describe the Exposure Score as a measurement of disease risk.
- Never claim that replacing one product guarantees a health outcome.
- Separate evidence strength from recommendation priority.
- Make uncertainty visible.
- Store citations and evidence provenance.
- Do not use an AI model as the final source of scientific truth.

## Privacy

Treat home images, videos, receipts, addresses, household profiles, test results, and behavioral information as highly sensitive.

- Collect the minimum necessary data.
- Use private storage by default.
- Do not expose storage URLs publicly.
- Do not use customer content for model training without explicit consent.
- Provide deletion and export pathways.
- Avoid retaining raw video when processed images or confirmed inventory data are sufficient.
- Never place secrets, tokens, private keys, or credentials in source control.

## Commercial Independence

The scoring system must not rank products more favorably because a company pays UNSEEN or participates in affiliate programs.

Commercial relationships and scientific scoring must remain structurally separated.

## Development Process

For every major feature:

1. Restate the intended user outcome.
2. Identify assumptions and risks.
3. Propose an implementation plan.
4. Implement the smallest useful version.
5. Run tests and quality checks.
6. Report what was completed, what remains mocked, and what requires human review.

Do not make major architecture changes without documenting the reason.
