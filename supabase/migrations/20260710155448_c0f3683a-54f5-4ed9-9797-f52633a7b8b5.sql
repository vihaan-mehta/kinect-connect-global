
ALTER VIEW public.public_network_teams SET (security_invoker = on);

-- Allow anon/authenticated to read approved rows (column-level grants below restrict what they see)
DROP POLICY IF EXISTS "Public can read approved teams safe columns" ON public.kinect_applications;
CREATE POLICY "Public can read approved teams safe columns"
ON public.kinect_applications
FOR SELECT
TO anon, authenticated
USING (status = 'approved');

-- Column-level: grant only non-sensitive columns to anon/authenticated
REVOKE SELECT ON public.kinect_applications FROM anon;
REVOKE SELECT ON public.kinect_applications FROM authenticated;

GRANT SELECT (
  id, team_number, team_name, country, city, ftc_region, organization,
  interests, expertise, seeking_help, interested_mentorship, interested_workshops,
  available_to_mentor, team_size, latitude, longitude, status, created_at,
  bio, show_contact_publicly, website, discord
) ON public.kinect_applications TO anon, authenticated;
