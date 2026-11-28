import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { personalize, type CampaignRecipient } from './campaign-audience';

export const BROADCAST_FROM = 'Kinect Global <notifications@kinect-global.com>';
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

export function emailContent(body: string, recipient: CampaignRecipient, unsubscribeUrl?: string) {
  const safeHtml = sanitizeHtml(marked.parse(body, { async: false, breaks: true }), {
    allowedTags: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'blockquote', 'h2', 'h3'],
    allowedAttributes: { a: ['href', 'title'] }, allowedSchemes: ['https', 'http', 'mailto'],
  });
  const html = personalize(safeHtml, { team_name: escapeHtml(recipient.team_name), recipient_name: escapeHtml(recipient.recipient_name) });
  const footer = unsubscribeUrl ? `<hr><p><a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe from Kinect broadcasts</a></p>` : '';
  return {
    html: `<html><body style="background:#ffffff;color:#1a1f36;font-family:Arial,sans-serif;line-height:1.65"><main style="max-width:600px;margin:auto;padding:32px"><h2>Kinect Global</h2>${html}${footer}</main></body></html>`,
    text: `${personalize(body, recipient)}${unsubscribeUrl ? `\n\nUnsubscribe from Kinect broadcasts: ${unsubscribeUrl}` : ''}`,
  };
}

export class ResendFailure extends Error {
  constructor(public status: number, public retryAfter: number, message: string) { super(message); }
}

export async function resendRequest(path: string, key: string, body?: unknown, idempotencyKey?: string) {
  const response = await fetch(`https://api.resend.com${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({})) as { message?: string; name?: string };
    throw new ResendFailure(response.status, Number(response.headers.get('retry-after')) || 2, `Resend (${response.status}): ${error.message || error.name || 'Request failed'}`);
  }
  return response.json();
}