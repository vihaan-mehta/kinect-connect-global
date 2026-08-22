import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { zonedToUtcISO } from "@/lib/tz";


const BUCKET = "team-uploads";
const SIGN_TTL = 60 * 60; // 1 hour

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function getTeamId(email: string): Promise<string | null> {
  const sb = await admin();
  const { data } = await sb
    .from("kinect_applications")
    .select("id")
    .eq("email", email.toLowerCase())
    .eq("status", "approved")
    .maybeSingle();
  return data?.id ?? null;
}

const ADMIN_TEAM_EMAIL = "kinetiqftc@gmail.com";

export async function notifyAdminTeam(kind: string, title: string, body: string | null, link: string | null) {
  const sb = await admin();
  const { data: adminTeam } = await sb
    .from("kinect_applications")
    .select("id")
    .eq("email", ADMIN_TEAM_EMAIL)
    .eq("status", "approved")
    .maybeSingle();
  if (!adminTeam?.id) return;
  await sb.from("team_notifications").insert({
    team_id: adminTeam.id,
    kind,
    title,
    body,
    link,
  });
}


async function signMany(paths: string[]) {
  if (!paths.length) return {} as Record<string, string>;
  const sb = await admin();
  const out: Record<string, string> = {};
  // createSignedUrls takes string[] and returns urls in order
  const { data } = await sb.storage.from(BUCKET).createSignedUrls(paths, SIGN_TTL);
  (data ?? []).forEach((d, i) => {
    if (d.signedUrl) out[paths[i]] = d.signedUrl;
  });
  return out;
}

// ============ Uploads ============
const UploadSchema = z.object({
  email: z.string().email().toLowerCase(),
  filename: z.string().min(1).max(200),
  contentType: z.string().min(1).max(100),
  // base64-encoded file (no data: prefix)
  base64: z.string().min(1).max(8_500_000), // ~6MB raw
});

export const uploadTeamFile = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => UploadSchema.parse(d))
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const ext = data.filename.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const path = `${teamId}/${crypto.randomUUID()}.${ext}`;
    const buf = Buffer.from(data.base64, "base64");
    const { error } = await sb.storage.from(BUCKET).upload(path, buf, {
      contentType: data.contentType,
      upsert: false,
    });
    if (error) return { ok: false as const, error: error.message };
    const { data: signed } = await sb.storage.from(BUCKET).createSignedUrl(path, SIGN_TTL);
    return { ok: true as const, path, url: signed?.signedUrl ?? null };
  });

// ============ Outreach ============
export type OutreachEntry = {
  id: string;
  team_id: string;
  title: string;
  outreach_type: string;
  outreach_date: string;
  location: string | null;
  description: string | null;
  participants: number | null;
  hours: number | null;
  people_reached: number | null;
  photos: string[];
  links: string[];
  is_public: boolean;
  created_at: string;
};

const OutreachSchema = z.object({
  title: z.string().trim().min(1).max(160),
  outreach_type: z.string().trim().min(1).max(60),
  outreach_date: z.string().min(1),
  location: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  participants: z.number().int().min(0).max(100000).nullable().optional(),
  hours: z.number().min(0).max(100000).nullable().optional(),
  people_reached: z.number().int().min(0).max(1000000).nullable().optional(),
  photos: z.array(z.string().max(500)).max(20).default([]),
  links: z.array(z.string().max(500)).max(20).default([]),
  is_public: z.boolean().default(false),
});


export const listMyOutreach = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<{ entries: OutreachEntry[]; signed: Record<string, string> }> => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { entries: [], signed: {} };
    const sb = await admin();
    const { data: rows } = await sb
      .from("team_outreach")
      .select("*")
      .eq("team_id", teamId)
      .order("outreach_date", { ascending: false });
    const entries = (rows ?? []) as OutreachEntry[];
    const allPhotos = entries.flatMap((e) => e.photos);
    const signed = await signMany(allPhotos);
    return { entries, signed };
  });

export const upsertOutreach = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      email: z.string().email().toLowerCase(),
      id: z.string().uuid().optional(),
      patch: OutreachSchema,
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const row = {
      team_id: teamId,
      title: data.patch.title,
      outreach_type: data.patch.outreach_type,
      outreach_date: data.patch.outreach_date,
      location: data.patch.location || null,
      description: data.patch.description || null,
      participants: data.patch.participants ?? null,
      hours: data.patch.hours ?? null,
      people_reached: data.patch.people_reached ?? null,
      photos: data.patch.photos,
      links: data.patch.links,
      is_public: data.patch.is_public,
    };
    if (data.id) {
      const { error } = await sb.from("team_outreach").update(row).eq("id", data.id).eq("team_id", teamId);
      if (error) return { ok: false as const, error: error.message };
    } else {
      const { error } = await sb.from("team_outreach").insert(row);
      if (error) return { ok: false as const, error: error.message };
    }
    return { ok: true as const };
  });

