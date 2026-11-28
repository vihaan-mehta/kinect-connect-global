import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ExternalLink, Globe, MapPin, Users } from "lucide-react";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { WorldMap } from "@/components/world-map";
import { countryToFlag } from "@/lib/country-flag";
import { getPublicTeam } from "@/lib/portal.functions";

export const Route = createFileRoute("/teams/$teamNumber")({
  loader: async ({ params }) => {
    try {
      return await getPublicTeam({ data: { teamNumber: params.teamNumber } });
    } catch {
      return null;
    }
  },
  head: ({ params, loaderData }) => {
    const team = loaderData?.team;
    const url = `https://kinect-global.com/teams/${params.teamNumber}`;
    const title = team ? `#${team.team_number} ${team.team_name} — Kinect` : `Team ${params.teamNumber} — Kinect`;
    const locationStr = team ? [team.city, team.ftc_region, team.country].filter(Boolean).join(", ") : "";
    const description = team
      ? `Public Kinect profile for FTC Team #${team.team_number} ${team.team_name}${locationStr ? ` based in ${locationStr}` : ""}. See their initiatives, outreach, and events.`
      : `Public Kinect profile for FTC Team ${params.teamNumber}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: team
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "ProfilePage",
                mainEntity: {
                  "@type": "Organization",
                  name: `FTC Team #${team.team_number} ${team.team_name}`,
                  identifier: String(team.team_number),
                  url,
                  address: locationStr
                    ? {
                        "@type": "PostalAddress",
                        addressLocality: team.city ?? undefined,
                        addressRegion: team.ftc_region ?? undefined,
                        addressCountry: team.country ?? undefined,
                      }
                    : undefined,
                },
              }),
            },
          ]
        : undefined,
    };
  },
  component: PublicProfilePage,
});

