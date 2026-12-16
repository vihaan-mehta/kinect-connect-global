import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const openMentorshipOfferChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ notificationId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: channelId, error } = await context.supabase.rpc("open_mentorship_offer_chat", {
      p_notification_id: data.notificationId,
    });
    if (error) throw new Error(error.message);
    if (!channelId) throw new Error("Couldn't open this conversation. Please try again.");
    return { channelId };
  });