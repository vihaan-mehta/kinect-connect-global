
-- Route all public reads through the curated view; strip direct table access for anon/authenticated
ALTER VIEW public.public_network_teams SET (security_invoker = off);

DROP POLICY IF EXISTS "Public can read approved teams safe columns" ON public.kinect_applications;

REVOKE SELECT ON public.kinect_applications FROM anon, authenticated;
-- Re-grant SELECT only to authenticated for the RLS-scoped "own row" policy to work
GRANT SELECT (
  id, team_number, team_name, country, city, ftc_region, organization,
  contact_name, email, website, discord, interests, expertise, seeking_help,
  interested_mentorship, interested_workshops, available_to_mentor, team_size,
  latitude, longitude, status, created_at, bio, show_contact_publicly
) ON public.kinect_applications TO authenticated;

GRANT SELECT ON public.public_network_teams TO anon, authenticated;
