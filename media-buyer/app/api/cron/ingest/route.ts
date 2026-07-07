import { NextRequest, NextResponse } from 'next/server';
import { isDemoMode } from '@/lib/config';
import { serviceClient } from '@/lib/db/server';
import { MetaClient } from '@/lib/meta/client';
import { runIngestion } from '@/lib/meta/ingest';

export const maxDuration = 300;
export const dynamic = 'force-dynamic';

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return req.headers.get('authorization') === `Bearer ${secret}`;
}

/** Vercel Cron: every 3 hours. Pulls entities + insights into Supabase. */
export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (isDemoMode()) return NextResponse.json({ demo: true, message: 'Demo mode — ingestion skipped.' });

  try {
    const db = serviceClient();
    const { data: account, error } = await db.from('accounts').select('id, meta_account_id')
      .order('created_at').limit(1).single();
    if (error || !account) throw new Error('No account configured');

    const meta = await MetaClient.create(account.meta_account_id, async (entry) => {
      await db.from('api_log').insert({
        account_id: account.id, provider: entry.provider, endpoint: entry.endpoint,
        method: entry.method, status: entry.status, duration_ms: entry.durationMs,
        error: entry.error, retry_count: entry.retryCount,
      });
    });

    const result = await runIngestion(db, meta, account.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('[cron/ingest]', err);
    return NextResponse.json({ ok: false, error: String((err as Error)?.message ?? err) }, { status: 500 });
  }
}
