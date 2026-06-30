import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getTeamByEmail } from "@/lib/team.functions";

export function useVerifiedEmail(): { email: string | null; hydrated: boolean } {
  const [email, setEmail] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setEmail(data.session?.user?.email?.toLowerCase() ?? null);
      setHydrated(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email?.toLowerCase() ?? null);
      setHydrated(true);
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  return { email, hydrated };
}

// Back-compat alias used elsewhere
export const useTeamEmail = useVerifiedEmail;

export function useCurrentTeam() {
  const { email, hydrated } = useVerifiedEmail();
  const fetchTeam = useServerFn(getTeamByEmail);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["team", email],
    queryFn: () => fetchTeam({ data: { email: email! } }),
    enabled: !!email,
  });
  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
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
