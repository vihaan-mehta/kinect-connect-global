import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { AnimatedCounter } from "@/components/animated-counter";
import { getSiteStats } from "@/lib/applications.functions";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";


const labels = [
  { key: "teams_connected", label: "Teams Connected" },
  { key: "countries_connected", label: "Countries Connected" },
  { key: "workshops_hosted", label: "Workshops Hosted" },
  { key: "students_impacted", label: "Students Impacted" },
] as const;

export function StatBanner() {
  useNetworkRealtime();
  const fetchStats = useServerFn(getSiteStats);

  const { data } = useQuery({
    queryKey: ["site-stats"],
    queryFn: () => fetchStats(),
  });

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
      {labels.map((s, i) => {
        const value = (data?.[s.key] as number | undefined) ?? 0;
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="bg-card p-6 text-center sm:p-8"
          >
            <div className="text-3xl font-bold tracking-tight text-gradient sm:text-4xl md:text-5xl">
              <AnimatedCounter to={value} />
            </div>
            <div className="mt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:text-sm">
              {s.label}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
