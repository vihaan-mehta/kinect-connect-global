import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section, SectionHeader } from "@/components/section";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events & Workshops — Kinect" },
      {
        name: "description",
        content: "Global FTC workshops, bootcamps, networking sessions, and design reviews from the Kinect community.",
      },
      { property: "og:title", content: "Events & Workshops — Kinect" },
      { property: "og:url", content: "/events" },
    ],
    links: [{ rel: "canonical", href: "/events" }],
  }),
  component: EventsPage,
});

const events = [
  { tag: "Workshop", title: "Onshape CAD Bootcamp", date: "Mar 14", time: "10:00 UTC", loc: "Online", desc: "From new sketch to a working drivetrain assembly in three hours." },
  { tag: "Bootcamp", title: "Autonomous Programming Bootcamp", date: "Mar 22", time: "16:00 UTC", loc: "Online", desc: "Path planning, odometry, and decision trees for FTC autonomous." },
  { tag: "Networking", title: "Global Teams Networking Session", date: "Apr 02", time: "18:00 UTC", loc: "Discord", desc: "Meet 50+ teams across 12 countries in themed breakout rooms." },
  { tag: "Design Review", title: "Mid-Season Design Reviews", date: "Apr 11", time: "Rolling", loc: "Online", desc: "Submit your robot; get structured feedback from veteran teams." },
  { tag: "Roundtable", title: "Outreach Strategy Roundtable", date: "Apr 20", time: "17:00 UTC", loc: "Online", desc: "Sponsorship templates, judging prep, and community impact playbooks." },
  { tag: "Workshop", title: "Vision Systems Workshop", date: "May 03", time: "15:00 UTC", loc: "Online", desc: "AprilTag detection, EasyOpenCV, and integrating vision into autonomous." },
];

function EventsPage() {
  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            Events
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Global Events &{" "}
            <span className="text-gradient">Workshops.</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg">
            Online sessions designed to fit any time zone. All free, all student-led.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="Upcoming" title="Save your seat." align="left" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e, i) => (
            <motion.div
              key={e.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elegant"
            >
              <div className="flex items-center justify-between border-b border-border bg-background/60 px-5 py-3">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{e.tag}</span>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" /> {e.date}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-lg font-semibold leading-snug">{e.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{e.desc}</p>
                <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {e.time}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {e.loc}</span>
                </div>
                <Button size="sm" className="mt-5 bg-[image:var(--gradient-primary)] text-primary-foreground">
                  Register
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section className="border-t border-border/60 bg-card/30">
        <SectionHeader eyebrow="Calendar" title="At a glance" align="left" />
        <MiniCalendar />
      </Section>
    </>
  );
}

function MiniCalendar() {
  const days = Array.from({ length: 35 }, (_, i) => i - 4); // offset for first day
  const eventDays = [14, 22];
  return (
    <div className="rounded-2xl border border-border bg-background p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold">March 2025</h3>
        <span className="text-xs text-muted-foreground">{events.length} events scheduled</span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="py-2 text-muted-foreground">{d}</div>
        ))}
        {days.map((d) => {
          const valid = d > 0 && d <= 31;
          const hasEvent = eventDays.includes(d);
          return (
            <div
              key={d}
              className={`aspect-square rounded-md p-2 ${
                hasEvent
                  ? "bg-[image:var(--gradient-primary)] font-semibold text-primary-foreground"
                  : valid
                    ? "border border-border text-foreground/80"
                    : "text-muted-foreground/30"
              }`}
            >
              {valid ? d : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}