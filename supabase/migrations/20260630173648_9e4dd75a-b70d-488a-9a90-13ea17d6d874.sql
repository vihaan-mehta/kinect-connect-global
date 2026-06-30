CREATE OR REPLACE FUNCTION public.get_team_profile_by_email(p_email text)
RETURNS public.kinect_applications
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM public.kinect_applications
  WHERE lower(email) = lower(p_email) AND status = 'approved'
  LIMIT 1
$$;

REVOKE EXECUTE ON FUNCTION public.get_team_profile_by_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_team_profile_by_email(text) TO anon, authenticated;