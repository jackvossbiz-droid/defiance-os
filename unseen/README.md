# UNSEEN — application code

Phase 0 deliverable per `../docs/BUILD-ROADMAP.md`: the clickable Kitchen Scan prototype.

## Apps

- `apps/prototype` — the Phase 0 clickable web prototype (React + Vite + Tailwind, TypeScript). No accounts,
  no network calls, no real AI. Photo capture is real (device camera on phones, file picker on desktop) but
  strictly client-side — photos never leave the browser — and the identification list is a scripted stand-in
  for the Phase 1 vision backend. The deterministic scoring engine (`src/lib/scoring.ts`) implements
  `docs/EXPOSURE-SCORING-SYSTEM.md` §4 against the versioned rule set (`src/data/ruleset.v0.json`), and its
  tests pin the spec's worked examples.

```bash
cd apps/prototype
npm install
npm test          # scoring engine tests (incl. spec worked-example parity)
npm run dev       # local dev server
npm run build     # static build
```

## What is mocked (everything scientific)

Every identification, material, Evidence Strength value, freshness date, cost, and avoidability in the
prototype is an **illustrative placeholder**. No real citations exist in this codebase, by design — the real
product renders only expert-reviewed Evidence Ledger rows (`docs/SAFETY-PRIVACY-AND-COMPLIANCE.md` §7).

## Architecture note (documented deviation)

`docs/TECHNICAL-ARCHITECTURE.md` §15.4 proposes a pnpm-workspace monorepo with shared packages
(`scoring-engine`, `schemas`, `catalog`, …). For Phase 0 a single self-contained app is deliberately used
instead — workspace tooling adds infrastructure before there is a second consumer, and
`CLAUDE.md` requires preferring simple, testable systems. The scoring engine is already written as a pure,
I/O-free module so it can be lifted into `packages/scoring-engine` unchanged when the Expo app (Phase 1)
becomes its second consumer.
