import { z } from "zod";

export const chatSearchSchema = z.object({ threadId: z.string().uuid().optional().catch(undefined) });

export function selectActiveChat(channels: readonly { id: string }[], requested: string | undefined, current: string | null) {
  if (requested && channels.some((channel) => channel.id === requested)) return requested;
  if (current && channels.some((channel) => channel.id === current)) return current;
  return channels[0]?.id ?? null;
}