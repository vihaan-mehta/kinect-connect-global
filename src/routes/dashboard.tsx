import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { localTimeZone, formatEventDate, formatEventTimeRange } from "@/lib/event-time";
import { utcToZonedInputValue } from "@/lib/tz";

import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { z } from "zod";
import {
  Bell, Calendar, FileText, HandHeart, ImagePlus, LayoutDashboard,
  MapPin, Plus, Settings as SettingsIcon, Trash2, UserCircle, Upload, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Section } from "@/components/section";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useCurrentTeam } from "@/hooks/use-team";
import { countryToFlag } from "@/lib/country-flag";
import { getTeamEventRegistrations } from "@/lib/team.functions";
import { openMentorshipOfferChat } from "@/lib/chat.functions";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  uploadTeamFile,
  listMyOutreach, upsertOutreach, deleteOutreach, type OutreachEntry,
  listMyInitiatives, upsertInitiative, deleteInitiative, type Initiative,
  listMyEvents, submitCommunityEvent, editMyEvent, withdrawMyEvent, type PortalEvent,
  listMyNotifications, markNotificationRead,
} from "@/lib/portal.functions";

const TABS = ["dashboard", "outreach", "initiatives", "events", "notifications"] as const;
type Tab = typeof TABS[number];

const searchSchema = z.object({ tab: z.enum(TABS).catch("dashboard") });

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Team Portal — Kinect Global" }, { name: "description", content: "Manage your team's outreach, initiatives, events, and notifications on Kinect." }, { property: "og:title", content: "Team Portal — Kinect Global" }, { property: "og:description", content: "Manage your team's outreach, initiatives, events, and notifications on Kinect." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  validateSearch: searchSchema,
  component: PortalPage,
});

