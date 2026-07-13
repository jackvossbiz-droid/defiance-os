---
name: verify
description: Build, launch, and drive the UNSEEN Phase 0 prototype end-to-end to verify changes at the UI surface.
---

# Verifying the UNSEEN prototype

Build and serve (from `unseen/apps/prototype`):

```bash
npm install
npm run build
cd dist && python3 -m http.server 4317 &
```

Drive headless with the repo-root `playwright-core` and the preinstalled browser:

```js
import { chromium } from '/home/user/defiance-os/node_modules/playwright-core/index.mjs'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage({ viewport: { width: 430, height: 900 } })
```

Happy-path flow worth driving after any change: welcome → profile → 12-question questionnaire
(every question skippable) → 8 guided shots (use `setInputFiles` on the hidden `input[type=file]`
for real-photo coverage, or click "Skip this shot") → "Identify items" → review (confirm pan
"Yes, and it is scratched"; correct the low-confidence bottle via "Wrong item" → `bottle-plastic`;
add `spatula-plastic`) → 5 follow-ups → results → plan → progress → "Simulate rescan".

Known checkpoints (pinned to docs/EXPOSURE-SCORING-SYSTEM.md worked examples):
- Pan card shows IRE **88** with **High confidence** after wear + high-heat + coating confirmed.
- Mug shows **Requires testing**; wooden spoon shows **Not yet assessed**; glass jars show
  "Low relevance — no action suggested".
- HPS is 0 while swaps are pending and moves only after "Simulate rescan".

Gotchas:
- UI copy uses typographic apostrophes (’) — Playwright `getByRole(name:)` must match them exactly.
- Step label (header) duplicates screen headings — use `getByRole('heading', …)` for waits.
- The scan → review transition has a ~1.4 s simulated identification delay.
- Cards are `div.rounded-xl` (used as the card-scoping locator).
- The app is deliberately single-theme (white); a host stamping `data-theme="dark"` must NOT change it —
  verify by loading the bundle inside a `<html data-theme="dark">` skeleton.
