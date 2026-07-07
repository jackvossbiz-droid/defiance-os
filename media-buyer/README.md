# Adjutant — AI media buyer for Meta ads

Adjutant connects to one Meta (Facebook/Instagram) ad account, syncs performance every 3 hours, has Claude analyze results daily as a senior media buyer, and executes the changes **you approve** through the Meta Marketing API. Deterministic rules run underneath the AI; hard safety rails run underneath everything.

**v1 is single-tenant by design** — Meta grants new apps Development Mode access only, which works on ad accounts owned by your own Business Manager. The schema is built for v2 multi-tenancy from day one (every ad-data table carries `account_id`; `organizations` and per-user Meta OAuth slot in without a rewrite — grep for `TODO(v2)`).

## Try it in 30 seconds (demo mode)

```bash
npm install
DEMO_MODE=1 npm run dev
```

With `DEMO_MODE=1` (or simply no `SUPABASE_URL` set) the app serves a deterministic, realistic 60-day fake dataset — dashboard, drill-downs, approval queue (approve/reject actually simulate execution through the mock Meta client, including safety rails), rules, digests, settings. Deploy to Vercel with zero env vars and it runs the same way.

## Architecture

```
Vercel Cron ── every 3h──▶ /api/cron/ingest ──▶ lib/meta/ingest ──▶ meta_snapshots (raw, audit)
                                                                └─▶ campaigns / ad_sets / ads / daily_metrics
Vercel Cron ──daily 6am ET──▶ /api/cron/analyze
    1. lib/rules/engine    deterministic rules  ──▶ action_queue (source='rule')
    2. lib/ai/analyst      report → Claude → zod ─▶ action_queue (source='ai')
    3. lib/ai/digest       second Claude call ────▶ digests + Resend email

/queue  Approve ──▶ lib/safety/rails (hard caps, in code) ──▶ lib/meta/actions ──▶ executed_actions
        Reject ───▶ review note ──▶ fed back into future analysis prompts
```

Key invariants:

- **Windows never disagree.** today/yesterday/3d/7d/30d are all aggregations over `daily_metrics` rows (`lib/metrics/windows.ts`) — no per-window storage to drift.
- **Every proposal is auditable.** `analysis_runs` stores the exact JSON sent to Claude and the raw text that came back.
- **Rails live in code, not the prompt** (`lib/safety/rails.ts`): +20%/24h max budget increase per entity, −30%/day max decrease, account daily-budget ceiling, `is_protected` campaigns untouchable, all destructive actions require approval. A violating action fails — it is never silently clamped. Autopilot exists per rule (default OFF) and only ever applies to low-risk action types.
- **One SDK boundary.** Only `lib/meta/client.ts` imports the Meta SDK; everything else uses the `MetaService` interface (`lib/meta/types.ts`), so the mock (`lib/meta/mock.ts`) swaps in for demos and tests.
- **A failed AI run never breaks anything.** Failures are recorded on `analysis_runs` / `digests`; the cron and queue carry on.

## Full setup (production mode)

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/0001_init.sql` in the SQL editor (or `supabase db push`). RLS is enabled on every table, keyed on `account_members`.
3. Copy the project URL and keys into `.env` (see `.env.example`): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Seed realistic fake data so the UI works before your first real sync: `npm run seed`.
5. Auth (v1): Supabase Dashboard → Authentication → Add user (email + password). Then link the user to the account:
   ```sql
   insert into account_members (account_id, user_id)
   select a.id, u.id from accounts a, auth.users u where u.email = 'you@example.com';
   ```

### 2. Meta Business Manager — where exactly to click

1. **Create the app**: [developers.facebook.com/apps](https://developers.facebook.com/apps) → Create App → type **Business** → link it to your Business Manager. Add the **Marketing API** product. Copy `META_APP_ID` and `META_APP_SECRET` (App Settings → Basic).
2. **Create a system user**: [business.facebook.com/settings](https://business.facebook.com/settings) → Users → **System users** → Add → role **Admin** (or Employee + explicit asset access).
3. **Assign the ad account**: still in System users → your user → **Add assets** → Ad accounts → pick your account → enable **Manage campaigns**.
4. **Generate the token**: System users → **Generate new token** → select your app → scopes **`ads_management`** and **`ads_read`** → expiry **Never**. This is `META_SYSTEM_USER_TOKEN`.
5. **Ad account id**: Ads Manager URL or Business settings → Ad accounts — prefix with `act_` (e.g. `act_1202…`). This is `META_AD_ACCOUNT_ID`.

Development Mode is enough for all of this because the app and the ad account live in the same Business Manager. App Review / Business Verification only become necessary for v2 (third-party accounts).

### 3. Anthropic + Resend

- `ANTHROPIC_API_KEY` from [console.anthropic.com](https://console.anthropic.com). Model defaults to `claude-sonnet-4-6` (`ANTHROPIC_MODEL` to override).
- `RESEND_API_KEY`, `DIGEST_EMAIL_TO`, `DIGEST_EMAIL_FROM` from [resend.com](https://resend.com) (domain must be verified). Digests are stored either way; email just silently reports "not configured" until set.

### 4. Vercel

1. Import the repo; set **Root Directory** to `media-buyer`.
2. Add every variable from `.env.example` (set `DEMO_MODE=0`), plus `CRON_SECRET` (any long random string — Vercel sends it as `Authorization: Bearer` on cron invocations).
3. `vercel.json` schedules ingestion every 3h and analysis at 10:00 UTC (6am ET during daylight time; Vercel crons are UTC-only, so it's 5am ET in winter — adjust if you care).

Manual triggers for testing:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://your-app.vercel.app/api/cron/ingest
curl -H "Authorization: Bearer $CRON_SECRET" https://your-app.vercel.app/api/cron/analyze
```

## Project layout

```
app/(dashboard)/          overview · campaigns (+drill-down) · queue · rules · digests · settings
app/api/cron/             ingest (3h) · analyze (daily) — CRON_SECRET-guarded
app/api/                  analysis/run · queue/[id] · rules · notes · settings
lib/meta/                 client (SDK wrapper: backoff + api_log) · ingest · actions · mock · token (v2 swap point)
lib/ai/                   analyst · digest · prompts · schemas (zod + defensive JSON parsing)
lib/rules/engine.ts       IF metric over window crosses threshold THEN propose action
lib/safety/rails.ts       hard caps, pure functions
lib/metrics/windows.ts    daily rows → windows + deltas
lib/data/                 DataSource interface · demo (fixtures) · supabase implementations
supabase/migrations/      schema + RLS
scripts/seed.ts           seed Supabase with the demo dataset
```

## Quality notes

- TypeScript strict; zod validation on every external input (Meta responses, Claude responses, all API route bodies).
- Every Meta call retries rate limits with exponential backoff and writes an `api_log` row per attempt; Anthropic calls are logged too.
- Claude's response is parsed defensively (fence-stripping → bracket slicing → `JSON.parse` → per-item zod) — one malformed item never discards a run.
- `meta_snapshots` keeps every raw API payload as the audit trail behind the normalized tables.
