import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { selectRecipients, personalize, type AudienceEntry, type CampaignRecipient } from './campaign-audience';

const Compose = z.object({
  subject: z.string().trim().min(1).max(200).refine(s => !/[\r\n]/.test(s), 'Subject must be one line'),
  body: z.string().trim().min(1).max(50000),
  filter_type: z.enum(['all', 'teams', 'regions', 'countries']),
  filter_values: z.array(z.string().max(200)).max(2000),
});
const Id = z.object({ id: z.string().uuid() });

async function adminClient(context: { supabase: { rpc: (name: 'has_role', args: { _user_id: string; _role: 'admin' }) => PromiseLike<{ data: boolean | null; error: unknown }> }; userId: string }) {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Access denied. Admin access is required.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  return supabaseAdmin;
}

async function loadAudience(admin: Awaited<ReturnType<typeof adminClient>>) {
  const { data: teams, error } = await admin.from('kinect_applications').select('id,team_name,team_number,email,contact_name,ftc_region,country').order('team_name');
  if (error) throw new Error('Could not load registered teams.');
  const { data: unsubscribed, error: unsubError } = await admin.from('email_campaign_contacts').select('email').eq('unsubscribed', true);
  if (unsubError) throw new Error('Could not check broadcast preferences.');
  const blocked = new Set((unsubscribed ?? []).map(r => r.email.toLowerCase()));
  const entries: AudienceEntry[] = (teams ?? []).map(t => ({ email: t.email.toLowerCase().trim(), recipient_name: t.contact_name || t.team_name, team_id: t.id, team_name: t.team_name, team_number: t.team_number, region: t.ftc_region?.trim() || '', country: t.country.trim() }));
  const teamEmails = new Set(entries.map(e => e.email));
  for (let page = 1; ; page++) {
    const { data, error: userError } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (userError) throw new Error('Could not load registered accounts.');
    for (const user of data.users) {
      const email = user.email?.trim().toLowerCase();
      if (email && !teamEmails.has(email)) entries.push({ email, recipient_name: 'there', team_id: null, team_name: '', team_number: '', region: '', country: '' });
    }
    if (data.users.length < 1000) break;
  }
  return entries.filter(e => !blocked.has(e.email));
}

export const getCampaignSetup = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const admin = await adminClient(context);
  const entries = await loadAudience(admin);
  const { data: history, error } = await admin.from('email_campaigns').select('id,subject,body,filter_type,filter_values,recipient_count,sent_count,status,error_message,sent_by,created_at').order('created_at', { ascending: false }).limit(100);
  if (error) throw new Error('Could not load campaign history.');
  const { data: user } = await admin.auth.admin.getUserById(context.userId);
  return { entries, history: history ?? [], adminEmail: user.user?.email ?? '', configured: Boolean(process.env.RESEND_API_KEY) };
});

export const sendCampaignTest = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => Compose.parse(d)).handler(async ({ context, data }) => {
  const admin = await adminClient(context);
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('The Resend key is not available.');
  const { data: user, error } = await admin.auth.admin.getUserById(context.userId);
  const email = user.user?.email;
  if (error || !email) throw new Error('Your admin account has no email address.');
  const recipients = selectRecipients(await loadAudience(admin), data.filter_type, data.filter_values);
  const recipient = recipients[0] ?? { email, team_name: 'your team', recipient_name: 'there', team_ids: [] };
  const { emailContent, BROADCAST_FROM, resendRequest } = await import('./campaign-email.server');
  await resendRequest('/emails', key, { from: BROADCAST_FROM, to: [email], subject: `[Test] ${personalize(data.subject, recipient)}`, ...emailContent(data.body, recipient) }, `test-${crypto.randomUUID()}`);
  return { email };
});