function PublicProfilePage() {
  const { teamNumber } = Route.useParams();
  const fetcher = useServerFn(getPublicTeam);
  const { data, isLoading } = useQuery({
    queryKey: ["public-team", teamNumber],
    queryFn: () => fetcher({ data: { teamNumber } }),
  });

  if (isLoading) {
    return (
      <Section>
        <p className="text-center text-muted-foreground">Loading…</p>
      </Section>
    );
  }
  if (!data) {
    return (
      <Section>
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-bold">Team not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't find a Kinect team with number <span className="font-medium">{teamNumber}</span>.
          </p>
          <div className="mt-4">
            <Button asChild variant="outline">
              <Link to="/network">Browse the network</Link>
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  const { team, eventsHosted, eventsAttended, initiatives, outreach, outreachTotals, signed } = data;
  const totalPersonHours = outreachTotals?.personHours ?? 0;
  const totalPeopleReached = outreachTotals?.peopleReached ?? 0;

  const recent = [
    ...eventsHosted.slice(0, 5).map((e) => ({
      kind: "Hosted",
      title: e.title,
      date: e.event_date,
      link: `/events`,
    })),
    ...initiatives.slice(0, 5).map((i) => ({
      kind: i.status,
      title: i.name,
      date: i.start_date ?? i.created_at,
      link: null as string | null,
    })),
    ...outreach.slice(0, 5).map((o) => ({
      kind: "Outreach",
      title: o.title,
      date: o.outreach_date,
      link: null as string | null,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);

  return (
    <>
      <Section className="border-b border-border/60 bg-card/30">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Team Profile</div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              {countryToFlag(team.country)} #{team.team_number} {team.team_name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              <MapPin className="mr-1 inline h-3.5 w-3.5" />
              {[team.city, team.ftc_region, team.country].filter(Boolean).join(" · ")}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/network">← All teams</Link>
          </Button>
        </div>
      </Section>

      <Section className="border-b border-border/60">
        <dl className="grid gap-3 sm:grid-cols-3">
          <PublicStat label="Outreach person-hours" value={totalPersonHours.toLocaleString()} />
          <PublicStat label="People reached" value={totalPeopleReached.toLocaleString()} />
          <PublicStat label="Events hosted (Through Kinect)" value={String(eventsHosted.length)} />
        </dl>
      </Section>

      <Section>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {team.bio && (
              <Card title="About">
                <p className="whitespace-pre-line text-sm text-muted-foreground">{team.bio}</p>
              </Card>
            )}

            <Card title="At a glance">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <Row label="Team Number" value={team.team_number} />
                <Row label="Team Name" value={team.team_name} />
                <Row label="Organization" value={team.organization ?? "—"} />
                <Row label="Country" value={team.country} />
                <Row label="City" value={team.city ?? "—"} />
                <Row label="FTC Region" value={team.ftc_region ?? "—"} />
                <Row label="Areas of Expertise" value={team.expertise.join(", ") || "—"} />
                <Row label="Areas Seeking Help" value={team.seeking_help.join(", ") || "—"} />
                <Row
                  label="Mentorship"
                  value={
                    team.available_to_mentor
                      ? "Available to mentor"
                      : team.interested_mentorship
                        ? "Seeking mentorship"
                        : "Not active"
                  }
                />
                <Row label="Workshop Interest" value={team.interested_workshops ? "Yes" : "No"} />
                {team.show_contact_publicly && team.website && (
                  <Row
                    label="Website"
                    value={
                      <a className="text-primary hover:underline" href={team.website} target="_blank" rel="noreferrer">
                        Visit <ExternalLink className="ml-0.5 inline h-3 w-3" />
                      </a>
                    }
                  />
                )}
                {team.show_contact_publicly && team.discord && <Row label="Discord" value={team.discord} />}
              </dl>
            </Card>

            {initiatives.length > 0 && (
              <Card title="Public Initiatives">
                <div className="space-y-3">
                  {initiatives.map((i) => (
                    <div key={i.id} className="rounded-sm border border-border bg-background p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-medium">{i.name}</div>
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{i.status}</span>
                      </div>
                      {i.description && <p className="mt-1 text-sm text-muted-foreground">{i.description}</p>}
                      {i.photos.length > 0 && (
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {i.photos
                            .slice(0, 6)
                            .map((p) =>
                              signed[p] ? (
                                <img
                                  key={p}
                                  src={signed[p]}
                                  alt=""
                                  className="aspect-video w-full rounded-md object-cover"
                                />
                              ) : null,
                            )}
                        </div>
                      )}
                      {i.website && (
                        <a
                          href={i.website}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <Globe className="h-3 w-3" /> {i.website}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {outreach.length > 0 && (
              <Card title="Public Outreach">
                <div className="space-y-3">
                  {outreach.map((o) => (
                    <div key={o.id} className="rounded-sm border border-border bg-background p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-medium">{o.title}</div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(o.outreach_date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {o.outreach_type}
                        {o.location ? ` · ${o.location}` : ""}
                        {o.participants ? ` · ${o.participants} participants` : ""}
                        {o.hours && o.participants
                          ? ` · ${o.hours * o.participants} person-hours`
                          : o.hours
                            ? ` · ${o.hours}h/person`
                            : ""}
                      </div>
                      {o.description && <p className="mt-2 text-sm text-muted-foreground">{o.description}</p>}
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card title="Location">
              {team.latitude != null && team.longitude != null ? (
                <WorldMap pins={[{ id: team.id, lat: team.latitude, lon: team.longitude, label: team.team_name }]} />
              ) : (
                <p className="text-sm text-muted-foreground">Location pending.</p>
              )}
            </Card>

            <Card title="Events">
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hosted</div>
                  {eventsHosted.length === 0 ? (
                    <p className="mt-1 text-xs text-muted-foreground">None yet.</p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {eventsHosted.map((e) => (
                        <li key={e.id} className="flex justify-between gap-2">
                          <span>{e.title}</span>
                          <span className="text-xs text-muted-foreground">
                            <Calendar className="mr-0.5 inline h-3 w-3" />
                            {new Date(e.event_date).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Attended</div>
                  {eventsAttended.length === 0 ? (
                    <p className="mt-1 text-xs text-muted-foreground">None yet.</p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {eventsAttended.map((e) => (
                        <li key={e.id} className="flex justify-between gap-2">
                          <span>{e.title}</span>
                          <span className="text-xs text-muted-foreground">
                            <Calendar className="mr-0.5 inline h-3 w-3" />
                            {new Date(e.event_date).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Card>

            <Card title="Recent Activity">
              {recent.length === 0 ? (
                <p className="text-sm text-muted-foreground">No public activity yet.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {recent.map((r, i) => (
                    <li key={i} className="flex justify-between gap-2">
                      <span>
                        <span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                          {r.kind}
                        </span>
                        {r.title}
                      </span>
                      <span className="text-xs text-muted-foreground">{new Date(r.date).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {team.team_size && (
              <Card title="Team Size">
                <div className="flex items-center gap-2 text-2xl font-semibold">
                  <Users className="h-5 w-5 text-primary" /> {team.team_size}
                </div>
              </Card>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-border bg-card p-6">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}
function PublicStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-sm border border-border bg-card p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-bold tracking-tight text-primary">{value}</div>
    </div>
  );
}
// Silence unused import in dev.
void notFound;
