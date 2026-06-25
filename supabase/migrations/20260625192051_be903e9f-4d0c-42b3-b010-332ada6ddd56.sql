ALTER TABLE public.kinect_applications
  ADD COLUMN IF NOT EXISTS team_size integer;

DROP VIEW IF EXISTS public.public_network_teams;
CREATE VIEW public.public_network_teams
WITH (security_invoker=off) AS
SELECT id, team_number, team_name, country, city, ftc_region,
       interests, expertise, interested_mentorship, available_to_mentor,
       team_size,
       latitude, longitude, status, created_at
FROM public.kinect_applications
WHERE status = 'approved';
GRANT SELECT ON public.public_network_teams TO anon, authenticated;