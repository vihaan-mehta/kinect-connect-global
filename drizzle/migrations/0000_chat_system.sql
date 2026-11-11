CREATE TABLE public.chat_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('team_internal','mentor_mentee')),
  pair_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.chat_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid NOT NULL REFERENCES public.chat_channels(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  display_name text,
  last_read_at timestamptz NOT NULL DEFAULT now(),
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (channel_id, user_id)
);
CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid NOT NULL REFERENCES public.chat_channels(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  content text CHECK (content IS NULL OR char_length(content) <= 4000),
  attachment_url text,
  attachment_type text CHECK (attachment_type IS NULL OR attachment_type IN ('image','file')),
  attachment_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_channel_idx ON public.chat_messages(channel_id, created_at);
CREATE INDEX chat_participants_user_idx ON public.chat_participants(user_id);

GRANT SELECT ON public.chat_channels TO authenticated;
GRANT SELECT, UPDATE ON public.chat_participants TO authenticated;
GRANT SELECT, INSERT ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_channels, public.chat_participants, public.chat_messages TO service_role;

ALTER TABLE public.chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_chat_participant(_channel uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.chat_participants WHERE channel_id = _channel AND user_id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.is_chat_participant(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_chat_participant(uuid) TO authenticated;

CREATE POLICY "chat channels participants read" ON public.chat_channels FOR SELECT TO authenticated USING (public.is_chat_participant(id));
CREATE POLICY "chat participants read co-members" ON public.chat_participants FOR SELECT TO authenticated USING (public.is_chat_participant(channel_id));
CREATE POLICY "chat participants update own read marker" ON public.chat_participants FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "chat messages participants read" ON public.chat_messages FOR SELECT TO authenticated USING (public.is_chat_participant(channel_id));
CREATE POLICY "chat messages participants send" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid() AND public.is_chat_participant(channel_id) AND (content IS NOT NULL OR attachment_url IS NOT NULL));

-- Creates/joins the caller's team channel and one channel per mentorship pairing.
CREATE OR REPLACE FUNCTION public.ensure_my_chat_channels()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_team public.kinect_applications;
  v_other public.kinect_applications;
  v_chan uuid;
  v_key text;
  r record;
  n integer := 0;
BEGIN
  IF auth.uid() IS NULL OR v_email = '' THEN RETURN 0; END IF;
  SELECT * INTO v_team FROM public.kinect_applications WHERE lower(email) = v_email ORDER BY created_at LIMIT 1;
  IF v_team.id IS NULL THEN RETURN 0; END IF;

  v_key := 'team:' || v_team.id;
  INSERT INTO public.chat_channels(name, type, pair_key) VALUES ('Team ' || v_team.team_name, 'team_internal', v_key)
    ON CONFLICT (pair_key) DO NOTHING;
  SELECT id INTO v_chan FROM public.chat_channels WHERE pair_key = v_key;
  INSERT INTO public.chat_participants(channel_id, user_id, display_name)
    VALUES (v_chan, auth.uid(), v_team.team_name || ' #' || v_team.team_number)
    ON CONFLICT DO NOTHING;
  n := n + 1;

  FOR r IN
    SELECT DISTINCT
      CASE WHEN lower(m.email) = v_email THEN m.fulfilled_by_team_id ELSE req.id END AS other_id
    FROM public.mentorship_requests m
    LEFT JOIN public.kinect_applications req ON lower(req.email) = lower(m.email)
    WHERE m.fulfilled_by_team_id IS NOT NULL
      AND m.status IN ('claimed','fulfilled')
      AND (lower(m.email) = v_email OR m.fulfilled_by_team_id = v_team.id)
  LOOP
    CONTINUE WHEN r.other_id IS NULL OR r.other_id = v_team.id;
    SELECT * INTO v_other FROM public.kinect_applications WHERE id = r.other_id;
    CONTINUE WHEN v_other.id IS NULL;
    v_key := 'pair:' || least(v_team.id::text, v_other.id::text) || ':' || greatest(v_team.id::text, v_other.id::text);
    INSERT INTO public.chat_channels(name, type, pair_key)
      VALUES (v_team.team_name || ' ↔ ' || v_other.team_name, 'mentor_mentee', v_key)
      ON CONFLICT (pair_key) DO NOTHING;
    SELECT id INTO v_chan FROM public.chat_channels WHERE pair_key = v_key;
    INSERT INTO public.chat_participants(channel_id, user_id, display_name)
      VALUES (v_chan, auth.uid(), v_team.team_name || ' #' || v_team.team_number)
      ON CONFLICT DO NOTHING;
    INSERT INTO public.chat_participants(channel_id, user_id, display_name)
      SELECT v_chan, u.id, v_other.team_name || ' #' || v_other.team_number
      FROM auth.users u WHERE lower(u.email) = lower(v_other.email)
      ON CONFLICT DO NOTHING;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;
REVOKE EXECUTE ON FUNCTION public.ensure_my_chat_channels() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_chat_channels() TO authenticated;

ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

CREATE POLICY "chat attachments participants read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'chat-attachments' AND public.is_chat_participant(((storage.foldername(name))[1])::uuid));
CREATE POLICY "chat attachments participants upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'chat-attachments' AND public.is_chat_participant(((storage.foldername(name))[1])::uuid));