-- Remove remaining contact columns from public/anon column-level read access.
REVOKE SELECT (discord, website) ON public.kinect_applications FROM anon, authenticated;

-- Guarantee one team per email (case-insensitive) so email-based RLS joins cannot
-- match more than one team row.
CREATE UNIQUE INDEX IF NOT EXISTS kinect_applications_email_lower_key
  ON public.kinect_applications (lower(email));