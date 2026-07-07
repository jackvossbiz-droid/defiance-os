import { NextRequest, NextResponse } from 'next/server';
import { isDemoMode } from '@/lib/config';
import { assembleReport, runAnalysis } from '@/lib/ai/analyst';
import { generateDigest } from '@/lib/ai/digest';
import { serviceClient } from '@/lib/db/server';
import { runRulesPass } from '@/lib/rules/engine';

export const maxDuration = 300;
export const dynamic = 'force-dynamic';

/**
 * Vercel Cron: daily 6am ET. Order matters — deterministic rules first, then
 * the AI pass (both feed the same queue), then the digest. Each stage is
 * isolated: a failure is reported but never corrupts the queue or aborts the
 * stages that can still run.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (isDemoMode()) return NextResponse.json({ demo: true, message: 'Demo mode — analysis skipped.' });

  const db = serviceClient();
  const { data: account, error } = await db.from('accounts').select('id')
    .order('created_at').limit(1).single();
  if (error || !account) return NextResponse.json({ ok: false, error: 'No account configured' }, { status: 500 });

  const out: Record<string, unknown> = { ok: true };

  try {
    out.ruleProposals = await runRulesPass(db, account.id);
  } catch (err) {
    out.rulesError = String((err as Error)?.message ?? err);
  }

  const analysis = await runAnalysis({ db, accountId: account.id, trigger: 'cron' });
  out.analysis = analysis;

  try {
    const report = await assembleReport(db, account.id, new Date());
    out.digest = await generateDigest(db, account.id, report, analysis.runId);
  } catch (err) {
    out.digestError = String((err as Error)?.message ?? err);
  }

  return NextResponse.json(out);
}
