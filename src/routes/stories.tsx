import { createFileRoute } from "@tanstack/react-router";
import { Section } from "@/components/section";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Stories — Kinect" },
      { name: "description", content: "Real stories from Kinect teams — coming soon." },
      { property: "og:title", content: "Stories — Kinect" },
    ],
    links: [{ rel: "canonical", href: "/stories" }],
  }),
  component: StoriesPage,
});

function StoriesPage() {
  return (
    <Section>
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
          Coming Soon
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Team stories, <span className="text-gradient">straight from the source.</span>
        </h1>
        <p className="mt-4 text-muted-foreground sm:text-lg">
          We're collecting real stories from teams in the Kinect network. Once teams share them with us
          (and give us permission to publish), they'll appear here.
        </p>
      </div>
    </Section>
  );
}
