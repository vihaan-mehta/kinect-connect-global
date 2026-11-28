CREATE TABLE public.email_campaigns (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), subject text NOT NULL, body text NOT NULL,
 filter_type text NOT NULL, filter_values text[] NOT NULL DEFAULT '{}', recipient_count integer NOT NULL DEFAULT 0,
 sent_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 recipients jsonb NOT NULL DEFAULT '[]', sent_count integer NOT NULL DEFAULT 0,
 status text NOT NULL DEFAULT 'sending', error_message text, completed_at timestamptz,
 lease_until timestamptz, lease_token uuid,
 CONSTRAINT campaign_status CHECK (status IN ('sending','sent','failed'))
);
GRANT SELECT ON public.email_campaigns TO authenticated;
GRANT ALL ON public.email_campaigns TO service_role;
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read campaigns" ON public.email_campaigns FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.email_campaign_contacts (
 email text PRIMARY KEY, token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(), unsubscribed boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.email_campaign_contacts TO authenticated;
GRANT ALL ON public.email_campaign_contacts TO service_role;
ALTER TABLE public.email_campaign_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read broadcast preferences" ON public.email_campaign_contacts FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE OR REPLACE FUNCTION public.claim_email_campaign(p_id uuid, p_token uuid)
RETURNS SETOF public.email_campaigns LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
 UPDATE public.email_campaigns SET lease_token = p_token, lease_until = now() + interval '2 minutes', status = 'sending', error_message = null
 WHERE id = p_id AND status <> 'sent' AND (lease_until IS NULL OR lease_until < now()) RETURNING *;
$$;
REVOKE ALL ON FUNCTION public.claim_email_campaign(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_email_campaign(uuid, uuid) TO service_role;