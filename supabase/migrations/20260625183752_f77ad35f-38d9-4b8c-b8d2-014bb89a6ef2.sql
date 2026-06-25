
-- 1. Add column for mentor opt-in
ALTER TABLE public.kinect_applications
  ADD COLUMN IF NOT EXISTS available_to_mentor boolean NOT NULL DEFAULT false;

-- 2. Update insert policy to allow approved status (auto-approval flow)
DROP POLICY IF EXISTS "anyone can submit" ON public.kinect_applications;
CREATE POLICY "anyone can submit" ON public.kinect_applications
  FOR INSERT TO anon, authenticated
  WITH CHECK (status IN ('pending','approved'));

-- 3. Rebuild public view
DROP VIEW IF EXISTS public.public_network_teams;
CREATE VIEW public.public_network_teams
WITH (security_invoker = true) AS
SELECT id, team_number, team_name, country, city, ftc_region,
       interests, expertise, seeking_help,
       interested_mentorship, available_to_mentor,
       latitude, longitude, created_at
FROM public.kinect_applications
WHERE status = 'approved';
GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- 4. Mentorship requests table
CREATE TABLE IF NOT EXISTS public.mentorship_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  team_number text,
  team_name text,
  topics text[] NOT NULL DEFAULT '{}',
  message text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.mentorship_requests TO authenticated;
GRANT SELECT, INSERT ON public.mentorship_requests TO anon;
GRANT ALL ON public.mentorship_requests TO service_role;

ALTER TABLE public.mentorship_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public insert request" ON public.mentorship_requests
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "admins read all requests" ON public.mentorship_requests
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins update requests" ON public.mentorship_requests
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins delete requests" ON public.mentorship_requests
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER mentorship_requests_updated
BEFORE UPDATE ON public.mentorship_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.mentorship_requests;
