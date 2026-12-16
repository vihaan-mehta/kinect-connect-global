# Mentorship offer chat
- [x] Link offer notifications to requests and securely open or create the shared chat.
- [x] Verify signed-in notification read state, conversation reuse, active chat destination, and refresh; remove temporary test records.

# Admin email broadcasts
- [x] Inspect Resend credentials, team audiences, and admin permissions.
- [x] Add admin-only campaign history, recipient snapshots, and unsubscribe records.
- [x] Build audience filters, formatted composer, test sending, confirmation, and resumable batch dispatch at /admin/emails.
- [x] Verify signed-out redirect, non-admin denial, admin audience selection, confirmation, six audience rules, and desktop/mobile rendering.
- [ ] Verify real email delivery and completed campaign readback: blocked because Resend rejects the temporary test account's example.com address; needs an admin with a real email. No broadcasts were sent to registered teams.
# Chat reply reminders
- [x] Track reminders per message, find unread and unanswered messages after 48 hours, and email the receiving team via Resend.
- [x] Schedule the check every 3 hours; outsiders are rejected (401).
- [ ] Real reminder delivery not yet observed: no conversation is currently due, and the scheduled check only reaches the live site after publishing.