export const createCampaign = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => Compose.extend({ expected_emails: z.array(z.string().email()).max(10000) }).parse(d)).handler(async ({ context, data }) => {
  const admin = await adminClient(context);
  if (!process.env.RESEND_API_KEY) throw new Error('The Resend key is not available.');
  const recipients = selectRecipients(await loadAudience(admin), data.filter_type, data.filter_values);
  if (!recipients.length) throw new Error('Select at least one recipient.');
  const expected = [...new Set(data.expected_emails)].sort();
  if (JSON.stringify(expected) !== JSON.stringify(recipients.map(r => r.email).sort())) throw new Error('The audience changed. Refresh the recipient preview and confirm again.');
  const { error: contactError } = await admin.from('email_campaign_contacts').upsert(recipients.map(r => ({ email: r.email })), { onConflict: 'email', ignoreDuplicates: true });
  if (contactError) throw new Error('Could not save broadcast preferences.');
  const { data: contacts, error: tokenError } = await admin.from('email_campaign_contacts').select('email,token').in('email', recipients.map(r => r.email));
  if (tokenError || contacts?.length !== recipients.length) throw new Error('Could not prepare unsubscribe links.');
  const tokens = new Map(contacts.map(c => [c.email, c.token]));
  const snapshot = recipients.map(r => ({ ...r, token: tokens.get(r.email) }));
  const { data: campaign, error } = await admin.from('email_campaigns').insert({ subject: data.subject, body: data.body, filter_type: data.filter_type, filter_values: data.filter_values, recipient_count: snapshot.length, sent_by: context.userId, recipients: JSON.parse(JSON.stringify(snapshot)) }).select('id,recipient_count').single();
  if (error || !campaign) throw new Error('Could not save the campaign.');
  return campaign;
});

export const dispatchCampaignBatch = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((d: unknown) => Id.parse(d)).handler(async ({ context, data }) => {
  const admin = await adminClient(context);
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('The Resend key is not available.');
  const token = crypto.randomUUID();
  const { data: rows, error } = await admin.rpc('claim_email_campaign', { p_id: data.id, p_token: token });
  if (error) throw new Error('Could not claim the next batch.');
  const campaign = rows?.[0];
  if (!campaign) {
    const { data: current, error: readError } = await admin.from('email_campaigns').select('status,sent_count,recipient_count').eq('id', data.id).single();
    if (readError || !current) throw new Error('Campaign not found.');
    return { done: current.status === 'sent', sent: current.sent_count, total: current.recipient_count, retryAfter: 3, error: null };
  }
  const all = campaign.recipients as unknown as CampaignRecipient[];
  const batch = all.slice(campaign.sent_count, campaign.sent_count + 100);
  const { emailContent, BROADCAST_FROM, resendRequest, ResendFailure } = await import('./campaign-email.server');
  try {
    // Re-check opt-outs at dispatch time; skipped addresses still advance the saved cursor.
    const { data: blocked, error: blockedError } = await admin.from('email_campaign_contacts').select('email').eq('unsubscribed', true).in('email', batch.map(r => r.email));
    if (blockedError) throw new Error('Could not check unsubscribe preferences.');
    const excluded = new Set((blocked ?? []).map(c => c.email));
    const payload = batch.filter(r => !excluded.has(r.email)).map(r => ({ from: BROADCAST_FROM, to: [r.email], subject: personalize(campaign.subject, r), ...emailContent(campaign.body, r, `https://kinect-global.com/broadcast-unsubscribe?token=${r.token}`) }));
    if (payload.length) await resendRequest('/emails/batch', key, payload, `campaign-${campaign.id}-${campaign.sent_count}`);
    const sent = campaign.sent_count + batch.length;
    const done = sent >= campaign.recipient_count;
    const { error: saveError } = await admin.from('email_campaigns').update({ sent_count: sent, status: done ? 'sent' : 'sending', completed_at: done ? new Date().toISOString() : null, lease_until: null, lease_token: null }).eq('id', data.id).eq('lease_token', token);
    if (saveError) throw new Error('The batch was accepted, but progress could not be saved. Retry safely.');
    return { done, sent, total: campaign.recipient_count, retryAfter: 1, error: null };
  } catch (failure) {
    const message = failure instanceof Error ? failure.message : 'Sending failed.';
    await admin.from('email_campaigns').update({ status: 'failed', error_message: message, lease_until: null, lease_token: null }).eq('id', data.id).eq('lease_token', token);
    return { done: false, sent: campaign.sent_count, total: campaign.recipient_count, retryAfter: failure instanceof ResendFailure && failure.status === 429 ? Math.min(failure.retryAfter, 120) : 0, error: message };
  }
});