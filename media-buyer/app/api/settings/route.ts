import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

const Schema = z.object({
  targetRoas: z.number().positive().max(100).optional(),
  dailyBudgetCeilingDollars: z.number().positive().max(1_000_000).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Invalid body' }, { status: 400 });
  const source = await getDataSource();
  await source.updateSettings({
    targetRoas: parsed.data.targetRoas,
    dailyBudgetCeilingCents:
      parsed.data.dailyBudgetCeilingDollars != null
        ? Math.round(parsed.data.dailyBudgetCeilingDollars * 100)
        : undefined,
  });
  return NextResponse.json({ ok: true });
}
