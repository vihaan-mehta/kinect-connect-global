import { createFileRoute, Link } from "@tanstack/react-router";
import { StatBanner } from "@/components/stat-banner";
import { WorldMap } from "@/components/world-map";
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
      <Paths />
    </>
  );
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
            <WorldMap />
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
          <p style={{ marginTop: "var(--k-5)" }}>
            <Link to="/about" className="k-btn k-btn--quiet">
              Read how Kinect started
            </Link>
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

function Paths() {
  return (
    <section className={s.paths}>
      <div className={`k-shell ${s.pathGrid}`}>
        <div className={s.path}>
          <span className="k-eyebrow k-eyebrow--signal">For teams not yet listed</span>
          <h2 className="k-h2" style={{ marginTop: "var(--k-3)" }}>
            Put your team on the map.
          </h2>
          <p className={s.pathText}>
            Registration takes a few minutes: team number, location, what you can help with, and what you'd like help
            with. Your team then appears in the directory and can use the portal.
          </p>
          <Link to="/join" className="k-btn k-btn--primary">
            Register your team
          </Link>
        </div>

        <div className={s.path}>
          <span className="k-eyebrow">Already registered</span>
          <h3 className="k-h3" style={{ marginTop: "var(--k-3)" }}>
            Ask for help on something specific.
          </h3>
          <p className={s.pathText}>
            Post a mentorship request, or message a mentor team directly about the subsystem, code, or outreach
            problem you're working through.
          </p>
          <Link to="/mentorship" className="k-btn k-btn--outline">
            Open the mentorship exchange
          </Link>
        </div>
      </div>
    </section>
  );
}
