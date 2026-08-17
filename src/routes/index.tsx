import { createFileRoute, Link } from "@tanstack/react-router";
import { StatBanner } from "@/components/stat-banner";
import { WorldMap, type MapPin } from "@/components/world-map";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getNetwork } from "@/lib/applications.functions";
import s from "./index.module.css";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kinect — Connecting FTC Teams Across the Globe" },
      {
        name: "description",
        content:
          "A student-led global initiative helping FIRST Tech Challenge teams connect through mentorship, collaboration, and shared knowledge.",
      },
      {
        property: "og:description",
        content:
          "A student-led global initiative helping FIRST Tech Challenge teams connect through mentorship, collaboration, and shared knowledge.",
      },
      { property: "og:url", content: "https://kinect-global.com/" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Kinect",
            url: "https://kinect-global.com/",
            description:
              "A student-led global initiative helping FIRST Tech Challenge teams connect through mentorship, collaboration, and shared knowledge.",
            founder: { "@type": "SportsTeam", name: "FTC Team KinetIQ #31257" },
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Kinect",
            url: "https://kinect-global.com/",
          },
        ]),
      },
    ],
  }),
  component: Index,
});

const aims = [
  {
    title: "Connect teams",
    desc: "Give teams a way to reach peers outside their own region, league, and language.",
  },
  {
    title: "Share knowledge",
    desc: "Make CAD, code, strategy, and outreach work easier to find and reuse between teams.",
  },
  {
    title: "Inspire innovation",
    desc: "Put different design approaches side by side so teams can borrow and build on them.",
  },
  {
    title: "Expand STEM access",
    desc: "Support new and under-resourced teams with guidance from teams who have done it.",
  },
];

function Index() {
  return (
    <>
      <Masthead />

      <section className={s.measures}>
        <div className="k-shell">
          <StatBanner />
        </div>
      </section>

      <Programme />
      <Origin />
    </>
  );
}

function NetworkMap() {
  const fetchNetwork = useServerFn(getNetwork);
  const { data: teams = [] } = useQuery({ queryKey: ["network"], queryFn: () => fetchNetwork() });

  const pins = useMemo<MapPin[]>(() => {
    const groups = new Map<string, { lat: number; lon: number; names: string[]; place: string }>();
    for (const t of teams) {
      if (t.latitude == null || t.longitude == null) continue;
      const k = `${t.latitude.toFixed(3)},${t.longitude.toFixed(3)}`;
      const g = groups.get(k) ?? {
        lat: t.latitude,
        lon: t.longitude,
        names: [],
        place: [t.city, t.country].filter(Boolean).join(", "),
      };
      g.names.push(`#${t.team_number} ${t.team_name}`);
      groups.set(k, g);
    }
    return Array.from(groups.entries()).map(([k, g]) => ({
      id: k,
      lat: g.lat,
      lon: g.lon,
      label: g.names.length === 1 ? g.names[0] : `${g.names.length} teams here`,
      sub: g.place,
      count: g.names.length,
    }));
  }, [teams]);

  if (pins.length === 0) return <WorldMap />;
  return <WorldMap pins={pins} />;
}

function Masthead() {
  return (
    <section className={s.masthead}>
      <div className={`k-shell ${s.mastheadGrid}`}>
        <div>
          <span className="k-eyebrow">Student-led · FIRST Tech Challenge</span>
          <h1 className={s.statement}>
            A working network for FTC teams, <em>across every region</em>.
          </h1>
          <p className={s.standfirst}>
            Kinect connects FIRST Tech Challenge teams to each other — mentors who have solved the problem you're
            stuck on, teams building in your region, and events run by students rather than sponsors.
          </p>
          <div className={s.actions}>
            <Link to="/join" className="k-btn k-btn--primary">
              Register your team
            </Link>
            <Link to="/mentorship" className="k-btn k-btn--quiet">
              Find a mentor team
            </Link>
          </div>
        </div>

        <div className={s.mapCol}>
          <div className={s.mapFrame}>
            <NetworkMap />
          </div>
          <div className={s.mapCaption}>
            <span>Teams on the Kinect map</span>
            <Link to="/network" className="k-link">
              Open the directory
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Programme() {
  return (
    <section className={s.programme}>
      <div className="k-shell">
        <div className="k-section-head">
          <div>
            <span className="k-eyebrow">What we work on</span>
            <h2 className="k-h2">Four aims, and nothing beyond them.</h2>
          </div>
          <p className="k-text">
            Kinect is deliberately narrow. Everything on this site exists to serve one of these four aims.
          </p>
        </div>

        <div className={s.programmeGrid}>
          {aims.map((aim, i) => (
            <div key={aim.title} className={s.aim}>
              <span className={s.aimIndex}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="k-h4">{aim.title}</h3>
                <p className={s.aimBody}>{aim.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Origin() {
  return (
    <section className={s.origin}>
      <div className={`k-shell ${s.originGrid}`}>
        <div>
          <span className="k-eyebrow">Who runs it</span>
          <h2 className="k-h2" style={{ marginTop: "var(--k-3)" }}>
            Built by a competing team, for competing teams.
          </h2>
          <p className="k-text" style={{ marginTop: "var(--k-4)" }}>
            Kinect was started by FTC Team #31257 KinetIQ. Every part of it — the directory, the mentorship
            exchange, the events calendar — was built because we needed it during our own season and couldn't find it
            anywhere else. It is run by students, in season, alongside a robot.
          </p>
        </div>

        <aside className={s.originAside}>
          <div className={s.factRow}>
            <span className={s.factLabel}>Founded by</span>
            <span className={s.factValue}>FTC #31257 KinetIQ</span>
          </div>
          <div className={s.factRow}>
            <span className={s.factLabel}>Run by</span>
            <span className={s.factValue}>Students on active FTC teams</span>
          </div>
          <div className={s.factRow}>
            <span className={s.factLabel}>Cost to join</span>
            <span className={s.factValue}>None</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
