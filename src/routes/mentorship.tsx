import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Code2,
  Compass,
  HandHeart,
  Megaphone,
  PencilRuler,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeader } from "@/components/section";

export const Route = createFileRoute("/mentorship")({
  head: () => ({
    meta: [
      { title: "Mentorship Network — Kinect" },
      {
        name: "description",
        content:
          "Connect with experienced FTC teams and mentors for guidance in programming, CAD, outreach, and competition strategy.",
      },
      { property: "og:title", content: "Mentorship Network — Kinect" },
      { property: "og:url", content: "/mentorship" },
    ],
    links: [{ rel: "canonical", href: "/mentorship" }],
  }),
  component: MentorshipPage,
});

const features = [
  { icon: Code2, title: "Technical Mentorship", desc: "Get unstuck on hardware, electronics, and design problems with senior teams." },
  { icon: Megaphone, title: "Outreach Support", desc: "Sponsorship, branding, and community impact help from teams that have done it." },
  { icon: PencilRuler, title: "Design Reviews", desc: "Submit CAD or strategy plans for structured peer feedback before competition." },
  { icon: Code2, title: "Programming Assistance", desc: "Pair-programming sessions on autonomous, vision, and SDK questions." },
  { icon: Users, title: "Team Development", desc: "Leadership, recruitment, and sustainability coaching for rookie captains." },
  { icon: Compass, title: "Competition Strategy", desc: "Match analysis, scouting frameworks, and alliance strategy from veterans." },
];

function MentorshipPage() {
  return (
    <>
      <Section className="border-b border-border/60">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
              Kinect Mentorship Network
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Learn from teams who've{" "}
              <span className="text-gradient">been there.</span>
            </h1>
            <p className="mt-6 text-muted-foreground sm:text-lg">
              Connect with experienced teams and mentors for guidance in programming,
              CAD, outreach, design, and competition strategy. Free, student-led, and
              available across time zones.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-8 bg-[image:var(--gradient-primary)] text-primary-foreground shadow-elegant"
            >
              <Link to="/join">
                <HandHeart className="mr-2 h-4 w-4" /> Request a Mentor
              </Link>
            </Button>
          </div>
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-3xl bg-[image:var(--gradient-primary)] opacity-15 blur-3xl" />
            <div className="rounded-3xl border border-border bg-card p-8">
              <div className="space-y-4">
                {[
                  { label: "Avg. response time", value: "< 48h" },
                  { label: "Active mentor teams", value: "24" },
                  { label: "Sessions this season", value: "180+" },
                  { label: "Languages supported", value: "7" },
                ].map((s) => (
                  <div key={s.label} className="flex items-baseline justify-between border-b border-border pb-3 last:border-0">
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                    <span className="text-2xl font-bold tracking-tight text-gradient">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="What you get" title="Six ways to grow your team." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </Section>
    </>
  );
}