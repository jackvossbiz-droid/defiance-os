import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ACTION_TYPES, RULE_METRICS, WINDOWS } from '@/lib/config';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

const RuleSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(120),
  isEnabled: z.boolean(),
  level: z.enum(['campaign', 'ad_set', 'ad']),
  metric: z.enum(RULE_METRICS),
  window: z.enum(WINDOWS),
  operator: z.enum(['gt', 'lt', 'gte', 'lte']),
  threshold: z.number().finite(),
  actionType: z.enum(ACTION_TYPES),
  actionParams: z.record(z.string(), z.unknown()).nullable(),
  autopilot: z.boolean(),
  cooldownHours: z.number().int().min(1).max(720),
});

export async function POST(req: NextRequest) {
  const parsed = RuleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues.map((i) => i.message).join('; ') }, { status: 400 });
  }
  const source = await getDataSource();
  const rule = await source.upsertRule(parsed.data);
  return NextResponse.json({ ok: true, rule });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 });
  const source = await getDataSource();
  await source.deleteRule(id);
  return NextResponse.json({ ok: true });
}
