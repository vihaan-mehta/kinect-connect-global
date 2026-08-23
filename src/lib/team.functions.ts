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

type GeoResult = {
  name?: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  admin2?: string;
};

function norm(s: string | undefined | null) {
  return (s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function regionTokens(region: string): string[] {
  const cleaned = region
    .replace(/\bftc\b/gi, "")
    .replace(/\b(region|district|league|division|chapter)\b/gi, "")
    .replace(/\b(usa|u\.s\.a\.|us|united states|canada)\b/gi, "")
    .replace(/[\-–—/,()]+/g, " ");
  return cleaned.split(/\s+/).map((t) => norm(t)).filter((t) => t.length >= 3);
}

function score(r: GeoResult, country: string, region: string, city = "") {
  let s = 0;
  if (norm(r.country) === norm(country)) s += 10;
  if (city && norm(r.name) === norm(city)) s += 6;
  const a1 = norm(r.admin1);
  const a2 = norm(r.admin2);
  const nr = norm(region);
  if (a1 && nr && (a1 === nr || a1.includes(nr) || nr.includes(a1))) s += 20;
  else for (const t of regionTokens(region)) {
    if (a1 && a1.includes(t)) { s += 12; break; }
    if (a2 && a2.includes(t)) { s += 6; break; }
  }
  return s;
}

export async function geocode(city: string, country: string, region: string) {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=100&language=en&format=json`;
    const r = await fetch(url);
    if (!r.ok) return { lat: null as number | null, lon: null as number | null };
    const j: { results?: GeoResult[] } = await r.json();
    const results = j.results ?? [];
    if (!results.length) return { lat: null, lon: null };
    const inCountry = results.filter((x) => norm(x.country) === norm(country));
    const pool = inCountry.length ? inCountry : results;
    const ranked = [...pool].sort(
      (a, b) => score(b, country, region, city) - score(a, country, region, city),
    );
    return { lat: ranked[0].latitude, lon: ranked[0].longitude };
  } catch {
    return { lat: null, lon: null };
  }
}


export type TeamProfile = {
  id: string;
  team_number: string;
  team_name: string;
  country: string;
  city: string | null;
  ftc_region: string | null;
  contact_name: string | null;
  email: string;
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
  status: string;
  created_at: string;
};

const PUBLIC_COLUMNS =
  "id, team_number, team_name, country, city, ftc_region, contact_name, email, organization, website, discord, bio, show_contact_publicly, interests, expertise, seeking_help, interested_mentorship, interested_workshops, available_to_mentor, team_size, latitude, longitude, status, created_at";


export const getTeamByEmail = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }): Promise<TeamProfile | null> => {
    // Server-side lookup via admin client; email is no longer publicly readable via RLS.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("kinect_applications")
      .select(PUBLIC_COLUMNS)
      .eq("status", "approved")
      .ilike("email", data.email)
      .maybeSingle();
    if (error || !row) return null;
    return row as unknown as TeamProfile;
  });

const ProfilePatch = z.object({
  contact_name: z.string().trim().max(100).optional(),
  website: z.string().trim().max(255).optional().or(z.literal("")),
  discord: z.string().trim().max(80).optional().or(z.literal("")),
  organization: z.string().trim().max(120).optional().or(z.literal("")),
  bio: z.string().trim().max(2000).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional(),
  ftc_region: z.string().trim().max(80).optional(),
  country: z.string().trim().max(60).optional(),
  expertise: z.array(z.string().max(60)).max(20).optional(),
  seeking_help: z.array(z.string().max(60)).max(20).optional(),
  interests: z.array(z.string().max(60)).max(20).optional(),
  interested_mentorship: z.boolean().optional(),
  interested_workshops: z.boolean().optional(),
  available_to_mentor: z.boolean().optional(),
  show_contact_publicly: z.boolean().optional(),
  team_size: z.number().int().min(1).max(500).nullable().optional(),
});


export const updateTeamProfile = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().email().toLowerCase(), patch: ProfilePatch }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Load current row so we know whether to re-geocode.
    const { data: existing } = await supabaseAdmin
      .from("kinect_applications")
      .select("city, country, ftc_region")
      .eq("email", data.email)
      .maybeSingle();
    if (!existing) return { ok: false as const, error: "Team not found." };

    const patch: Record<string, unknown> = { ...data.patch };
    for (const k of ["website", "discord", "organization", "bio"] as const) {
      if (patch[k] === "") patch[k] = null;
    }


    const newCity = (patch.city as string | undefined) ?? existing.city ?? "";
    const newCountry = (patch.country as string | undefined) ?? existing.country ?? "";
    const newRegion = (patch.ftc_region as string | undefined) ?? existing.ftc_region ?? "";
    const locChanged =
      (patch.city !== undefined && patch.city !== existing.city) ||
      (patch.country !== undefined && patch.country !== existing.country) ||
      (patch.ftc_region !== undefined && patch.ftc_region !== existing.ftc_region);
    if (locChanged && newCity && newCountry) {
      const geo = await geocode(newCity, newCountry, newRegion);
      patch.latitude = geo.lat;
      patch.longitude = geo.lon;
    }

    const { error } = await supabaseAdmin
      .from("kinect_applications")
      .update(patch as never)
      .eq("email", data.email);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const getTeamEventRegistrations = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().toLowerCase() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: regs } = await supabaseAdmin
      .from("event_registrations")
      .select("id, event_id, notes, created_at, events(title, event_type, event_date, location)")
      .eq("email", data.email)
      .order("created_at", { ascending: false });
    return regs ?? [];
  });

// Re-geocode all approved teams; admin only.
export const adminRegeocodeAll = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId, _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows } = await supabaseAdmin
      .from("kinect_applications")
      .select("id, city, country, ftc_region")
      .eq("status", "approved");
    let updated = 0;
    for (const r of rows ?? []) {
      if (!r.city || !r.country) continue;
      const geo = await geocode(r.city, r.country, r.ftc_region ?? "");
      if (geo.lat != null && geo.lon != null) {
        await supabaseAdmin
          .from("kinect_applications")
          .update({ latitude: geo.lat, longitude: geo.lon })
          .eq("id", r.id);
        updated++;
      }
    }
    return { ok: true as const, updated };
  });
