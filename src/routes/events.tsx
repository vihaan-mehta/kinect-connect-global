import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Section, SectionHeader } from "@/components/section";
import { listEvents, registerTeamForEvent, type KinectEvent } from "@/lib/events.functions";
import { useCurrentTeam } from "@/hooks/use-team";
import { formatEventDate, formatEventTimeRange } from "@/lib/event-time";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/events")({
  loader: async () => {
    try {
      return await listEvents();
    } catch {
      return [] as KinectEvent[];
    }
  },
  head: ({ loaderData }) => {
    const now = Date.now();
    const upcoming = (loaderData ?? []).filter((e) => new Date(e.event_date).getTime() >= now);
    return {
      meta: [
        { title: "Events & Workshops — Kinect" },
        {
          name: "description",
          content:
            "Global FTC workshops, networking sessions, and design reviews hosted by teams in the Kinect community.",
        },
        { property: "og:title", content: "Events & Workshops — Kinect" },
        {
          property: "og:description",
          content:
            "Global FTC workshops, networking sessions, and design reviews hosted by teams in the Kinect community.",
        },
        { property: "og:url", content: "https://kinect-global.com/events" },
      ],
      links: [{ rel: "canonical", href: "https://kinect-global.com/events" }],
      scripts: upcoming.length
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify(
                upcoming.slice(0, 20).map((e) => ({
                  "@context": "https://schema.org",
                  "@type": "Event",
                  name: e.title,
                  startDate: e.event_date,
                  eventStatus: "https://schema.org/EventScheduled",
                  eventAttendanceMode: e.location
                    ? "https://schema.org/OfflineEventAttendanceMode"
                    : "https://schema.org/OnlineEventAttendanceMode",
                  location: e.location
                    ? { "@type": "Place", name: e.location }
                    : { "@type": "VirtualLocation", url: "https://kinect-global.com/events" },
                  description: e.description ?? undefined,
                  organizer: { "@type": "Organization", name: "Kinect" },
                })),
              ),
            },
          ]
        : undefined,
    };
  },
  component: EventsPage,
});

function EventsPage() {
  const fetchEvents = useServerFn(listEvents);
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: () => fetchEvents(),
  });

  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.event_date).getTime() >= now);
  const past = events.filter((e) => new Date(e.event_date).getTime() < now);

  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            Events
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Global Events & <span className="text-primary">Workshops.</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg">
            Online sessions made to fit any time zone. Free, actually helpful, and student-led.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="Upcoming" title="Save your seat." align="left" />
        {isLoading ? (
          <p className="text-muted-foreground">Loading events…</p>
        ) : upcoming.length === 0 ? (
          <div className="rounded-sm border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No upcoming events yet. Check back soon.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e, i) => (
              <EventCard key={e.id} event={e} idx={i} />
            ))}
          </div>
        )}
      </Section>

      {past.length > 0 && (
        <Section className="border-t border-border/60 bg-card/30">
          <SectionHeader eyebrow="Past Events" title="Recent sessions" align="left" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((e, i) => (
              <EventCard key={e.id} event={e} idx={i} past />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

function EventCard({ event, idx, past }: { event: KinectEvent; idx: number; past?: boolean }) {
  const dateLabel = formatEventDate(event.event_date, event.timezone);
  const timeLabel = formatEventTimeRange(event.event_date, event.end_date, event.timezone);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.06 }}
      className={`group flex flex-col overflow-hidden rounded-sm border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 ${past ? "opacity-70" : ""}`}
    >
      <div className="flex items-center justify-between border-b border-border bg-background/60 px-5 py-3">
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          {event.event_type}
        </span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" /> {dateLabel}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-lg font-semibold leading-snug">{event.title}</h3>
        {event.description && <p className="mt-2 flex-1 text-sm text-muted-foreground">{event.description}</p>}
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {timeLabel}
          </span>
          {event.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {event.location}
            </span>
          )}
        </div>
        {!past && event.registration_open && <RegisterDialog event={event} />}
      </div>
    </motion.div>
  );
}

function RegisterDialog({ event }: { event: KinectEvent }) {
  const register = useServerFn(registerTeamForEvent);
  const { team, email, isLoading } = useCurrentTeam();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await register({ data: { event_id: event.id, email: email!, notes } });
      if (res.ok) setDone(true);
      else setError(res.error);
    } catch {
      setError("Could not complete registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) {
          setDone(false);
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" className="mt-5 bg-primary text-primary-foreground">
          Register
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Register for {event.title}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <p className="py-4 text-sm text-muted-foreground">Checking your session…</p>
        ) : !team ? (
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Sign in with your team account to register — we'll use your team details automatically.
            </p>
            <Button asChild className="w-full bg-primary text-primary-foreground">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : done ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="h-6 w-6" />
            </div>
            <p className="mt-3 font-medium">You're registered.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              A confirmation with the registration link was sent to your team notifications.
            </p>
            {event.registration_link && (
              <a
                href={event.registration_link}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm text-primary underline"
              >
                Open registration link
              </a>
            )}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Registering as <strong>{team.team_number} {team.team_name}</strong> ({email}).
            </p>
            <div className="space-y-1.5">
              <Label>Anything else the host should know? (optional)</Label>
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How many students are attending, questions, accessibility needs…"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground">
              {loading ? "Registering…" : "Confirm registration"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
