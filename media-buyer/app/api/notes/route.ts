import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDataSource } from '@/lib/data/source';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const parsed = z.object({ content: z.string().min(1).max(4000) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Invalid body' }, { status: 400 });
  const source = await getDataSource();
  const note = await source.addNote(parsed.data.content);
  return NextResponse.json({ ok: true, note });
}

export async function PATCH(req: NextRequest) {
  const parsed = z
    .object({ id: z.string(), isActive: z.boolean() })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Invalid body' }, { status: 400 });
  const source = await getDataSource();
  await source.setNoteActive(parsed.data.id, parsed.data.isActive);
  return NextResponse.json({ ok: true });
}
