import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { selectRecipients, personalize, type AudienceEntry } from './campaign-audience';
const teams: AudienceEntry[] = [
  { email: 'Team@Example.com', recipient_name: 'Alex', team_id: '1', team_name: 'One', team_number: '1', region: 'Maryland', country: 'United States' },
  { email: ' team@example.com ', recipient_name: 'Alex', team_id: '2', team_name: 'Two', team_number: '2', region: 'Virginia', country: 'United States' },
  { email: 'other@example.com', recipient_name: 'Kim', team_id: '3', team_name: 'Three', team_number: '3', region: 'Seoul', country: 'South Korea' },
  { email: 'account@example.com', recipient_name: 'there', team_id: null, team_name: '', team_number: '', region: '', country: '' },
];
describe('campaign recipient rules', () => {
  test('All Teams includes registered accounts and deduplicates emails case-insensitively', () => {
    const result = selectRecipients(teams, 'all', []);
    assert.equal(result.length, 3);
    assert.deepEqual(result.find(r => r.email === 'team@example.com')?.team_ids, ['1', '2']);
    assert.ok(result.some(r => r.email === 'account@example.com'));
  });
  test('Specific Teams targets only selected teams', () => {
    assert.deepEqual(selectRecipients(teams, 'teams', ['3']).map(r => r.email), ['other@example.com']);
  });
  test('Regions targets the selected registered region', () => {
    assert.deepEqual(selectRecipients(teams, 'regions', ['Maryland']).map(r => r.email), ['team@example.com']);
  });
  test('Countries targets the selected country', () => {
    assert.deepEqual(selectRecipients(teams, 'countries', ['South Korea']).map(r => r.email), ['other@example.com']);
  });
  test('No selection in a filtered mode sends to nobody', () => {
    assert.deepEqual(selectRecipients(teams, 'teams', []), []);
  });
  test('Both requested personalization variables are replaced per recipient', () => {
    assert.equal(personalize('Hello {{recipient_name}} at {{team_name}}', { recipient_name: 'Alex', team_name: 'One' }), 'Hello Alex at One');
  });
});