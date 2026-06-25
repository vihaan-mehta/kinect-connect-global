
-- 1. Extend kinect_applications with new fields
ALTER TABLE public.kinect_applications
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS ftc_region TEXT,
  ADD COLUMN IF NOT EXISTS contact_name TEXT,
  ADD COLUMN IF NOT EXISTS organization TEXT,
  ADD COLUMN IF NOT EXISTS website TEXT,
  ADD COLUMN IF NOT EXISTS discord TEXT,
  ADD COLUMN IF NOT EXISTS expertise TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS seeking_help TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS interested_mentorship BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS interested_workshops BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- Unique email enforcement (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS kinect_applications_email_unique
  ON public.kinect_applications (lower(email));

-- Refresh the public view to include the new fields safely
DROP VIEW IF EXISTS public.public_network_teams;
CREATE VIEW public.public_network_teams
WITH (security_invoker = true)
AS
SELECT id, team_number, team_name, country, city, ftc_region,
       interests, expertise, latitude, longitude, created_at
FROM public.kinect_applications
WHERE status = 'approved';

GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- 2. Reset site stats to zero
UPDATE public.site_stats
SET teams_connected = 0,
    countries_connected = 0,
    workshops_hosted = 0,
    students_impacted = 0,
    updated_at = now()
WHERE id = 1;

INSERT INTO public.site_stats (id, teams_connected, countries_connected, workshops_hosted, students_impacted)
VALUES (1, 0, 0, 0, 0)
ON CONFLICT (id) DO NOTHING;

-- 3. Events table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL DEFAULT 'Workshop',
  location TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  capacity INTEGER,
  registration_open BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.events TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "events public read" ON public.events
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "events admin insert" ON public.events
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "events admin update" ON public.events
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "events admin delete" ON public.events
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 4. Event registrations
CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  team_number TEXT NOT NULL,
  team_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (event_id, email)
);

GRANT INSERT ON public.event_registrations TO anon, authenticated;
GRANT SELECT, DELETE ON public.event_registrations TO authenticated;
GRANT ALL ON public.event_registrations TO service_role;

ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "registrations public insert" ON public.event_registrations
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "registrations admin read" ON public.event_registrations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "registrations admin delete" ON public.event_registrations
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- updated_at trigger for events
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS update_events_updated_at ON public.events;
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
