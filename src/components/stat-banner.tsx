import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatedCounter } from "@/components/animated-counter";
import { getSiteStats } from "@/lib/applications.functions";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";
import s from "./stat-banner.module.css";

const labels = [
  { key: "teams_connected", label: "Teams registered" },
  { key: "countries_connected", label: "Countries represented" },
  { key: "workshops_hosted", label: "Events hosted" },
  { key: "students_impacted", label: "Students on those teams" },
] as const;

export function StatBanner() {
  useNetworkRealtime();
  const fetchStats = useServerFn(getSiteStats);

  const { data } = useQuery({
    queryKey: ["site-stats"],
    queryFn: () => fetchStats(),
  });

  return (
    <div>
      <div className={s.banner}>
        {labels.map((stat) => (
          <div key={stat.label} className={s.cell}>
            <div className="k-figure">
              <AnimatedCounter to={(data?.[stat.key] as number | undefined) ?? 0} />
            </div>
            <span className={s.label}>{stat.label}</span>
          </div>
        ))}
      </div>
      <p className={s.note}>Counted directly from registered teams. Updates as teams join.</p>
    </div>
  );
}
