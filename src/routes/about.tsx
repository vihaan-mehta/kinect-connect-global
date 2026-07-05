import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpen, Globe, Lightbulb, Megaphone, Target, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeader } from "@/components/section";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Kinect" },
      {
        name: "description",
        content:
          "Kinect was started by FTC Team #31257 KinetIQ to bring the global FTC community together through mentorship, workshops, and collaboration.",
      },
      { property: "og:title", content: "About — Kinect" },
      { property: "og:description", content: "Our story, mission, and the people building Kinect." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const missions = [
  {
    icon: Users,
    title: "Connect Teams",
    desc: "Allow teams to build connections and get input from FTC teams around the globe.",
  },
  {
    icon: BookOpen,
    title: "Share Knowledge",
    desc: "Make CAD designs, code, and strategy that are creative and effective easily accessible for teams.",
  },
  {
    icon: Lightbulb,
    title: "Inspire Innovation",
    desc: "Foster connection and collaboration that combines perspectives from across the world to create new ideas.",
  },
  {
    icon: Megaphone,
    title: "Expand STEM Access",
    desc: "Make helpful advice and resources more available for struggling or brand-new FTC teams.",
  },
];

const values = [
  {
    icon: Globe,
    title: "Connection for all",
    desc: "This initiative is designed to help every single team that joins, no matter the region, language, or budget.",
  },
  {
    icon: Target,
    title: "Led by students, for students",
    desc: "Events are planned and led by students just like you, with firsthand experience in FTC.",
  },
  {
    icon: Users,
    title: "Achievement over validation",
    desc: "We’re here to learn and innovate, not to get medals and trophies.",
  },
];

function AboutPage() {
  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            An initiative expanding connections beyond the local community,{" "}
            <span className="text-gradient">created by FTC students.</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg">
            Kinect was started by team #31257 KinetIQ to bring the global FTC community together. By providing easy
            access to mentorship, workshops, and new ideas, we want FTC teams from around the world to lift each other
            up and innovate together.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHeader title="Four goals that lead our initiative." />
        <div className="grid gap-4 sm:grid-cols-2">
          {missions.map((m, i) => (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-border bg-card p-8"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
                <m.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-semibold">{m.title}</h3>
              <p className="mt-2 text-muted-foreground">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section className="border-y border-border/60 bg-card/30">
        <SectionHeader title="Our values" align="center" />
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-border bg-background p-6">
              <v.icon className="h-7 w-7 text-primary" />
              <h3 className="mt-4 font-display text-lg font-semibold">{v.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="rounded-3xl border border-border bg-card p-10 text-center sm:p-14">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to be a part of it?</h2>
          <p className="mt-3 text-muted-foreground">
            Join the Kinect community and connect with FTC teams from around the world.
          </p>
          <Button asChild size="lg" className="mt-6 bg-[image:var(--gradient-primary)] text-primary-foreground">
            <Link to="/join">Join Kinect</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
