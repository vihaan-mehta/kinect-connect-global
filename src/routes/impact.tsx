import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Globe2, GraduationCap, Heart, Users2, Wrench } from "lucide-react";
import { useMemo } from "react";
import { AnimatedCounter } from "@/components/animated-counter";
import { Section, SectionHeader } from "@/components/section";
import { WorldMap, type MapPin } from "@/components/world-map";
import { getNetwork, getSiteStats } from "@/lib/applications.functions";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Our Impact — Kinect" },
      {
        name: "description",
        content:
          "Live view of the Kinect network: countries connected, FTC teams joined, students reached, and mentorship hours given.",
      },
      { property: "og:title", content: "Our Impact — Kinect" },
      {
        property: "og:description",
        content:
          "Live view of the Kinect network: countries connected, FTC teams joined, students reached, and mentorship hours given.",
      },
      { property: "og:url", content: "https://kinect-global.com/impact" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/impact" }],
  }),
  component: ImpactPage,
});

function ImpactPage() {
  useNetworkRealtime();
  const fetchNetwork = useServerFn(getNetwork);
  const fetchStats = useServerFn(getSiteStats);

  const { data: teams = [] } = useQuery({
    queryKey: ["network"],
    queryFn: () => fetchNetwork(),
  });
  const { data: stats } = useQuery({
    queryKey: ["site-stats"],
    queryFn: () => fetchStats(),
  });

  const pins: MapPin[] = useMemo(
    () =>
      teams
        .filter((t) => t.latitude != null && t.longitude != null)
        .map((t) => ({
          id: t.id,
          lat: t.latitude!,
          lon: t.longitude!,
          label: `#${t.team_number} ${t.team_name}`,
          sub: [t.city, t.country].filter(Boolean).join(", "),
        })),
    [teams],
  );

  const countriesCount = useMemo(
    () => new Set(teams.map((t) => t.country).filter(Boolean)).size,
    [teams],
  );

  const counters = [
    { icon: Globe2, label: "Countries Connected", value: countriesCount },
    { icon: Users2, label: "Teams Supported", value: teams.length },
    { icon: GraduationCap, label: "Students Reached", value: stats?.students_impacted ?? 0 },
    { icon: Heart, label: "Mentorship Hours", value: 0 },
    { icon: Wrench, label: "Workshops Hosted", value: stats?.workshops_hosted ?? 0 },
  ];

  return (
    <>
      <Section className="border-b border-border/60">
        <SectionHeader
          as="h1"
          eyebrow="Our Impact"
          title="A network growing across continents"
          description="Every pin on this map is a team that joined Kinect."
        />
        <div className="rounded-3xl border border-border bg-card p-4 sm:p-8">
          <WorldMap className="w-full" pins={pins} />
          <div className="mt-4 text-center text-xs text-muted-foreground">
            {pins.length} team{pins.length === 1 ? "" : "s"} on the map · {countriesCount}{" "}
            {countriesCount === 1 ? "country" : "countries"} represented
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {counters.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-border bg-card p-6 text-center"
            >
              <c.icon className="mx-auto h-7 w-7 text-primary" />
              <div className="mt-3 text-3xl font-bold tracking-tight text-gradient sm:text-4xl">
                <AnimatedCounter to={c.value} />
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {c.label}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>
    </>
  );
}
