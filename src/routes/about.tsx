import { createFileRoute, Link } from "@tanstack/react-router";
import s from "./about.module.css";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Kinect" },
      {
        name: "description",
        content:
          "Kinect was started by FTC Team #31257 KinetIQ to bring the global FTC community together through mentorship, workshops, and collaboration.",
      },
      { property: "og:title", content: "About — Kinect" },
      { property: "og:description", content: "Our story, mission, and the people building Kinect." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const aims = [
  {
    title: "Connect teams",
    desc: "Allow teams to build connections and get input from FTC teams around the globe, not just the ones at their own qualifier.",
  },
  {
    title: "Share knowledge",
    desc: "Make CAD designs, code, and strategy that are creative and effective easily accessible for teams who would otherwise start from nothing.",
  },
  {
    title: "Inspire innovation",
    desc: "Foster collaboration that combines perspectives from across the world, so a solution found in one region doesn't stay there.",
  },
  {
    title: "Expand STEM access",
    desc: "Make helpful advice and resources more available for struggling or brand-new FTC teams.",
  },
];

const values = [
  {
    title: "Connection for all",
    desc: "Designed to help every team that joins, regardless of region, language, or budget.",
  },
  {
    title: "Led by students, for students",
    desc: "Events are planned and run by students with firsthand FTC experience.",
  },
  {
    title: "Achievement over validation",
    desc: "We're here to learn and build, not to collect medals and trophies.",
  },
];

function AboutPage() {
  return (
    <>
      <section className={s.lede}>
        <div className={`k-shell ${s.ledeGrid}`}>
          <div>
            <span className="k-eyebrow">About Kinect</span>
            <h1 className={s.title}>Expanding connections worldwide, by FTC students.</h1>
          </div>
          <p className={s.intro}>
            Kinect was started by team #31257 KinetIQ to bring the global FTC community together, providing access to
            mentorship, workshops, and new ideas without a gatekeeper in between.
          </p>
        </div>
      </section>

      <section className={s.aims}>
        <div className="k-shell">
          <div className="k-section-head">
            <div>
              <span className="k-eyebrow">Mandate</span>
              <h2 className="k-h2">Four goals that lead the initiative.</h2>
            </div>
            <p className="k-text">
              Each goal came out of a gap we hit ourselves during a season, not from a list of things a community
              site is supposed to have.
            </p>
          </div>

          <div className={s.aimList}>
            {aims.map((aim) => (
              <div key={aim.title} className={s.aim}>
                <h3 className="k-h3">{aim.title}</h3>
                <p className={s.aimText}>{aim.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.values}>
        <div className="k-shell">
          <span className="k-eyebrow">How we operate</span>
          <h2 className="k-h2" style={{ marginTop: "var(--k-3)" }}>
            Three commitments we hold ourselves to.
          </h2>
          <div className={s.valueGrid}>
            {values.map((v) => (
              <div key={v.title} className={s.value}>
                <h3 className="k-h4">{v.title}</h3>
                <p className={s.valueText}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.close}>
        <div className={`k-shell ${s.closeInner}`}>
          <div>
            <h2 className="k-h3">Register your team and get listed in the directory.</h2>
            <p className="k-small" style={{ marginTop: "var(--k-2)" }}>
              Free, takes a few minutes, and puts your team in front of every other team in the network.
            </p>
          </div>
          <Link to="/join" className="k-btn k-btn--primary">
            Register your team
          </Link>
        </div>
      </section>
    </>
  );
}
