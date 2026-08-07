import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { Buffer } from "node:buffer";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function publicClient() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

const STATE_MAP: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
  DC: "District of Columbia",
};

const COUNTRY_MAP: Record<string, string> = {
  USA: "United States",
  US: "United States",
  "United States of America": "United States",
  "United States": "United States",
  CAN: "Canada",
  CA: "Canada",
  ROU: "Romania",
  RO: "Romania",
  Romania: "Romania",
};

function normalizeCountry(value: unknown): string {
  const raw = String(value ?? "").trim();
  return COUNTRY_MAP[raw] || raw;
}

function normalizeRegion(value: unknown): string {
  const raw = String(value ?? "").trim();
  return STATE_MAP[raw] || raw;
}

function pickString(obj: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}

const ApplicationSchema = z.object({
  team_number: z.string().trim().regex(/^\d+$/, "Team number must be numeric.").max(20),
  team_name: z.string().trim().min(1).max(100),
  country: z.string().trim().min(1).max(60),
  city: z.string().trim().min(1).max(80),
  ftc_region: z.string().trim().min(1).max(80),
  contact_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255).toLowerCase(),
  organization: z.string().trim().max(120).optional().or(z.literal("")),
  website: z.string().trim().max(255).optional().or(z.literal("")),
  discord: z.string().trim().max(80).optional().or(z.literal("")),
  interests: z.array(z.string().max(60)).max(20).default([]),
  expertise: z.array(z.string().max(60)).max(20).default([]),
  seeking_help: z.array(z.string().max(60)).max(20).default([]),
  interested_mentorship: z.boolean().default(false),
  interested_workshops: z.boolean().default(false),
  team_size: z.number().int().min(1).max(500).nullable().optional(),
});

const FtcLookupSchema = z.object({
  team_number: z.string().trim().regex(/^\d+$/, "Team number must be numeric."),
});

export type FtcTeamLookupResult =
  | {
      ok: true;
      team: {
        team_number: string;
        team_name: string;
        organization: string;
        city: string;
        country: string;
        ftc_region: string;
      };
    }
  | {
      ok: false;
      error: string;
    };

export const lookupFtcTeam = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => FtcLookupSchema.parse(data))
  .handler(async ({ data }): Promise<FtcTeamLookupResult> => {
    const username = process.env.FTC_API_USERNAME;
    const apiKey = process.env.FTC_API_KEY;

    if (!username || !apiKey) {
      return { ok: false, error: "FTC API credentials are not configured." };
    }

    const auth = Buffer.from(`${username}:${apiKey}`).toString("base64");

    try {
      let scoutName = "";
      let scoutCity = "";
      let scoutRegion = "";
      let scoutCountry = "";

      try {
        const scoutRes = await fetch(`https://api.ftcscout.org/rest/v1/teams/${data.team_number}`);
        if (scoutRes.ok) {
          const scout = await scoutRes.json();
          scoutName = String(scout?.name ?? "").trim();
          scoutCity = String(scout?.city ?? "").trim();
          scoutRegion = String(scout?.state ?? scout?.region ?? "").trim();
          scoutCountry = String(scout?.country ?? "").trim();
        }
      } catch {
        // FTC Scout fallback failed, continue with official API.
      }

      const currentYear = new Date().getFullYear();
      const seasonsToTry = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];

      for (const season of seasonsToTry) {
        const url = `https://ftc-api.firstinspires.org/v2.0/${season}/teams?teamNumber=${encodeURIComponent(
          data.team_number,
        )}`;

        const response = await fetch(url, {
          headers: {
            Authorization: `Basic ${auth}`,
            Accept: "application/json",
          },
        });

        if (!response.ok) continue;

        const json = await response.json();
        const team = json?.teams?.[0] as Record<string, unknown> | undefined;
        if (!team) continue;

        const teamNumber = pickString(team, ["teamNumber", "number"]) || data.team_number;

        const officialNameShort = pickString(team, ["nameShort", "nickname", "teamName", "name"]);
        const officialNameFull = pickString(team, ["nameFull"]);
        const officialOrg = pickString(team, ["schoolName", "organization", "affiliation"]);

        const organization = officialOrg || officialNameFull || "";
        const teamName =
          scoutName ||
          officialNameShort ||
          (officialNameFull && officialNameFull !== organization ? officialNameFull : "") ||
          `FTC Team ${teamNumber}`;

        const city = scoutCity || pickString(team, ["city", "homeCity"]);

        const rawCountry = scoutCountry || pickString(team, ["country", "countryCode"]) || "";

        const normalizedCountry = normalizeCountry(rawCountry);

        const officialRegion = scoutRegion || pickString(team, ["stateProv", "state", "province", "region"]);

        const normalizedRegion =
          normalizedCountry && normalizedCountry !== "United States" && normalizedCountry !== "Canada"
            ? normalizedCountry
            : normalizeRegion(officialRegion || normalizedCountry || "Other");

        return {
          ok: true,
          team: {
            team_number: teamNumber,
            team_name: teamName,
            organization,
            city,
            country: normalizedCountry || "Other",
            ftc_region: normalizedRegion || "Other",
          },
        };
      }

      return { ok: false, error: "No FTC team was found with that number." };
    } catch {
      return { ok: false, error: "FTC team lookup failed. Please try again." };
    }
  });

type GeoResult = {
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
};

