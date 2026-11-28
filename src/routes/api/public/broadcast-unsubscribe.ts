import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

export const Route = createFileRoute('/api/public/broadcast-unsubscribe')({
  server: { handlers: {
    GET: async ({ request }) => {
      const token = z.string().uuid().safeParse(new URL(request.url).searchParams.get('token'));
      if (!token.success) return Response.json({ error: 'Invalid unsubscribe link.' }, { status: 400 });
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const { data, error } = await supabaseAdmin.from('email_campaign_contacts').select('unsubscribed').eq('token', token.data).maybeSingle();
      if (error) return Response.json({ error: 'Please try again.' }, { status: 500 });
      if (!data) return Response.json({ error: 'Invalid unsubscribe link.' }, { status: 404 });
      return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
    },
    POST: async ({ request }) => {
      const input = z.object({ token: z.string().uuid() }).safeParse(await request.json().catch(() => null));
      if (!input.success) return Response.json({ error: 'Invalid unsubscribe link.' }, { status: 400 });
      // The unguessable recipient token authorizes only this broadcast opt-out, never account access.
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const { data, error } = await supabaseAdmin.from('email_campaign_contacts').update({ unsubscribed: true }).eq('token', input.data.token).select('unsubscribed').maybeSingle();
      if (error) return Response.json({ error: 'Please try again.' }, { status: 500 });
      if (!data) return Response.json({ error: 'Invalid unsubscribe link.' }, { status: 404 });
      return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
    },
  } },
});