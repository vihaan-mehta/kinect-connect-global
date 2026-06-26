
-- Add team bio + contact-visibility toggle
ALTER TABLE public.kinect_applications
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS show_contact_publicly boolean NOT NULL DEFAULT false;

-- Extend events for community submissions, status workflow, and host linkage
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS host_team_id uuid REFERENCES public.kinect_applications(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS host_team_number text,
  ADD COLUMN IF NOT EXISTS host_team_name text,
  ADD COLUMN IF NOT EXISTS event_time text,
  ADD COLUMN IF NOT EXISTS registration_link text,
  ADD COLUMN IF NOT EXISTS admin_feedback text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'approved'
    CHECK (status IN ('pending','approved','rejected','withdrawn'));

-- Tighten public read on events: only approved
DROP POLICY IF EXISTS "events public read" ON public.events;
CREATE POLICY "events public read approved" ON public.events
  FOR SELECT TO anon, authenticated USING (status = 'approved');

-- Recreate public network view with the new fields the public profile needs
DROP VIEW IF EXISTS public.public_network_teams;
CREATE VIEW public.public_network_teams
  WITH (security_invoker = off) AS
SELECT
  id, team_number, team_name, country, city, ftc_region,
  organization, interests, expertise, seeking_help,
  interested_mentorship, interested_workshops, available_to_mentor,
  team_size, latitude, longitude, status, created_at,
  bio, show_contact_publicly,
  CASE WHEN show_contact_publicly THEN website ELSE NULL END AS website,
  CASE WHEN show_contact_publicly THEN discord ELSE NULL END AS discord
FROM public.kinect_applications
WHERE status = 'approved';
GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- ============ Outreach (private) ============
CREATE TABLE IF NOT EXISTS public.team_outreach (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.kinect_applications(id) ON DELETE CASCADE,
  title text NOT NULL,
  outreach_type text NOT NULL,
  outreach_date date NOT NULL,
  location text,
  description text,
  participants integer,
  hours numeric,
  photos text[] NOT NULL DEFAULT '{}',
  links text[] NOT NULL DEFAULT '{}',
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_outreach TO authenticated;
GRANT ALL ON public.team_outreach TO service_role;
ALTER TABLE public.team_outreach ENABLE ROW LEVEL SECURITY;
-- Public can only read rows the team chose to publish
CREATE POLICY "outreach public read published" ON public.team_outreach
  FOR SELECT TO anon, authenticated USING (is_public = true);
CREATE POLICY "outreach admins all" ON public.team_outreach
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_team_outreach_updated_at BEFORE UPDATE ON public.team_outreach
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ Initiatives ============
CREATE TABLE IF NOT EXISTS public.team_initiatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.kinect_applications(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  category text,
  status text NOT NULL DEFAULT 'Planning' CHECK (status IN ('Planning','Active','Completed')),
  start_date date,
  website text,
  photos text[] NOT NULL DEFAULT '{}',
  documents text[] NOT NULL DEFAULT '{}',
  goals text,
  progress_updates jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_initiatives TO authenticated;
GRANT ALL ON public.team_initiatives TO service_role;
ALTER TABLE public.team_initiatives ENABLE ROW LEVEL SECURITY;
CREATE POLICY "initiatives public read published" ON public.team_initiatives
  FOR SELECT TO anon, authenticated USING (is_public = true);
CREATE POLICY "initiatives admins all" ON public.team_initiatives
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_team_initiatives_updated_at BEFORE UPDATE ON public.team_initiatives
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ Notifications ============
CREATE TABLE IF NOT EXISTS public.team_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.kinect_applications(id) ON DELETE CASCADE,
  kind text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_notifications TO authenticated;
GRANT ALL ON public.team_notifications TO service_role;
ALTER TABLE public.team_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications admins all" ON public.team_notifications
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS team_outreach_team_idx ON public.team_outreach(team_id, outreach_date DESC);
CREATE INDEX IF NOT EXISTS team_initiatives_team_idx ON public.team_initiatives(team_id);
CREATE INDEX IF NOT EXISTS team_notifications_team_idx ON public.team_notifications(team_id, created_at DESC);
CREATE INDEX IF NOT EXISTS events_status_idx ON public.events(status, event_date);
CREATE INDEX IF NOT EXISTS events_host_team_idx ON public.events(host_team_id);
CREATE UNIQUE INDEX IF NOT EXISTS kinect_applications_team_number_idx ON public.kinect_applications(team_number) WHERE status = 'approved';