export const deleteOutreach = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().email().toLowerCase(), id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const { error } = await sb.from("team_outreach").delete().eq("id", data.id).eq("team_id", teamId);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

// ============ Initiatives ============
export type Initiative = {
  id: string;
  team_id: string;
  name: string;
  description: string | null;
  category: string | null;
  status: "Planning" | "Active" | "Completed";
  start_date: string | null;
  website: string | null;
  photos: string[];
  documents: string[];
  goals: string | null;
  progress_updates: { date: string; note: string }[];
  is_public: boolean;
  created_at: string;
};

const InitiativeSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  category: z.string().trim().max(60).optional().or(z.literal("")),
  status: z.enum(["Planning", "Active", "Completed"]).default("Planning"),
  start_date: z.string().optional().or(z.literal("")),
  website: z.string().trim().max(255).optional().or(z.literal("")),
  photos: z.array(z.string().max(500)).max(40).default([]),
  documents: z.array(z.string().max(500)).max(40).default([]),
  goals: z.string().trim().max(4000).optional().or(z.literal("")),
  progress_updates: z.array(z.object({
    date: z.string().min(1),
    note: z.string().min(1).max(2000),
  })).max(200).default([]),
  is_public: z.boolean().default(false),
});

export const listMyInitiatives = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<{ entries: Initiative[]; signed: Record<string, string> }> => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { entries: [], signed: {} };
    const sb = await admin();
    const { data: rows } = await sb
      .from("team_initiatives")
      .select("*")
      .eq("team_id", teamId)
      .order("created_at", { ascending: false });
    const entries = (rows ?? []) as unknown as Initiative[];
    const all = entries.flatMap((e) => [...e.photos, ...e.documents]);
    const signed = await signMany(all);
    return { entries, signed };
  });

export const upsertInitiative = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      email: z.string().email().toLowerCase(),
      id: z.string().uuid().optional(),
      patch: InitiativeSchema,
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const p = data.patch;
    const row = {
      team_id: teamId,
      name: p.name,
      description: p.description || null,
      category: p.category || null,
      status: p.status,
      start_date: p.start_date || null,
      website: p.website || null,
      photos: p.photos,
      documents: p.documents,
      goals: p.goals || null,
      progress_updates: p.progress_updates,
      is_public: p.is_public,
    };
    if (data.id) {
      const { error } = await sb.from("team_initiatives").update(row).eq("id", data.id).eq("team_id", teamId);
      if (error) return { ok: false as const, error: error.message };
    } else {
      const { error } = await sb.from("team_initiatives").insert(row);
      if (error) return { ok: false as const, error: error.message };
    }
    return { ok: true as const };
  });

export const deleteInitiative = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().email().toLowerCase(), id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const { error } = await sb.from("team_initiatives").delete().eq("id", data.id).eq("team_id", teamId);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

// ============ Notifications ============
export type Notification = {
  id: string;
  team_id: string;
  kind: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
};

export const listMyNotifications = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<Notification[]> => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return [];
    const sb = await admin();
    const { data: rows } = await sb
      .from("team_notifications")
      .select("*")
      .eq("team_id", teamId)
      .order("created_at", { ascending: false })
      .limit(100);
    return (rows ?? []) as Notification[];
  });

export const markNotificationRead = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      email: z.string().email().toLowerCase(),
      id: z.string().uuid().optional(),
      all: z.boolean().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    let q = sb.from("team_notifications").update({ read: true }).eq("team_id", teamId);
    if (!data.all && data.id) q = q.eq("id", data.id);
    const { error } = await q;
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

// ============ Community-submitted Events ============
export type PortalEvent = {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  location: string | null;
  event_date: string;
  end_date: string | null;
  event_time: string | null;
  timezone: string | null;
  capacity: number | null;
  registration_open: boolean;
  registration_link: string | null;
  status: "pending" | "approved" | "rejected" | "withdrawn";
  admin_feedback: string | null;
  host_team_id: string | null;
  host_team_number: string | null;
  host_team_name: string | null;
  created_at: string;
};

