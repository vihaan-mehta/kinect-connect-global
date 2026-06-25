import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Globe2, GraduationCap, Heart, Users2, Wrench } from "lucide-react";
import { AnimatedCounter } from "@/components/animated-counter";
import { Section, SectionHeader } from "@/components/section";
import { WorldMap } from "@/components/world-map";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Our Impact — Kinect" },
      {
        name: "description",
        content: "12 countries, 50+ teams, 1000+ students reached. See the real impact of the Kinect network.",
      },
      { property: "og:title", content: "Our Impact — Kinect" },
      { property: "og:url", content: "/impact" },
    ],
    links: [{ rel: "canonical", href: "/impact" }],
  }),
  component: ImpactPage,
});

const counters = [
  { icon: Globe2, label: "Countries Connected", value: 12, suffix: "" },
  { icon: Users2, label: "Teams Supported", value: 50, suffix: "+" },
  { icon: GraduationCap, label: "Students Reached", value: 1000, suffix: "+" },
  { icon: Heart, label: "Mentorship Hours", value: 200, suffix: "+" },
  { icon: Wrench, label: "Workshops Hosted", value: 35, suffix: "" },
];

const stories = [
  {
    quote:
      "Our rookies went from no autonomous to consistently scoring 60 points after a single Kinect design review.",
    team: "Team 14502",
    country: "🇮🇳 India",
  },
  {
    quote:
      "The CAD library Kinect maintains saved us weeks of work this season. We could focus on innovation instead of reinventing the basics.",
    team: "Team 9876",
    country: "🇷🇴 Romania",
  },
  {
    quote:
      "Kinect connected us with a mentor team three time zones away. We meet every Sunday.",
    team: "Team 21034",
    country: "🇧🇷 Brazil",
  },
];

function ImpactPage() {
  return (
    <>
      <Section className="border-b border-border/60">
        <SectionHeader
          eyebrow="Our Impact"
          title="A network growing across continents."
          description="Every connection on this map is a team that learned something new this season."
        />
        <div className="rounded-3xl border border-border bg-card p-4 sm:p-8">
          <WorldMap className="w-full" />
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
                <AnimatedCounter to={c.value} suffix={c.suffix} />
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {c.label}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section className="border-t border-border/60 bg-card/30">
        <SectionHeader eyebrow="In their words" title="Outreach in action" />
        <div className="grid gap-6 md:grid-cols-3">
          {stories.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col rounded-2xl border border-border bg-background p-6"
            >
              <div className="text-3xl text-primary/40 leading-none">“</div>
              <p className="mt-2 flex-1 text-sm text-foreground/90">{s.quote}</p>
              <div className="mt-6 border-t border-border pt-4 text-sm">
                <div className="font-semibold">{s.team}</div>
                <div className="text-muted-foreground">{s.country}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>
    </>
  );
}