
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
  show_contact_publicly,
  CASE WHEN show_contact_publicly THEN discord ELSE NULL END AS discord,
  CASE WHEN show_contact_publicly THEN website ELSE NULL END AS website,
  status,
  created_at
FROM public.kinect_applications
WHERE status = 'approved';

GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- Allow anon + authenticated to read approved rows on the base table (needed for security_invoker view)
DROP POLICY IF EXISTS "Public can read approved teams" ON public.kinect_applications;
CREATE POLICY "Public can read approved teams"
ON public.kinect_applications
FOR SELECT
TO anon, authenticated
USING (status = 'approved');

-- Column-level grants: hide email from anon; authenticated can read email (own-row policy still governs actual row visibility beyond approved public columns)
REVOKE SELECT ON public.kinect_applications FROM anon, authenticated;
GRANT SELECT (
  id, team_name, team_number, organization, country, ftc_region, city,
  latitude, longitude, bio, expertise, interests, seeking_help, team_size,
  available_to_mentor, interested_mentorship, interested_workshops,
  show_contact_publicly, discord, website, status, created_at
) ON public.kinect_applications TO anon;
GRANT SELECT (
  id, team_name, team_number, organization, country, ftc_region, city,
  latitude, longitude, bio, expertise, interests, seeking_help, team_size,
  available_to_mentor, interested_mentorship, interested_workshops,
  show_contact_publicly, discord, website, status, created_at,
  email, contact_name
) ON public.kinect_applications TO authenticated;
