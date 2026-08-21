import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function publicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

async function assertAdmin(ctx: { supabase: ReturnType<typeof publicClient>; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Forbidden");
}

export type KinectEvent = {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  location: string | null;
  event_date: string;
  end_date: string | null;
  capacity: number | null;
  registration_open: boolean;
  registration_link: string | null;
  timezone: string | null;
  host_team_name: string | null;
  host_team_number: string | null;
};

export const listEvents = createServerFn({ method: "GET" }).handler(async (): Promise<KinectEvent[]> => {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("events")
    .select("id, title, description, event_type, location, event_date, end_date, capacity, registration_open, registration_link, timezone, host_team_name, host_team_number")
    .eq("status", "approved")
    .order("event_date", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as KinectEvent[];
});


const RegisterSchema = z.object({
  event_id: z.string().uuid(),
  team_number: z.string().trim().min(1).max(20),
  team_name: z.string().trim().min(1).max(100),
  contact_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255).toLowerCase(),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const registerForEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RegisterSchema.parse(d))
  .handler(async ({ data }) => {
    const supabase = publicClient();
    const { error } = await supabase.from("event_registrations").insert({
      event_id: data.event_id,
      team_number: data.team_number,
      team_name: data.team_name,
      contact_name: data.contact_name,
      email: data.email,
      notes: data.notes || null,
    });
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        return { ok: false as const, error: "This email is already registered for this event." };
      }
      return { ok: false as const, error: error.message };
    }
    return { ok: true as const };
  });

const EventSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  event_type: z.string().trim().min(1).max(40),
  location: z.string().trim().max(160).optional().or(z.literal("")),
  event_date: z.string().min(1),
  end_date: z.string().optional().or(z.literal("")),
  capacity: z.number().int().min(0).nullable().optional(),
  registration_open: z.boolean().default(true),
});

export const adminCreateEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => EventSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("events").insert({
      title: data.title,
      description: data.description || null,
      event_type: data.event_type,
      location: data.location || null,
      event_date: data.event_date,
      end_date: data.end_date || null,
      capacity: data.capacity ?? null,
      registration_open: data.registration_open,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminUpdateEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), patch: EventSchema.partial() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const p = data.patch;
    const patch = {
      ...p,
      description: p.description === "" ? null : p.description,
      location: p.location === "" ? null : p.location,
      end_date: p.end_date === "" ? null : p.end_date,
    };
    const { error } = await context.supabase.from("events").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("events").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("event_registrations")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });


const TeamRegisterSchema = z.object({
  event_id: z.string().uuid(),
  email: z.string().trim().email().max(255).toLowerCase(),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

/** Registration for a signed-in team: profile details come from their account. */
export const registerTeamForEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => TeamRegisterSchema.parse(d))
  .handler(async ({ data, context }) => {
    const callerEmail = (context.claims as { email?: string } | null)?.email?.toLowerCase();
    if (!callerEmail || callerEmail !== data.email) {
      return { ok: false as const, error: "You must be signed in as this team." };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: team } = await supabaseAdmin
      .from("kinect_applications")
      .select("id, team_number, team_name, contact_name")
      .eq("email", data.email)
      .eq("status", "approved")
      .maybeSingle();
    if (!team) return { ok: false as const, error: "No registered team found for your account." };

    const { data: event } = await supabaseAdmin
      .from("events")
      .select("id, title, event_date, end_date, timezone, location, registration_link, registration_open, status")
      .eq("id", data.event_id)
      .maybeSingle();
    if (!event || event.status !== "approved") return { ok: false as const, error: "Event not found." };
    if (!event.registration_open) return { ok: false as const, error: "Registration is closed for this event." };

    const { error } = await supabaseAdmin.from("event_registrations").insert({
      event_id: event.id,
      team_number: team.team_number,
      team_name: team.team_name,
      contact_name: team.contact_name || team.team_name,
      email: data.email,
      notes: data.notes || null,
    });
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        return { ok: false as const, error: "Your team is already registered for this event." };
      }
      return { ok: false as const, error: error.message };
    }

    const when = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: event.timezone ?? "UTC",
      timeZoneName: "short",
    }).format(new Date(event.event_date));

    await supabaseAdmin.from("team_notifications").insert({
      team_id: team.id,
      kind: "event_registration",
      title: `Registered for ${event.title}`,
      body:
        `Your team is confirmed for "${event.title}" on ${when}` +
        (event.location ? ` · ${event.location}` : "") +
        (event.registration_link ? `\n\nRegistration link: ${event.registration_link}` : "") +
        (data.notes ? `\n\nYour note: ${data.notes}` : ""),
      link: event.registration_link || "/events",
    });

    return { ok: true as const, registration_link: event.registration_link ?? null };
  });
