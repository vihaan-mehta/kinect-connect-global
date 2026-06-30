import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Section } from "@/components/section";
import { useCurrentTeam } from "@/hooks/use-team";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Team Profile — Kinect" }] }),
  component: ProfileRedirect,
});

function ProfileRedirect() {
  const { email, team, hydrated, isLoading } = useCurrentTeam();
  const navigate = useNavigate();
  useEffect(() => {
    if (!hydrated) return;
    if (!email) { navigate({ to: "/signin", search: { redirect: "/profile", verify: "1" } }); return; }
    if (isLoading) return;
    if (team) navigate({ to: "/teams/$teamNumber", params: { teamNumber: team.team_number }, replace: true });
  }, [hydrated, email, team, isLoading, navigate]);
  return <Section><p className="text-center text-muted-foreground">Loading…</p></Section>;
}
