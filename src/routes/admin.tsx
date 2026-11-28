import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Check, X, Trash2, Download, LogOut, Save, Pencil, Plus, Calendar } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Section } from "@/components/section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  adminListApplications,
  adminUpdateApplication,
  adminDeleteApplication,
  adminUpdateStats,
  checkIsAdmin,
  getSiteStats,
} from "@/lib/applications.functions";
import {
  listEvents,
  adminCreateEvent,
  adminUpdateEvent,
  adminDeleteEvent,
  adminListRegistrations,
  type KinectEvent,
} from "@/lib/events.functions";
import { adminRegeocodeAll } from "@/lib/team.functions";
import {
  adminListRequests,
  adminUpdateRequestStatus,
  adminSetMentor,
} from "@/lib/mentorship.functions";
import { adminListPendingEvents, adminApproveEvent } from "@/lib/portal.functions";


export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — Kinect Global" }, { name: "description", content: "Manage Kinect Global teams, events, mentorship and platform communications." }, { property: "og:title", content: "Admin Dashboard — Kinect Global" }, { property: "og:description", content: "Manage Kinect Global teams, events, mentorship and platform communications." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const checkAdmin = useServerFn(checkIsAdmin);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        navigate({ to: "/auth" });
        return;
      }
      try {
        const res = await checkAdmin();
        setAuthorized(res.isAdmin);
      } catch {
        setAuthorized(false);
      }
      setReady(true);
    })();
  }, [navigate, checkAdmin]);

  if (!ready) return <Section><p className="text-center text-muted-foreground">Loading…</p></Section>;

  if (!authorized) {
    return (
      <Section>
        <div className="mx-auto max-w-md rounded-sm border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-bold">Not authorized</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account isn't an admin yet. Ask an existing admin to grant access.
          </p>
          <Button variant="outline" className="mt-4" onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); }}>
            Sign out
          </Button>
        </div>
      </Section>
    );
  }

  return <AdminDashboard />;
}

type AppRow = Awaited<ReturnType<ReturnType<typeof useServerFn<typeof adminListApplications>>>>[number];

function AdminDashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const listFn = useServerFn(adminListApplications);
  const updateFn = useServerFn(adminUpdateApplication);
  const deleteFn = useServerFn(adminDeleteApplication);
  const statsFn = useServerFn(getSiteStats);
  const updateStatsFn = useServerFn(adminUpdateStats);

  const { data: apps = [] } = useQuery({ queryKey: ["admin-apps"], queryFn: () => listFn() });
  const { data: stats } = useQuery({ queryKey: ["site-stats"], queryFn: () => statsFn() });

  const setStatus = useMutation({
    mutationFn: (v: { id: string; status: "pending" | "approved" | "rejected" }) =>
      updateFn({ data: { id: v.id, patch: { status: v.status } } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-apps"] }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-apps"] }),
  });

  const exportCsv = () => {
    const headers = ["team_number","team_name","country","city","ftc_region","contact_name","email","interests","expertise","seeking_help","interested_mentorship","interested_workshops","status","created_at"];
    const rows = apps.map((a) =>
      headers.map((h) => {
        const v = (a as Record<string, unknown>)[h];
        return `"${String(Array.isArray(v) ? v.join("; ") : v ?? "").replace(/"/g, '""')}"`;
      }).join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kinect-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // analytics
  const approved = apps.filter((a) => a.status === "approved");
  const countries = new Set(approved.map((a) => a.country)).size;
  const interestCounts: Record<string, number> = {};
  approved.forEach((a) => (a.interests ?? []).forEach((i) => (interestCounts[i] = (interestCounts[i] || 0) + 1)));
  const topInterests = Object.entries(interestCounts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5);

  const byMonth = useMemo(() => {
    const map: Record<string, number> = {};
    approved.forEach((a) => {
      const m = (a.created_at as string).slice(0, 7);
      map[m] = (map[m] || 0) + 1;
    });
    return Object.entries(map).sort().map(([month, count]) => ({ month, count }));
  }, [approved]);

  return (
    <Section>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage applications, events, stats and analytics.</p>
        </div>
        <Button variant="outline" size="sm" onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); }}>
          <LogOut className="mr-1 h-4 w-4" /> Sign out
        </Button>
      </div>
      <RegeocodeButton />
      <Button asChild variant="outline" className="mt-4"><Link to="/admin/emails">Email broadcasts</Link></Button>


      <Tabs defaultValue="apps" className="mt-8">
        <TabsList>
          <TabsTrigger value="apps">Submissions</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="pending-events">Pending Events</TabsTrigger>
          <TabsTrigger value="mentorship">Mentorship</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>


        <TabsContent value="apps" className="mt-6">
          <div className="mb-3 flex justify-between text-sm">
            <span className="text-muted-foreground">{apps.length} total submissions</span>
            <Button size="sm" variant="outline" onClick={exportCsv}>
              <Download className="mr-1 h-4 w-4" /> Export CSV
            </Button>
          </div>
          <div className="overflow-x-auto rounded-sm border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Team</th>
                  <th className="px-3 py-2">Location</th>
                  <th className="px-3 py-2">Region</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a.id} className="border-t border-border">
                    <td className="px-3 py-2">
                      <div className="font-medium">#{a.team_number} {a.team_name}</div>
                      <div className="text-xs text-muted-foreground">{(a.expertise ?? []).join(", ") || (a.interests ?? []).join(", ")}</div>
                    </td>
                    <td className="px-3 py-2">{[a.city, a.country].filter(Boolean).join(", ")}</td>
                    <td className="px-3 py-2 text-xs">{a.ftc_region ?? "—"}</td>
                    <td className="px-3 py-2">{a.email}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${
                        a.status === "approved" ? "bg-primary/10 text-primary" :
                        a.status === "rejected" ? "bg-destructive/10 text-destructive" :
                        "bg-muted text-muted-foreground"
                      }`}>{a.status}</span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" title="Approve" onClick={() => setStatus.mutate({ id: a.id, status: "approved" })}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" title="Reject" onClick={() => setStatus.mutate({ id: a.id, status: "rejected" })}>
                          <X className="h-4 w-4" />
                        </Button>
                        <EditTeamDialog app={a} onSaved={() => qc.invalidateQueries({ queryKey: ["admin-apps"] })} />
                        <Button size="icon" variant="ghost" title="Delete"
                          onClick={() => { if (confirm("Delete this submission?")) remove.mutate(a.id); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {apps.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-muted-foreground">No submissions yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="events" className="mt-6">
          <EventsAdmin />
        </TabsContent>

        <TabsContent value="pending-events" className="mt-6">
          <PendingEventsAdmin />
        </TabsContent>


        <TabsContent value="mentorship" className="mt-6">
          <MentorshipAdmin apps={apps} />
        </TabsContent>



        <TabsContent value="stats" className="mt-6">
          {stats && <StatsEditor initial={stats} onSave={(v) => updateStatsFn({ data: v }).then(() => qc.invalidateQueries({ queryKey: ["site-stats"] }))} />}
        </TabsContent>

        <TabsContent value="analytics" className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Teams Connected" value={approved.length} />
            <Stat label="Countries Represented" value={countries} />
            <Stat label="Total Submissions" value={apps.length} />
            <Stat label="Pending" value={apps.filter((a) => a.status === "pending").length} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Top interests">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={topInterests}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Growth over time (approved)">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={byMonth}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" fontSize={11} />
                  <YAxis fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TabsContent>
      </Tabs>
    </Section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-sm border border-border bg-card p-5">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-bold">{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-border bg-card p-5">
      <h3 className="mb-3 font-display text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function StatsEditor({
  initial, onSave,
}: {
  initial: { teams_connected: number; countries_connected: number; workshops_hosted: number; students_impacted: number };
  onSave: (v: typeof initial) => Promise<unknown>;
}) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const fields: Array<{ key: keyof typeof initial; label: string }> = [
    { key: "teams_connected", label: "Teams Connected" },
    { key: "countries_connected", label: "Countries Represented" },
    { key: "workshops_hosted", label: "Workshops Hosted" },
    { key: "students_impacted", label: "Students Impacted" },
  ];
  return (
    <div className="rounded-sm border border-border bg-card p-6">
      <h3 className="font-display text-lg font-semibold">Homepage counters</h3>
      <p className="mt-1 text-sm text-muted-foreground">These values appear on the homepage stat banner.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <Label>{f.label}</Label>
            <Input type="number" min={0} value={v[f.key]}
              onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) || 0 })} />
          </div>
        ))}
      </div>
      <Button className="mt-6" disabled={saving}
        onClick={async () => { setSaving(true); await onSave(v); setSaving(false); }}>
        <Save className="mr-1 h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}

function EditTeamDialog({ app, onSaved }: { app: AppRow; onSaved: () => void }) {
  const updateFn = useServerFn(adminUpdateApplication);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    team_number: app.team_number,
    team_name: app.team_name,
    country: app.country,
    city: app.city ?? "",
    ftc_region: app.ftc_region ?? "",
    contact_name: app.contact_name ?? "",
    email: app.email,
  });
  const [saving, setSaving] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" title="Edit"><Pencil className="h-4 w-4" /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Edit team</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["team_number","team_name","country","city","ftc_region","contact_name","email"] as const).map((k) => (
            <div key={k} className="space-y-1.5">
              <Label className="capitalize">{k.replace("_", " ")}</Label>
              <Input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button disabled={saving} onClick={async () => {
            setSaving(true);
            await updateFn({ data: { id: app.id, patch: form } });
            setSaving(false); setOpen(false); onSaved();
          }}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EventsAdmin() {
  const qc = useQueryClient();
  const fetchEvents = useServerFn(listEvents);
  const createFn = useServerFn(adminCreateEvent);
  const updateFn = useServerFn(adminUpdateEvent);
  const deleteFn = useServerFn(adminDeleteEvent);
  const listRegs = useServerFn(adminListRegistrations);

  const { data: events = [] } = useQuery({ queryKey: ["admin-events"], queryFn: () => fetchEvents() });
  const { data: regs = [] } = useQuery({ queryKey: ["admin-regs"], queryFn: () => listRegs() });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin-events"] });
    qc.invalidateQueries({ queryKey: ["events"] });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">{events.length} events · {regs.length} registrations</span>
        <EventDialog onSave={async (v) => { await createFn({ data: v }); invalidate(); }} trigger={
          <Button size="sm"><Plus className="mr-1 h-4 w-4" /> New event</Button>
        } />
      </div>
      <div className="grid gap-3">
        {events.map((e) => {
          const eventRegs = regs.filter((r) => r.event_id === e.id);
          return (
          <div key={e.id} className="rounded-sm border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-3">
                <div className="rounded-md bg-primary/10 p-2 text-primary"><Calendar className="h-4 w-4" /></div>
                <div>
                  <div className="font-medium">{e.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(e.event_date).toLocaleString()} {e.location ? `· ${e.location}` : ""}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {eventRegs.length} registrations
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <EventDialog event={e} onSave={async (v) => { await updateFn({ data: { id: e.id, patch: v } }); invalidate(); }} trigger={
                  <Button size="icon" variant="ghost"><Pencil className="h-4 w-4" /></Button>
                } />
                <Button size="icon" variant="ghost" onClick={async () => {
                  if (confirm("Delete this event?")) { await deleteFn({ data: { id: e.id } }); invalidate(); }
                }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {eventRegs.length > 0 && (
              <details className="mt-3 border-t border-border pt-3">
                <summary className="cursor-pointer text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Registered teams ({eventRegs.length})
                </summary>
                <ul className="mt-3 grid gap-2">
                  {eventRegs.map((r) => (
                    <li key={r.id} className="rounded-sm bg-muted/40 px-3 py-2 text-sm">
                      <div className="font-medium">
                        {r.team_number ? `#${r.team_number} ` : ""}{r.team_name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {r.contact_name ? `${r.contact_name} · ` : ""}{r.email} · registered {new Date(r.created_at).toLocaleDateString()}
                      </div>
                      {r.notes && <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">{r.notes}</p>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
          );
        })}

        {events.length === 0 && (
          <div className="rounded-sm border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No events yet. Create your first one.
          </div>
        )}
      </div>
    </div>
  );
}

