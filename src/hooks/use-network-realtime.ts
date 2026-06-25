import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Subscribes to changes on kinect_applications and invalidates network/stats queries.
 * Drop into any page that displays live team data.
 */
export function useNetworkRealtime() {
  const qc = useQueryClient();
  useEffect(() => {
    const channel = supabase
      .channel("kinect-applications-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "kinect_applications" },
        () => {
          qc.invalidateQueries({ queryKey: ["network"] });
          qc.invalidateQueries({ queryKey: ["site-stats"] });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);
}
