-- Remove contact/PII columns from public + authenticated direct table reads.
REVOKE SELECT (email, contact_name, discord, website) ON public.kinect_applications FROM anon;
REVOKE SELECT (email, contact_name, discord, website) ON public.kinect_applications FROM authenticated;

-- Ensure non-sensitive columns remain readable so the public directory view keeps working.
GRANT SELECT (
  id, team_number, team_name, country, interests, status, created_at, city, ftc_region,
  organization, expertise, seeking_help, interested_mentorship, interested_workshops,
  latitude, longitude, available_to_mentor, team_size, bio, show_contact_publicly
) ON public.kinect_applications TO anon, authenticated;

GRANT ALL ON public.kinect_applications TO service_role;