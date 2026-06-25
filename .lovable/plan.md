
## Problem
New submissions go in as `status='pending'`, so they don't appear in the Network, World Map, or impact counters until an admin approves them. The user expects teams to show up immediately.

## Changes

1. **Auto-approve submissions on insert**
   - In `src/lib/applications.functions.ts` `submitApplication`, set `status: 'approved'` on the inserted row so new teams are public immediately.
   - (Admins can still reject/delete from the dashboard.)

2. **Derive Teams Connected & Countries Represented live**
   - Update `getSiteStats` to compute `teams_connected` (count of approved applications) and `countries_connected` (distinct approved countries) from `kinect_applications`, instead of reading those two fields from `site_stats`.
   - Keep `workshops_hosted` and `students_impacted` admin-editable via `site_stats` (those aren't derivable from team signups).
   - Result: Home stat banner, Impact page counters, and About copy all reflect real signups automatically.

3. **Realtime already wired**
   - `useNetworkRealtime` is already invalidating Network + stat queries on `kinect_applications` changes, so the new team will appear within seconds of insert with no refresh.

4. **Backfill the user's submission**
   - Run a one-off SQL update to set the existing `kinetiqftc@gmail.com` row (and any other current `pending` rows) to `approved` so KinetIQ shows up immediately.

## Out of scope
- No UI redesign, no changes to Network/Impact/Mentorship layouts.
- Workshops Hosted and Students Impacted remain admin-managed (no objective signal to auto-derive them).
