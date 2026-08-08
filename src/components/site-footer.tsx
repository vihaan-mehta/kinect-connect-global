import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import kinectLogoAsset from "@/assets/kinect-logo.png.asset.json";
import s from "./site-footer.module.css";

const columns = [
  {
    title: "The initiative",
    links: [
      { to: "/about", label: "What Kinect is" },
      { to: "/network", label: "Team directory" },
      { to: "/events", label: "Events calendar" },
    ],
  },
  {
    title: "Take part",
    links: [
      { to: "/join", label: "Register your team" },
      { to: "/mentorship", label: "Mentorship exchange" },
      { to: "/signin", label: "Team portal" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={`k-shell ${s.grid}`}>
        <div className={s.colophon}>
          <Link to="/" className={s.brand}>
            <span className={s.mark}>
              <img src={kinectLogoAsset.url} alt="" />
            </span>
            <span className={s.wordmark}>Kinect</span>
          </Link>
          <p className={s.blurb}>
            A student-run network for FIRST Tech Challenge teams. Built and maintained by FTC Team #31257 KinetIQ.
          </p>
          <a
            className={s.social}
            href="https://instagram.com/ftc.kinetiq"
            target="_blank"
            rel="noreferrer"
          >
            <Instagram size={14} /> @ftc.kinetiq
          </a>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className={s.colTitle}>{col.title}</h2>
            <ul className={s.list}>
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className={`k-shell ${s.baseline}`}>
        © {new Date().getFullYear()} Kinect · Founded by FTC Team #31257 KinetIQ
      </div>
    </footer>
  );
}
