import { motion } from "framer-motion";
import { WORLD_LAND_PATH } from "@/lib/world-path";

// Equirectangular projection, viewBox 0 0 1000 500.
// x = 500 + lon * 2.7778 ; y = 250 - lat * 2.7778
const COUNTRIES = [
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

const HUB = 0;

export function WorldMap({ className }: { className?: string }) {
  const hub = COUNTRIES[HUB];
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
        {/* faint dot grid */}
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
        {/* real-world continent outlines (Natural Earth 110m) */}
        <path
          d={WORLD_LAND_PATH}
          fill="currentColor"
          className="text-foreground/[0.10]"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeOpacity="0.25"
        />
        {COUNTRIES.map((c, i) => {
          if (i === HUB) return null;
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
        {COUNTRIES.map((c, i) => (
          <motion.g
            key={c.name}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.08, type: "spring", stiffness: 200 }}
          >
            <circle cx={c.x} cy={c.y} r="14" fill="url(#dot-glow)">
              <animate
                attributeName="r"
                values="10;18;10"
                dur="3s"
                repeatCount="indefinite"
                begin={`${i * 0.2}s`}
              />
            </circle>
            <circle cx={c.x} cy={c.y} r="3" fill="var(--primary-glow)" />
            <circle cx={c.x} cy={c.y} r="5" fill="none" stroke="var(--primary-glow)" strokeWidth="1" opacity="0.6" />
          </motion.g>
        ))}
      </svg>
    </div>
  );
}