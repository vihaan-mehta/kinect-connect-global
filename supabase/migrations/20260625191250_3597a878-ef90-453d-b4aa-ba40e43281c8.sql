
-- 1. Restrict public reads on kinect_applications to non-sensitive columns via the existing view.
DROP POLICY IF EXISTS "approved rows public" ON public.kinect_applications;

-- 2. Restrict client-side inserts to status='pending'. Server-side admin path may still approve.
DROP POLICY IF EXISTS "anyone can submit" ON public.kinect_applications;
CREATE POLICY "anyone can submit pending"
  ON public.kinect_applications
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending');

-- 3. Add basic field validation on mentorship_requests inserts.
DROP POLICY IF EXISTS "public insert request" ON public.mentorship_requests;
CREATE POLICY "public insert request"
  ON public.mentorship_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(email) BETWEEN 5 AND 255
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND status = 'open'
    AND coalesce(char_length(message), 0) <= 2000
    AND coalesce(array_length(topics, 1), 0) <= 25
  );

-- 4. Add basic field validation on event_registrations inserts.
DROP POLICY IF EXISTS "registrations public insert" ON public.event_registrations;
CREATE POLICY "registrations public insert"
  ON public.event_registrations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(email) BETWEEN 5 AND 255
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND char_length(team_name) BETWEEN 1 AND 200
    AND char_length(team_number) BETWEEN 1 AND 32
    AND char_length(contact_name) BETWEEN 1 AND 200
    AND coalesce(char_length(notes), 0) <= 2000
  );

-- 5. Lock down EXECUTE on the SECURITY DEFINER has_role function: only authenticated callers need it (for RLS).
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
