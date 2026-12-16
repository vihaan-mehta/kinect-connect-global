<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Admin broadcasts use authenticated TanStack server functions and the existing Resend secret, separate from Lovable sign-in emails, because broadcasts are not permitted on the app-email service.
- Campaign audiences are resolved server-side and snapshotted before dispatch; stable per-batch idempotency keys and database leases prevent duplicate sends on retries.
- Mentorship-offer notifications store their request reference; an authenticated atomic database operation verifies the notified team, reuses the canonical team-pair chat, enrolls both teams, and marks the notice read to prevent duplicates and unauthorized access.
- Chat reply reminders run from a scheduled call to a cron-authenticated public route; a service-role-only database function claims each due message by stamping it before the email is sent, and a failed send releases the stamp, so a message is never reminded twice.
