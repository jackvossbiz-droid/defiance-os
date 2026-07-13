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

## Repository Documentation Map

- `/docs` — the working product plan (PRD, MVP scope, user flows, data model, architecture, scoring system, safety/privacy/compliance, roadmap, open questions, competitive moat). Read the relevant documents before implementing any feature.
- `/references` — source materials: the founder brief (`UNSEEN-FOUNDER-BRIEF.md`) and the pitch deck transcription (`UNSEEN-PITCH-DECK.md`). Vision context, not a technical specification.
- The pre-existing DefianceOS app (`src/`, `index.html`, `vite.config.js`) is a separate earlier project kept in this repository; do not modify it as part of UNSEEN work unless explicitly asked.
