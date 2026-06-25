import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  FileText,
  ListVideo,
  PlayCircle,
  Wrench,
} from "lucide-react";
import { Section } from "@/components/section";
import {
  getResource,
  RESOURCES,
  type ResourceItem,
  type ResourceLink,
  type ResourceLinkType,
  type ResourceSection,
} from "@/lib/resources-data";

export const Route = createFileRoute("/resources/$slug")({
  head: ({ params }) => {
    const item = getResource(params.slug);
    if (!item) return { meta: [{ title: "Resource not found — Kinect" }] };
    const url = `/resources/${item.slug}`;
    return {
      meta: [
        { title: `${item.title} — Kinect Resources` },
        { name: "description", content: item.intro },
        { property: "og:title", content: `${item.title} — Kinect Resources` },
        { property: "og:description", content: item.intro },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  loader: ({ params }) => {
    const item = getResource(params.slug);
    if (!item) throw notFound();
    return item;
  },
  notFoundComponent: () => (
    <Section>
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-3xl font-bold">Resource not found</h1>
        <p className="mt-3 text-muted-foreground">
          That guide doesn't exist (yet). Browse the full library instead.
        </p>
        <Link
          to="/resources"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to resources
        </Link>
      </div>
    </Section>
  ),
  errorComponent: ({ error, reset }) => (
    <Section>
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-2xl font-bold">Couldn't load this resource</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={reset}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </Section>
  ),
  component: ResourceDetail,
});

const TYPE_META: Record<
  ResourceLinkType,
  { label: string; icon: typeof PlayCircle; tone: string }
> = {
  video: { label: "Video", icon: PlayCircle, tone: "text-rose-500" },
  playlist: { label: "Playlist", icon: ListVideo, tone: "text-rose-500" },
  doc: { label: "Documentation", icon: FileText, tone: "text-primary" },
  guide: { label: "Guide", icon: BookOpen, tone: "text-emerald-500" },
  tool: { label: "Tool", icon: Wrench, tone: "text-amber-500" },
};

function ResourceDetail() {
  const item = Route.useLoaderData() as ResourceItem;
  const related = RESOURCES.filter(
    (r) => r.categorySlug === item.categorySlug && r.slug !== item.slug,
  ).slice(0, 3);

  return (
    <>
      <Section className="border-b border-border/60 bg-card/30 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link
            to="/resources"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All resources
          </Link>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            {item.category}
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            {item.title}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">{item.intro}</p>
        </div>
      </Section>

      <Section className="py-14">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_360px]">
          <article className="space-y-8">
            <h2 className="font-display text-2xl font-bold">The Kinect guide</h2>
            {item.sections.map((s: ResourceSection, i: number) => (
              <motion.div
                key={s.heading}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <h3 className="font-display text-lg font-semibold">{s.heading}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  {s.body}
                </p>
              </motion.div>
            ))}
          </article>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-border bg-background p-6">
              <h2 className="font-display text-lg font-semibold">
                Curated tutorials & videos
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Hand-picked by the Kinect network. Opens in a new tab.
              </p>
              <ul className="mt-5 space-y-3">
                {item.links.map((link: ResourceLink) => {
                  const meta = TYPE_META[link.type];
                  const Icon = meta.icon;
                  return (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-3 rounded-xl border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elegant"
                      >
                        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.tone}`} />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium leading-snug">
                            {link.label}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                            <span className="rounded-full bg-muted px-1.5 py-0.5 font-medium uppercase tracking-wider">
                              {meta.label}
                            </span>
                            {link.source && <span>{link.source}</span>}
                          </div>
                        </div>
                        <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      </Section>

      {related.length > 0 && (
        <Section className="border-t border-border/60 bg-card/30">
          <h2 className="mb-6 font-display text-xl font-semibold">
            More in {item.category}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                to="/resources/$slug"
                params={{ slug: r.slug }}
                className="group flex flex-col rounded-2xl border border-border bg-background p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elegant"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                    {r.links.length} resources
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                </div>
                <h3 className="mt-3 font-display font-semibold">{r.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}