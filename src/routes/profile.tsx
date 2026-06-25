import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ExternalLink, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/section";
import { WorldMap } from "@/components/world-map";
import { useCurrentTeam } from "@/hooks/use-team";
import { countryToFlag } from "@/lib/country-flag";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Team Profile — Kinect" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { email, team, hydrated, isLoading } = useCurrentTeam();
  const navigate = useNavigate();
  useEffect(() => {
    if (hydrated && !email) navigate({ to: "/signin", search: { redirect: "/profile" } });
  }, [email, hydrated, navigate]);

  if (!hydrated || isLoading) {
    return <Section><p className="text-center text-muted-foreground">Loading…</p></Section>;
  }
  if (!email) return null;
  if (!team) {
    return (
      <Section>
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-bold">Team profile not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't load an approved team for <span className="font-medium">{email}</span>.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button onClick={() => navigate({ to: "/signin" })} className="rounded-md border border-border px-3 py-2 text-sm">Sign in with a different email</button>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Team Profile</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {countryToFlag(team.country)} #{team.team_number} {team.team_name}
          </h1>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/settings"><SettingsIcon className="mr-1 h-4 w-4" /> Edit</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-lg font-semibold">Details</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <Row label="Team Number" value={team.team_number} />
            <Row label="Team Name" value={team.team_name} />
            <Row label="Country" value={team.country} />
            <Row label="City" value={team.city ?? "—"} />
            <Row label="FTC Region" value={team.ftc_region ?? "—"} />
            <Row label="Organization" value={team.organization ?? "—"} />
            <Row label="Students on Team" value={team.team_size ?? "—"} />

            <Row label="Website" value={team.website ? (
              <a className="text-primary hover:underline" href={team.website} target="_blank" rel="noreferrer">
                {team.website} <ExternalLink className="ml-0.5 inline h-3 w-3" />
              </a>
            ) : "—"} />
            <Row label="Discord" value={team.discord ?? "—"} />
            <Row label="Areas of Expertise" value={team.expertise.join(", ") || "—"} />
            <Row label="Areas Seeking Help" value={team.seeking_help.join(", ") || "—"} />
            <Row label="Mentorship Status" value={
              team.available_to_mentor ? "Available to mentor" :
              team.interested_mentorship ? "Seeking mentorship" : "Not active"
            } />
            <Row label="Workshop Interest" value={team.interested_workshops ? "Yes" : "No"} />
          </dl>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-lg font-semibold">Location on Kinect</h2>
          <div className="mt-4">
            {team.latitude != null && team.longitude != null ? (
              <WorldMap
                pins={[{ id: team.id, lat: team.latitude, lon: team.longitude, label: `${team.team_name}` }]}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Location pending geocoding.</p>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
