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
  const { data } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId, _role: "admin",
  });
  if (!data) throw new Error("Forbidden");
}

export type MentorTeam = {
  id: string;
  team_number: string;
  team_name: string;
  country: string;
  ftc_region: string | null;
  expertise: string[];
};

export const listMentors = createServerFn({ method: "GET" }).handler(async (): Promise<MentorTeam[]> => {
  const supabase = publicClient();
  const { data } = await supabase
    .from("public_network_teams")
    .select("id, team_number, team_name, country, ftc_region, expertise")
    .eq("available_to_mentor", true)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => ({
    id: r.id as string,
    team_number: r.team_number ?? "",
    team_name: r.team_name ?? "",
    country: r.country ?? "",
    ftc_region: r.ftc_region ?? null,
    expertise: r.expertise ?? [],
  }));
});

export type SeekingTeam = {
  id: string;
  team_number: string;
  team_name: string;
  country: string;
  ftc_region: string | null;
  seeking_help: string[];
  bio: string | null;
};

/** Teams that opted into mentorship, with what they need help with. Mentors only. */
export const listTeamsSeekingHelp = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<{ allowed: boolean; teams: SeekingTeam[] }> => {
    const mentor = await requireMentorTeam(data.email);
    if (!mentor) return { allowed: false, teams: [] };
    const supabase = publicClient();
    const { data: rows } = await supabase
      .from("public_network_teams")
      .select("id, team_number, team_name, country, ftc_region, seeking_help, bio, interested_mentorship")
      .eq("interested_mentorship", true)
      .order("created_at", { ascending: false });
    return {
      allowed: true,
      teams: (rows ?? [])
        .filter((r) => r.id !== mentor.id)
        .map((r) => ({
          id: r.id as string,
          team_number: r.team_number ?? "",
          team_name: r.team_name ?? "",
          country: r.country ?? "",
          ftc_region: r.ftc_region ?? null,
          seeking_help: r.seeking_help ?? [],
          bio: r.bio ?? null,
        })),
    };
  });


export const getMentorshipStats = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = publicClient();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [teamsRes, totalRes, fulfilledRes, hoursRes] = await Promise.all([
    supabase
      .from("public_network_teams")
      .select("interested_mentorship, available_to_mentor"),
    supabaseAdmin.from("mentorship_requests").select("id", { count: "exact", head: true }),
    supabaseAdmin
      .from("mentorship_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "fulfilled"),
    supabaseAdmin
      .from("mentorship_requests")
      .select("hours_spent")
      .eq("status", "fulfilled"),
  ]);
  const teams = teamsRes.data ?? [];
  const hours = (hoursRes.data ?? []).reduce((a, r) => a + Number(r.hours_spent ?? 0), 0);
  return {
    seeking: teams.filter((t) => t.interested_mentorship).length,
    mentors: teams.filter((t) => t.available_to_mentor).length,
    requests: totalRes.count ?? 0,
    fulfilled: fulfilledRes.count ?? 0,
    hours,
  };
});


const RequestSchema = z.object({
  email: z.string().email().toLowerCase(),
  topics: z.array(z.string().max(60)).max(20).default([]),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const submitMentorshipRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RequestSchema.parse(d))
  .handler(async ({ data }) => {
    const supabase = publicClient();
    const { data: team } = await supabase
      .from("public_network_teams")
      .select("team_number, team_name")
      .eq("id", "00000000-0000-0000-0000-000000000000")
      .maybeSingle();
    // fetch team via admin so we capture name even if not approved
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: teamRow } = await supabaseAdmin
      .from("kinect_applications")
      .select("team_number, team_name")
      .eq("email", data.email)
      .maybeSingle();
    const ref = teamRow ?? team;
    const { error } = await supabaseAdmin.from("mentorship_requests").insert({
      email: data.email,
      team_number: ref?.team_number ?? null,
      team_name: ref?.team_name ?? null,
      topics: data.topics,
      message: data.message || null,
    });
    if (error) return { ok: false as const, error: error.message };
    const { notifyAdminTeam } = await import("@/lib/portal.functions");
    const topicsText = data.topics?.length ? data.topics.join(", ") : "mentorship";
    const requesterLabel = ref
      ? `Team ${ref.team_number ?? ""} ${ref.team_name ?? ""}`.trim()
      : data.email;
    await notifyAdminTeam(
      "mentorship_submitted",
      `New mentorship request from ${requesterLabel}`,
      `Topics: ${topicsText}.${data.message ? ` Note: "${data.message}"` : ""}`,
      "/admin",
    );
    return { ok: true as const };
  });


