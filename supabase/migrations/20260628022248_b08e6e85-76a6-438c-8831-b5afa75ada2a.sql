ALTER TABLE public.team_outreach ADD COLUMN IF NOT EXISTS people_reached integer;
ALTER TABLE public.mentorship_requests ADD COLUMN IF NOT EXISTS fulfilled_by_team_id uuid;
ALTER TABLE public.mentorship_requests ADD COLUMN IF NOT EXISTS fulfilled_by_team_number text;
ALTER TABLE public.mentorship_requests ADD COLUMN IF NOT EXISTS fulfilled_by_team_name text;
ALTER TABLE public.mentorship_requests ADD COLUMN IF NOT EXISTS fulfilled_at timestamptz;