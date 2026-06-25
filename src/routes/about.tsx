import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BookOpen,
  Globe,
  Lightbulb,
  Megaphone,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeader } from "@/components/section";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Kinect" },
      {
        name: "description",
        content:
          "Kinect was founded by FTC Team KinetIQ to strengthen the global robotics community through mentorship, collaboration, and shared knowledge.",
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
  { icon: Users, title: "Connect Teams", desc: "Build cross-border relationships that turn isolated rookies into a worldwide cohort." },
  { icon: BookOpen, title: "Share Knowledge", desc: "Open-source the CAD, code, and strategy that usually live behind closed pit doors." },
  { icon: Lightbulb, title: "Inspire Innovation", desc: "Spark new approaches to FTC challenges by exposing teams to global solutions." },
  { icon: Megaphone, title: "Expand STEM Access", desc: "Lower the cost and confusion barrier so any school can field a competitive team." },
];

const values = [
  { icon: Globe, title: "Global by default", desc: "Every program is designed to work across time zones, languages, and budgets." },
  { icon: Target, title: "Student-led, always", desc: "Decisions are made by the students building the robots, not by adults around them." },
  { icon: Users, title: "Teams over individuals", desc: "We measure success by the teams we lift, not by trophies on any one shelf." },
];

function AboutPage() {
  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            What is Kinect?
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            A global robotics community,{" "}
            <span className="text-gradient">built by students.</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg">
            Kinect was founded by FTC Team KinetIQ to strengthen the global robotics
            community. Through mentorship, resource sharing, workshops, and
            collaboration, Kinect helps teams learn from one another and grow together.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="Our Mission" title="Four commitments that guide every program." />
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
        <SectionHeader eyebrow="How we work" title="Our values" align="center" />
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
          <h2 className="text-2xl font-bold sm:text-3xl">Want to be part of it?</h2>
          <p className="mt-3 text-muted-foreground">
            Join the network and connect with 50+ teams across 12 countries.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-6 bg-[image:var(--gradient-primary)] text-primary-foreground"
          >
            <Link to="/join">Join Kinect</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}