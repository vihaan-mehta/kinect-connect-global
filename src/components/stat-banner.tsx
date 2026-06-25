import { motion } from "framer-motion";
import { AnimatedCounter } from "@/components/animated-counter";

const stats = [
  { value: 12, suffix: "", label: "Countries Connected" },
  { value: 50, suffix: "+", label: "Teams Engaged" },
  { value: 1000, suffix: "+", label: "Students Reached" },
  { value: 200, suffix: "+", label: "Volunteer Hours" },
];

export function StatBanner() {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
          className="bg-card p-6 text-center sm:p-8"
        >
          <div className="text-3xl font-bold tracking-tight text-gradient sm:text-4xl md:text-5xl">
            <AnimatedCounter to={s.value} suffix={s.suffix} />
          </div>
          <div className="mt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:text-sm">
            {s.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}