function normalize(s: string | undefined | null): string {
  return (s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function regionTokens(region: string): string[] {
  const cleaned = region
    .replace(/\bftc\b/gi, "")
    .replace(/\b(region|district|league|division|chapter)\b/gi, "")
    .replace(/\b(usa|u\.s\.a\.|us|united states|canada)\b/gi, "")
    .replace(/[\-–—/,()]+/g, " ");
  return cleaned
    .split(/\s+/)
    .map((t) => normalize(t))
    .filter((t) => t.length >= 3);
}

function scoreResult(r: GeoResult, country: string, region: string): number {
  let score = 0;
  const nc = normalize(country);
  if (normalize(r.country) === nc) score += 10;
  const admin1 = normalize(r.admin1);
  const admin2 = normalize(r.admin2);
  const nRegion = normalize(region);
  if (admin1 && nRegion && (admin1 === nRegion || admin1.includes(nRegion) || nRegion.includes(admin1))) {
    score += 8;
  } else {
    for (const tok of regionTokens(region)) {
      if (admin1 && admin1.includes(tok)) {
        score += 5;
        break;
      }
      if (admin2 && admin2.includes(tok)) {
        score += 3;
        break;
      }
    }
  }
  return score;
}

async function geocode(
  city: string,
  country: string,
  region: string,
): Promise<{ lat: number | null; lon: number | null }> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city,
    )}&count=10&language=en&format=json`;
    const r = await fetch(url);
    if (!r.ok) return { lat: null, lon: null };
    const j: { results?: GeoResult[] } = await r.json();
    const results = j.results ?? [];
    if (!results.length) return { lat: null, lon: null };
    const inCountry = results.filter((x) => normalize(x.country) === normalize(country));
    const pool = inCountry.length ? inCountry : results;
    const ranked = [...pool].sort((a, b) => scoreResult(b, country, region) - scoreResult(a, country, region));
    const best = ranked[0];
    return { lat: best.latitude, lon: best.longitude };
  } catch {
    return { lat: null, lon: null };
  }
}

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ApplicationSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const geo = await geocode(data.city, data.country, data.ftc_region);

    const row = {
      team_number: data.team_number,
      team_name: data.team_name,
      country: data.country,
      city: data.city,
      ftc_region: data.ftc_region,
      contact_name: data.contact_name,
      email: data.email,
      organization: data.organization || null,
      website: data.website || null,
      discord: data.discord || null,
      interests: data.interests,
      expertise: data.expertise,
      seeking_help: data.seeking_help,
      interested_mentorship: data.interested_mentorship,
      interested_workshops: data.interested_workshops,
      team_size: data.team_size ?? null,
      latitude: geo.lat,
      longitude: geo.lon,
      status: "approved" as const,
    };

    const { error } = await supabaseAdmin.from("kinect_applications").insert(row);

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
  city: string | null;
  ftc_region: string | null;
  interests: string[];
  expertise: string[];
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export const getNetwork = createServerFn({ method: "GET" }).handler(async (): Promise<NetworkTeam[]> => {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("public_network_teams")
    .select(
      "id, team_number, team_name, country, city, ftc_region, interests, expertise, latitude, longitude, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((r) => ({
    id: r.id as string,
    team_number: r.team_number ?? "",
    team_name: r.team_name ?? "",
    country: r.country ?? "",
    city: r.city ?? null,
    ftc_region: r.ftc_region ?? null,
    interests: r.interests ?? [],
    expertise: r.expertise ?? [],
    latitude: r.latitude ?? null,
    longitude: r.longitude ?? null,
    created_at: r.created_at ?? "",
  }));
});

export const getSiteStats = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = publicClient();

  const [statsRes, teamsRes] = await Promise.all([
    supabase.from("site_stats").select("workshops_hosted, students_impacted").eq("id", 1).maybeSingle(),
    supabase.from("public_network_teams").select("country, team_size"),
  ]);

  const teams = teamsRes.data ?? [];
  const countries = new Set(teams.map((t) => (t.country ?? "").trim().toLowerCase()).filter(Boolean));
  const studentsFromTeams = teams.reduce(
    (sum, t) => sum + (typeof t.team_size === "number" && t.team_size > 0 ? t.team_size : 0),
    0,
  );

  return {
    teams_connected: teams.length,
    countries_connected: countries.size,
    workshops_hosted: statsRes.data?.workshops_hosted ?? 0,
    students_impacted: studentsFromTeams || (statsRes.data?.students_impacted ?? 0),
  };
});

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
    // Verify admin role as the caller (RLS applies), then read full rows with the
    // trusted server client: contact columns are no longer readable by `authenticated`.
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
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
    city: z.string().max(80).nullable().optional(),
    ftc_region: z.string().max(80).nullable().optional(),
    contact_name: z.string().max(100).nullable().optional(),
    email: z.string().email().max(255).optional(),
    organization: z.string().max(120).nullable().optional(),
    website: z.string().max(255).nullable().optional(),
    discord: z.string().max(80).nullable().optional(),
    interests: z.array(z.string()).optional(),
    expertise: z.array(z.string()).optional(),
    seeking_help: z.array(z.string()).optional(),
    status: z.enum(["pending", "approved", "rejected"]).optional(),
  }),
});

export const adminUpdateApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("kinect_applications").update(data.patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("kinect_applications").delete().eq("id", data.id);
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
