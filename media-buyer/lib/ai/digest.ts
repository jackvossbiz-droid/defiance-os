/**
 * Daily digest: second Anthropic call after each analysis run. Stores the
 * brief in `digests` and emails it via Resend. Failures are recorded, never
 * thrown past generateDigest.
 */
import Anthropic from '@anthropic-ai/sdk';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ANTHROPIC_MODEL } from '../config';
import { sendDigestEmail } from '../email/resend';
import { DIGEST_SYSTEM_PROMPT } from './prompts';
import type { PerformanceReport } from './analyst';

export async function generateDigest(
  db: SupabaseClient,
  accountId: string,
  report: PerformanceReport,
  analysisRunId: string | null,
  today = new Date(),
): Promise<{ ok: boolean; error?: string }> {
  const date = today.toISOString().slice(0, 10);
  try {
    const [{ data: executed }, { data: pending }] = await Promise.all([
      db
        .from('executed_actions')
        .select('success, error, executed_at, action_queue:action_queue_id (type, target_name)')
        .eq('account_id', accountId)
        .gte('executed_at', new Date(today.getTime() - 86_400_000).toISOString()),
      db
        .from('action_queue')
        .select('type, target_name, confidence')
        .eq('account_id', accountId)
        .eq('status', 'pending'),
    ]);

    const anthropic = new Anthropic();
    const response = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 1024,
      system: DIGEST_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: JSON.stringify({
            performance_report: report,
            executed_last_24h: executed ?? [],
            pending_proposals: pending ?? [],
          }),
        },
      ],
    });

    const contentMd = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    if (!contentMd) throw new Error('Empty digest response');

    const { data: digest, error: dErr } = await db
      .from('digests')
      .upsert(
        { account_id: accountId, analysis_run_id: analysisRunId, date, content_md: contentMd },
        { onConflict: 'account_id,date' },
      )
      .select('id')
      .single();
    if (dErr) throw dErr;

    const email = await sendDigestEmail(date, contentMd);
    await db
      .from('digests')
      .update({ email_sent: email.ok, email_error: email.error ?? null })
      .eq('id', digest.id);

    return { ok: true };
  } catch (err) {
    const message = String((err as Error)?.message ?? err).slice(0, 1000);
    // Record the failure so the dashboard can show a gap instead of stale data.
    await db
      .from('digests')
      .upsert(
        {
          account_id: accountId,
          analysis_run_id: analysisRunId,
          date,
          content_md: `_Digest generation failed: ${message}_`,
          email_sent: false,
          email_error: message,
        },
        { onConflict: 'account_id,date' },
      );
    return { ok: false, error: message };
  }
}
