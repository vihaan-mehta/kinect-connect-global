import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, LogOut, LayoutDashboard, LogIn, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { useCurrentTeam } from "@/hooks/use-team";
import kinectLogoAsset from "@/assets/kinect-logo.png.asset.json";


const nav = [
  { to: "/about", label: "About" },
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
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-[image:var(--gradient-primary)] shadow-glow">
            <img
              src={kinectLogoAsset.url}
              alt="Kinect logo"
              className="h-7 w-7 object-contain"
            />
          </div>

          <span className="font-display text-lg font-bold tracking-tight">Kinect</span>
        </Link>


        <nav className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "text-foreground bg-accent" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {signedIn ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/dashboard">
                  <LayoutDashboard className="mr-1 h-4 w-4" />
                  Portal
                </Link>
              </Button>
              {team?.team_number && (
                <Button asChild variant="ghost" size="sm">
                  <Link to="/teams/$teamNumber" params={{ teamNumber: team.team_number }}>
                    <UserCircle className="mr-1 h-4 w-4" />
                    {team.team_name ?? "Profile"}
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="mr-1 h-4 w-4" /> Sign out
              </Button>
            </>

          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/signin"><LogIn className="mr-1 h-4 w-4" /> Sign in</Link>
              </Button>
              <Button asChild className="bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90 shadow-elegant">
                <Link to="/join">Join Kinect</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden border-t border-border/60 lg:hidden transition-[max-height] duration-300",
          open ? "max-h-96" : "max-h-0",
        )}
      >
        <div className="space-y-1 px-4 py-3">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              activeProps={{ className: "text-foreground bg-accent" }}
            >
              {item.label}
            </Link>
          ))}
          {signedIn ? (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground">
                Portal
              </Link>
              {team?.team_number && (
                <Link to="/teams/$teamNumber" params={{ teamNumber: team.team_number }} onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground">
                  Public profile
                </Link>
              )}
              <Button variant="outline" className="mt-2 w-full" onClick={() => { handleSignOut(); setOpen(false); }}>
                Sign out
              </Button>
            </>

          ) : (
            <div className="mt-2 grid gap-2">
              <Button asChild variant="outline" className="w-full">
                <Link to="/signin" onClick={() => setOpen(false)}>Sign in</Link>
              </Button>
              <Button asChild className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground">
                <Link to="/join" onClick={() => setOpen(false)}>Join Kinect</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
