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
  count?: number;
};

type Cluster = {
  ids: string[];
  x: number;
  y: number;
  count: number;
  labels: string[];
};

function radiusFor(count: number) {
  return Math.min(11, 3 + Math.sqrt(Math.max(0, count - 1)) * 2.2);
}

// Merge pins whose circles touch, growing the merged circle with the team count.
function clusterPins(pins: MapPin[]): Cluster[] {
  let clusters: Cluster[] = pins.map((p) => {
    const { x, y } = projectLatLon(p.lat, p.lon);
    return { ids: [p.id], x, y, count: p.count ?? 1, labels: [p.label] };
  });

  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const a = clusters[i];
        const b = clusters[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d <= radiusFor(a.count) + radiusFor(b.count)) {
          const total = a.count + b.count;
          const next: Cluster = {
            ids: [...a.ids, ...b.ids],
            x: (a.x * a.count + b.x * b.count) / total,
            y: (a.y * a.count + b.y * b.count) / total,
            count: total,
            labels: [...a.labels, ...b.labels],
          };
          clusters = clusters.filter((_, k) => k !== i && k !== j).concat(next);
          merged = true;
          break outer;
        }
      }
    }
  }

  return clusters;
}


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
  onSelect,
}: {
  className?: string;
  pins?: MapPin[];
  onPinClick?: (pin: MapPin) => void;
  onSelect?: (pinIds: string[]) => void;
}) {
  const usePins = pins !== undefined;
  const clusters = usePins ? clusterPins(pins!) : [];
  const clickable = Boolean(onSelect || onPinClick);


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
          clusters.map((c) => {
            const r = radiusFor(c.count);
            const title =
              c.count === 1
                ? c.labels[0]
                : `${c.count} teams — ${c.labels.slice(0, 4).join("; ")}${c.labels.length > 4 ? "…" : ""}`;
            return (
              <g
                key={c.ids.join("|")}
                onClick={() => {
                  if (onSelect) onSelect(c.ids);
                  else if (onPinClick) {
                    const p = pins!.find((pin) => pin.id === c.ids[0]);
                    if (p) onPinClick(p);
                  }
                }}
                style={{ cursor: clickable ? "pointer" : "default" }}
              >
                <circle cx={c.x} cy={c.y} r={r + 4} fill="transparent" />
                <circle cx={c.x} cy={c.y} r={r} fill="var(--k-signal)" />
                {c.count > 1 && (
                  <text
                    x={c.x}
                    y={c.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={Math.max(5, r * 1.05)}
                    fontWeight="600"
                    fill="var(--k-bg)"
                    style={{ pointerEvents: "none" }}
                  >
                    {c.count}
                  </text>
                )}
                <title>{title}</title>
              </g>
            );
          })}


      </svg>
    </div>
  );
}
