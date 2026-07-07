import { NextResponse } from 'next/server';
import { isDemoMode } from '@/lib/config';
import { runAnalysis } from '@/lib/ai/analyst';
import { serviceClient } from '@/lib/db/server';
import { runRulesPass } from '@/lib/rules/engine';

export const maxDuration = 300;
export const dynamic = 'force-dynamic';

/** "Run Analysis" button — same pipeline as the daily cron, trigger='manual'. */
export async function POST() {
  if (isDemoMode()) {
    return NextResponse.json({
      ok: true,
      demo: true,
      message: 'Demo mode — the queue already contains sample proposals from a simulated run.',
    });
  }

  const db = serviceClient();
  const { data: account, error } = await db.from('accounts').select('id')
    .order('created_at').limit(1).single();
  if (error || !account) return NextResponse.json({ ok: false, error: 'No account configured' }, { status: 500 });

  let ruleProposals = 0;
  try {
    ruleProposals = await runRulesPass(db, account.id);
  } catch (err) {
    console.error('[analysis/run] rules pass failed', err);
  }

  const analysis = await runAnalysis({ db, accountId: account.id, trigger: 'manual' });
  return NextResponse.json({ ok: analysis.status === 'succeeded', ruleProposals, ...analysis });
}