export const listTeamRequests = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows } = await supabaseAdmin
      .from("mentorship_requests")
      .select("id, topics, message, status, created_at")
      .eq("email", data.email)
      .neq("status", "fulfilled")
      .order("created_at", { ascending: false });
    return rows ?? [];
  });


export const cancelMentorshipRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().email().toLowerCase(), id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("mentorship_requests")
      .select("id, email, status, fulfilled_by_team_id, topics, team_number, team_name")
      .eq("id", data.id)
      .maybeSingle();
    if (!existing) return { ok: false as const, error: "Request not found." };
    if (existing.email !== data.email) return { ok: false as const, error: "You can only remove your own requests." };
    if (existing.status === "fulfilled") return { ok: false as const, error: "Fulfilled requests can't be removed." };

    const { error } = await supabaseAdmin.from("mentorship_requests").delete().eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };

    // Notify mentor if one had claimed it
    if (existing.fulfilled_by_team_id) {
      const topicsText = existing.topics?.length ? existing.topics.join(", ") : "mentorship";
      await supabaseAdmin.from("team_notifications").insert({
        team_id: existing.fulfilled_by_team_id,
        kind: "mentorship_withdrawn",
        title: `Team ${existing.team_number ?? ""} ${existing.team_name ?? ""}`.trim() + " withdrew their request",
        body: `The request for ${topicsText} was removed by the requesting team. No further action needed.`,
        link: "/mentorship",
      });
    }
    return { ok: true as const };
  });

// Admin
export const adminListRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("mentorship_requests")
      .select("*")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const adminUpdateRequestStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), status: z.enum(["open", "matched", "fulfilled", "closed"]) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("mentorship_requests")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminSetMentor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), available: z.boolean() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("kinect_applications")
      .update({ available_to_mentor: data.available })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============ Mentor inbox (signed-in teams marked available) ============

async function requireMentorTeam(email: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: team } = await supabaseAdmin
    .from("kinect_applications")
    .select("id, team_number, team_name, available_to_mentor, status")
    .eq("email", email)
    .eq("status", "approved")
    .maybeSingle();
  if (!team || !team.available_to_mentor) return null;
  return team;
}

export type MentorInboxRequest = {
  id: string;
  team_number: string | null;
  team_name: string | null;
  topics: string[];
  message: string | null;
  status: string;
  created_at: string;
  fulfilled_by_team_id: string | null;
  fulfilled_by_team_number: string | null;
  fulfilled_by_team_name: string | null;
  fulfilled_at: string | null;
  hours_spent: number | null;
};

export const listMentorInbox = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<{ allowed: boolean; requests: MentorInboxRequest[] }> => {
    const mentor = await requireMentorTeam(data.email);
    if (!mentor) return { allowed: false, requests: [] };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Show: (a) open public requests (not directed elsewhere), (b) requests already claimed by this mentor,
    // (c) direct requests specifically targeted at this mentor team.
    const { data: rows } = await supabaseAdmin
      .from("mentorship_requests")
      .select("id, team_number, team_name, topics, message, status, created_at, fulfilled_by_team_id, fulfilled_by_team_number, fulfilled_by_team_name, fulfilled_at, hours_spent, requested_team_id")
      .or(`and(status.eq.open,requested_team_id.is.null),and(fulfilled_by_team_id.eq.${mentor.id},status.neq.fulfilled),and(requested_team_id.eq.${mentor.id},status.neq.fulfilled)`)
      .order("created_at", { ascending: false });
    return { allowed: true, requests: (rows ?? []) as MentorInboxRequest[] };
  });

