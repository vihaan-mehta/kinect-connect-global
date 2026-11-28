export type AudienceMode = 'all' | 'teams' | 'regions' | 'countries';
export type AudienceEntry = {
  email: string; recipient_name: string; team_id: string | null;
  team_name: string; team_number: string; region: string; country: string;
};
export type CampaignRecipient = { email: string; recipient_name: string; team_name: string; team_ids: string[]; token?: string };

export function selectRecipients(entries: AudienceEntry[], mode: AudienceMode, values: string[]): CampaignRecipient[] {
  const selected = new Set(values);
  const recipients = new Map<string, CampaignRecipient>();
  for (const entry of entries) {
    if (mode !== 'all' && !selected.has(mode === 'teams' ? entry.team_id ?? '' : mode === 'regions' ? entry.region : entry.country)) continue;
    const email = entry.email.trim().toLowerCase();
    if (!email) continue;
    const existing = recipients.get(email);
    if (existing) {
      if (entry.team_id && !existing.team_ids.includes(entry.team_id)) existing.team_ids.push(entry.team_id);
      continue;
    }
    recipients.set(email, { email, recipient_name: entry.recipient_name || entry.team_name || 'there', team_name: entry.team_name || 'your team', team_ids: entry.team_id ? [entry.team_id] : [] });
  }
  return [...recipients.values()].sort((a, b) => a.email.localeCompare(b.email));
}

export function personalize(message: string, recipient: Pick<CampaignRecipient, 'team_name' | 'recipient_name'>) {
  return message.replace(/\{\{\s*(team_name|recipient_name)\s*\}\}/g, (_, key: 'team_name' | 'recipient_name') => recipient[key]);
}