function SignInPrompt() {
  return (
    <Section>
      <div className="mx-auto max-w-md rounded-sm border border-border bg-card p-6 text-center">
        <h1 className="font-display text-2xl font-bold">Please verify your team email to access this area.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We'll send a one-click magic link to the email you registered with Kinect.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Button asChild className="w-full bg-primary text-primary-foreground">
            <Link to="/signin" search={{ redirect: "/dashboard", verify: "1" }}>Verify email</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link to="/join">Register a new team</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

function PortalPage() {
  const { email, team, isLoading, hydrated } = useCurrentTeam();
  const { tab } = useSearch({ from: "/dashboard" });
  const navigate = useNavigate();

  if (!hydrated) return <Section><p className="text-center text-muted-foreground">Loading…</p></Section>;
  if (!email) return <SignInPrompt />;
  if (isLoading) return <Section><p className="text-center text-muted-foreground">Loading…</p></Section>;
  if (!team) {
    return (
      <Section>
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-bold">No team profile found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't find an approved profile for <span className="font-medium">{email}</span>.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button asChild variant="outline"><Link to="/join">Register a team</Link></Button>
          </div>
        </div>
      </Section>
    );
  }

  const setTab = (t: Tab) => navigate({ to: "/dashboard", search: { tab: t } });

  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Team Portal</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {countryToFlag(team.country)} #{team.team_number} {team.team_name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <MapPin className="mr-1 inline h-3.5 w-3.5" />
            {[team.city, team.ftc_region, team.country].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/teams/$teamNumber" params={{ teamNumber: team.team_number }}>
              <UserCircle className="mr-1 h-4 w-4" /> Public profile
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/settings"><SettingsIcon className="mr-1 h-4 w-4" /> Settings</Link>
          </Button>
        </div>
      </div>

      <PortalTabs tab={tab} setTab={setTab} email={email!} />

      <div className="mt-6">
        {tab === "dashboard" && <DashboardTab email={email!} team={team} />}
        {tab === "outreach" && <OutreachTab email={email!} />}
        {tab === "initiatives" && <InitiativesTab email={email!} />}
        {tab === "events" && <EventsTab email={email!} />}
        {tab === "notifications" && <NotificationsTab email={email!} />}
      </div>
    </Section>
  );
}

function PortalTabs({ tab, setTab, email }: { tab: Tab; setTab: (t: Tab) => void; email: string }) {
  const notifFn = useServerFn(listMyNotifications);
  const { data: notifs = [] } = useQuery({ queryKey: ["notifs", email], queryFn: () => notifFn({ data: { email } }) });
  const unread = notifs.filter((n) => !n.read).length;
  return (
    <div className="mt-6 flex flex-wrap gap-1 rounded-sm border border-border bg-card p-1 text-sm">
      <TabBtn cur={tab} val="dashboard" onClick={setTab} icon={LayoutDashboard} label="Dashboard" />
      <TabBtn cur={tab} val="outreach" onClick={setTab} icon={HandHeart} label="Outreach" />
      <TabBtn cur={tab} val="initiatives" onClick={setTab} icon={FileText} label="Initiatives" />
      <TabBtn cur={tab} val="events" onClick={setTab} icon={Calendar} label="My Events" />
      <TabBtn cur={tab} val="notifications" onClick={setTab} icon={Bell} label="Notifications" badge={unread} />
    </div>
  );
}

function TabBtn({
  cur, val, onClick, icon: Icon, label, badge,
}: {
  cur: Tab; val: Tab; onClick: (t: Tab) => void;
  icon: React.ComponentType<{ className?: string }>; label: string; badge?: number;
}) {
  const active = cur === val;
  return (
    <button onClick={() => onClick(val)}
      className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-2 transition-colors ${
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}>
      <Icon className="h-4 w-4" /> {label}
      {badge != null && badge > 0 && (
        <span className={`ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
          active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"
        }`}>{badge}</span>
      )}
    </button>
  );
}

/* ============ Dashboard tab ============ */
function DashboardTab({ email, team }: { email: string; team: NonNullable<ReturnType<typeof useCurrentTeam>["team"]> }) {
  const regsFn = useServerFn(getTeamEventRegistrations);
  const outreachFn = useServerFn(listMyOutreach);
  const initFn = useServerFn(listMyInitiatives);
  const notifFn = useServerFn(listMyNotifications);
  const myEventsFn = useServerFn(listMyEvents);

  const { data: regs = [] } = useQuery({ queryKey: ["team-regs", email], queryFn: () => regsFn({ data: { email } }) });
  const { data: outreach } = useQuery({ queryKey: ["outreach", email], queryFn: () => outreachFn({ data: { email } }) });
  const { data: inits } = useQuery({ queryKey: ["initiatives", email], queryFn: () => initFn({ data: { email } }) });
  const { data: notifs = [] } = useQuery({ queryKey: ["notifs", email], queryFn: () => notifFn({ data: { email } }) });
  const { data: myEvents = [] } = useQuery({ queryKey: ["my-events", email], queryFn: () => myEventsFn({ data: { email } }) });

  const totalHours = (outreach?.entries ?? []).reduce((a, b) => a + (b.hours ?? 0) * (b.participants ?? 0), 0);
  const totalReached = (outreach?.entries ?? []).reduce((a, b) => a + (b.people_reached ?? 0), 0);
  const unread = notifs.filter((n) => !n.read).length;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Stat label="Outreach events" value={String((outreach?.entries ?? []).length)} />
      <Stat label="Outreach person-hours" value={String(totalHours)} />
      <Stat label="People reached" value={String(totalReached)} />
      <Stat label="Active initiatives" value={String((inits?.entries ?? []).filter((i) => i.status !== "Completed").length)} />
      <Stat label="Events hosted" value={String(myEvents.filter((e) => e.status === "approved").length)} />
      <Stat label="Pending events" value={String(myEvents.filter((e) => e.status === "pending").length)} />
      <Stat label="Events registered" value={String(regs.length)} />
      <Stat label="Unread notifications" value={String(unread)} />

      <div className="rounded-sm border border-border bg-card p-6 md:col-span-2 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Mentorship</h2>
          <Button asChild size="sm" variant="outline"><Link to="/mentorship">Manage</Link></Button>
        </div>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <Row label="Areas of expertise" value={team.expertise.join(", ") || "—"} />
          <Row label="Areas seeking help" value={team.seeking_help.join(", ") || "—"} />
          <Row label="Available to mentor" value={team.available_to_mentor ? "Yes" : "No"} />
          <Row label="Seeking mentorship" value={team.interested_mentorship ? "Yes" : "No"} />
        </dl>
      </div>
    </div>
  );
}

/* ============ Outreach tab ============ */
function OutreachTab({ email }: { email: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listMyOutreach);
  const delFn = useServerFn(deleteOutreach);
  const { data } = useQuery({ queryKey: ["outreach", email], queryFn: () => listFn({ data: { email } }) });

  const entries = data?.entries ?? [];
  const signed = data?.signed ?? {};

  const byCategory: Record<string, number> = {};
  entries.forEach((e) => { byCategory[e.outreach_type] = (byCategory[e.outreach_type] || 0) + 1; });
  const totalHours = entries.reduce((a, b) => a + (b.hours ?? 0) * (b.participants ?? 0), 0);
  const totalReached = entries.reduce((a, b) => a + (b.people_reached ?? 0), 0);

  const refresh = () => qc.invalidateQueries({ queryKey: ["outreach", email] });

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Events" value={String(entries.length)} />
        <Stat label="Person-hours" value={String(totalHours)} />
        <Stat label="People reached" value={String(totalReached)} />
        <Stat label="Categories" value={String(Object.keys(byCategory).length)} />
      </div>

      {entries.length > 0 && <OutreachCharts entries={entries} />}

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Log book</h2>
        <OutreachDialog email={email} onSaved={refresh} trigger={
          <Button size="sm"><Plus className="mr-1 h-4 w-4" /> New entry</Button>
        } />
      </div>

      {entries.length === 0 ? (
        <Empty>No outreach logged yet.</Empty>
      ) : (
        <div className="grid gap-3">
          {entries.map((e) => (
            <div key={e.id} className="rounded-sm border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-medium">{e.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {e.outreach_type} · {new Date(e.outreach_date).toLocaleDateString()}
                    {e.location ? ` · ${e.location}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${e.is_public ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {e.is_public ? "Public" : "Private"}
                  </span>
                  <OutreachDialog email={email} entry={e} onSaved={refresh} trigger={<Button size="sm" variant="outline">Edit</Button>} />
                  <Button size="icon" variant="ghost" onClick={async () => {
                    if (confirm("Delete this entry?")) { await delFn({ data: { email, id: e.id } }); refresh(); }
                  }}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              {e.description && <p className="mt-2 text-sm text-muted-foreground">{e.description}</p>}
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {e.people_reached != null && <span>{e.people_reached} people reached</span>}
                {e.participants != null && <span>{e.participants} team participants</span>}
                {e.hours != null && <span>{e.hours} hrs/person{e.participants ? ` · ${(e.hours * e.participants)} person-hours` : ""}</span>}
              </div>
              {e.photos.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {e.photos.map((p) => signed[p] ? (
                    <img key={p} src={signed[p]} alt="" className="aspect-square w-full rounded-md object-cover" />
                  ) : null)}
                </div>
              )}
              {e.links.length > 0 && (
                <ul className="mt-2 space-y-0.5 text-xs">
                  {e.links.map((l) => (
                    <li key={l}><a className="text-primary hover:underline" href={l} target="_blank" rel="noreferrer">{l}</a></li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OutreachDialog({
  email, entry, onSaved, trigger,
}: { email: string; entry?: OutreachEntry; onSaved: () => void; trigger: React.ReactNode }) {
  const save = useServerFn(upsertOutreach);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: entry?.title ?? "",
    outreach_type: entry?.outreach_type ?? "Demo",
    outreach_date: entry?.outreach_date?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    location: entry?.location ?? "",
    description: entry?.description ?? "",
    participants: entry?.participants ?? null as number | null,
    hours: entry?.hours ?? null as number | null,
    people_reached: entry?.people_reached ?? null as number | null,
    photos: entry?.photos ?? [],
    links: entry?.links ?? [],
    is_public: entry?.is_public ?? false,
  });
  const [newLink, setNewLink] = useState("");

  const onSubmit = async () => {
    setSaving(true); setErr(null);
    const r = await save({ data: { email, id: entry?.id, patch: form } });
    setSaving(false);
    if (!r.ok) { setErr(r.error); return; }
    setOpen(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{entry ? "Edit outreach" : "Log outreach"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Type">
              <select value={form.outreach_type} onChange={(e) => setForm({ ...form, outreach_type: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {["Demo", "Workshop", "Mentoring", "Community Service", "School Visit", "STEM Event", "Other"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Date"><Input type="date" value={form.outreach_date} onChange={(e) => setForm({ ...form, outreach_date: e.target.value })} /></Field>
            <Field label="Location"><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="People reached"><Input type="number" min={0} value={form.people_reached ?? ""} onChange={(e) => setForm({ ...form, people_reached: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
              <Field label="Hours per participant"><Input type="number" min={0} step="0.5" value={form.hours ?? ""} onChange={(e) => setForm({ ...form, hours: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
            </div>
            <Field label="Team participants (members involved)"><Input type="number" min={0} value={form.participants ?? ""} onChange={(e) => setForm({ ...form, participants: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
          </div>
          <Field label="Description"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>

          <PhotoUploader email={email} photos={form.photos} onChange={(p) => setForm({ ...form, photos: p })} />

          <div>
            <Label>Links</Label>
            <div className="mt-1 flex gap-2">
              <Input value={newLink} onChange={(e) => setNewLink(e.target.value)} placeholder="https://" />
              <Button type="button" size="sm" variant="outline" onClick={() => { if (newLink.trim()) { setForm({ ...form, links: [...form.links, newLink.trim()] }); setNewLink(""); } }}>Add</Button>
            </div>
            {form.links.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs">
                {form.links.map((l, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span className="truncate">{l}</span>
                    <button type="button" onClick={() => setForm({ ...form, links: form.links.filter((_, j) => j !== i) })}><X className="h-3 w-3" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
            Publish on our public team profile
          </label>
          {err && <p className="text-sm text-destructive">{err}</p>}
        </div>
        <DialogFooter>
          <Button disabled={saving || !form.title || !form.outreach_date} onClick={onSubmit}>{saving ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============ Initiatives tab ============ */
function InitiativesTab({ email }: { email: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listMyInitiatives);
  const delFn = useServerFn(deleteInitiative);
  const { data } = useQuery({ queryKey: ["initiatives", email], queryFn: () => listFn({ data: { email } }) });
  const entries = data?.entries ?? [];
  const signed = data?.signed ?? {};
  const refresh = () => qc.invalidateQueries({ queryKey: ["initiatives", email] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">My Initiatives</h2>
        <InitiativeDialog email={email} onSaved={refresh} trigger={<Button size="sm"><Plus className="mr-1 h-4 w-4" /> New initiative</Button>} />
      </div>
      {entries.length === 0 ? (
        <Empty>No initiatives yet. Start one to track its progress over time.</Empty>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {entries.map((it) => (
            <div key={it.id} className="rounded-sm border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-medium">{it.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {it.category || "—"} · started {it.start_date ? new Date(it.start_date).toLocaleDateString() : "—"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{it.status}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${it.is_public ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground"}`}>
                    {it.is_public ? "Public" : "Private"}
                  </span>
                  <InitiativeDialog email={email} entry={it} onSaved={refresh} trigger={<Button size="sm" variant="outline">Edit</Button>} />
                  <Button size="icon" variant="ghost" onClick={async () => {
                    if (confirm("Delete this initiative?")) { await delFn({ data: { email, id: it.id } }); refresh(); }
                  }}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              {it.description && <p className="mt-2 text-sm text-muted-foreground">{it.description}</p>}
              {it.goals && <div className="mt-2 text-xs"><span className="font-semibold uppercase tracking-wider text-muted-foreground">Goals: </span>{it.goals}</div>}
              {it.photos.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {it.photos.map((p) => signed[p] ? (
                    <img key={p} src={signed[p]} alt="" className="aspect-video w-full rounded-md object-cover" />
                  ) : null)}
                </div>
              )}
              {it.documents.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs">
                  {it.documents.map((d) => signed[d] ? (
                    <li key={d}><a className="text-primary hover:underline" href={signed[d]} target="_blank" rel="noreferrer">{d.split("/").pop()}</a></li>
                  ) : null)}
                </ul>
              )}
              {it.progress_updates.length > 0 && (
                <div className="mt-3 border-t border-border pt-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Progress</div>
                  <ul className="mt-1 space-y-1 text-xs">
                    {it.progress_updates.slice(-5).reverse().map((u, i) => (
                      <li key={i}><span className="text-muted-foreground">{new Date(u.date).toLocaleDateString()}: </span>{u.note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InitiativeDialog({
  email, entry, onSaved, trigger,
}: { email: string; entry?: Initiative; onSaved: () => void; trigger: React.ReactNode }) {
  const save = useServerFn(upsertInitiative);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: entry?.name ?? "",
    description: entry?.description ?? "",
    category: entry?.category ?? "",
    status: entry?.status ?? "Planning" as "Planning" | "Active" | "Completed",
    start_date: entry?.start_date?.slice(0, 10) ?? "",
    website: entry?.website ?? "",
    photos: entry?.photos ?? [],
    documents: entry?.documents ?? [],
    goals: entry?.goals ?? "",
    progress_updates: entry?.progress_updates ?? [],
    is_public: entry?.is_public ?? false,
  });
  const [newUpdate, setNewUpdate] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{entry ? "Edit initiative" : "New initiative"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Category"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Outreach" /></Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "Planning" | "Active" | "Completed" })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {["Planning", "Active", "Completed"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Start date"><Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} /></Field>
          </div>
          <Field label="Website"><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" /></Field>
          <Field label="Goals"><Textarea rows={2} value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} /></Field>

          <PhotoUploader email={email} photos={form.photos} onChange={(p) => setForm({ ...form, photos: p })} />
          <FileUploader email={email} files={form.documents} onChange={(p) => setForm({ ...form, documents: p })} label="Documents" />

          <div>
            <Label>Add progress update</Label>
            <div className="mt-1 flex gap-2">
              <Input value={newUpdate} onChange={(e) => setNewUpdate(e.target.value)} placeholder="What changed?" />
              <Button type="button" size="sm" variant="outline" onClick={() => {
                if (newUpdate.trim()) {
                  setForm({ ...form, progress_updates: [...form.progress_updates, { date: new Date().toISOString().slice(0, 10), note: newUpdate.trim() }] });
                  setNewUpdate("");
                }
              }}>Add</Button>
            </div>
            {form.progress_updates.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs">
                {form.progress_updates.map((u, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span><span className="text-muted-foreground">{u.date}: </span>{u.note}</span>
                    <button type="button" onClick={() => setForm({ ...form, progress_updates: form.progress_updates.filter((_, j) => j !== i) })}><X className="h-3 w-3" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
            Display this initiative publicly on our team profile
          </label>
          {err && <p className="text-sm text-destructive">{err}</p>}
        </div>
        <DialogFooter>
          <Button disabled={saving || !form.name} onClick={async () => {
            setSaving(true); setErr(null);
            const r = await save({ data: { email, id: entry?.id, patch: form } });
            setSaving(false);
            if (!r.ok) { setErr(r.error); return; }
            setOpen(false); onSaved();
          }}>{saving ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============ Events tab ============ */
function EventsTab({ email }: { email: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listMyEvents);
  const withdrawFn = useServerFn(withdrawMyEvent);
  const { data: events = [] } = useQuery({ queryKey: ["my-events", email], queryFn: () => listFn({ data: { email } }) });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["my-events", email] });
    qc.invalidateQueries({ queryKey: ["events"] });
  };
  const now = Date.now();
  const pending = events.filter((e) => e.status === "pending");
  const upcoming = events.filter((e) => e.status === "approved" && new Date(e.event_date).getTime() >= now);
  const past = events.filter((e) => e.status === "approved" && new Date(e.event_date).getTime() < now);
  const rejected = events.filter((e) => e.status === "rejected" || e.status === "withdrawn");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">My Events</h2>
        <EventSubmitDialog email={email} onSaved={refresh} trigger={<Button size="sm"><Plus className="mr-1 h-4 w-4" /> Submit an event</Button>} />
      </div>
      <EventList title="Pending approval" events={pending} email={email} onChange={refresh} withdraw={withdrawFn} />
      <EventList title="Upcoming" events={upcoming} email={email} onChange={refresh} withdraw={withdrawFn} />
      <EventList title="Past" events={past} email={email} onChange={refresh} />
      <EventList title="Rejected / withdrawn" events={rejected} email={email} onChange={refresh} />
    </div>
  );
}

function EventList({
  title, events, email, onChange, withdraw,
}: {
  title: string; events: PortalEvent[]; email: string; onChange: () => void;
  withdraw?: ReturnType<typeof useServerFn<typeof withdrawMyEvent>>;
}) {
  if (events.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="grid gap-2">
        {events.map((e) => (
          <div key={e.id} className="rounded-sm border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-medium">{e.title}</div>
                <div className="text-xs text-muted-foreground">
                  {formatEventDate(e.event_date, e.timezone)} · {formatEventTimeRange(e.event_date, e.end_date, e.timezone)} · {e.event_type}
                  {e.location ? ` · ${e.location}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs ${
                  e.status === "approved" ? "bg-primary/10 text-primary" :
                  e.status === "pending" ? "bg-amber-500/10 text-amber-600" :
                  "bg-destructive/10 text-destructive"
                }`}>{e.status}</span>
                {(e.status === "pending" || e.status === "approved") && (
                  <EventSubmitDialog email={email} event={e} onSaved={onChange} trigger={<Button size="sm" variant="outline">Edit</Button>} />
                )}
                {withdraw && (e.status === "pending" || e.status === "approved") && (
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (confirm("Withdraw this event?")) { await withdraw({ data: { email, id: e.id } }); onChange(); }
                  }}>Withdraw</Button>
                )}
              </div>
            </div>
            {e.admin_feedback && (
              <div className="mt-2 rounded-md border border-border bg-background p-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-muted-foreground">Admin feedback: </span>
                {e.admin_feedback}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function EventSubmitDialog({
  email, event, onSaved, trigger,
}: { email: string; event?: PortalEvent; onSaved: () => void; trigger: React.ReactNode }) {
  const submit = useServerFn(submitCommunityEvent);
  const edit = useServerFn(editMyEvent);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: event?.title ?? "",
    description: event?.description ?? "",
    event_type: event?.event_type ?? "Workshop",
    location: event?.location ?? "",
    event_date: event ? utcToZonedInputValue(event.event_date, event.timezone) : "",
    end_date: event?.end_date ? utcToZonedInputValue(event.end_date, event.timezone) : "",

    event_time: event?.event_time ?? "",
    registration_link: event?.registration_link ?? "",
    capacity: event?.capacity ?? null as number | null,
  });

  const onSubmit = async () => {
    setSaving(true); setErr(null);
    try {
      if (event) {
        const r = await edit({ data: { email, id: event.id, patch: { ...form, timezone: localTimeZone() ?? "" } } });
        if (!r.ok) { setErr(r.error || "Failed to save event."); setSaving(false); return; }
      } else {
        const r = await submit({ data: { ...form, email, timezone: localTimeZone() ?? "" } });
        if (!r.ok) { setErr(r.error || "Failed to submit event."); setSaving(false); return; }
      }
      setSaving(false); setOpen(false); onSaved();
    } catch (e) {
      console.error("Event submit failed", e);
      setSaving(false);
      setErr(e instanceof Error ? e.message : "Failed to submit event. Please check the date and try again.");
    }
  };


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{event ? "Edit event" : "Submit an event"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Description"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Type">
              <select value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {["Workshop", "Bootcamp", "Networking", "Design Review", "Roundtable", "Webinar"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Location / Online"><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Online · Discord" /></Field>
            <Field label="Date"><Input type="datetime-local" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></Field>
            <Field label="End (optional)"><Input type="datetime-local" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} /></Field>
            <Field label="Time note (optional)"><Input value={form.event_time} onChange={(e) => setForm({ ...form, event_time: e.target.value })} placeholder="e.g. 5pm ET" /></Field>
            <Field label="Max capacity"><Input type="number" min={0} value={form.capacity ?? ""} onChange={(e) => setForm({ ...form, capacity: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
          </div>
          <Field label="Registration link"><Input value={form.registration_link} onChange={(e) => setForm({ ...form, registration_link: e.target.value })} placeholder="https://" /></Field>
          {event?.status === "approved" && (
            <p className="text-xs text-amber-600">Editing an approved event will return it to pending for re-approval.</p>
          )}
          {err && <p className="text-sm text-destructive">{err}</p>}
        </div>
        <DialogFooter>
          <Button disabled={saving || !form.title || !form.event_date} onClick={onSubmit}>{saving ? "Saving…" : "Submit"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============ Notifications tab ============ */
function isExternalLink(link: string | null): link is string {
  return !!link && /^https?:\/\//i.test(link);
}

function NotificationsTab({ email }: { email: string }) {
  const navigate = useNavigate();
  const openChatFn = useServerFn(openMentorshipOfferChat);
  const openingRef = useRef(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const qc = useQueryClient();
  const listFn = useServerFn(listMyNotifications);
  const markFn = useServerFn(markNotificationRead);
  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["notifs", email],
    queryFn: () => listFn({ data: { email } }),
  });
  const [markError, setMarkError] = useState<string | null>(null);

  const openOffer = async (id: string) => {
    if (openingRef.current) return;
    openingRef.current = true;
    setOpeningId(id);
    setMarkError(null);
    try {
      const { channelId } = await openChatFn({ data: { notificationId: id } });
      await qc.invalidateQueries({ queryKey: ["notifs", email] });
      await navigate({ to: "/portal/chat", search: { threadId: channelId } });
    } catch (error) {
      setMarkError(error instanceof Error ? error.message : "Couldn't open the chat. Please try again.");
    } finally {
      openingRef.current = false;
      setOpeningId(null);
    }
  };

  const markRead = async (id?: string) => {
    setMarkError(null);
    // Optimistically clear the unread highlight.
    qc.setQueryData<typeof data>(["notifs", email], (prev) =>
      (prev ?? []).map((n) => (!id || n.id === id ? { ...n, read: true } : n)),
    );
    try {
      const res = await markFn({ data: id ? { email, id } : { email, all: true } });
      if (!res.ok) setMarkError(res.error);
    } catch {
      setMarkError("Couldn't update notification. Please try again.");
    } finally {
      qc.invalidateQueries({ queryKey: ["notifs", email] });
    }
  };

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading notifications…</p>;
  if (isError) {
    return (
      <div className="rounded-sm border border-destructive/40 bg-card p-4 text-sm">
        <p className="text-destructive">We couldn't load your notifications.</p>
        <Button size="sm" variant="outline" className="mt-3" onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Notifications</h2>
        {data.some((n) => !n.read) && (
          <Button size="sm" variant="outline" onClick={() => markRead()}>Mark all read</Button>
        )}
      </div>
      {markError && <p className="text-sm text-destructive">{markError}</p>}
      {data.length === 0 ? (
        <Empty>No notifications yet.</Empty>
      ) : (
        <ul className="space-y-2">
          {data.map((n) => {
            const joinLink = n.kind.startsWith("event") && isExternalLink(n.link) ? n.link : null;
            return (
              <li
                key={n.id}
                onClick={() => { if (n.kind === "mentorship_offer") void openOffer(n.id); else if (!n.read) void markRead(n.id); }}
                className={`rounded-sm border p-4 transition-colors ${
                  n.read ? `border-border bg-card ${n.kind === "mentorship_offer" ? "cursor-pointer" : ""}` : "cursor-pointer border-primary bg-primary/5"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                      <div className={n.read ? "font-medium" : "font-semibold"}>{n.title}</div>
                    </div>
                    {n.body && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{n.body}</p>}
                    <div className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {n.kind === "mentorship_offer" ? (
                      <Button size="sm" variant="outline" disabled={openingId !== null}
                        onClick={(e) => { e.stopPropagation(); void openOffer(n.id); }}>
                        {openingId === n.id ? "Opening…" : "Open chat"}
                      </Button>
                    ) : joinLink ? (
                      <Button asChild size="sm" className="bg-primary text-primary-foreground">
                        <a
                          href={joinLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => { e.stopPropagation(); if (!n.read) markRead(n.id); }}
                        >
                          Join Event
                        </a>
                      </Button>
                    ) : n.link ? (
                      <Button asChild size="sm" variant="outline">
                        <a href={n.link} onClick={(e) => e.stopPropagation()}>Open</a>
                      </Button>
                    ) : null}
                    {!n.read && (
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); markRead(n.id); }}>
                        Mark read
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ============ Reusable bits ============ */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-sm border border-border bg-card p-4">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-sm border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{children}</div>;
}

function PhotoUploader({ email, photos, onChange }: { email: string; photos: string[]; onChange: (p: string[]) => void }) {
  return <FileUploader email={email} files={photos} onChange={onChange} label="Photos" accept="image/*" icon={ImagePlus} />;
}

function FileUploader({
  email, files, onChange, label, accept, icon: Icon = Upload,
}: {
  email: string; files: string[]; onChange: (p: string[]) => void; label: string;
  accept?: string; icon?: React.ComponentType<{ className?: string }>;
}) {
  const upload = useServerFn(uploadTeamFile);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handle = async (list: FileList | null) => {
    if (!list) return;
    setBusy(true); setErr(null);
    try {
      for (const f of Array.from(list)) {
        if (f.size > 6 * 1024 * 1024) { setErr(`${f.name} is over 6 MB.`); continue; }
        const base64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => {
            const s = r.result as string;
            resolve(s.split(",")[1] ?? "");
          };
          r.onerror = () => reject(new Error("read failed"));
          r.readAsDataURL(f);
        });
        const res = await upload({ data: { email, filename: f.name, contentType: f.type || "application/octet-stream", base64 } });
        if (!res.ok) { setErr(res.error); continue; }
        files = [...files, res.path];
        onChange(files);
      }
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
          <Icon className="mr-1 h-4 w-4" /> {busy ? "Uploading…" : "Upload"}
        </Button>
        <input ref={inputRef} type="file" multiple accept={accept} className="hidden" onChange={(e) => handle(e.target.files)} />
      </div>
      {files.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs">
          {files.map((p, i) => (
            <li key={p} className="flex justify-between gap-2">
              <span className="truncate text-muted-foreground">{p.split("/").pop()}</span>
              <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))}><X className="h-3 w-3" /></button>
            </li>
          ))}
        </ul>
      )}
      {err && <p className="mt-1 text-xs text-destructive">{err}</p>}
    </div>
  );
}

function OutreachCharts({ entries }: { entries: OutreachEntry[] }) {
  const { byMonth, byCategory } = useMemo(() => {
    const months: Record<string, { month: string; hours: number; participants: number; events: number }> = {};
    const cats: Record<string, { category: string; events: number; hours: number }> = {};
    for (const e of entries) {
      const d = new Date(e.outreach_date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months[key] ??= { month: key, hours: 0, participants: 0, events: 0 };
      months[key].hours += (e.hours ?? 0) * (e.participants ?? 0);
      months[key].participants += e.participants ?? 0;
      months[key].events += 1;
      const c = e.outreach_type || "Other";
      cats[c] ??= { category: c, events: 0, hours: 0 };
      cats[c].events += 1;
      cats[c].hours += (e.hours ?? 0) * (e.participants ?? 0);
    }
    return {
      byMonth: Object.values(months).sort((a, b) => a.month.localeCompare(b.month)),
      byCategory: Object.values(cats).sort((a, b) => b.events - a.events),
    };
  }, [entries]);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <ChartCard title="Person-hours over time">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={byMonth} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 12 }} />
            <Line type="monotone" dataKey="hours" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Participants over time">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byMonth} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 12 }} />
            <Bar dataKey="participants" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Events by category">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byCategory} layout="vertical" margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
            <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={90} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 12 }} />
            <Bar dataKey="events" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-border bg-card p-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</div>
      {children}
    </div>
  );
}

