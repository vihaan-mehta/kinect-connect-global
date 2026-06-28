
ALTER TABLE public.mentorship_requests
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz;

-- Backfill claimed_at for already-matched rows so the reminder timer is sensible
UPDATE public.mentorship_requests
  SET claimed_at = updated_at
  WHERE status = 'matched' AND claimed_at IS NULL;

CREATE EXTENSION IF NOT EXISTS pg_cron;

CREATE OR REPLACE FUNCTION public.send_mentorship_stale_reminders()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
  requester_team_id uuid;
  count_sent integer := 0;
BEGIN
  FOR r IN
    SELECT mr.id, mr.email, mr.fulfilled_by_team_name, mr.fulfilled_by_team_number, mr.topics
    FROM public.mentorship_requests mr
    WHERE mr.status = 'matched'
      AND mr.claimed_at IS NOT NULL
      AND mr.claimed_at < now() - interval '7 days'
      AND mr.reminder_sent_at IS NULL
  LOOP
    SELECT id INTO requester_team_id
    FROM public.kinect_applications
    WHERE email = r.email
    LIMIT 1;

    IF requester_team_id IS NOT NULL THEN
      INSERT INTO public.team_notifications (team_id, kind, title, body, link)
      VALUES (
        requester_team_id,
        'mentorship_stale',
        'Still waiting on your mentor?',
        'Team ' || COALESCE(r.fulfilled_by_team_number || ' ' || r.fulfilled_by_team_name, 'your mentor')
          || ' claimed your mentorship request over a week ago but hasn''t marked it fulfilled. You can keep waiting, or release the request so another team can pick it up from your dashboard.',
        '/dashboard?tab=mentorship'
      );
      count_sent := count_sent + 1;
    END IF;

    UPDATE public.mentorship_requests
      SET reminder_sent_at = now()
      WHERE id = r.id;
  END LOOP;

  RETURN count_sent;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.send_mentorship_stale_reminders() FROM PUBLIC;

-- Schedule daily at 14:00 UTC
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'mentorship-stale-reminders') THEN
    PERFORM cron.unschedule('mentorship-stale-reminders');
  END IF;
  PERFORM cron.schedule(
    'mentorship-stale-reminders',
    '0 14 * * *',
    $cron$ SELECT public.send_mentorship_stale_reminders(); $cron$
  );
END $$;
