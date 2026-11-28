import { resendRequest, BROADCAST_FROM } from './campaign-email.server';

const esc = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

export function mentorOfferEmail(mentorTeam: string, menteeTeam: string, note: string | null, portalUrl: string) {
  const subject = `New Mentorship Offer from ${mentorTeam} on Kinect Global`;
  const noteHtml = note ? `<blockquote style="border-left:3px solid #7d9cf2;margin:20px 0;padding:8px 16px;color:#3b4256">${esc(note).replace(/\n/g, '<br>')}</blockquote>` : '';
  const html = `<html><body style="background:#ffffff;color:#1a1f36;font-family:Arial,sans-serif;line-height:1.65"><main style="max-width:600px;margin:auto;padding:32px"><h2>Kinect Global</h2><p>Hey ${esc(menteeTeam)}, ${esc(mentorTeam)} wants to mentor your team! Log in to your Team Portal to review their offer and connect.</p>${noteHtml}<p style="margin:28px 0"><a href="${esc(portalUrl)}" style="background:#7d9cf2;color:#0b1020;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:bold">Review the offer</a></p></main></body></html>`;
  const text = `Hey ${menteeTeam}, ${mentorTeam} wants to mentor your team! Log in to your Team Portal to review their offer and connect.${note ? `\n\nTheir note:\n${note}` : ''}\n\n${portalUrl}`;
  return { subject, html, text };
}

/** Never throws: email failure must not block the offer. */
export async function sendMentorOfferEmail(emails: string[], mentorTeam: string, menteeTeam: string, note: string | null) {
  try {
    const key = process.env['RESEND_API_KEY'];
    const to = [...new Set(emails.map(e => e.trim().toLowerCase()).filter(Boolean))];
    if (!key || to.length === 0) return;
    const { subject, html, text } = mentorOfferEmail(mentorTeam, menteeTeam, note, 'https://kinect-global.com/portal/notifications');
    await resendRequest('/emails', key, { from: BROADCAST_FROM, to, subject, html, text });
  } catch (err) {
    console.error('Mentor offer email failed:', err);
  }
}
