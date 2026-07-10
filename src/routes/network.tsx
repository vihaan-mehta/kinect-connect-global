import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, Users, Globe2, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Section, SectionHeader } from "@/components/section";
import { WorldMap, type MapPin as Pin } from "@/components/world-map";
import { getNetwork } from "@/lib/applications.functions";
import { countryToFlag } from "@/lib/country-flag";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Our Network — Kinect" },
      {
        name: "description",
        content:
          "Browse the global directory of FIRST Tech Challenge teams in the Kinect network and discover collaborators near you.",
      },
      { property: "og:title", content: "Our Network — Kinect" },
      {
        property: "og:description",
        content:
          "Browse the global directory of FIRST Tech Challenge teams in the Kinect network and discover collaborators near you.",
      },
      { property: "og:url", content: "https://kinect-global.com/network" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/network" }],
  }),
  component: NetworkPage,
  errorComponent: ({ error }) => (
    <Section>
      <p className="text-center text-muted-foreground">{error.message}</p>
    </Section>
  ),
  notFoundComponent: () => (
    <Section>
      <p>No teams found.</p>
    </Section>
  ),
});

function NetworkPage() {
  useNetworkRealtime();
  const fetchNetwork = useServerFn(getNetwork);

  const { data: teams = [], isLoading } = useQuery({
    queryKey: ["network"],
    queryFn: () => fetchNetwork(),
  });

  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [region, setRegion] = useState("all");
  const [expertise, setExpertise] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const countries = useMemo(() => Array.from(new Set(teams.map((t) => t.country))).sort(), [teams]);
  const regions = useMemo(
    () => Array.from(new Set(teams.map((t) => t.ftc_region).filter(Boolean) as string[])).sort(),
    [teams],
  );
  const expertiseList = useMemo(() => Array.from(new Set(teams.flatMap((t) => t.expertise ?? []))).sort(), [teams]);

  const filtered = teams.filter((t) => {
    const matchesQ =
      !q ||
      t.team_name.toLowerCase().includes(q.toLowerCase()) ||
      t.team_number.includes(q) ||
      (t.city ?? "").toLowerCase().includes(q.toLowerCase());
    const matchesC = country === "all" || t.country === country;
    const matchesR = region === "all" || t.ftc_region === region;
    const matchesE = expertise === "all" || (t.expertise ?? []).includes(expertise);
    return matchesQ && matchesC && matchesR && matchesE;
  });

  const teamsWithCoords = filtered.filter((t) => t.latitude != null && t.longitude != null);
  const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const groups = new Map<string, typeof teamsWithCoords>();
  for (const t of teamsWithCoords) {
    const k = coordKey(t.latitude!, t.longitude!);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(t);
  }
  const pins: Pin[] = Array.from(groups.entries()).map(([k, ts]) => {
    const first = ts[0];
    return {
      id: k,
      lat: first.latitude!,
      lon: first.longitude!,
      label: ts.length === 1 ? `#${first.team_number} ${first.team_name}` : `${ts.length} teams here`,
      sub: [first.city, first.country].filter(Boolean).join(", "),
    };
  });

  const selectedTeams = teams.filter((t) => selectedIds.includes(t.id));

  return (
    <>
      <Section>
        <SectionHeader
          as="h1"
          title="A worldwide community of FTC teams."
          description="Connect with teams beyond your local area. See what other teams are working on and find mentorship for your team."
        />

        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search team, number, or city"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All FTC regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            value={expertise}
            onChange={(e) => setExpertise(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All expertise</option>
            {expertiseList.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading teams…</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <Users className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              {teams.length === 0 ? "No teams have joined yet. Be the first!" : "No teams match those filters."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.4 }}
              >
                <Link
                  to="/teams/$teamNumber"
                  params={{ teamNumber: t.team_number }}
                  onMouseEnter={() => setSelectedIds([t.id])}
                  className="group block cursor-pointer rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-elegant"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Team #{t.team_number}
                      </div>
                      <h3 className="mt-1 font-display text-lg font-semibold leading-tight">{t.team_name}</h3>
                    </div>
                    <div className="text-2xl leading-none" title={t.country}>
                      {countryToFlag(t.country)}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {[t.city, t.country].filter(Boolean).join(", ")}
                  </div>
                  {t.ftc_region && <div className="mt-1 text-xs text-muted-foreground">{t.ftc_region}</div>}
                  {t.expertise && t.expertise.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {t.expertise.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </Section>

      <Section>
        <SectionHeader title="Get more info on teams by clicking their pins." />
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6">
          <div className="absolute inset-0 -z-10 bg-[image:var(--gradient-primary)] opacity-5" />
          <WorldMap
            className="w-full"
            pins={pins}
            onPinClick={(p) => {
              const ts = groups.get(p.id) ?? [];
              setSelectedIds(ts.map((t) => t.id));
            }}
          />
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Globe2 className="h-3.5 w-3.5" />
            {teamsWithCoords.length} team{teamsWithCoords.length === 1 ? "" : "s"} on map · {countries.length}{" "}
            {countries.length === 1 ? "country" : "countries"} represented
          </div>
          {selectedTeams.length > 0 && (
            <div className="mt-6 rounded-2xl border border-border bg-background p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  {selectedTeams.length} team{selectedTeams.length === 1 ? "" : "s"} at this location
                </div>
                <button
                  onClick={() => setSelectedIds([])}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {selectedTeams.map((s) => (
                  <Link
                    key={s.id}
                    to="/teams/$teamNumber"
                    params={{ teamNumber: s.team_number }}
                    className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                  >
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      Team #{s.team_number}
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold">{s.team_name}</h3>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {[s.city, s.country].filter(Boolean).join(", ")}
                      {s.ftc_region && ` · ${s.ftc_region}`}
                    </div>
                    {s.expertise && s.expertise.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {s.expertise.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