const DirectRequestSchema = z.object({
  email: z.string().email().toLowerCase(),
  mentor_team_id: z.string().uuid(),
  topics: z.array(z.string().max(60)).max(20).default([]),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const requestSpecificMentor = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => DirectRequestSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: requester } = await supabaseAdmin
      .from("kinect_applications")
      .select("id, team_number, team_name")
      .eq("email", data.email)
      .maybeSingle();
    const { data: mentor } = await supabaseAdmin
      .from("kinect_applications")
      .select("id, team_number, team_name, available_to_mentor, status")
      .eq("id", data.mentor_team_id)
      .maybeSingle();
    if (!mentor || mentor.status !== "approved" || !mentor.available_to_mentor) {
      return { ok: false as const, error: "That team isn't available to mentor right now." };
    }
    if (requester?.id && requester.id === mentor.id) {
      return { ok: false as const, error: "You can't request mentorship from your own team." };
    }
    const { error } = await supabaseAdmin.from("mentorship_requests").insert({
      email: data.email,
      team_number: requester?.team_number ?? null,
      team_name: requester?.team_name ?? null,
      topics: data.topics,
      message: data.message || null,
      requested_team_id: mentor.id,
      status: "open",
    });
    if (error) return { ok: false as const, error: error.message };

    const topicsText = data.topics.length ? data.topics.join(", ") : "mentorship";
    const requesterLabel = requester
      ? `Team ${requester.team_number ?? ""} ${requester.team_name ?? ""}`.trim()
      : data.email;
    await supabaseAdmin.from("team_notifications").insert({
      team_id: mentor.id,
      kind: "mentorship_direct_request",
      title: `${requesterLabel} requested you as a mentor`,
      body: `Topics: ${topicsText}.${data.message ? ` Note: "${data.message}"` : ""} Open your mentor inbox on the mentorship page to accept.`,
      link: "/mentorship",
    });
    const { notifyAdminTeam } = await import("@/lib/portal.functions");
    await notifyAdminTeam(
      "mentorship_direct_request",
      `Direct mentorship request from ${requesterLabel}`,
      `${requesterLabel} directly requested ${mentor.team_number ?? ""} ${mentor.team_name ?? ""} as a mentor. Topics: ${topicsText}.${data.message ? ` Note: "${data.message}"` : ""}`,
      "/admin",
    );
    return { ok: true as const };
  });

// ============ Mentor-initiated offers ============

const OfferSchema = z.object({
  email: z.string().email().toLowerCase(),
  team_id: z.string().uuid(),
  topics: z.array(z.string().max(60)).max(20).default([]),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
});

/** A mentor team offers to mentor a specific team that opted into mentorship. */
export const offerMentorship = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => OfferSchema.parse(d))
  .handler(async ({ data }) => {
    const mentor = await requireMentorTeam(data.email);
    if (!mentor) {
      return { ok: false as const, error: "Only teams marked 'Available to mentor' can offer mentorship." };
    }
    if (mentor.id === data.team_id) {
      return { ok: false as const, error: "You can't offer mentorship to your own team." };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: target } = await supabaseAdmin
      .from("kinect_applications")
      .select("id, team_number, team_name, email, contact_name, status, interested_mentorship")
      .eq("id", data.team_id)
      .maybeSingle();
    if (!target || target.status !== "approved" || !target.interested_mentorship) {
      return { ok: false as const, error: "That team isn't open to mentorship right now." };
    }

    // Avoid duplicate active offers from the same mentor to the same team
    const { data: dupe } = await supabaseAdmin
      .from("mentorship_requests")
      .select("id")
      .eq("email", target.email)
      .eq("fulfilled_by_team_id", mentor.id)
      .neq("status", "fulfilled")
      .maybeSingle();
    if (dupe) {
      return { ok: false as const, error: "You already have an active offer with this team." };
    }

    const nowIso = new Date().toISOString();
    const { data: offer, error } = await supabaseAdmin.from("mentorship_requests").insert({
      email: target.email,
      team_number: target.team_number,
      team_name: target.team_name,
      topics: data.topics,
      message: data.message || null,
      status: "matched",
      requested_team_id: mentor.id,
      fulfilled_by_team_id: mentor.id,
      fulfilled_by_team_number: mentor.team_number,
      fulfilled_by_team_name: mentor.team_name,
      claimed_at: nowIso,
    }).select("id").single();
    if (error || !offer) return { ok: false as const, error: error?.message ?? "Couldn't save your offer." };

    const { data: mentorFull } = await supabaseAdmin
      .from("kinect_applications")
      .select("email, contact_name")
      .eq("id", mentor.id)
      .maybeSingle();

    const topicsText = data.topics.length ? data.topics.join(", ") : "mentorship";
    const mentorLabel = `Team ${mentor.team_number ?? ""} ${mentor.team_name ?? ""}`.trim();

    await supabaseAdmin.from("team_notifications").insert([
      {
        team_id: target.id,
        kind: "mentorship_offer",
        mentorship_request_id: offer.id,
        title: `${mentorLabel} offered to mentor your team`,
        body: `They can help with: ${topicsText}.${data.message ? ` Note: "${data.message}"` : ""} Contact${mentorFull?.contact_name ? ` ${mentorFull.contact_name}` : ""} at ${mentorFull?.email ?? data.email} to get started, or remove the request from your dashboard if you'd rather not.`,
        link: "/portal/notifications",
      },
      {
        team_id: mentor.id,
        kind: "mentorship_offer_sent",
        title: `You offered to mentor Team ${target.team_number ?? ""} ${target.team_name ?? ""}`.trim(),
        body: `Topics: ${topicsText}. Reach out${target.contact_name ? ` to ${target.contact_name}` : ""} at ${target.email}. Mark it fulfilled from your mentor inbox when you're done.`,
        link: "/mentorship",
      },
    ]);

    // Email the mentee team (team contact + any signed-in account on that email); non-blocking.
    const { sendMentorOfferEmail } = await import("@/lib/mentorship-email.server");
    await sendMentorOfferEmail(
      [target.email],
      mentorLabel,
      `Team ${target.team_number ?? ""} ${target.team_name ?? ""}`.trim(),
      data.message || null,
    );

    const { notifyAdminTeam } = await import("@/lib/portal.functions");
    await notifyAdminTeam(
      "mentorship_offer",
      `${mentorLabel} offered to mentor ${target.team_number ?? ""} ${target.team_name ?? ""}`.trim(),
      `Topics: ${topicsText}.${data.message ? ` Note: "${data.message}"` : ""}`,
      "/admin",
    );
    return { ok: true as const };
  });




