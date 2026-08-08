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
        {Array.from({ length: 25 }).map((_, row) =>
          Array.from({ length: 50 }).map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={col * 20 + 10}
              cy={row * 20 + 10}
              r="0.6"
              fill="currentColor"
              style={{ color: "var(--k-rule)" }}
            />
          )),
        )}
        <path
          d={WORLD_LAND_PATH}
          fill="currentColor"
          style={{ color: "var(--k-rule)" }}
          stroke="currentColor"
          strokeWidth="0.5"
          strokeOpacity="0.6"
        />

        {!usePins &&
          DECORATIVE_COUNTRIES.map((c, i) => {
            const hub = DECORATIVE_COUNTRIES[0];
            if (i === 0) return null;
            const dx = c.x - hub.x;
            const dy = c.y - hub.y;
            const dr = Math.sqrt(dx * dx + dy * dy) * 1.4;
            return (
              <path
                key={c.name}
                d={`M ${hub.x} ${hub.y} A ${dr} ${dr} 0 0 1 ${c.x} ${c.y}`}
                fill="none"
                stroke="var(--k-rule-strong)"
                strokeWidth="1"
              />
            );
          })}

        {!usePins &&
          DECORATIVE_COUNTRIES.map((c) => (
            <circle key={c.name} cx={c.x} cy={c.y} r="3" fill="var(--k-signal)" />
          ))}

        {usePins &&
          pins!.map((p) => {
            const { x, y } = projectLatLon(p.lat, p.lon);
            return (
              <g
                key={p.id}
                onClick={() => onPinClick?.(p)}
                style={{ cursor: onPinClick ? "pointer" : "default" }}
              >
                <circle cx={x} cy={y} r="7" fill="transparent" />
                <circle cx={x} cy={y} r="3" fill="var(--k-signal)" />
                <title>{`${p.label}${p.sub ? " — " + p.sub : ""}`}</title>
              </g>
            );
          })}

      </svg>
    </div>
  );
}
