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

const ApplicationSchema = z.object({
  team_number: z.string().trim().min(1).max(20),
  team_name: z.string().trim().min(1).max(100),
  country: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(255).toLowerCase(),
  interests: z.array(z.string().max(60)).max(20),
});

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ApplicationSchema.parse(data))
  .handler(async ({ data }) => {
    const supabase = publicClient();
    // Check duplicate by querying public view (only approved). For pending dupes
    // we rely on the unique constraint -> 23505.
    const { error } = await supabase.from("kinect_applications").insert(data);
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        return { ok: false as const, error: "An application with this email has already been submitted." };
      }
      return { ok: false as const, error: error.message };
    }
    return { ok: true as const };
  });

export type NetworkTeam = {
  id: string;
  team_number: string;
  team_name: string;
  country: string;
  interests: string[];
  created_at: string;
};

export const getNetwork = createServerFn({ method: "GET" }).handler(async (): Promise<NetworkTeam[]> => {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("public_network_teams")
    .select("id, team_number, team_name, country, interests, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id as string,
    team_number: r.team_number ?? "",
    team_name: r.team_name ?? "",
    country: r.country ?? "",
    interests: r.interests ?? [],
    created_at: r.created_at ?? "",
  }));
});

export const getSiteStats = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = publicClient();
  const { data } = await supabase
    .from("site_stats")
    .select("teams_connected, countries_connected, workshops_hosted, students_impacted")
    .eq("id", 1)
    .maybeSingle();
  return (
    data ?? {
      teams_connected: 0,
      countries_connected: 0,
      workshops_hosted: 0,
      students_impacted: 0,
    }
  );
});

// ----- admin -----

async function assertAdmin(ctx: { supabase: ReturnType<typeof publicClient>; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Forbidden");
}

export const adminListApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("kinect_applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const UpdateSchema = z.object({
  id: z.string().uuid(),
  patch: z.object({
    team_number: z.string().min(1).max(20).optional(),
    team_name: z.string().min(1).max(100).optional(),
    country: z.string().min(1).max(60).optional(),
    email: z.string().email().max(255).optional(),
    interests: z.array(z.string()).optional(),
    status: z.enum(["pending", "approved", "rejected"]).optional(),
  }),
});

export const adminUpdateApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("kinect_applications")
      .update(data.patch)
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("kinect_applications")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const StatsSchema = z.object({
  teams_connected: z.number().int().min(0),
  countries_connected: z.number().int().min(0),
  workshops_hosted: z.number().int().min(0),
  students_impacted: z.number().int().min(0),
});

export const adminUpdateStats = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatsSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("site_stats")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: !!data };
  });
