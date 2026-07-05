-- Fix mentor directory visibility: run the safe public view as its owner so anon can read approved teams without direct base-table access
ALTER VIEW public.public_network_teams SET (security_invoker=off);
GRANT SELECT ON public.public_network_teams TO anon, authenticated;

-- Support direct mentor requests: private request routed to one mentor team
ALTER TABLE public.mentorship_requests
  ADD COLUMN IF NOT EXISTS requested_team_id uuid REFERENCES public.kinect_applications(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS mentorship_requests_requested_team_id_idx
  ON public.mentorship_requests(requested_team_id);
