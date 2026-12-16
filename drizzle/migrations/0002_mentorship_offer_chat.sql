ALTER TABLE public.team_notifications ADD COLUMN mentorship_request_id uuid REFERENCES public.mentorship_requests(id) ON DELETE SET NULL;
CREATE INDEX team_notifications_mentorship_request_idx ON public.team_notifications(mentorship_request_id);
WITH candidates AS (
 SELECT n.id, (array_agg(m.id))[1] AS request_id
 FROM public.team_notifications n
 JOIN public.kinect_applications target ON target.id = n.team_id
 JOIN public.mentorship_requests m ON lower(m.email) = lower(target.email)
 JOIN public.kinect_applications mentor ON mentor.id = m.fulfilled_by_team_id
 WHERE n.kind = 'mentorship_offer'
 AND n.title = trim('Team ' || mentor.team_number || ' ' || mentor.team_name) || ' offered to mentor your team'
 GROUP BY n.id HAVING count(*) = 1
)
UPDATE public.team_notifications n SET mentorship_request_id = c.request_id FROM candidates c WHERE n.id = c.id;
CREATE OR REPLACE FUNCTION public.open_mentorship_offer_chat(p_notification_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
 v_notification public.team_notifications;
 v_team public.kinect_applications;
 v_mentor public.kinect_applications;
 v_request public.mentorship_requests;
 v_channel uuid;
 v_key text;
BEGIN
 IF auth.uid() IS NULL OR v_email = '' THEN RAISE EXCEPTION 'Sign in to open this conversation.'; END IF;
 SELECT * INTO v_notification FROM public.team_notifications WHERE id = p_notification_id AND kind = 'mentorship_offer';
 SELECT * INTO v_team FROM public.kinect_applications WHERE id = v_notification.team_id AND lower(email) = v_email AND status = 'approved';
 IF v_team.id IS NULL THEN RAISE EXCEPTION 'This offer is not available to your team.'; END IF;
 SELECT * INTO v_request FROM public.mentorship_requests WHERE id = v_notification.mentorship_request_id AND lower(email) = v_email;
 IF v_request.id IS NULL OR v_request.fulfilled_by_team_id IS NULL THEN RAISE EXCEPTION 'This offer is no longer available. Please check your mentorship requests.'; END IF;
 SELECT * INTO v_mentor FROM public.kinect_applications WHERE id = v_request.fulfilled_by_team_id;
 IF v_mentor.id IS NULL OR v_mentor.id = v_team.id THEN RAISE EXCEPTION 'The mentor team is no longer available.'; END IF;
 v_key := 'pair:' || least(v_team.id::text, v_mentor.id::text) || ':' || greatest(v_team.id::text, v_mentor.id::text);
 INSERT INTO public.chat_channels(name, type, pair_key) VALUES (v_team.team_name || ' ↔ ' || v_mentor.team_name, 'mentor_mentee', v_key) ON CONFLICT (pair_key) DO NOTHING;
 SELECT id INTO v_channel FROM public.chat_channels WHERE pair_key = v_key;
 INSERT INTO public.chat_participants(channel_id, user_id, display_name)
 SELECT v_channel, u.id, t.team_name || ' #' || t.team_number
 FROM public.kinect_applications t JOIN auth.users u ON lower(u.email) = lower(t.email)
 WHERE t.id IN (v_team.id, v_mentor.id)
 ON CONFLICT (channel_id, user_id) DO NOTHING;
 INSERT INTO public.chat_participants(channel_id, user_id, display_name) VALUES (v_channel, auth.uid(), v_team.team_name || ' #' || v_team.team_number) ON CONFLICT (channel_id, user_id) DO NOTHING;
 UPDATE public.team_notifications SET read = true WHERE id = v_notification.id;
 RETURN v_channel;
END $$;
REVOKE EXECUTE ON FUNCTION public.open_mentorship_offer_chat(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.open_mentorship_offer_chat(uuid) TO authenticated;
DO $$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.ensure_my_chat_channels()'::regprocedure) INTO definition;
 definition := replace(definition, 'IN (''claimed'',''fulfilled'')', 'IN (''matched'',''claimed'',''fulfilled'')');
 EXECUTE definition;
END $$;