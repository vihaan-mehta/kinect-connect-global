import { createFileRoute, Link } from "@tanstack/react-router";
import s from "./about.module.css";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Stories — Kinect" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "Real outreach and impact stories from FTC teams across the Kinect global network — published as teams share them with us.",
      },
      { property: "og:title", content: "Stories — Kinect" },
      {
        property: "og:description",
        content:
          "Real outreach and impact stories from FTC teams across the Kinect global network — published as teams share them with us.",
      },
      { property: "og:url", content: "https://kinect-global.com/stories" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/stories" }],
  }),
  component: StoriesPage,
});

function StoriesPage() {
  return (
    <section className={s.lede}>
      <div className={`k-shell ${s.ledeGrid}`}>
        <div>
          <span className="k-eyebrow k-eyebrow--signal">Not published yet</span>
          <h1 className={s.title}>Team stories, straight from the source.</h1>
        </div>
        <div>
          <p className={s.intro}>
            We're collecting outreach and build stories from teams in the network. Nothing is written here until a
            team sends us theirs and agrees to have it published — so this page stays empty until it isn't.
          </p>
          <p style={{ marginTop: "var(--k-5)" }}>
            <Link to="/join" className="k-btn k-btn--quiet">
              Register your team to contribute one
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
