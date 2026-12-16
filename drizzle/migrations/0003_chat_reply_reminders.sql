ALTER TABLE public.chat_messages ADD COLUMN reminder_sent_at timestamptz;
CREATE INDEX IF NOT EXISTS chat_messages_channel_created_idx ON public.chat_messages(channel_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.chat_reply_reminders_due(p_limit integer DEFAULT 25)
RETURNS TABLE(message_id uuid, channel_id uuid, sent_at timestamptz, sender_team_number text, sender_team_name text, recipient_team_number text, recipient_team_name text, recipient_email text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH last AS (
    SELECT DISTINCT ON (m.channel_id) m.id, m.channel_id AS chan, m.sender_id, m.created_at, m.reminder_sent_at, c.pair_key
    FROM public.chat_messages m
    JOIN public.chat_channels c ON c.id = m.channel_id
    WHERE c.type = 'mentor_mentee' AND c.pair_key LIKE 'pair:%'
    ORDER BY m.channel_id, m.created_at DESC, m.id DESC
  )
  SELECT l.id, l.chan, l.created_at, s.team_number, s.team_name, r.team_number, r.team_name, r.email
  FROM last l
  JOIN auth.users su ON su.id = l.sender_id
  JOIN public.kinect_applications s
    ON lower(s.email) = lower(su.email)
   AND s.id::text IN (split_part(l.pair_key, ':', 2), split_part(l.pair_key, ':', 3))
  JOIN public.kinect_applications r
    ON r.id::text IN (split_part(l.pair_key, ':', 2), split_part(l.pair_key, ':', 3))
   AND r.id <> s.id
  WHERE l.reminder_sent_at IS NULL
    AND l.created_at <= now() - interval '48 hours'
    AND l.created_at > now() - interval '7 days'
    AND coalesce(r.email, '') <> ''
    AND NOT EXISTS (
      SELECT 1 FROM public.chat_participants p
      JOIN auth.users pu ON pu.id = p.user_id
      WHERE p.channel_id = l.chan AND lower(pu.email) = lower(r.email) AND p.last_read_at >= l.created_at
    )
  ORDER BY l.created_at
  LIMIT greatest(1, least(p_limit, 100))
$$;

CREATE OR REPLACE FUNCTION public.claim_chat_reply_reminders(p_limit integer DEFAULT 25)
RETURNS TABLE(message_id uuid, channel_id uuid, sent_at timestamptz, sender_team_number text, sender_team_name text, recipient_team_number text, recipient_team_name text, recipient_email text)
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public AS $$
  WITH due AS (SELECT * FROM public.chat_reply_reminders_due(p_limit)),
  upd AS (
    UPDATE public.chat_messages m SET reminder_sent_at = now()
    FROM due d WHERE m.id = d.message_id AND m.reminder_sent_at IS NULL
    RETURNING m.id
  )
  SELECT d.* FROM due d JOIN upd u ON u.id = d.message_id
$$;

REVOKE EXECUTE ON FUNCTION public.chat_reply_reminders_due(integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_chat_reply_reminders(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.chat_reply_reminders_due(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_chat_reply_reminders(integer) TO service_role;