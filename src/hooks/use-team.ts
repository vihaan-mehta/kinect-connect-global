import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, useCallback } from "react";
import { getTeamByEmail } from "@/lib/team.functions";

const KEY = "kinect_team_email";

function readEmail(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KEY);
}

export function saveTeamEmail(email: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, email.toLowerCase());
  window.dispatchEvent(new Event("kinect:team"));
}

export function clearTeamEmail() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("kinect:team"));
}

export function useTeamEmail(): { email: string | null; hydrated: boolean } {
  const [email, setEmail] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setEmail(readEmail());
    setHydrated(true);
    const sync = () => setEmail(readEmail());
    window.addEventListener("kinect:team", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("kinect:team", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return { email, hydrated };
}

export function useCurrentTeam() {
  const { email, hydrated } = useTeamEmail();
  const fetchTeam = useServerFn(getTeamByEmail);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["team", email],
    queryFn: () => fetchTeam({ data: { email: email! } }),
    enabled: !!email,
  });
  const signOut = useCallback(() => {
    clearTeamEmail();
    qc.removeQueries({ queryKey: ["team"] });
  }, [qc]);
  return {
    email,
    hydrated,
    team: query.data ?? null,
    isLoading: !hydrated || (!!email && query.isLoading),
    signOut,
  };
}