export const claimMentorshipRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      email: z.string().email().toLowerCase(),
      id: z.string().uuid(),
      action: z.enum(["claim", "fulfill", "release"]),
      hours_spent: z.number().min(0).max(10000).nullable().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const mentor = await requireMentorTeam(data.email);
    if (!mentor) return { ok: false as const, error: "Only teams marked 'Available to mentor' can respond to requests." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("mentorship_requests")
      .select("id, status, fulfilled_by_team_id, email, topics, team_number, team_name")
      .eq("id", data.id)
      .maybeSingle();
    if (!existing) return { ok: false as const, error: "Request not found." };

    if (data.action === "claim") {
      if (existing.status !== "open") return { ok: false as const, error: "Already claimed." };
      const nowIso = new Date().toISOString();
      const { error } = await supabaseAdmin.from("mentorship_requests").update({
        status: "matched",
        fulfilled_by_team_id: mentor.id,
        fulfilled_by_team_number: mentor.team_number,
        fulfilled_by_team_name: mentor.team_name,
        claimed_at: nowIso,
        reminder_sent_at: null,
      }).eq("id", data.id).eq("status", "open");
      if (error) return { ok: false as const, error: error.message };

      // Share contact info between both teams
      const { data: requester } = await supabaseAdmin
        .from("kinect_applications")
        .select("id, team_number, team_name, email, contact_name")
        .eq("email", existing.email)
        .maybeSingle();
      const { data: mentorFull } = await supabaseAdmin
        .from("kinect_applications")
        .select("email, contact_name")
        .eq("id", mentor.id)
        .maybeSingle();

      const topicsText = existing.topics?.length ? existing.topics.join(", ") : "mentorship";
      const notifs: Array<{ team_id: string; kind: string; title: string; body: string; link: string }> = [];

      if (requester?.id) {
        notifs.push({
          team_id: requester.id,
          kind: "mentorship_claimed",
          title: `Team ${mentor.team_number} ${mentor.team_name} claimed your request`,
          body: `They'll help with: ${topicsText}. Contact${mentorFull?.contact_name ? ` ${mentorFull.contact_name}` : ""} at ${mentorFull?.email ?? data.email} to get started.`,
          link: "/dashboard?tab=mentorship",
        });
      }
      notifs.push({
        team_id: mentor.id,
        kind: "mentorship_claim_confirmed",
        title: `You're mentoring Team ${existing.team_number ?? ""} ${existing.team_name ?? ""}`.trim(),
        body: `Topics: ${topicsText}. Reach out${requester?.contact_name ? ` to ${requester.contact_name}` : ""} at ${requester?.email ?? existing.email}. Mark the request fulfilled from your mentor inbox when you're done.`,
        link: "/mentorship",
      });
      if (notifs.length > 0) {
        await supabaseAdmin.from("team_notifications").insert(notifs);
      }
      return { ok: true as const };
    }

    if (existing.fulfilled_by_team_id !== mentor.id) {
      return { ok: false as const, error: "Only the team that claimed this request can update it." };
    }

    if (data.action === "fulfill") {
      const { error } = await supabaseAdmin.from("mentorship_requests").update({
        status: "fulfilled",
        fulfilled_at: new Date().toISOString(),
        hours_spent: data.hours_spent ?? null,
      }).eq("id", data.id);
      if (error) return { ok: false as const, error: error.message };
      return { ok: true as const };
    }

    // release
    const { error } = await supabaseAdmin.from("mentorship_requests").update({
      status: "open",
      fulfilled_by_team_id: null,
      fulfilled_by_team_number: null,
      fulfilled_by_team_name: null,
      fulfilled_at: null,
      claimed_at: null,
      reminder_sent_at: null,
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

