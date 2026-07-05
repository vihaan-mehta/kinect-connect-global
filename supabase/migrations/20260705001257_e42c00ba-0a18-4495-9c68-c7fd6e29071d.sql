
REVOKE EXECUTE ON FUNCTION public.get_team_profile_by_email(text) FROM anon, authenticated, PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_team_profile_by_email(text) TO service_role;
