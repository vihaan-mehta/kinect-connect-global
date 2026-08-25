DROP VIEW IF EXISTS public.public_network_teams;

CREATE VIEW public.public_network_teams
WITH (security_invoker = on) AS
SELECT
  id,
  team_name,
  team_number,
  organization,
  country,
  ftc_region,
  city,
  latitude,
  longitude,
  bio,
  expertise,
  interests,
  seeking_help,
  team_size,
  available_to_mentor,
  interested_mentorship,
  interested_workshops,
  status,
  created_at
FROM public.kinect_applications
WHERE status = 'approved';

GRANT SELECT ON public.public_network_teams TO anon, authenticated;
GRANT ALL ON public.public_network_teams TO service_role;

GRANT SELECT (
  id, team_name, team_number, organization, country, ftc_region, city,
  latitude, longitude, bio, expertise, interests, seeking_help, team_size,
  available_to_mentor, interested_mentorship, interested_workshops,
  status, created_at
) ON public.kinect_applications TO anon, authenticated;
GRANT ALL ON public.kinect_applications TO service_role;