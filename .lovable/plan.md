
# Kinect Platform Upgrade Plan

Transform Kinect from a static site into a functional platform backed by Lovable Cloud (Supabase). Below is the scoped plan grouped by deliverable.

## 1. Backend (Lovable Cloud)

Enable Lovable Cloud and create the following schema via migration:

- `kinect_applications`
  - `id uuid pk default gen_random_uuid()`
  - `team_number text not null`
  - `team_name text not null`
  - `country text not null`
  - `email text not null unique`
  - `interests text[] not null default '{}'`
  - `status text not null default 'pending'` — `pending | approved | rejected` (needed to power "Our Network" + admin approval flow)
  - `created_at timestamptz default now()`
- `app_role` enum (`admin`, `user`) + `user_roles` table + `has_role()` security-definer function (per role best practices).
- `site_stats` (single-row key/value): `teams_connected`, `countries_connected`, `workshops_hosted`, `students_impacted` — editable by admins, readable publicly.

RLS + grants:
- Public (`anon`) can `INSERT` into `kinect_applications` (join form) and `SELECT` only approved rows via a `public_network_teams` view exposing safe columns only.
- Authenticated admins can `SELECT/UPDATE/DELETE` all applications and update `site_stats`.
- `site_stats`: public `SELECT`, admin `UPDATE`.

## 2. Join Form (`/join`)

- Replace static submit with a server function that inserts into `kinect_applications`.
- Zod validation on required fields. Duplicate email returns a friendly "already applied" message.
- On success, swap the form for a success screen:
  - Heading: "Welcome to Kinect! Your team has been added to our global network."
  - Summary card of submitted info (team #, name, country, email, interests).
  - Form state reset.
- Replace the "Matched mentor within 48 hours" copy with three bullets:
  - Connect with teams around the world
  - Participate in global workshops and networking events
  - Join a growing international FTC community

## 3. Our Network (`/network`) — new public page

- Server function fetches approved teams from `public_network_teams` view.
- Modern card grid: team number, team name, country (with flag emoji via country code lookup), interest tags.
- Client-side search (team name/number) + filter by country and interest.
- World map section (reuse existing `world-map.tsx`) auto-highlighting countries with ≥1 approved team.
- Add nav link in header + footer.

## 4. Admin Dashboard (`/admin`) — auth-gated

- Add Supabase email/password auth (sign-in page at `/auth`). First admin assigned via a SQL note in the migration (we'll instruct the user to run a one-line insert into `user_roles` after signing up).
- Route lives under `_authenticated/admin.tsx` with an extra `has_role(admin)` check; non-admins get redirected.
- Tabs:
  - **Submissions:** sortable table of all applications with approve / reject / edit / delete actions. CSV export button.
  - **Stats:** editable form for the four homepage counters.
  - **Analytics:** cards for Teams Connected, Countries Represented, Most Common Interests (top 5 bar), Growth Over Time (line chart by month using `recharts`).

## 5. Homepage live counters + mission

- `stat-banner` reads `site_stats` via a public server fn so values update automatically.
- Add a "Join the Movement" section with the exact mission statement provided.
- Keep tone aligned with SaaS-style international STEM org (already largely there). No Resources section.

## 6. Polish

- Dark mode already supported — verify new pages.
- Smooth fade/slide animations on Network cards and admin tables (Tailwind transitions, no new deps).
- Responsive layouts verified at mobile + desktop.

## Technical notes

- Server functions live in `src/lib/*.functions.ts`; auth-gated ones use `requireSupabaseAuth` + `has_role` check.
- Public reads (network + site_stats) use a server publishable client, not admin.
- CSV export built client-side from fetched rows (no extra dep).
- Country flags via small inline `country-code → emoji` helper (no dep).
- Recharts already available in shadcn `chart.tsx`.

## Out of scope

- Email notifications on approval (can add later).
- Multi-admin invite UI (admins promoted via SQL for now).
- Resources/Aspire content.

After you approve, I'll enable Cloud, ship the migration, and build the routes + dashboard in one pass.
