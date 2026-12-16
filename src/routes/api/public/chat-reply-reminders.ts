import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';

// Called by the scheduled job only: emails a team once when the other team's
// latest chat message has sat unread and unanswered for 48 hours.
export const Route = createFileRoute('/api/public/chat-reply-reminders')({
  server: { handlers: {
    POST: async ({ request }) => {
      const denied = await authenticateCronRequest(request);
      if (denied) return denied;
      const key = process.env['RESEND_API_KEY'];
      if (!key) return Response.json({ error: 'Email sending is not configured.' }, { status: 500 });

      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const { sendChatReminderEmail, teamLabel } = await import('@/lib/chat-reminder-email.server');
      // Claiming stamps reminder_sent_at first, so overlapping runs never email twice.
      const { data, error } = await supabaseAdmin.rpc('claim_chat_reply_reminders', { p_limit: 25 });
      if (error) {
        console.error('Chat reminder claim failed:', error.message);
        return Response.json({ error: 'Could not load reminders.' }, { status: 500 });
      }

      let sent = 0, failed = 0;
      for (const row of data ?? []) {
        try {
          await sendChatReminderEmail(key, row.recipient_email,
            teamLabel(row.sender_team_number, row.sender_team_name),
            teamLabel(row.recipient_team_number, row.recipient_team_name),
            row.channel_id, row.message_id);
          sent++;
        } catch (err) {
          failed++;
          console.error(`Chat reminder email failed for message ${row.message_id}:`, err);
          // Release the claim so the next run retries this message.
          await supabaseAdmin.from('chat_messages').update({ reminder_sent_at: null }).eq('id', row.message_id);
        }
        await new Promise(resolve => setTimeout(resolve, 600));
      }
      return Response.json({ sent, failed });
    },
  } },
});
