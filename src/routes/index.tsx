import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Lightbulb,
  Megaphone,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeader } from "@/components/section";
import { StatBanner } from "@/components/stat-banner";
import { WorldMap } from "@/components/world-map";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kinect — Connecting FTC Teams Across the Globe" },
      {
        name: "description",
        content:
          "A student-led global initiative empowering FIRST Tech Challenge teams through mentorship, collaboration, and shared resources.",
      },
      { property: "og:title", content: "Kinect — Connecting FTC Teams Across the Globe" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <Section className="pt-0 sm:pt-0">
        <StatBanner />
      </Section>
      <AboutTeaser />
      <ResourceTeaser />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute inset-x-0 top-0 h-[600px] bg-[image:var(--gradient-hero)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col justify-center"
        >
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Founded by FTC Team KinetIQ
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-[64px]">
            Connecting FTC Teams{" "}
            <span className="text-gradient">Across the Globe</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
            Kinect is a student-led initiative that empowers FIRST Tech Challenge
            teams through mentorship, collaboration, technical resources, and global
            partnerships.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-[image:var(--gradient-primary)] text-primary-foreground shadow-elegant hover:opacity-90"
            >
              <Link to="/join">
                Join Kinect <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/resources">Explore Resources</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="relative flex items-center justify-center"
        >
          <div className="absolute inset-0 -z-10 rounded-3xl bg-[image:var(--gradient-primary)] opacity-20 blur-3xl" />
          <WorldMap className="w-full" />
        </motion.div>
      </div>
    </section>
  );
}

const missions = [
  { icon: Users, title: "Connect Teams", desc: "Build relationships across borders." },
  { icon: BookOpen, title: "Share Knowledge", desc: "Open libraries of CAD, code, and strategy." },
  { icon: Lightbulb, title: "Inspire Innovation", desc: "Spark new approaches to FTC challenges." },
  { icon: Megaphone, title: "Expand STEM Access", desc: "Lower the barrier to robotics worldwide." },
];

function AboutTeaser() {
  return (
    <Section>
      <SectionHeader
        eyebrow="About Kinect"
        title="A network built by students, for students."
        description="Kinect was founded by FTC Team KinetIQ to strengthen the global robotics community. Through mentorship, resource sharing, workshops, and collaboration, Kinect helps teams learn from one another and grow together."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {missions.map((m, i) => (
          <motion.div
            key={m.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-elegant"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
              <m.icon className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold">{m.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

const previewCats = [
  { icon: Wrench, title: "CAD & Design", count: "12 guides" },
  { icon: Code2, title: "Programming", count: "18 tutorials" },
  { icon: Megaphone, title: "Outreach", count: "9 templates" },
  { icon: Users, title: "Team Management", count: "7 playbooks" },
];

function ResourceTeaser() {
  return (
    <Section className="border-y border-border/60 bg-card/30">
      <SectionHeader
        eyebrow="Resource Hub"
        title="Everything your team needs."
        description="Curated guides, tutorials, and templates from teams that have been there."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {previewCats.map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <Link
              to="/resources"
              className="group block h-full rounded-2xl border border-border bg-background p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elegant"
            >
              <c.icon className="h-7 w-7 text-primary" />
              <h3 className="mt-4 font-display text-lg font-semibold">{c.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{c.count}</p>
              <div className="mt-4 flex items-center text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                Browse <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
      <div className="mt-10 text-center">
        <Button asChild variant="outline" size="lg">
          <Link to="/resources">See all resources</Link>
        </Button>
      </div>
    </Section>
  );
}

function FinalCta() {
  return (
    <Section>
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-10 sm:p-16">
        <div className="absolute inset-0 -z-10 bg-[image:var(--gradient-primary)] opacity-10" />
        <div className="absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 -z-10 h-64 w-64 rounded-full bg-primary-glow/30 blur-3xl" />
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Ready to join the network?
          </h2>
          <p className="mt-4 text-muted-foreground sm:text-lg">
            Whether you're starting your first season or returning veterans, there's
            a place for your team in Kinect.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-[image:var(--gradient-primary)] text-primary-foreground shadow-elegant hover:opacity-90"
            >
              <Link to="/join">
                Join Kinect <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/mentorship">Request a Mentor</Link>
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
