import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Check, X, Trash2, Download, LogOut, Save } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import {
  adminListApplications,
  adminUpdateApplication,
  adminDeleteApplication,
  adminUpdateStats,
  checkIsAdmin,
  getSiteStats,
} from "@/lib/applications.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Kinect" }] }),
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
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-bold">Not authorized</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account isn't an admin yet. Ask an existing admin to grant access.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/auth" });
            }}
          >
            Sign out
          </Button>
        </div>
      </Section>
    );
  }

  return <AdminDashboard />;
}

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
    const headers = ["team_number", "team_name", "country", "email", "interests", "status", "created_at"];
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
  const topInterests = Object.entries(interestCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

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
          <p className="mt-1 text-sm text-muted-foreground">Manage applications, stats and analytics.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await supabase.auth.signOut();
            navigate({ to: "/auth" });
          }}
        >
          <LogOut className="mr-1 h-4 w-4" /> Sign out
        </Button>
      </div>

      <Tabs defaultValue="apps" className="mt-8">
        <TabsList>
          <TabsTrigger value="apps">Submissions</TabsTrigger>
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
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Team</th>
                  <th className="px-3 py-2">Country</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Interests</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a.id} className="border-t border-border">
                    <td className="px-3 py-2">
                      <div className="font-medium">#{a.team_number} {a.team_name}</div>
                    </td>
                    <td className="px-3 py-2">{a.country}</td>
                    <td className="px-3 py-2">{a.email}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{(a.interests ?? []).join(", ")}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${
                        a.status === "approved" ? "bg-primary/10 text-primary" :
                        a.status === "rejected" ? "bg-destructive/10 text-destructive" :
                        "bg-muted text-muted-foreground"
                      }`}>{a.status}</span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" title="Approve"
                          onClick={() => setStatus.mutate({ id: a.id, status: "approved" })}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" title="Reject"
                          onClick={() => setStatus.mutate({ id: a.id, status: "rejected" })}>
                          <X className="h-4 w-4" />
                        </Button>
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
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-bold">{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="mb-3 font-display text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function StatsEditor({
  initial,
  onSave,
}: {
  initial: { teams_connected: number; countries_connected: number; workshops_hosted: number; students_impacted: number };
  onSave: (v: typeof initial) => Promise<unknown>;
}) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const fields: Array<{ key: keyof typeof initial; label: string }> = [
    { key: "teams_connected", label: "Teams Connected" },
    { key: "countries_connected", label: "Countries Connected" },
    { key: "workshops_hosted", label: "Workshops Hosted" },
    { key: "students_impacted", label: "Students Impacted" },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h3 className="font-display text-lg font-semibold">Homepage counters</h3>
      <p className="mt-1 text-sm text-muted-foreground">These values appear on the homepage stat banner.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <Label>{f.label}</Label>
            <Input
              type="number"
              min={0}
              value={v[f.key]}
              onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) || 0 })}
            />
          </div>
        ))}
      </div>
      <Button
        className="mt-6"
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          await onSave(v);
          setSaving(false);
        }}
      >
        <Save className="mr-1 h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
