import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, Users, Globe2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Section, SectionHeader } from "@/components/section";
import { WorldMap } from "@/components/world-map";
import { getNetwork } from "@/lib/applications.functions";
import { countryToFlag } from "@/lib/country-flag";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Our Network — Kinect" },
      { name: "description", content: "Browse every FTC team in the Kinect global network." },
      { property: "og:title", content: "Our Network — Kinect" },
      { property: "og:description", content: "FTC teams in the Kinect global network." },
    ],
    links: [{ rel: "canonical", href: "/network" }],
  }),
  component: NetworkPage,
  errorComponent: ({ error }) => (
    <Section><p className="text-center text-muted-foreground">{error.message}</p></Section>
  ),
  notFoundComponent: () => <Section><p>No teams found.</p></Section>,
});

function NetworkPage() {
  const fetchNetwork = useServerFn(getNetwork);
  const { data: teams = [], isLoading } = useQuery({
    queryKey: ["network"],
    queryFn: () => fetchNetwork(),
  });

  const [q, setQ] = useState("");
  const [country, setCountry] = useState<string>("all");
  const [interest, setInterest] = useState<string>("all");

  const countries = useMemo(
    () => Array.from(new Set(teams.map((t) => t.country))).sort(),
    [teams],
  );
  const interests = useMemo(
    () => Array.from(new Set(teams.flatMap((t) => t.interests ?? []))).sort(),
    [teams],
  );

  const filtered = teams.filter((t) => {
    const matchesQ =
      !q ||
      t.team_name.toLowerCase().includes(q.toLowerCase()) ||
      t.team_number.includes(q);
    const matchesC = country === "all" || t.country === country;
    const matchesI = interest === "all" || (t.interests ?? []).includes(interest);
    return matchesQ && matchesC && matchesI;
  });

  return (
    <>
      <Section>
        <SectionHeader
          eyebrow="Our Network"
          title="A growing global network of FTC teams."
          description="Discover teams across continents, see what they're working on, and find collaborators for your next season."
        />

        <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by team name or number"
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
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All interests</option>
            {interests.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading teams…</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <Users className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              {teams.length === 0
                ? "No teams have joined yet. Be the first!"
                : "No teams match those filters."}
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
                className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-elegant"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Team #{t.team_number}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold leading-tight">
                      {t.team_name}
                    </h3>
                  </div>
                  <div className="text-2xl leading-none" title={t.country}>
                    {countryToFlag(t.country)}
                  </div>
                </div>
                <div className="mt-2 text-sm text-muted-foreground">{t.country}</div>
                {t.interests && t.interests.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {t.interests.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </Section>

      <Section>
        <SectionHeader
          eyebrow="Global Reach"
          title="Countries represented in Kinect"
          description="Every dot is a country with at least one approved team in the network."
        />
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6">
          <div className="absolute inset-0 -z-10 bg-[image:var(--gradient-primary)] opacity-5" />
          <WorldMap className="w-full" />
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Globe2 className="h-3.5 w-3.5" />
            {countries.length} {countries.length === 1 ? "country" : "countries"} represented
          </div>
        </div>
      </Section>
    </>
  );
}