const SubmitEventSchema = z.object({
  email: z.string().email().toLowerCase(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  event_type: z.string().trim().min(1).max(40),
  location: z.string().trim().max(160).optional().or(z.literal("")),
  event_date: z.string().min(1),
  end_date: z.string().optional().or(z.literal("")),
  event_time: z.string().trim().max(40).optional().or(z.literal("")),
  timezone: z.string().trim().max(64).optional().or(z.literal("")),
  registration_link: z.string().trim().max(500).optional().or(z.literal("")),
  capacity: z.number().int().min(0).nullable().optional(),
});

/** Time zone of a team, derived from the coordinates saved at registration. */
async function teamTimezone(
  team: { latitude?: number | null; longitude?: number | null },
  fallback?: string | null,
): Promise<string | null> {
  if (team.latitude != null && team.longitude != null) {
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${team.latitude}&longitude=${team.longitude}&timezone=auto&forecast_days=1`,
      );
      if (res.ok) {
        const json = (await res.json()) as { timezone?: string };
        if (json.timezone) return json.timezone;
      }
    } catch {
      /* fall through to the client-provided zone */
    }
  }
  return fallback || null;
}

export const submitCommunityEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SubmitEventSchema.parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const { data: team } = await sb
      .from("kinect_applications")
      .select("id, team_number, team_name, latitude, longitude")
      .eq("email", data.email)
      .eq("status", "approved")
      .maybeSingle();
    if (!team) return { ok: false as const, error: "Only registered teams can submit events." };
    const tz = await teamTimezone(team, data.timezone);
    const row = {
      title: data.title,
      description: data.description || null,
      event_type: data.event_type,
      location: data.location || null,
      event_date: zonedToUtcISO(data.event_date, tz),
      end_date: data.end_date ? zonedToUtcISO(data.end_date, tz) : null,
      event_time: data.event_time || null,
      timezone: tz,
      registration_link: data.registration_link || null,
      capacity: data.capacity ?? null,
      registration_open: true,
      status: "pending" as const,
      host_team_id: team.id,
      host_team_number: team.team_number,
      host_team_name: team.team_name,
    };
    const { error } = await sb.from("events").insert(row);
    if (error) return { ok: false as const, error: error.message };
    await notifyAdminTeam(
      "event_submitted",
      `New event submitted: ${data.title}`,
      `${team.team_number ?? ""} ${team.team_name ?? ""}`.trim() +
        ` submitted "${data.title}" (${data.event_type}) for ${data.event_date.replace("T", " ")}${tz ? ` (${tz})` : ""}. Review it in the admin panel.`,
      "/admin",
    );
    return { ok: true as const };
  });



export const listMyEvents = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<PortalEvent[]> => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return [];
    const sb = await admin();
    const { data: rows } = await sb
      .from("events")
      .select("*")
      .eq("host_team_id", teamId)
      .order("event_date", { ascending: false });
    return (rows ?? []) as PortalEvent[];
  });

export const editMyEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      email: z.string().email().toLowerCase(),
      id: z.string().uuid(),
      patch: SubmitEventSchema.partial().omit({ email: true }),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const { data: existing } = await sb
      .from("events")
      .select("status, host_team_id")
      .eq("id", data.id)
      .maybeSingle();
    if (!existing || existing.host_team_id !== teamId) {
      return { ok: false as const, error: "Event not found." };
    }
    if (existing.status === "approved") {
      // Pull it back to pending so an admin re-approves the edit.
      const p = data.patch;
      const patch = {
        ...p,
        description: p.description === "" ? null : p.description,
        location: p.location === "" ? null : p.location,
        event_time: p.event_time === "" ? null : p.event_time,
      timezone: p.timezone === "" ? null : p.timezone,
        registration_link: p.registration_link === "" ? null : p.registration_link,
        event_date: p.event_date ? new Date(p.event_date).toISOString() : undefined,
        end_date: p.end_date ? new Date(p.end_date).toISOString() : (p.end_date === "" ? null : undefined),
        status: "pending" as const,
        admin_feedback: null,
      };
      const { error } = await sb.from("events").update(patch).eq("id", data.id);
      if (error) return { ok: false as const, error: error.message };
      return { ok: true as const, requeued: true };
    }
    if (existing.status !== "pending") {
      return { ok: false as const, error: "Only pending or approved events can be edited." };
    }
    const p = data.patch;
    const patch = {
      ...p,
      description: p.description === "" ? null : p.description,
      location: p.location === "" ? null : p.location,
      event_time: p.event_time === "" ? null : p.event_time,
      timezone: p.timezone === "" ? null : p.timezone,
      registration_link: p.registration_link === "" ? null : p.registration_link,
      event_date: p.event_date ? new Date(p.event_date).toISOString() : undefined,
      end_date: p.end_date ? new Date(p.end_date).toISOString() : (p.end_date === "" ? null : undefined),
    };
    const { error } = await sb.from("events").update(patch).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, requeued: false };
  });

export const withdrawMyEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().email().toLowerCase(), id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const teamId = await getTeamId(data.email);
    if (!teamId) return { ok: false as const, error: "Team not found." };
    const sb = await admin();
    const { error } = await sb
      .from("events")
      .update({ status: "withdrawn" })
      .eq("id", data.id)
      .eq("host_team_id", teamId)
      .in("status", ["pending", "approved"]);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

// ============ Public profile data ============
export type PublicTeamProfile = {
  id: string;
  team_number: string;
  team_name: string;
  country: string;
  city: string | null;
  ftc_region: string | null;
  organization: string | null;
  website: string | null;
  discord: string | null;
  bio: string | null;
  show_contact_publicly: boolean;
  interests: string[];
  expertise: string[];
  seeking_help: string[];
  interested_mentorship: boolean;
  interested_workshops: boolean;
  available_to_mentor: boolean;
  team_size: number | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export const getPublicTeam = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ teamNumber: z.string().trim().min(1).max(32) }).parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const { data: team } = await sb
      .from("public_network_teams")
      .select("*")
      .eq("team_number", data.teamNumber)
      .maybeSingle();
    if (!team || !team.id) return null;
    const teamId = team.id as string;
    const teamNumber = team.team_number as string;

    const [eventsHostedRes, initiativesRes, outreachRes] = await Promise.all([
      sb.from("events")
        .select("id, title, event_date, event_type, status")
        .eq("host_team_id", teamId)
        .eq("status", "approved")
        .order("event_date", { ascending: false })
        .limit(20),
      sb.from("team_initiatives")
        .select("*")
        .eq("team_id", teamId)
        .eq("is_public", true)
        .order("created_at", { ascending: false }),
      sb.from("team_outreach")
        .select("*")
        .eq("team_id", teamId)
        .order("outreach_date", { ascending: false }),

    ]);

    // events team attended (via registrations)
    let attendedEvents: Array<{ id: string; title: string; event_date: string; event_type: string }> = [];
    if (teamNumber) {
      const { data: regs } = await sb
        .from("event_registrations")
        .select("event_id, events(id, title, event_date, event_type, status)")
        .eq("team_number", teamNumber);
      attendedEvents = (regs ?? [])
        .map((r) => (r as { events: { id: string; title: string; event_date: string; event_type: string; status: string } | null }).events)
        .filter((e): e is { id: string; title: string; event_date: string; event_type: string; status: string } => !!e && e.status === "approved")
        .map((e) => ({ id: e.id, title: e.title, event_date: e.event_date, event_type: e.event_type }));
    }

    const initiatives = (initiativesRes.data ?? []) as unknown as Initiative[];
    const allOutreach = (outreachRes.data ?? []) as unknown as OutreachEntry[];
    const outreach = allOutreach.filter((o) => o.is_public);

    const outreachTotals = {
      personHours: allOutreach.reduce((a, o) => a + (o.hours ?? 0) * (o.participants ?? 0), 0),
      peopleReached: allOutreach.reduce((a, o) => a + (o.people_reached ?? 0), 0),
      entries: allOutreach.length,
    };

    const photoPaths = [
      ...initiatives.flatMap((i) => i.photos),
      ...outreach.flatMap((o) => o.photos),
    ];
    const signed = await signMany(photoPaths);

    return {
      team: team as unknown as PublicTeamProfile,
      eventsHosted: eventsHostedRes.data ?? [],
      eventsAttended: attendedEvents,
      initiatives,
      outreach,
      outreachTotals,
      signed,
    };
  });


// ============ Admin: Event approval workflow ============
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: unknown; userId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = ctx.supabase as any;
  const { data } = await sb.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}



export const adminListPendingEvents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const sb = await admin();
    const { data } = await sb
      .from("events")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    return (data ?? []) as PortalEvent[];
  });

const ApproveSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["approved", "rejected"]),
  feedback: z.string().trim().max(2000).optional().or(z.literal("")),
});

async function notifyHost(eventId: string, kind: string, title: string, body: string | null) {
  const sb = await admin();
  const { data: ev } = await sb
    .from("events")
    .select("id, host_team_id, title")
    .eq("id", eventId)
    .maybeSingle();
  if (!ev?.host_team_id) return;
  await sb.from("team_notifications").insert({
    team_id: ev.host_team_id,
    kind,
    title,
    body,
    link: `/dashboard?tab=events`,
  });
}

export const adminApproveEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ApproveSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const sb = await admin();
    const { error } = await sb
      .from("events")
      .update({ status: data.status, admin_feedback: data.feedback || null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await notifyHost(
      data.id,
      data.status === "approved" ? "event_approved" : "event_rejected",
      data.status === "approved" ? "Your event was approved" : "Your event was not approved",
      data.feedback || null,
    );
    return { ok: true as const };
  });

