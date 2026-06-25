import { motion } from "framer-motion";
import { WORLD_LAND_PATH } from "@/lib/world-path";

// Equirectangular projection, viewBox 0 0 1000 500.
// x = 500 + lon * (1000/360) ; y = 250 - lat * (500/180)
export function projectLatLon(lat: number, lon: number) {
  return { x: 500 + (lon * 1000) / 360, y: 250 - (lat * 500) / 180 };
}

export type MapPin = {
  id: string;
  lat: number;
  lon: number;
  label: string;
  sub?: string;
};

const DECORATIVE_COUNTRIES = [
  { name: "USA", x: 286, y: 142 },
  { name: "Canada", x: 290, y: 124 },
  { name: "Mexico", x: 233, y: 196 },
  { name: "Brazil", x: 367, y: 294 },
  { name: "UK", x: 500, y: 107 },
  { name: "Netherlands", x: 514, y: 104 },
  { name: "Romania", x: 572, y: 127 },
  { name: "Turkey", x: 591, y: 139 },
  { name: "Israel", x: 598, y: 162 },
  { name: "India", x: 714, y: 171 },
  { name: "China", x: 823, y: 139 },
  { name: "South Africa", x: 577, y: 326 },
  { name: "Australia", x: 914, y: 348 },
];

export function WorldMap({
  className,
  pins,
  onPinClick,
}: {
  className?: string;
  pins?: MapPin[];
  onPinClick?: (pin: MapPin) => void;
}) {
  const usePins = pins !== undefined;

  return (
    <div className={className}>
      <svg viewBox="0 0 1000 500" className="h-full w-full">
        <defs>
          <linearGradient id="arc-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.1" />
            <stop offset="50%" stopColor="var(--primary-glow)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.1" />
          </linearGradient>
          <radialGradient id="dot-glow">
            <stop offset="0%" stopColor="var(--primary-glow)" stopOpacity="0.7" />
            <stop offset="100%" stopColor="var(--primary-glow)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: 25 }).map((_, row) =>
          Array.from({ length: 50 }).map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={col * 20 + 10}
              cy={row * 20 + 10}
              r="0.6"
              fill="currentColor"
              className="text-foreground/10"
            />
          )),
        )}
        <path
          d={WORLD_LAND_PATH}
          fill="currentColor"
          className="text-foreground/[0.10]"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeOpacity="0.25"
        />

        {!usePins &&
          DECORATIVE_COUNTRIES.map((c, i) => {
            const hub = DECORATIVE_COUNTRIES[0];
            if (i === 0) return null;
            const dx = c.x - hub.x;
            const dy = c.y - hub.y;
            const dr = Math.sqrt(dx * dx + dy * dy) * 1.4;
            return (
              <motion.path
                key={c.name}
                d={`M ${hub.x} ${hub.y} A ${dr} ${dr} 0 0 1 ${c.x} ${c.y}`}
                fill="none"
                stroke="url(#arc-grad)"
                strokeWidth="1.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 2, delay: i * 0.15, ease: "easeInOut" }}
              />
            );
          })}

        {!usePins &&
          DECORATIVE_COUNTRIES.map((c, i) => (
            <motion.g
              key={c.name}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.08, type: "spring", stiffness: 200 }}
            >
              <circle cx={c.x} cy={c.y} r="14" fill="url(#dot-glow)" />
              <circle cx={c.x} cy={c.y} r="3" fill="var(--primary-glow)" />
            </motion.g>
          ))}

        {usePins &&
          pins!.map((p, i) => {
            const { x, y } = projectLatLon(p.lat, p.lon);
            return (
              <motion.g
                key={p.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: Math.min(i * 0.02, 0.6), type: "spring", stiffness: 200 }}
                onClick={() => onPinClick?.(p)}
                style={{ cursor: onPinClick ? "pointer" : "default" }}
              >
                <circle cx={x} cy={y} r="10" fill="url(#dot-glow)" />
                <circle cx={x} cy={y} r="3.5" fill="var(--primary-glow)" />
                <title>{`${p.label}${p.sub ? " — " + p.sub : ""}`}</title>
              </motion.g>
            );
          })}
      </svg>
    </div>
  );
}
