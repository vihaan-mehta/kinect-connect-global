import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Success Stories — Kinect" },
      {
        name: "description",
        content: "FTC teams from around the world share what Kinect mentorship and resources unlocked for them.",
      },
      { property: "og:title", content: "Success Stories — Kinect" },
      { property: "og:url", content: "/stories" },
    ],
    links: [{ rel: "canonical", href: "/stories" }],
  }),
  component: StoriesPage,
});

const stories = [
  { quote: "Thanks to Kinect mentorship, our team successfully implemented AprilTag localization and improved our autonomous performance.", team: "Team 14502", country: "🇮🇳 India" },
  { quote: "The CAD library Kinect maintains saved us weeks of work. We could focus on innovation instead of reinventing the basics.", team: "Team 9876", country: "🇷🇴 Romania" },
  { quote: "Kinect connected us with a mentor team three time zones away. We meet every Sunday.", team: "Team 21034", country: "🇧🇷 Brazil" },
  { quote: "We went from no sponsors to fully funded thanks to the outreach templates and sponsorship coaching.", team: "Team 7812", country: "🇲🇽 Mexico" },
  { quote: "Our rookies' confidence at judging went through the roof after the Kinect prep workshops.", team: "Team 4421", country: "🇹🇷 Turkey" },
  { quote: "Joining Kinect gave our small school team access to expertise we'd never have on our own.", team: "Team 18890", country: "🇦🇺 Australia" },
];

function StoriesPage() {
  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            Success Stories
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Real teams.{" "}
            <span className="text-gradient">Real wins.</span>
          </h1>
        </div>
      </Section>

      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-elegant"
            >
              <Quote className="h-6 w-6 text-primary/50" />
              <p className="mt-4 flex-1 text-sm text-foreground/90 leading-relaxed">{s.quote}</p>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[image:var(--gradient-primary)] text-sm font-bold text-primary-foreground">
                  {s.team.split(" ")[1]?.slice(0, 2) ?? "FT"}
                </div>
                <div className="text-sm">
                  <div className="font-semibold">{s.team}</div>
                  <div className="text-muted-foreground">{s.country}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>
    </>
  );
}