import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Code2, Compass, HandHeart, Megaphone, PencilRuler, Users, Search, Send, ToggleLeft, ToggleRight,
  Inbox, CheckCircle2, Undo2, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Section, SectionHeader } from "@/components/section";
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
  type MentorTeam,
} from "@/lib/mentorship.functions";
import { updateTeamProfile } from "@/lib/team.functions";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";
import { countryToFlag } from "@/lib/country-flag";

export const Route = createFileRoute("/mentorship")({
  head: () => ({
    meta: [
      { title: "Mentorship Network — Kinect" },
      {
        name: "description",
        content:
          "Connect with experienced FIRST Tech Challenge teams for technical mentorship, design reviews, outreach support, and programming help.",
      },
      { property: "og:title", content: "Mentorship Network — Kinect" },
      {
        property: "og:description",
        content:
          "Connect with experienced FIRST Tech Challenge teams for technical mentorship, design reviews, outreach support, and programming help.",
      },
      { property: "og:url", content: "https://kinect-global.com/mentorship" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/mentorship" }],
  }),
  component: MentorshipPage,
});

const features = [
  { icon: Code2, title: "Technical Mentorship", desc: "Get unstuck on hardware, electronics, and design problems with senior teams." },
  { icon: Megaphone, title: "Outreach Support", desc: "Sponsorship, branding, and community impact help from teams that have done it." },
  { icon: PencilRuler, title: "Design Reviews", desc: "Submit CAD or strategy plans for structured peer feedback before competition." },
  { icon: Code2, title: "Programming Assistance", desc: "Pair-programming sessions on autonomous, vision, and SDK questions." },
  { icon: Users, title: "Team Development", desc: "Leadership, recruitment, and sustainability coaching for rookie captains." },
  { icon: Compass, title: "Competition Strategy", desc: "Match analysis, scouting frameworks, and alliance strategy from veterans." },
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
              Learn from teams who've <span className="text-gradient">been there.</span>
            </h1>
            <p className="mt-6 text-muted-foreground sm:text-lg">
              Connect with experienced teams and mentors for guidance in programming, CAD, outreach,
              design, and competition strategy. Free, student-led, and available across time zones.
            </p>
            {!email && (
              <Button asChild size="lg" className="mt-8 bg-[image:var(--gradient-primary)] text-primary-foreground shadow-elegant">
                <Link to="/join"><HandHeart className="mr-2 h-4 w-4" /> Join Kinect to request a mentor</Link>
              </Button>
            )}
          </div>
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-3xl bg-[image:var(--gradient-primary)] opacity-15 blur-3xl" />
            <div className="rounded-3xl border border-border bg-card p-8">
              <div className="space-y-4">
                {[
                  { label: "Teams seeking mentorship", value: String(stats?.seeking ?? 0) },
                  { label: "Active mentor teams", value: String(stats?.mentors ?? 0) },
                  { label: "Mentorship requests", value: String(stats?.requests ?? 0) },
                  { label: "Requests fulfilled", value: String(stats?.fulfilled ?? 0) },
                  { label: "Mentorship hours", value: String(stats?.hours ?? 0) },
                ].map((s) => (
                  <div key={s.label} className="flex items-baseline justify-between border-b border-border pb-3 last:border-0">
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                    <span className="text-2xl font-bold tracking-tight text-gradient">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {team && <RequestMentorBlock email={email!} team={team} />}
      {team?.available_to_mentor && <MentorInbox email={email!} />}

      <Section>
        <SectionHeader eyebrow="Mentor Directory" title="Teams available to mentor." />
        <MentorDirectory mentors={mentors} email={email} currentTeamId={team?.id ?? null} />
      </Section>

      <Section>
        <SectionHeader eyebrow="What you get" title="Six ways to grow your team." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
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

function RequestMentorBlock({ email, team }: { email: string; team: NonNullable<ReturnType<typeof useCurrentTeam>["team"]> }) {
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
    setBusy(true); setStatus(null);
    const topics = topicsText.split(",").map((t) => t.trim()).filter(Boolean);
    // Persist seeking_help update if changed.
    if (topics.join("|") !== team.seeking_help.join("|")) {
      await update({ data: { email, patch: { seeking_help: topics } } });
      qc.invalidateQueries({ queryKey: ["team"] });
    }
    const res = await submit({ data: { email, topics, message } });
    setBusy(false);
    if (!res.ok) setStatus(res.error);
    else {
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
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Request a Mentor</div>
          <h2 className="mt-1 font-display text-2xl font-semibold">Tell us what you need</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as #{team.team_number} {team.team_name}. Your areas seeking help are pre-filled from your profile.
          </p>
          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Topics (comma-separated)
            </label>
            <Input value={topicsText} onChange={(e) => setTopicsText(e.target.value)} placeholder="Programming, Autonomous" />
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Message (optional)
            </label>
            <Textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
              placeholder="What are you working on? Time zone, urgency, etc." />
            {status && <p className="text-sm text-muted-foreground">{status}</p>}
            <Button type="submit" disabled={busy} className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground">
              <Send className="mr-1 h-4 w-4" /> {busy ? "Sending…" : "Submit request"}
            </Button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Become a Mentor</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Toggle this to appear in the public Mentor Directory. We'll surface your team to teams seeking help in your areas of expertise.
            </p>
            <button onClick={toggleMentor}
              className="mt-4 flex w-full items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-sm hover:bg-accent">
              <span className="font-medium">Available to mentor other teams</span>
              {team.available_to_mentor ? <ToggleRight className="h-6 w-6 text-primary" /> : <ToggleLeft className="h-6 w-6 text-muted-foreground" />}
            </button>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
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

function RequestRow({ email, r }: { email: string; r: { id: string; topics: string[]; message: string | null; status: string } }) {
  const cancelFn = useServerFn(cancelMentorshipRequest);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const canRemove = r.status !== "fulfilled";

  async function remove() {
    if (!confirm("Remove this mentorship request? This can't be undone.")) return;
    setBusy(true); setErr(null);
    const res = await cancelFn({ data: { email, id: r.id } });
    setBusy(false);
    if (!res.ok) { setErr(res.error); return; }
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

function MentorDirectory({ mentors, email, currentTeamId }: { mentors: MentorTeam[]; email: string | null; currentTeamId: string | null }) {
  const [q, setQ] = useState("");
  const [expertise, setExpertise] = useState("");
  const [selected, setSelected] = useState<MentorTeam | null>(null);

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

  useEffect(() => { /* re-evaluate filter when data changes */ }, [mentors.length]);

  if (mentors.length === 0) {
    return <p className="text-center text-sm text-muted-foreground">No mentor teams yet. Be the first — enable "Available to mentor" on your team profile.</p>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search mentors…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={expertise} onChange={(e) => setExpertise(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All expertise</option>
          {allExpertise.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => {
          const isSelf = currentTeamId === m.id;
          return (
            <button
              type="button"
              key={m.id}
              onClick={() => !isSelf && setSelected(m)}
              disabled={isSelf}
              className="group text-left rounded-2xl border border-border bg-card p-5 transition hover:border-primary/60 hover:shadow-elegant disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{countryToFlag(m.country)} {m.country}</span>
                {m.ftc_region && <span>· {m.ftc_region}</span>}
              </div>
              <div className="mt-1 font-display text-lg font-semibold">#{m.team_number} {m.team_name}</div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.expertise.map((e) => (
                  <span key={e} className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{e}</span>
                ))}
              </div>
              <div className="mt-3 text-xs font-medium text-primary opacity-0 transition group-hover:opacity-100">
                {isSelf ? "This is your team" : "Click to request →"}
              </div>
            </button>
          );
        })}
      </div>
      <DirectRequestDialog
        mentor={selected}
        email={email}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function DirectRequestDialog({ mentor, email, onClose }: { mentor: MentorTeam | null; email: string | null; onClose: () => void }) {
  const requestFn = useServerFn(requestSpecificMentor);
  const qc = useQueryClient();
  const [topics, setTopics] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (mentor) { setTopics(mentor.expertise.slice(0, 3).join(", ")); setMessage(""); setStatus(null); }
  }, [mentor]);

  const open = !!mentor;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mentor || !email) return;
    setBusy(true); setStatus(null);
    const topicsArr = topics.split(",").map((t) => t.trim()).filter(Boolean);
    const res = await requestFn({ data: { email, mentor_team_id: mentor.id, topics: topicsArr, message } });
    setBusy(false);
    if (!res.ok) { setStatus(res.error); return; }
    setStatus("Request sent! The mentor team has been notified.");
    qc.invalidateQueries({ queryKey: ["team-requests", email] });
    qc.invalidateQueries({ queryKey: ["mentor-stats"] });
    setTimeout(onClose, 1200);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mentor ? <>Request mentorship from #{mentor.team_number} {mentor.team_name}</> : "Request mentorship"}
          </DialogTitle>
        </DialogHeader>
        {!email ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Sign in to your team account to reach out to this mentor directly.
            </p>
            <Button asChild className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Topics (comma-separated)
            </label>
            <Input value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="Programming, Autonomous" />
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Message
            </label>
            <Textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce your team and describe what kind of help you're looking for."
            />
            {status && <p className="text-sm text-muted-foreground">{status}</p>}
            <Button type="submit" disabled={busy} className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground">
              <Send className="mr-1 h-4 w-4" /> {busy ? "Sending…" : "Send request"}
            </Button>
            <p className="text-xs text-muted-foreground">
              This request is private — only the mentor team you selected will see it in their mentor inbox.
            </p>
          </form>
        )}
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
    setBusyId(id); setErr(null);
    const res = await actFn({ data: { email, id, action } });
    setBusyId(null);
    if (!res.ok) { setErr(res.error); return; }
    qc.invalidateQueries({ queryKey: ["mentor-inbox", email] });
    qc.invalidateQueries({ queryKey: ["mentor-stats"] });
  }

  async function confirmFulfill() {
    if (!fulfillFor) return;
    setBusyId(fulfillFor); setErr(null);
    const hours = fulfillHours.trim() === "" ? null : Number(fulfillHours);
    const res = await actFn({ data: { email, id: fulfillFor, action: "fulfill", hours_spent: hours } });
    setBusyId(null);
    if (!res.ok) { setErr(res.error); return; }
    setFulfillFor(null); setFulfillHours("");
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
        description="Claim a request to let other mentors know you're on it, then mark it fulfilled once you've connected with the team."
      />
      {err && <p className="mb-3 text-sm text-destructive">{err}</p>}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          <Inbox className="mx-auto mb-2 h-6 w-6" />
          No open requests right now. Check back soon.
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {requests.map((r) => {
            const claimedByMe = r.fulfilled_by_team_number != null && r.status !== "open";
            return (
              <li key={r.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-semibold">
                      {r.team_number ? `#${r.team_number} ` : ""}{r.team_name ?? "Unlinked team"}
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
                      <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs">{t}</span>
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
                      <Button size="sm" disabled={busyId === r.id} onClick={() => { setFulfillFor(r.id); setFulfillHours(""); }}>
                        <CheckCircle2 className="mr-1 h-4 w-4" /> Mark fulfilled
                      </Button>
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "release")}>
                        <Undo2 className="mr-1 h-4 w-4" /> Release
                      </Button>
                    </>
                  )}
                  {r.status === "fulfilled" && (
                    <span className="inline-flex items-center text-xs text-muted-foreground">
                      <CheckCircle2 className="mr-1 h-4 w-4 text-primary" /> Completed{r.hours_spent ? ` · ${r.hours_spent}h logged` : ""}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Dialog open={fulfillFor !== null} onOpenChange={(o) => { if (!o) { setFulfillFor(null); setFulfillHours(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log mentorship hours</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            How many hours did your team spend helping with this request? This counts toward the network's mentorship hours statistic. You can leave it blank if you'd rather not say.
          </p>
          <Input
            type="number" min={0} step="0.5" placeholder="e.g. 2.5"
            value={fulfillHours} onChange={(e) => setFulfillHours(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setFulfillFor(null); setFulfillHours(""); }}>Cancel</Button>
            <Button onClick={confirmFulfill} disabled={busyId === fulfillFor}>
              <CheckCircle2 className="mr-1 h-4 w-4" /> Mark fulfilled
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Section>
  );
}

