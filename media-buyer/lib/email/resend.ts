import { Resend } from 'resend';
import { APP_NAME } from '../config';

/** Sends the daily digest. No-ops gracefully when Resend isn't configured. */
export async function sendDigestEmail(date: string, contentMd: string): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.DIGEST_EMAIL_TO;
  const from = process.env.DIGEST_EMAIL_FROM;
  if (!apiKey || !to || !from) {
    return { ok: false, error: 'Resend not configured (RESEND_API_KEY / DIGEST_EMAIL_TO / DIGEST_EMAIL_FROM)' };
  }
  try {
    const resend = new Resend(apiKey);
    const html = contentMd
      .split('\n\n')
      .map((p) => `<p style="margin:0 0 12px;line-height:1.55">${p
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p>`)
      .join('');
    const { error } = await resend.emails.send({
      from,
      to,
      subject: `${APP_NAME} daily brief — ${date}`,
      html: `<div style="font-family:ui-sans-serif,system-ui;max-width:560px;margin:0 auto;color:#1a1a21">${html}</div>`,
      text: contentMd,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String((err as Error)?.message ?? err).slice(0, 500) };
  }
}
