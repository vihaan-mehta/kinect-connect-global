
-- 1. Remove public SELECT policy on kinect_applications (view public_network_teams handles public reads)
DROP POLICY IF EXISTS "public read approved" ON public.kinect_applications;

-- Allow authenticated team members to read their own application row (needed for profile lookup fallback)
CREATE POLICY "team members read own application"
ON public.kinect_applications
FOR SELECT
TO authenticated
USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 2. Remove tables from realtime publication to stop broadcasting sensitive fields
ALTER PUBLICATION supabase_realtime DROP TABLE public.kinect_applications;
ALTER PUBLICATION supabase_realtime DROP TABLE public.mentorship_requests;

-- 3. team_notifications: allow team members to read their own notifications
DROP POLICY IF EXISTS "notifications no public access" ON public.team_notifications;

CREATE POLICY "team members read own notifications"
ON public.team_notifications
FOR SELECT
TO authenticated
USING (
  team_id IN (
    SELECT id FROM public.kinect_applications
    WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
);

-- Allow authenticated team members to mark their own notifications as read
CREATE POLICY "team members update own notifications"
ON public.team_notifications
FOR UPDATE
TO authenticated
USING (
  team_id IN (
    SELECT id FROM public.kinect_applications
    WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
)
WITH CHECK (
  team_id IN (
    SELECT id FROM public.kinect_applications
    WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
);

-- Block anon completely (restrictive)
CREATE POLICY "notifications block anon"
ON public.team_notifications
AS RESTRICTIVE
FOR ALL
TO anon
USING (false)
WITH CHECK (false);

-- 4. Set search_path on SECURITY DEFINER functions missing it
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public;

-- 5. Revoke EXECUTE on internal email/queue SECURITY DEFINER functions from anon and authenticated
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.email_queue_wake() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.email_queue_dispatch() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.send_mentorship_stale_reminders() FROM anon, authenticated, PUBLIC;

-- Keep service_role able to call
GRANT EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_email(text, bigint) TO service_role;
GRANT EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.email_queue_wake() TO service_role;
GRANT EXECUTE ON FUNCTION public.email_queue_dispatch() TO service_role;
GRANT EXECUTE ON FUNCTION public.send_mentorship_stale_reminders() TO service_role;
