import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Calendar, HandHeart, MapPin, Settings, UserCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/section";
import { useCurrentTeam, saveTeamEmail } from "@/hooks/use-team";
import { getTeamByEmail, getTeamEventRegistrations } from "@/lib/team.functions";
import { listTeamRequests } from "@/lib/mentorship.functions";
import { countryToFlag } from "@/lib/country-flag";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Team Dashboard — Kinect" }] }),
  component: DashboardPage,
});

function SignInPrompt() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lookup = useServerFn(getTeamByEmail);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const team = await lookup({ data: { email: value.trim().toLowerCase() } });
      if (!team) {
        setError("No approved team found for that email.");
        return;
      }
      saveTeamEmail(value.trim().toLowerCase());
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center">
        <h1 className="font-display text-2xl font-bold">Sign in to your team</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the email you used when registering with Kinect to access your dashboard.
        </p>
        <form onSubmit={submit} className="mt-4 space-y-3 text-left">
          <Input
            type="email"
            required
            placeholder="team@example.com"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy || !value}>
            {busy ? "Checking…" : "Continue"}
          </Button>
        </form>
        <p className="mt-4 text-xs text-muted-foreground">
          Not registered yet? <Link to="/join" className="text-primary underline">Join Kinect</Link>
        </p>
      </div>
    </Section>
  );
}

function DashboardPage() {
  const { email, team, isLoading } = useCurrentTeam();
  const regsFn = useServerFn(getTeamEventRegistrations);
  const requestsFn = useServerFn(listTeamRequests);

  const { data: regs = [] } = useQuery({
    queryKey: ["team-regs", email],
    queryFn: () => regsFn({ data: { email: email! } }),
    enabled: !!email,
  });
  const { data: requests = [] } = useQuery({
    queryKey: ["team-requests", email],
    queryFn: () => requestsFn({ data: { email: email! } }),
    enabled: !!email,
  });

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


  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Team Dashboard</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {countryToFlag(team.country)} #{team.team_number} {team.team_name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <MapPin className="mr-1 inline h-3.5 w-3.5" />
            {[team.city, team.ftc_region, team.country].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm"><Link to="/profile"><UserCircle className="mr-1 h-4 w-4" /> Profile</Link></Button>
          <Button asChild variant="outline" size="sm"><Link to="/settings"><Settings className="mr-1 h-4 w-4" /> Settings</Link></Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Stat icon={HandHeart} label="Mentorship" value={team.available_to_mentor ? "Offering" : team.interested_mentorship ? "Seeking" : "Not active"} />
        <Stat icon={Calendar} label="Events registered" value={String(regs.length)} />
        <Stat icon={Users} label="Workshop interest" value={team.interested_workshops ? "Yes" : "No"} />
        <Stat icon={HandHeart} label="Open mentor requests" value={String(requests.filter((r) => r.status === "open").length)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Mentorship">
          <div className="space-y-3 text-sm">
            <Row label="Areas of expertise" value={team.expertise.join(", ") || "—"} />
            <Row label="Areas seeking help" value={team.seeking_help.join(", ") || "—"} />
            <Row label="Available to mentor" value={team.available_to_mentor ? "Yes" : "No"} />
            <Row label="Interested in mentorship" value={team.interested_mentorship ? "Yes" : "No"} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm"><Link to="/mentorship">Manage mentorship</Link></Button>
            <Button asChild size="sm" variant="outline"><Link to="/settings">Edit preferences</Link></Button>
          </div>
          {requests.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your requests</div>
              {requests.slice(0, 3).map((r) => (
                <div key={r.id} className="rounded-md border border-border bg-background p-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">{r.topics.join(", ") || "General"}</span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Events & Workshops">
          {regs.length === 0 ? (
            <p className="text-sm text-muted-foreground">You haven't registered for any events yet.</p>
          ) : (
            <div className="space-y-2">
              {regs.map((r) => {
                const e = (r as { events: { title: string; event_type: string; event_date: string; location: string | null } | null }).events;
                return (
                  <div key={r.id} className="rounded-md border border-border bg-background p-3 text-sm">
                    <div className="font-medium">{e?.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {e?.event_date ? new Date(e.event_date).toLocaleString() : ""} · {e?.location ?? "Online"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <Button asChild size="sm" variant="outline" className="mt-3"><Link to="/events">Browse events</Link></Button>
        </Card>
      </div>
    </Section>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <Icon className="h-5 w-5 text-primary" />
      <div className="mt-2 text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
