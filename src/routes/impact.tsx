import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Globe2, GraduationCap, Users2, Wrench } from "lucide-react";
import { useMemo } from "react";
import { AnimatedCounter } from "@/components/animated-counter";
import { Section, SectionHeader } from "@/components/section";
import { WorldMap, type MapPin } from "@/components/world-map";
import { getNetwork, getSiteStats } from "@/lib/applications.functions";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Impact — Kinect" },
      {
        name: "description",
        content:
          "See Kinect's growing FTC network, including teams joined, countries represented, students reached, and workshops hosted.",
      },
      { property: "og:title", content: "Impact — Kinect" },
      {
        property: "og:description",
        content:
          "See Kinect's growing FTC network, including teams joined, countries represented, students reached, and workshops hosted.",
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
        .filter((team) => team.latitude != null && team.longitude != null)
        .map((team) => ({
          id: team.id,
          lat: team.latitude!,
          lon: team.longitude!,
          label: `#${team.team_number} ${team.team_name}`,
          sub: [team.city, team.country].filter(Boolean).join(", "),
        })),
    [teams],
  );

  const countriesCount = useMemo(() => new Set(teams.map((team) => team.country).filter(Boolean)).size, [teams]);

  const counters = [
    {
      icon: Globe2,
      label: "Countries represented",
      value: countriesCount,
    },
    {
      icon: Users2,
      label: "Teams connected",
      value: teams.length,
    },
    {
      icon: GraduationCap,
      label: "Students reached",
      value: stats?.students_impacted ?? 0,
    },
    {
      icon: Wrench,
      label: "Workshops hosted",
      value: stats?.workshops_hosted ?? 0,
    },
  ];

  return (
    <>
      <Section className="border-b border-border/60">
        <SectionHeader
          as="h1"
          title="Kinect’s growing FTC network"
          description="Each pin represents a team that has joined Kinect."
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {counters.map((counter, index) => (
            <motion.div
              key={counter.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="rounded-2xl border border-border bg-card p-6 text-center"
            >
              <counter.icon className="mx-auto h-7 w-7 text-primary" />

              <div className="mt-3 text-3xl font-bold tracking-tight text-gradient sm:text-4xl">
                <AnimatedCounter to={counter.value} />
              </div>

              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {counter.label}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>
    </>
  );
}
