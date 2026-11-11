import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useCurrentTeam } from "@/hooks/use-team";
import kinectLogoAsset from "@/assets/kinect-logo.png.asset.json";
import s from "./site-header.module.css";

const nav = [
  { to: "/", label: "About" },
  { to: "/network", label: "Network" },
  { to: "/mentorship", label: "Mentorship" },
  { to: "/events", label: "Events" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { email, team, signOut } = useCurrentTeam();
  const navigate = useNavigate();
  const signedIn = !!email;

  const handleSignOut = () => {
    signOut();
    navigate({ to: "/" });
  };

  return (
    <header className={s.header}>
      <div className={`k-shell ${s.bar}`}>
        <span className={s.brand}>
          <span className={s.mark}>
            <img src={kinectLogoAsset.url} alt="Kinect logo" />
          </span>
          <span className={s.wordmark}>Kinect</span>
        </span>

        <nav className={s.nav} aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={s.navLink}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{ className: `${s.navLink} ${s.navActive}` }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={s.actions}>
          <ThemeToggle />
          {signedIn ? (
            <>
              <Link to="/dashboard" className={s.navLink}>
                Team portal
              </Link>
              <Link to="/portal/chat" className={s.navLink}>
                Chat
              </Link>
              {team?.team_number && (
                <Link
                  to="/teams/$teamNumber"
                  params={{ teamNumber: team.team_number }}
                  className={s.navLink}
                >
                  {team.team_name ?? "Profile"}
                </Link>
              )}
              <button type="button" onClick={handleSignOut} className="k-btn k-btn--outline k-btn--small">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className={s.navLink}>
                Sign in
              </Link>
              <Link to="/join" className="k-btn k-btn--primary k-btn--small">
                Register your team
              </Link>
            </>
          )}
        </div>

        <div className={s.mobileBar}>
          <ThemeToggle />
          <button
            type="button"
            className={s.iconBtn}
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`${s.panel} ${open ? s.panelOpen : ""}`}>
        <div className={`k-shell ${s.panelInner}`}>
          {nav.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={s.panelLink}>
              {item.label}
            </Link>
          ))}
          {signedIn ? (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)} className={s.panelLink}>
                Team portal
              </Link>
              {team?.team_number && (
                <Link
                  to="/teams/$teamNumber"
                  params={{ teamNumber: team.team_number }}
                  onClick={() => setOpen(false)}
                  className={s.panelLink}
                >
                  Public profile
                </Link>
              )}
              <div className={s.panelActions}>
                <button
                  type="button"
                  className="k-btn k-btn--outline"
                  onClick={() => {
                    handleSignOut();
                    setOpen(false);
                  }}
                >
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <div className={s.panelActions}>
              <Link to="/signin" onClick={() => setOpen(false)} className="k-btn k-btn--outline">
                Sign in
              </Link>
              <Link to="/join" onClick={() => setOpen(false)} className="k-btn k-btn--primary">
                Register your team
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
