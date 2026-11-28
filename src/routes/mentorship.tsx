import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Code2,
  Compass,
  HandHeart,
  Megaphone,
  PencilRuler,
  Users,
  Search,
  Send,
  ToggleLeft,
  ToggleRight,
  Inbox,
  CheckCircle2,
  Undo2,
  Trash2,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Section, SectionHeader } from "@/components/section";
import { AnimatedCounter } from "@/components/animated-counter";
import { useCurrentTeam } from "@/hooks/use-team";
import {
  getMentorshipStats,
  listMentors,
  listMentorInbox,
  claimMentorshipRequest,
  listTeamRequests,
  submitMentorshipRequest,
  cancelMentorshipRequest,
  requestSpecificMentor,
  listTeamsSeekingHelp,
  offerMentorship,

} from "@/lib/mentorship.functions";
import { updateTeamProfile } from "@/lib/team.functions";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";
import { countryToFlag } from "@/lib/country-flag";

export const Route = createFileRoute("/mentorship")({
  head: () => ({
    meta: [
      { title: "Mentorship Network — Kinect" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "Talk with FTC teams from around the world and get advice for design, outreach, programming, build, and more.",
      },
      { property: "og:title", content: "Mentorship Network — Kinect" },
      {
        property: "og:description",
        content:
          "Talk with FTC teams from around the world and get advice for design, outreach, programming, build, and more.",
      },
      { property: "og:url", content: "https://kinect-global.com/mentorship" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/mentorship" }],
  }),
  component: MentorshipPage,
});

const features = [
  {
    icon: Wrench,
    title: "Technical Mentorship",
    desc: "Get help from experienced teams in figuring out your hardware, electronics, and design problems.",
  },
  {
    icon: Megaphone,
    title: "Outreach Support",
    desc: "Learn how to grow your community impact, connect with professionals, and raise funds with advice from award-winning teams.",
  },
  {
    icon: PencilRuler,
    title: "Design Reviews",
    desc: "Submit CAD files to mentoring teams for feedback on structure, function, and aesthetics.",
  },
  {
    icon: Code2,
    title: "Programming Assistance",
    desc: "Join pair-programming sessions to work on autonomous, vision, and SDK questions.",
  },
  {
    icon: Users,
    title: "Team Development",
    desc: "Learn key points on leadership, recruitment strategies, and financial sustainability from FTC leaders with years of experience.",
  },
  {
    icon: Compass,
    title: "Competition Strategy",
    desc: "Get feedback on match analysis, scouting frameworks, and alliance strategy from veteran teams.",
  },
];

function MentorshipPage() {
  useNetworkRealtime();
  const { email, team } = useCurrentTeam();
  const statsFn = useServerFn(getMentorshipStats);
  const mentorsFn = useServerFn(listMentors);

  const { data: stats } = useQuery({ queryKey: ["mentor-stats"], queryFn: () => statsFn({}) });
  const { data: mentors = [] } = useQuery({ queryKey: ["mentors"], queryFn: () => mentorsFn({}) });

  return (
    <>
      <Section className="border-b border-border/60">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
              Kinect Mentorship Network
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Learn from teams who've <span className="text-primary">been there.</span>
            </h1>
            <p className="mt-6 text-muted-foreground sm:text-lg">
              Talk with teams from around the world and get advice for outreach, code, build, and everything in between.
            </p>
            {!email && (
              <Button
                asChild
                size="lg"
                className="mt-8 bg-primary text-primary-foreground"
              >
                <Link to="/join">
                  <HandHeart className="mr-2 h-4 w-4" /> Join Kinect to request a mentor
                </Link>
              </Button>
            )}
          </div>

          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-sm bg-primary opacity-15 blur-3xl" />
            <div className="rounded-sm border border-border bg-card p-8">
              <div className="space-y-4">
                {[
                  { label: "Teams seeking mentorship", value: stats?.seeking ?? 0 },
                  { label: "Active mentor teams", value: stats?.mentors ?? 0 },
                  { label: "Mentorship requests", value: stats?.requests ?? 0 },
                  { label: "Requests fulfilled", value: stats?.fulfilled ?? 0 },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-baseline justify-between border-b border-border pb-3 last:border-0"
                  >
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                    <AnimatedCounter
                      to={s.value}
                      className="text-2xl font-bold tracking-tight text-primary"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {team && <RequestMentorBlock email={email!} team={team} />}
      {team?.available_to_mentor && <MentorInbox email={email!} />}
      {team?.available_to_mentor && <TeamsSeekingHelp email={email!} />}


      <Section>
        <SectionHeader eyebrow="Mentor Directory" title="Teams available to mentor." />
        <MentorDirectory mentors={mentors} currentTeamId={team?.id ?? null} email={email ?? null} />
      </Section>

      <Section>
        <SectionHeader eyebrow="What you get" title="Six ways mentors can help" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="rounded-sm border border-border bg-card p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-sm bg-primary text-primary-foreground">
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

function RequestMentorBlock({
  email,
  team,
}: {
  email: string;
  team: NonNullable<ReturnType<typeof useCurrentTeam>["team"]>;
}) {
  const submit = useServerFn(submitMentorshipRequest);
  const update = useServerFn(updateTeamProfile);
  const listFn = useServerFn(listTeamRequests);
  const qc = useQueryClient();
  const [topicsText, setTopicsText] = useState(team.seeking_help.join(", "));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const { data: requests = [] } = useQuery({
    queryKey: ["team-requests", email],
    queryFn: () => listFn({ data: { email } }),
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);

    const topics = topicsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (topics.join("|") !== team.seeking_help.join("|")) {
      await update({ data: { email, patch: { seeking_help: topics } } });
      qc.invalidateQueries({ queryKey: ["team"] });
    }

    const res = await submit({ data: { email, topics, message } });
    setBusy(false);

    if (!res.ok) {
      setStatus(res.error);
    } else {
      setStatus("Request submitted.");
      setMessage("");
      qc.invalidateQueries({ queryKey: ["team-requests", email] });
      qc.invalidateQueries({ queryKey: ["mentor-stats"] });
    }
  }

  async function toggleMentor() {
    await update({ data: { email, patch: { available_to_mentor: !team.available_to_mentor } } });
    qc.invalidateQueries({ queryKey: ["team"] });
    qc.invalidateQueries({ queryKey: ["mentors"] });
    qc.invalidateQueries({ queryKey: ["mentor-stats"] });
  }

  return (
    <Section className="border-y border-border/60 bg-muted/20">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-sm border border-border bg-card p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Request a Mentor</div>
          <h2 className="mt-1 font-display text-2xl font-semibold">Tell us what you need</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as #{team.team_number} {team.team_name}. Your areas seeking help are pre-filled from your profile.
          </p>

          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Topics, comma-separated
            </label>
            <Input
              value={topicsText}
              onChange={(e) => setTopicsText(e.target.value)}
              placeholder="Programming, autonomous"
            />

            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Message, optional
            </label>
            <Textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What are you working on? Time zone, urgency, etc."
            />

            {status && <p className="text-sm text-muted-foreground">{status}</p>}

            <Button
              type="submit"
              disabled={busy}
              className="w-full bg-primary text-primary-foreground"
            >
              <Send className="mr-1 h-4 w-4" /> {busy ? "Sending…" : "Submit request"}
            </Button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-sm border border-border bg-card p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Become a Mentor</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Toggle this to appear in the public Mentor Directory. We’ll surface your team to teams seeking help in
              your areas of expertise.
            </p>
            <button
              onClick={toggleMentor}
              className="mt-4 flex w-full items-center justify-between rounded-sm border border-border bg-background px-4 py-3 text-sm hover:bg-accent"
            >
              <span className="font-medium">Available to mentor other teams</span>
              {team.available_to_mentor ? (
                <ToggleRight className="h-6 w-6 text-primary" />
              ) : (
                <ToggleLeft className="h-6 w-6 text-muted-foreground" />
              )}
            </button>
          </div>

          <div className="rounded-sm border border-border bg-card p-6">
            <h3 className="font-display text-lg font-semibold">Your requests</h3>
            {requests.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No requests yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {requests.map((r) => (
                  <RequestRow key={r.id} email={email} r={r} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

function RequestRow({
  email,
  r,
}: {
  email: string;
  r: { id: string; topics: string[]; message: string | null; status: string };
}) {
  const cancelFn = useServerFn(cancelMentorshipRequest);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const canRemove = r.status !== "fulfilled";

  async function remove() {
    if (!confirm("Remove this mentorship request? This can’t be undone.")) return;

    setBusy(true);
    setErr(null);

    const res = await cancelFn({ data: { email, id: r.id } });
    setBusy(false);

    if (!res.ok) {
      setErr(res.error);
      return;
    }

    qc.invalidateQueries({ queryKey: ["team-requests", email] });
    qc.invalidateQueries({ queryKey: ["mentor-stats"] });
    qc.invalidateQueries({ queryKey: ["mentor-inbox"] });
  }

  return (
    <li className="rounded-md border border-border bg-background p-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-medium">{r.topics.join(", ") || "General"}</div>
          {r.message && <div className="mt-1 text-xs text-muted-foreground">{r.message}</div>}
          {err && <div className="mt-1 text-xs text-destructive">{err}</div>}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{r.status}</span>
          {canRemove && (
            <Button size="sm" variant="ghost" disabled={busy} onClick={remove} title="Remove request">
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

function MentorDirectory({
  mentors,
  currentTeamId,
  email,
}: {
  mentors: {
    id: string;
    team_number: string;
    team_name: string;
    country: string;
    ftc_region: string | null;
    expertise: string[];
  }[];
  currentTeamId: string | null;
  email: string | null;
}) {
  const [q, setQ] = useState("");
  const [expertise, setExpertise] = useState("");
  const [activeMentor, setActiveMentor] = useState<null | (typeof mentors)[number]>(null);

  const allExpertise = useMemo(() => Array.from(new Set(mentors.flatMap((m) => m.expertise))).sort(), [mentors]);

  const filtered = useMemo(() => {
    const term = q.toLowerCase();

    return mentors.filter((m) => {
      if (expertise && !m.expertise.includes(expertise)) return false;
      if (!term) return true;

      return (
        m.team_name.toLowerCase().includes(term) ||
        m.team_number.toLowerCase().includes(term) ||
        m.country.toLowerCase().includes(term) ||
        (m.ftc_region ?? "").toLowerCase().includes(term)
      );
    });
  }, [mentors, q, expertise]);

  useEffect(() => {
    /* Re-evaluate filter when data changes. */
  }, [mentors.length]);

  if (mentors.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        No mentor teams yet. Be the first by enabling “Available to mentor” on your team profile.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search mentors…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <select
          value={expertise}
          onChange={(e) => setExpertise(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All expertise</option>
          {allExpertise.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => {
          const isOwn = currentTeamId === m.id;
          const canRequest = !!email && !isOwn;
          return (
            <button
              key={m.id}
              type="button"
              disabled={!canRequest}
              onClick={() => canRequest && setActiveMentor(m)}
              className={`text-left rounded-sm border border-border bg-card p-5 transition ${
                canRequest ? "hover:border-primary/60 hover:shadow-md cursor-pointer" : "cursor-default opacity-90"
              }`}
              aria-label={canRequest ? `Request ${m.team_name} as a mentor` : m.team_name}
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>
                  {countryToFlag(m.country)} {m.country}
                </span>
                {m.ftc_region && <span>· {m.ftc_region}</span>}
              </div>

              <div className="mt-1 font-display text-lg font-semibold">
                #{m.team_number} {m.team_name}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.expertise.map((e) => (
                  <span key={e} className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    {e}
                  </span>
                ))}
              </div>

              <div className="mt-4 text-xs font-medium text-primary">
                {isOwn
                  ? "This is your team"
                  : email
                    ? "Click to request as mentor →"
                    : "Sign in to request this mentor"}
              </div>
            </button>
          );
        })}
      </div>

      <DirectRequestDialog mentor={activeMentor} email={email} onClose={() => setActiveMentor(null)} />
    </div>
  );
}

function DirectRequestDialog({
  mentor,
  email,
  onClose,
}: {
  mentor: null | { id: string; team_number: string; team_name: string; expertise: string[] };
  email: string | null;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const requestFn = useServerFn(requestSpecificMentor);
  const [message, setMessage] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mentor) {
      setMessage("");
      setTopics([]);
      setCustomTopic("");
      setError(null);
    }
  }, [mentor?.id]);

  const toggleTopic = (t: string) =>
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const submit = async () => {
    if (!email || !mentor) return;
    setBusy(true);
    setError(null);
    const finalTopics = [...topics];
    if (customTopic.trim()) finalTopics.push(customTopic.trim());
    try {
      const res = await requestFn({
        data: { email, mentor_team_id: mentor.id, topics: finalTopics, message },
      });
      if (!res.ok) {
        setError(res.error ?? "Could not send request.");
      } else {
        qc.invalidateQueries({ queryKey: ["mentor-stats"] });
        qc.invalidateQueries({ queryKey: ["team-requests", email] });
        onClose();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!mentor} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Request #{mentor?.team_number} {mentor?.team_name} as mentor
          </DialogTitle>
        </DialogHeader>
        {mentor && mentor.expertise.length > 0 && (
          <div>
            <p className="mb-2 text-xs text-muted-foreground">Topics you'd like help with</p>
            <div className="flex flex-wrap gap-1.5">
              {mentor.expertise.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTopic(t)}
                  className={`rounded-full px-3 py-1 text-xs transition ${
                    topics.includes(t)
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary hover:bg-primary/20"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-xs text-muted-foreground">Add another topic (optional)</p>
          <Input
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="e.g. Swerve tuning"
            maxLength={60}
          />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted-foreground">Note to the mentor team</p>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Briefly describe what kind of mentorship you're looking for."
            rows={4}
            maxLength={1000}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy || !email}>
            <Send className="mr-2 h-4 w-4" /> Send request
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MentorInbox({ email }: { email: string }) {
  const inboxFn = useServerFn(listMentorInbox);
  const actFn = useServerFn(claimMentorshipRequest);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["mentor-inbox", email],
    queryFn: () => inboxFn({ data: { email } }),
  });

  const [busyId, setBusyId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [fulfillFor, setFulfillFor] = useState<string | null>(null);
  const [fulfillHours, setFulfillHours] = useState<string>("");

  async function act(id: string, action: "claim" | "release") {
    setBusyId(id);
    setErr(null);

    const res = await actFn({ data: { email, id, action } });
    setBusyId(null);

    if (!res.ok) {
      setErr(res.error);
      return;
    }

    qc.invalidateQueries({ queryKey: ["mentor-inbox", email] });
    qc.invalidateQueries({ queryKey: ["mentor-stats"] });
  }

  async function confirmFulfill() {
    if (!fulfillFor) return;

    setBusyId(fulfillFor);
    setErr(null);

    const hours = fulfillHours.trim() === "" ? null : Number(fulfillHours);
    const res = await actFn({ data: { email, id: fulfillFor, action: "fulfill", hours_spent: hours } });

    setBusyId(null);

    if (!res.ok) {
      setErr(res.error);
      return;
    }

    setFulfillFor(null);
    setFulfillHours("");
    qc.invalidateQueries({ queryKey: ["mentor-inbox", email] });
    qc.invalidateQueries({ queryKey: ["mentor-stats"] });
  }

  if (!data?.allowed) return null;

  const requests = data.requests;

  return (
    <Section className="border-b border-border/60">
      <SectionHeader
        eyebrow="Mentor Inbox"
        title="Open requests from teams seeking help"
        description="Claim a request to let other mentors know you’re working on it, then mark it fulfilled once you’ve connected with the team."
      />

      {err && <p className="mb-3 text-sm text-destructive">{err}</p>}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : requests.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          <Inbox className="mx-auto mb-2 h-6 w-6" />
          No open requests right now. Check back soon.
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {requests.map((r) => {
            const claimedByMe = r.fulfilled_by_team_number != null && r.status !== "open";

            return (
              <li key={r.id} className="rounded-sm border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">
                      {r.team_number ? `#${r.team_number} ` : ""}
                      {r.team_name ?? "Unlinked team"}
                    </div>
                    <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{r.status}</span>
                </div>

                {r.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.topics.map((t) => (
                      <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {r.message && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{r.message}</p>}

                {claimedByMe && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Claimed by #{r.fulfilled_by_team_number} {r.fulfilled_by_team_name}
                    {r.fulfilled_at ? ` · fulfilled ${new Date(r.fulfilled_at).toLocaleDateString()}` : ""}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {r.status === "open" && (
                    <Button size="sm" disabled={busyId === r.id} onClick={() => act(r.id, "claim")}>
                      <HandHeart className="mr-1 h-4 w-4" /> Claim
                    </Button>
                  )}

                  {r.status === "matched" && (
                    <>
                      <Button
                        size="sm"
                        disabled={busyId === r.id}
                        onClick={() => {
                          setFulfillFor(r.id);
                          setFulfillHours("");
                        }}
                      >
                        <CheckCircle2 className="mr-1 h-4 w-4" /> Mark fulfilled
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === r.id}
                        onClick={() => act(r.id, "release")}
                      >
                        <Undo2 className="mr-1 h-4 w-4" /> Release
                      </Button>
                    </>
                  )}

                  {r.status === "fulfilled" && (
                    <span className="inline-flex items-center text-xs text-muted-foreground">
                      <CheckCircle2 className="mr-1 h-4 w-4 text-primary" /> Completed
                      {r.hours_spent ? ` · ${r.hours_spent}h logged` : ""}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={fulfillFor !== null}
        onOpenChange={(open) => {
          if (!open) {
            setFulfillFor(null);
            setFulfillHours("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log mentorship hours</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-muted-foreground">
            How many hours did your team spend helping with this request? You can leave it blank if you’d rather not
            say.
          </p>

          <Input
            type="number"
            min={0}
            step="0.5"
            placeholder="e.g. 2.5"
            value={fulfillHours}
            onChange={(e) => setFulfillHours(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFulfillFor(null);
                setFulfillHours("");
              }}
            >
              Cancel
            </Button>
            <Button onClick={confirmFulfill} disabled={busyId === fulfillFor}>
              <CheckCircle2 className="mr-1 h-4 w-4" /> Mark fulfilled
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Section>
  );
}

function TeamsSeekingHelp({ email }: { email: string }) {
  const seekingFn = useServerFn(listTeamsSeekingHelp);
  const { data, isLoading } = useQuery({
    queryKey: ["teams-seeking-help", email],
    queryFn: () => seekingFn({ data: { email } }),
  });
  const [target, setTarget] = useState<null | {
    id: string;
    team_number: string;
    team_name: string;
    seeking_help: string[];
  }>(null);

  if (!data?.allowed) return null;
  const teams = data.teams;

  return (
    <Section className="border-b border-border/60">
      <SectionHeader
        eyebrow="Teams open to mentorship"
        title="What teams say they need help with"
        description="Every team that opted into mentorship, and the areas they flagged. Offer to mentor a team directly and they'll get a notification with your contact details."
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : teams.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          <Wrench className="mx-auto mb-2 h-6 w-6" />
          No teams have opted into mentorship yet.
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <li key={t.id} className="flex flex-col rounded-sm border border-border bg-card p-5">
              <Link to="/teams/$teamNumber" params={{ teamNumber: t.team_number }} className="font-display text-lg font-semibold hover:text-primary">
                {t.team_number ? `#${t.team_number} ` : ""}
                {t.team_name}
              </Link>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                {countryToFlag(t.country)} {t.ftc_region ?? t.country}
              </div>
              {t.seeking_help.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.seeking_help.map((s) => (
                    <span key={s} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">No specific areas listed.</p>
              )}
              {t.bio && <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{t.bio}</p>}
              <Button
                variant="outline"
                size="sm"
                className="mt-4 self-start"
                onClick={() =>
                  setTarget({
                    id: t.id,
                    team_number: t.team_number,
                    team_name: t.team_name,
                    seeking_help: t.seeking_help,
                  })
                }
              >
                <HandHeart className="mr-2 h-4 w-4" />
                Offer to mentor
              </Button>
            </li>
          ))}
        </ul>
      )}

      <OfferMentorshipDialog target={target} email={email} onClose={() => setTarget(null)} />
    </Section>
  );
}

function OfferMentorshipDialog({
  target,
  email,
  onClose,
}: {
  target: null | { id: string; team_number: string; team_name: string; seeking_help: string[] };
  email: string;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const offerFn = useServerFn(offerMentorship);
  const [topics, setTopics] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (target) {
      setTopics([]);
      setCustomTopic("");
      setMessage("");
      setError(null);
    }
  }, [target?.id]);

  const toggleTopic = (t: string) =>
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    setError(null);
    const finalTopics = [...topics];
    if (customTopic.trim()) finalTopics.push(customTopic.trim());
    try {
      const res = await offerFn({
        data: { email, team_id: target.id, topics: finalTopics, message },
      });
      if (!res.ok) {
        setError(res.error ?? "Could not send offer.");
      } else {
        qc.invalidateQueries({ queryKey: ["mentor-stats"] });
        qc.invalidateQueries({ queryKey: ["mentor-inbox", email] });
        onClose();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send offer.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Offer to mentor #{target?.team_number} {target?.team_name}
          </DialogTitle>
        </DialogHeader>
        {target && target.seeking_help.length > 0 && (
          <div>
            <p className="mb-2 text-xs text-muted-foreground">What you can help them with</p>
            <div className="flex flex-wrap gap-1.5">
              {target.seeking_help.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTopic(t)}
                  className={`rounded-full px-3 py-1 text-xs transition ${
                    topics.includes(t)
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary hover:bg-primary/20"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-xs text-muted-foreground">Add another topic (optional)</p>
          <Input
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="e.g. CAD workflow"
            maxLength={60}
          />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted-foreground">Note to the team</p>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Introduce your team and how you can help."
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            <Send className="mr-2 h-4 w-4" />
            {busy ? "Sending…" : "Send offer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
