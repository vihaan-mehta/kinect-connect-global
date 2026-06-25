
-- enums and helpers
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users see own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- kinect_applications
CREATE TABLE public.kinect_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_number text NOT NULL,
  team_name text NOT NULL,
  country text NOT NULL,
  email text NOT NULL UNIQUE,
  interests text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.kinect_applications TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.kinect_applications TO authenticated;
GRANT ALL ON public.kinect_applications TO service_role;
ALTER TABLE public.kinect_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone can submit" ON public.kinect_applications
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');

CREATE POLICY "admins read all" ON public.kinect_applications
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins update" ON public.kinect_applications
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins delete" ON public.kinect_applications
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- public network view (approved only, safe columns)
CREATE VIEW public.public_network_teams WITH (security_invoker=on) AS
  SELECT id, team_number, team_name, country, interests, created_at
  FROM public.kinect_applications
  WHERE status = 'approved';
GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- need an explicit anon select policy for the view to read through
CREATE POLICY "approved rows public" ON public.kinect_applications
  FOR SELECT TO anon, authenticated USING (status = 'approved');

-- site_stats single row table
CREATE TABLE public.site_stats (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  teams_connected int NOT NULL DEFAULT 0,
  countries_connected int NOT NULL DEFAULT 0,
  workshops_hosted int NOT NULL DEFAULT 0,
  students_impacted int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_stats TO anon, authenticated;
GRANT UPDATE ON public.site_stats TO authenticated;
GRANT ALL ON public.site_stats TO service_role;
ALTER TABLE public.site_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON public.site_stats FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin update" ON public.site_stats FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.site_stats (id, teams_connected, countries_connected, workshops_hosted, students_impacted)
VALUES (1, 0, 0, 0, 0);
