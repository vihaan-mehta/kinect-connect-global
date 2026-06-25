import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Box, Code2, Megaphone, Users } from "lucide-react";
import { Section } from "@/components/section";
import { RESOURCES } from "@/lib/resources-data";

export const Route = createFileRoute("/resources/")({
  head: () => ({
    meta: [
      { title: "Resources — Kinect" },
      {
        name: "description",
        content:
          "Curated CAD, programming, outreach, and team-management resources for every FTC team.",
      },
      { property: "og:title", content: "Resources — Kinect" },
      { property: "og:url", content: "/resources" },
    ],
    links: [{ rel: "canonical", href: "/resources" }],
  }),
  component: ResourcesIndex,
});

const CATEGORY_META: Record<
  string,
  { title: string; icon: typeof Box; description: string }
> = {
  cad: {
    title: "CAD & Design",
    icon: Box,
    description: "Onshape workflows, peer design reviews, and proven mechanism archetypes.",
  },
  programming: {
    title: "Programming",
    icon: Code2,
    description: "FTC SDK, autonomous, and vision — from blank project to competitive code.",
  },
  outreach: {
    title: "Outreach",
    icon: Megaphone,
    description: "Sponsorship packets, judging prep, and outreach calendars that compound.",
  },
  team: {
    title: "Team Management",
    icon: Users,
    description: "Recruiting, leadership rituals, and sustainability across captain handoffs.",
  },
};

const CATEGORY_ORDER = ["cad", "programming", "outreach", "team"] as const;

function ResourcesIndex() {
  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            Resource Hub
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Resources for <span className="text-gradient">every team.</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg">
            Battle-tested guides, templates, tutorials, and curated video
            playlists contributed by teams in the Kinect network.
          </p>
        </div>
      </Section>

      {CATEGORY_ORDER.map((slug, ci) => {
        const meta = CATEGORY_META[slug];
        const items = RESOURCES.filter((r) => r.categorySlug === slug);
        const Icon = meta.icon;
        return (
          <Section
            key={slug}
            className={ci % 2 === 1 ? "border-y border-border/60 bg-card/30" : ""}
          >
            <div className="mb-8 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">{meta.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, i) => (
                <motion.div
                  key={item.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link
                    to="/resources/$slug"
                    params={{ slug: item.slug }}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-background p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elegant"
                  >
                    <div className="flex items-start justify-between">
                      <span className="rounded-full border border-primary/20 bg-primary/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        {item.links.length} resources
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-all group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold">
                      {item.title}
                    </h3>
                    <p className="mt-1 flex-1 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="mt-4 text-xs font-medium text-primary">
                      Open guide →
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </Section>
        );
      })}
    </>
  );
}