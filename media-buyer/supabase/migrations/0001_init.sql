-- ═══════════════════════════════════════════════════════════════════════════
-- Adjutant — initial schema
-- Every ad-data table carries account_id from day one so v2 multi-tenancy is
-- additive (organizations table + accounts.org_id NOT NULL), not a rewrite.
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Tenancy spine ────────────────────────────────────────────────────────────
-- TODO(v2): create organizations table; accounts.org_id becomes NOT NULL FK.
-- TODO(v2): create meta_credentials table (per-org encrypted OAuth tokens);
--           lib/meta/token.ts is the single code swap point.

create table accounts (
  id                         uuid primary key default gen_random_uuid(),
  org_id                     uuid,                       -- v2: FK -> organizations
  meta_account_id            text unique not null,       -- "act_XXXXXXXX"
  name                       text not null,
  currency                   text not null default 'USD',
  target_roas                numeric not null default 2.5,
  daily_budget_ceiling_cents bigint not null default 50000,
  timezone                   text not null default 'America/New_York',
  created_at                 timestamptz not null default now()
);

create table account_members (
  account_id uuid not null references accounts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       text not null default 'owner',              -- owner|admin|viewer (v2 enforces)
  created_at timestamptz not null default now(),
  primary key (account_id, user_id)
);

-- ── Meta entity mirror ───────────────────────────────────────────────────────

create table campaigns (
  id                 uuid primary key default gen_random_uuid(),
  account_id         uuid not null references accounts(id) on delete cascade,
  meta_id            text not null,
  name               text not null,
  objective          text,
  status             text not null,                      -- ACTIVE|PAUSED|ARCHIVED
  daily_budget_cents bigint,
  is_protected       boolean not null default false,     -- hard rail: never touched
  raw                jsonb,
  first_seen_at      timestamptz not null default now(),
  last_synced_at     timestamptz not null default now(),
  unique (account_id, meta_id)
);

create table ad_sets (
  id                 uuid primary key default gen_random_uuid(),
  account_id         uuid not null references accounts(id) on delete cascade,
  campaign_id        uuid not null references campaigns(id) on delete cascade,
  meta_id            text not null,
  name               text not null,
  status             text not null,
  daily_budget_cents bigint,
  targeting_summary  jsonb,
  raw                jsonb,
  first_seen_at      timestamptz not null default now(),
  last_synced_at     timestamptz not null default now(),
  unique (account_id, meta_id)
);

create table ads (
  id                     uuid primary key default gen_random_uuid(),
  account_id             uuid not null references accounts(id) on delete cascade,
  ad_set_id              uuid not null references ad_sets(id) on delete cascade,
  meta_id                text not null,
  name                   text not null,
  status                 text not null,
  creative_id            text,
  creative_thumbnail_url text,
  raw                    jsonb,
  first_seen_at          timestamptz not null default now(),
  last_synced_at         timestamptz not null default now(),
  unique (account_id, meta_id)
);

-- ── Metrics ──────────────────────────────────────────────────────────────────
-- One row per entity per calendar day. Windows (today/3d/7d/30d) are computed
-- by aggregating daily rows so every surface agrees on the numbers. Today's
-- partial row is upserted on each 3h sync.

create table daily_metrics (
  id                   bigint generated always as identity primary key,
  account_id           uuid not null references accounts(id) on delete cascade,
  level                text not null check (level in ('account','campaign','ad_set','ad')),
  entity_meta_id       text not null,                    -- '' at account level
  date                 date not null,
  spend_cents          bigint not null default 0,
  impressions          bigint not null default 0,
  clicks               bigint not null default 0,
  ctr                  numeric,
  cpc_cents            bigint,
  cpm_cents            bigint,
  purchases            bigint not null default 0,
  purchase_value_cents bigint not null default 0,
  roas                 numeric,
  frequency            numeric,
  unique (account_id, level, entity_meta_id, date)
);

create index daily_metrics_lookup
  on daily_metrics (account_id, level, entity_meta_id, date desc);

-- Raw API responses: the audit trail behind the normalized tables.
create table meta_snapshots (
  id         bigint generated always as identity primary key,
  account_id uuid not null references accounts(id) on delete cascade,
  kind       text not null,                              -- campaigns|ad_sets|ads|insights
  params     jsonb,
  payload    jsonb not null,
  fetched_at timestamptz not null default now()
);

create index meta_snapshots_recent on meta_snapshots (account_id, fetched_at desc);

-- Every outbound call to Meta / Anthropic / Resend.
create table api_log (
  id          bigint generated always as identity primary key,
  account_id  uuid references accounts(id) on delete set null,
  provider    text not null,                             -- meta|anthropic|resend
  endpoint    text,
  method      text,
  status      int,
  duration_ms int,
  error       text,
  retry_count int not null default 0,
  created_at  timestamptz not null default now()
);

create index api_log_recent on api_log (created_at desc);

-- ── Intelligence layer ───────────────────────────────────────────────────────

