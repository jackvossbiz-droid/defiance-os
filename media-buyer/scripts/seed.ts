/**
 * Seed Supabase with the deterministic demo dataset so the full UI (and the
 * AI pipeline) is testable without Meta API access.
 *
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
 */
import { createClient } from '@supabase/supabase-js';
import {
  DEMO_ACCOUNT, DEMO_CAMPAIGNS, DEMO_NOTES, DEMO_QUEUE, DEMO_RULES,
  demoDigest, generateDailyMetrics,
} from '../lib/demo/fixtures';

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  const db = createClient(url, key, { auth: { persistSession: false } });
  const today = new Date();

  console.log('→ account');
  const { data: account, error: aErr } = await db
    .from('accounts')
    .upsert(
      {
        meta_account_id: DEMO_ACCOUNT.metaAccountId,
        name: DEMO_ACCOUNT.name,
        currency: DEMO_ACCOUNT.currency,
        target_roas: DEMO_ACCOUNT.targetRoas,
        daily_budget_ceiling_cents: DEMO_ACCOUNT.dailyBudgetCeilingCents,
        timezone: DEMO_ACCOUNT.timezone,
      },
      { onConflict: 'meta_account_id' },
    )
    .select('id')
    .single();
  if (aErr) throw aErr;
  const accountId = account.id as string;

  console.log('→ campaigns / ad sets / ads');
  for (const c of DEMO_CAMPAIGNS) {
    const { data: cRow, error } = await db
      .from('campaigns')
      .upsert(
        {
          account_id: accountId, meta_id: c.metaId, name: c.name, objective: c.objective,
          status: c.status, daily_budget_cents: c.dailyBudgetCents, is_protected: c.isProtected, raw: c,
        },
        { onConflict: 'account_id,meta_id' },
      )
      .select('id')
      .single();
    if (error) throw error;

    for (const s of c.adSets) {
      const { data: sRow, error: sErr } = await db
        .from('ad_sets')
        .upsert(
          {
            account_id: accountId, campaign_id: cRow.id, meta_id: s.metaId, name: s.name,
            status: s.status, daily_budget_cents: s.dailyBudgetCents,
            targeting_summary: s.targetingSummary, raw: s,
          },
          { onConflict: 'account_id,meta_id' },
        )
        .select('id')
        .single();
      if (sErr) throw sErr;

      for (const ad of s.ads) {
        const { error: adErr } = await db.from('ads').upsert(
          {
            account_id: accountId, ad_set_id: sRow.id, meta_id: ad.metaId,
            name: ad.name, status: ad.status, raw: ad,
          },
          { onConflict: 'account_id,meta_id' },
        );
        if (adErr) throw adErr;
      }
    }
  }

  console.log('→ daily metrics (60 days, all levels)');
  const metrics = generateDailyMetrics(today).map((m) => ({
    account_id: accountId, level: m.level, entity_meta_id: m.entityMetaId, date: m.date,
    spend_cents: m.spendCents, impressions: m.impressions, clicks: m.clicks,
    ctr: m.impressions > 0 ? m.clicks / m.impressions : null,
    cpc_cents: m.clicks > 0 ? Math.round(m.spendCents / m.clicks) : null,
    cpm_cents: m.impressions > 0 ? Math.round((m.spendCents / m.impressions) * 1000) : null,
    purchases: m.purchases, purchase_value_cents: m.purchaseValueCents,
    roas: m.spendCents > 0 ? m.purchaseValueCents / m.spendCents : null,
    frequency: m.frequency,
  }));
  for (let i = 0; i < metrics.length; i += 500) {
    const { error } = await db
      .from('daily_metrics')
      .upsert(metrics.slice(i, i + 500), { onConflict: 'account_id,level,entity_meta_id,date' });
    if (error) throw error;
    process.stdout.write(`  ${Math.min(i + 500, metrics.length)}/${metrics.length}\r`);
  }
  console.log();

  console.log('→ rules, notes, queue, digest');
  for (const r of DEMO_RULES) {
    await db.from('rules').insert({
      account_id: accountId, name: r.name, is_enabled: r.isEnabled, level: r.level,
      metric: r.metric, window: r.window, operator: r.operator, threshold: r.threshold,
      action_type: r.actionType, action_params: r.actionParams,
      autopilot: r.autopilot, cooldown_hours: r.cooldownHours,
    });
  }
  for (const n of DEMO_NOTES) {
    await db.from('strategy_notes').insert({ account_id: accountId, content: n.content, is_active: n.isActive });
  }
  for (const q of DEMO_QUEUE) {
    await db.from('action_queue').insert({
      account_id: accountId, source: q.source, type: q.type, target_level: q.targetLevel,
      target_meta_id: q.targetMetaId, target_name: q.targetName, current_state: q.currentState,
      proposed_change: q.proposedChange, reasoning: q.reasoning, confidence: q.confidence,
      estimated_impact: q.estimatedImpact, status: 'pending',
    });
  }
  const digest = demoDigest(today);
  await db.from('digests').upsert(
    { account_id: accountId, date: digest.date, content_md: digest.contentMd, email_sent: false },
    { onConflict: 'account_id,date' },
  );

  console.log(`✓ Seeded account ${DEMO_ACCOUNT.metaAccountId} (${accountId})`);
  console.log('  Remember: create a user in Supabase Auth and insert an account_members row to log in.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
