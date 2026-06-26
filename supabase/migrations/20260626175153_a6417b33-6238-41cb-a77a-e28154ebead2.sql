
-- 1) public_network_teams: switch to SECURITY INVOKER and expose only safe columns to anon
ALTER VIEW public.public_network_teams SET (security_invoker = on);

-- Allow anon/authenticated to SELECT only safe columns from kinect_applications
REVOKE SELECT ON public.kinect_applications FROM anon, authenticated;
GRANT SELECT (
  id, team_number, team_name, country, city, ftc_region, organization,
  interests, expertise, seeking_help, interested_mentorship, interested_workshops,
  available_to_mentor, team_size, latitude, longitude, status, created_at, bio,
  show_contact_publicly, website, discord
) ON public.kinect_applications TO anon, authenticated;

-- Add anon/auth SELECT policy limited to approved rows (matches the view's WHERE)
DROP POLICY IF EXISTS "public read approved" ON public.kinect_applications;
CREATE POLICY "public read approved"
  ON public.kinect_applications
  FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

-- Keep view grants
GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- 2) has_role: switch to SECURITY INVOKER, add policy so users can read their own roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

DROP POLICY IF EXISTS "users read own roles" ON public.user_roles;
CREATE POLICY "users read own roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Ensure execute grants stay minimal
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 3) team_notifications: explicit deny for non-admin reads/writes
DROP POLICY IF EXISTS "notifications no public access" ON public.team_notifications;
CREATE POLICY "notifications no public access"
  ON public.team_notifications
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4) team-uploads storage bucket: explicit RLS policies on storage.objects
DROP POLICY IF EXISTS "team-uploads admin read" ON storage.objects;
DROP POLICY IF EXISTS "team-uploads admin write" ON storage.objects;
DROP POLICY IF EXISTS "team-uploads admin update" ON storage.objects;
DROP POLICY IF EXISTS "team-uploads admin delete" ON storage.objects;

CREATE POLICY "team-uploads admin read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'team-uploads' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "team-uploads admin write"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'team-uploads' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "team-uploads admin update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'team-uploads' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'team-uploads' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "team-uploads admin delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'team-uploads' AND public.has_role(auth.uid(), 'admin'));