type EventInput = {
  title: string; description: string; event_type: string; location: string;
  event_date: string; end_date: string; capacity: number | null; registration_open: boolean;
};

function EventDialog({
  event, onSave, trigger,
}: { event?: KinectEvent; onSave: (v: EventInput) => Promise<void>; trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState<EventInput>({
    title: event?.title ?? "",
    description: event?.description ?? "",
    event_type: event?.event_type ?? "Workshop",
    location: event?.location ?? "",
    event_date: event ? new Date(event.event_date).toISOString().slice(0, 16) : "",
    end_date: event?.end_date ? new Date(event.end_date).toISOString().slice(0, 16) : "",
    capacity: event?.capacity ?? null,
    registration_open: event?.registration_open ?? true,
  });
  const [saving, setSaving] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{event ? "Edit event" : "New event"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <select value={v.event_type} onChange={(e) => setV({ ...v, event_type: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {["Workshop","Bootcamp","Networking","Design Review","Roundtable","Webinar"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Input value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} placeholder="Online / Discord" />
            </div>
            <div className="space-y-1.5">
              <Label>Start</Label>
              <Input type="datetime-local" value={v.event_date} onChange={(e) => setV({ ...v, event_date: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>End (optional)</Label>
              <Input type="datetime-local" value={v.end_date} onChange={(e) => setV({ ...v, end_date: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Capacity (optional)</Label>
              <Input type="number" min={0} value={v.capacity ?? ""} onChange={(e) => setV({ ...v, capacity: e.target.value ? Number(e.target.value) : null })} />
            </div>
            <div className="flex items-end gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={v.registration_open} onChange={(e) => setV({ ...v, registration_open: e.target.checked })} />
                Registration open
              </label>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={3} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
          </div>
        </div>
        <DialogFooter>
          <Button disabled={saving || !v.title || !v.event_date} onClick={async () => {
            setSaving(true);
            const payload = { ...v, event_date: new Date(v.event_date).toISOString(), end_date: v.end_date ? new Date(v.end_date).toISOString() : "" };
            await onSave(payload);
            setSaving(false); setOpen(false);
          }}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RegeocodeButton() {
  const fn = useServerFn(adminRegeocodeAll);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const qc = useQueryClient();
  return (
    <div className="mt-3 flex items-center gap-3 rounded-sm border border-border bg-card p-3 text-sm">
      <span className="text-muted-foreground">Update all map locations from current city/region/country:</span>
      <Button size="sm" variant="outline" disabled={busy} onClick={async () => {
        setBusy(true); setMsg(null);
        try {
          const r = await fn();
          setMsg(`Updated ${r.updated} teams.`);
          qc.invalidateQueries({ queryKey: ["network"] });
          qc.invalidateQueries({ queryKey: ["admin-apps"] });
        } catch (e) {
          setMsg(e instanceof Error ? e.message : "Failed");
        }
        setBusy(false);
      }}>
        {busy ? "Geocoding…" : "Re-geocode all teams"}
      </Button>
      {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
    </div>
  );
}

function MentorshipAdmin({ apps }: { apps: AppRow[] }) {
  const qc = useQueryClient();
  const listFn = useServerFn(adminListRequests);
  const updateFn = useServerFn(adminUpdateRequestStatus);
  const setMentorFn = useServerFn(adminSetMentor);

  const { data: requests = [] } = useQuery({ queryKey: ["admin-mentor-requests"], queryFn: () => listFn() });
  const mentors = apps.filter((a) => a.available_to_mentor && a.status === "approved");
  const seeking = apps.filter((a) => a.interested_mentorship && a.status === "approved");

  const setStatus = async (id: string, status: "open" | "matched" | "fulfilled" | "closed") => {
    await updateFn({ data: { id, status } });
    qc.invalidateQueries({ queryKey: ["admin-mentor-requests"] });
  };
  const toggleMentor = async (id: string, available: boolean) => {
    await setMentorFn({ data: { id, available } });
    qc.invalidateQueries({ queryKey: ["admin-apps"] });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Active Mentors" value={mentors.length} />
        <Stat label="Seeking Mentorship" value={seeking.length} />
        <Stat label="Open Requests" value={requests.filter((r) => r.status === "open").length} />
      </div>

      <section>
        <h2 className="mb-2 font-display text-lg font-semibold">Mentorship requests</h2>
        {requests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No requests yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-sm border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Team</th>
                  <th className="px-3 py-2">Topics</th>
                  <th className="px-3 py-2">Message</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="px-3 py-2">
                      <div className="font-medium">#{r.team_number ?? "—"} {r.team_name ?? ""}</div>
                      <div className="text-xs text-muted-foreground">{r.email}</div>
                    </td>
                    <td className="px-3 py-2 text-xs">{(r.topics ?? []).join(", ") || "—"}</td>
                    <td className="px-3 py-2 max-w-[280px] truncate text-xs text-muted-foreground" title={r.message ?? ""}>{r.message ?? "—"}</td>
                    <td className="px-3 py-2">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{r.status}</span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value as "open" | "matched" | "fulfilled" | "closed")}
                        className="rounded border border-input bg-background px-2 py-1 text-xs">
                        <option value="open">open</option>
                        <option value="matched">matched</option>
                        <option value="fulfilled">fulfilled</option>
                        <option value="closed">closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-semibold">Active mentors</h2>
        <div className="grid gap-2">
          {mentors.length === 0 && <p className="text-sm text-muted-foreground">No active mentor teams.</p>}
          {mentors.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-sm border border-border bg-card p-3">
              <div>
                <div className="font-medium">#{m.team_number} {m.team_name}</div>
                <div className="text-xs text-muted-foreground">{m.country} · {m.ftc_region ?? ""}</div>
              </div>
              <Button size="sm" variant="outline" onClick={() => toggleMentor(m.id, false)}>Remove mentor</Button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-semibold">Teams seeking mentorship</h2>
        <div className="grid gap-2">
          {seeking.length === 0 && <p className="text-sm text-muted-foreground">No teams marked seeking.</p>}
          {seeking.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-sm border border-border bg-card p-3">
              <div>
                <div className="font-medium">#{m.team_number} {m.team_name}</div>
                <div className="text-xs text-muted-foreground">{(m.seeking_help ?? []).join(", ") || "—"}</div>
              </div>
              {!m.available_to_mentor && (
                <Button size="sm" variant="outline" onClick={() => toggleMentor(m.id, true)}>Mark as mentor</Button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function PendingEventsAdmin() {
  const qc = useQueryClient();
  const listFn = useServerFn(adminListPendingEvents);
  const approveFn = useServerFn(adminApproveEvent);
  const { data: pending = [] } = useQuery({ queryKey: ["admin-pending-events"], queryFn: () => listFn() });
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  async function decide(id: string, status: "approved" | "rejected") {
    await approveFn({ data: { id, status, feedback: feedback[id] ?? "" } });
    qc.invalidateQueries({ queryKey: ["admin-pending-events"] });
    qc.invalidateQueries({ queryKey: ["admin-events"] });
    qc.invalidateQueries({ queryKey: ["events"] });
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">{pending.length} pending submission(s)</div>
      {pending.length === 0 && (
        <div className="rounded-sm border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No community-submitted events awaiting approval.
        </div>
      )}
      {pending.map((e) => (
        <div key={e.id} className="rounded-sm border border-border p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">{e.title}</div>
              <div className="text-xs text-muted-foreground">
                {e.event_type ?? "Event"} · {e.event_date ? new Date(e.event_date).toLocaleString() : "TBD"} · {e.location ?? "TBD"}
              </div>
            </div>
            <div className="text-xs text-muted-foreground">Capacity: {e.capacity ?? "—"}</div>
          </div>
          {e.description && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">{e.description}</p>}
          <div className="mt-3">
            <Label className="text-xs">Feedback to host (optional)</Label>
            <Textarea
              rows={2}
              value={feedback[e.id] ?? ""}
              onChange={(ev) => setFeedback((m) => ({ ...m, [e.id]: ev.target.value }))}
              placeholder="Reason / suggested edits"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => decide(e.id, "rejected")}>Reject</Button>
            <Button size="sm" onClick={() => decide(e.id, "approved")}>Approve</Button>
          </div>
        </div>
      ))}
    </div>
  );
}
