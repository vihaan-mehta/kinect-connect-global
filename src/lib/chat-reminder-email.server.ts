import { resendRequest, BROADCAST_FROM } from './campaign-email.server';

const esc = (v: string) => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

export const teamLabel = (number: string | null, name: string | null) => [number, name].map(v => v?.trim()).filter(Boolean).join(' ') || 'on Kinect';

export function chatReminderEmail(senderTeam: string, recipientTeam: string, chatUrl: string) {
  const subject = `Reminder: Team ${senderTeam} is waiting for your reply`;
  const line = `Team ${senderTeam} sent you a message 2 days ago and hasn't heard back yet. Click below to view the conversation and reply.`;
  const html = `<html><body style="background:#ffffff;color:#1a1f36;font-family:Arial,sans-serif;line-height:1.65"><main style="max-width:600px;margin:auto;padding:32px"><h2>Kinect Global</h2><p>Hey Team ${esc(recipientTeam)},</p><p>${esc(line)}</p><p style="margin:28px 0"><a href="${esc(chatUrl)}" style="background:#7d9cf2;color:#0b1020;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:bold">Reply to Message</a></p></main></body></html>`;
  const text = `Hey Team ${recipientTeam},\n\n${line}\n\nReply to Message: ${chatUrl}`;
  return { subject, html, text };
}

export async function sendChatReminderEmail(key: string, to: string, senderTeam: string, recipientTeam: string, channelId: string, messageId: string) {
  const { subject, html, text } = chatReminderEmail(senderTeam, recipientTeam, `https://kinect-global.com/portal/chat?threadId=${channelId}`);
  // Stable key: a retried run can never deliver the same reminder twice.
  await resendRequest('/emails', key, { from: BROADCAST_FROM, to: [to.trim().toLowerCase()], subject, html, text }, `chat-reply-reminder-${messageId}`);
}