create table strategy_notes (
  id         uuid primary key default gen_random_uuid(),
  account_id uuid not null references accounts(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete set null,
  content    text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create table analysis_runs (
  id            uuid primary key default gen_random_uuid(),
  account_id    uuid not null references accounts(id) on delete cascade,
  trigger       text not null check (trigger in ('cron','manual')),
  status        text not null default 'running'
                check (status in ('running','succeeded','failed')),
  report_input  jsonb,                                   -- exact JSON sent to Claude
  raw_response  text,                                    -- exact text received back
  error         text,
  input_tokens  int,
  output_tokens int,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz
);

create table rules (
  id             uuid primary key default gen_random_uuid(),
  account_id     uuid not null references accounts(id) on delete cascade,
  name           text not null,
  is_enabled     boolean not null default true,
  level          text not null check (level in ('campaign','ad_set','ad')),
  metric         text not null,                          -- spend|roas|ctr|frequency|purchases|cpc
  window         text not null,                          -- today|yesterday|3d|7d|30d
  operator       text not null check (operator in ('gt','lt','gte','lte')),
  threshold      numeric not null,
  action_type    text not null,
  action_params  jsonb,                                  -- e.g. {"budget_change_pct": -20}
  autopilot      boolean not null default false,         -- OFF: proposals still need approval
  cooldown_hours int not null default 24,
  created_at     timestamptz not null default now()
);

create table action_queue (
  id               uuid primary key default gen_random_uuid(),
  account_id       uuid not null references accounts(id) on delete cascade,
  analysis_run_id  uuid references analysis_runs(id) on delete set null,
  source           text not null check (source in ('ai','rule')),
  rule_id          uuid references rules(id) on delete set null,
  type             text not null check (type in (
                     'pause_ad','pause_ad_set','increase_budget','decrease_budget',
                     'flag_creative_fatigue','recommend_new_creative',
                     'duplicate_winner','no_action')),
  target_level     text,
  target_meta_id   text,
  target_name      text,
  current_state    jsonb,
  proposed_change  jsonb,
  reasoning        text,
  confidence       text check (confidence in ('high','medium','low')),
  estimated_impact text,
  status           text not null default 'pending'
                   check (status in ('pending','approved','rejected','executed','failed','expired')),
  review_note      text,                                 -- rejection notes feed future prompts
  reviewed_by      uuid references auth.users(id) on delete set null,
  reviewed_at      timestamptz,
  created_at       timestamptz not null default now()
);

create index action_queue_pending on action_queue (account_id, status, created_at desc);

-- Immutable record of what was actually executed against Meta.
create table executed_actions (
  id              uuid primary key default gen_random_uuid(),
  account_id      uuid not null references accounts(id) on delete cascade,
  action_queue_id uuid unique not null references action_queue(id) on delete cascade,
  executed_by     uuid references auth.users(id) on delete set null,  -- null = autopilot
  before_state    jsonb not null,
  after_state     jsonb,
  meta_response   jsonb,
  success         boolean not null,
  error           text,
  executed_at     timestamptz not null default now()
);

create index executed_actions_recent on executed_actions (account_id, executed_at desc);

create table digests (
  id              uuid primary key default gen_random_uuid(),
  account_id      uuid not null references accounts(id) on delete cascade,
  analysis_run_id uuid references analysis_runs(id) on delete set null,
  date            date not null,
  content_md      text not null,
  email_sent      boolean not null default false,
  email_error     text,
  created_at      timestamptz not null default now(),
  unique (account_id, date)
);

-- ── Row Level Security ───────────────────────────────────────────────────────
-- Server-side code uses the service-role key (bypasses RLS). Browser reads go
-- through the anon key and are scoped to accounts the user is a member of.

create or replace function is_account_member(acct uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from account_members
    where account_id = acct and user_id = auth.uid()
  );
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'accounts','campaigns','ad_sets','ads','daily_metrics','meta_snapshots',
    'api_log','strategy_notes','analysis_runs','rules','action_queue',
    'executed_actions','digests'
  ] loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

alter table account_members enable row level security;

create policy member_select_own_memberships on account_members
  for select using (user_id = auth.uid());

create policy member_select_accounts on accounts
  for select using (is_account_member(id));

-- Read access for members on every account-scoped table.
create policy member_select on campaigns        for select using (is_account_member(account_id));
create policy member_select on ad_sets          for select using (is_account_member(account_id));
create policy member_select on ads              for select using (is_account_member(account_id));
create policy member_select on daily_metrics    for select using (is_account_member(account_id));
create policy member_select on meta_snapshots   for select using (is_account_member(account_id));
create policy member_select on api_log          for select using (account_id is not null and is_account_member(account_id));
create policy member_select on strategy_notes   for select using (is_account_member(account_id));
create policy member_select on analysis_runs    for select using (is_account_member(account_id));
create policy member_select on rules            for select using (is_account_member(account_id));
create policy member_select on action_queue     for select using (is_account_member(account_id));
create policy member_select on executed_actions for select using (is_account_member(account_id));
create policy member_select on digests          for select using (is_account_member(account_id));

-- Member-writable tables (settings-style data; execution paths stay server-side).
create policy member_write_notes on strategy_notes
  for all using (is_account_member(account_id)) with check (is_account_member(account_id));
create policy member_write_rules on rules
  for all using (is_account_member(account_id)) with check (is_account_member(account_id));
create policy member_update_accounts on accounts
  for update using (is_account_member(id)) with check (is_account_member(id));
