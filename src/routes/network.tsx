import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { WorldMap, type MapPin as Pin } from "@/components/world-map";
import { getNetwork } from "@/lib/applications.functions";
import { countryToFlag } from "@/lib/country-flag";
import { useNetworkRealtime } from "@/hooks/use-network-realtime";
import s from "./network.module.css";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Our Network — Kinect" },
      {
        name: "description",
        content:
          "Browse the global directory of FIRST Tech Challenge teams in the Kinect network and discover collaborators near you.",
      },
      { property: "og:title", content: "Our Network — Kinect" },
      {
        property: "og:description",
        content:
          "Browse the global directory of FIRST Tech Challenge teams in the Kinect network and discover collaborators near you.",
      },
      { property: "og:url", content: "https://kinect-global.com/network" },
    ],
    links: [{ rel: "canonical", href: "https://kinect-global.com/network" }],
  }),
  component: NetworkPage,
  errorComponent: ({ error }) => (
    <section className="k-band">
      <p className="k-shell k-text">{error.message}</p>
    </section>
  ),
  notFoundComponent: () => (
    <section className="k-band">
      <p className="k-shell k-text">No teams found.</p>
    </section>
  ),
});

function NetworkPage() {
  useNetworkRealtime();
  const fetchNetwork = useServerFn(getNetwork);

  const { data: teams = [], isLoading } = useQuery({
    queryKey: ["network"],
    queryFn: () => fetchNetwork(),
  });

  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [region, setRegion] = useState("all");
  const [expertise, setExpertise] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const countries = useMemo(() => Array.from(new Set(teams.map((t) => t.country))).sort(), [teams]);
  const regions = useMemo(
    () => Array.from(new Set(teams.map((t) => t.ftc_region).filter(Boolean) as string[])).sort(),
    [teams],
  );
  const expertiseList = useMemo(() => Array.from(new Set(teams.flatMap((t) => t.expertise ?? []))).sort(), [teams]);

  const filtered = teams.filter((t) => {
    const matchesQ =
      !q ||
      t.team_name.toLowerCase().includes(q.toLowerCase()) ||
      t.team_number.includes(q) ||
      (t.city ?? "").toLowerCase().includes(q.toLowerCase());
    const matchesC = country === "all" || t.country === country;
    const matchesR = region === "all" || t.ftc_region === region;
    const matchesE = expertise === "all" || (t.expertise ?? []).includes(expertise);
    return matchesQ && matchesC && matchesR && matchesE;
  });

  const teamsWithCoords = filtered.filter((t) => t.latitude != null && t.longitude != null);
  const coordKey = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const groups = new Map<string, typeof teamsWithCoords>();
  for (const t of teamsWithCoords) {
    const k = coordKey(t.latitude!, t.longitude!);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(t);
  }
  const pins: Pin[] = Array.from(groups.entries()).map(([k, ts]) => {
    const first = ts[0];
    return {
      id: k,
      lat: first.latitude!,
      lon: first.longitude!,
      label: ts.length === 1 ? `#${first.team_number} ${first.team_name}` : `${ts.length} teams here`,
      sub: [first.city, first.country].filter(Boolean).join(", "),
      count: ts.length,
    };
  });

  const selectedTeams = teams.filter((t) => selectedIds.includes(t.id));

  return (
    <>
      <section className={s.head}>
        <div className={`k-shell ${s.headGrid}`}>
          <div>
            <span className="k-eyebrow">Directory</span>
            <h1 className={s.title}>Every team in the Kinect network.</h1>
          </div>
          <p className={s.intro}>
            Search by team, city, region, or what a team can help with. Team pages list contact details the team
            chose to publish.
          </p>
        </div>
      </section>

      <div className={s.controls}>
        <div className="k-shell">
          <div className={s.controlRow}>
            <div className={s.search}>
              <Search size={15} />
              <input
                className="k-field"
                placeholder="Search team, number, or city"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search teams"
              />
            </div>
            <select className="k-field" value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Country">
              <option value="all">All countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select className="k-field" value={region} onChange={(e) => setRegion(e.target.value)} aria-label="FTC region">
              <option value="all">All regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              className="k-field"
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              aria-label="Expertise"
            >
              <option value="all">All expertise</option>
              {expertiseList.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
          <div className={s.count}>
            {isLoading ? "Loading" : `${filtered.length} of ${teams.length} teams`}
          </div>
        </div>
      </div>

      <section className={s.index}>
        <div className="k-shell">
          {isLoading ? (
            <p className={s.empty}>Loading teams…</p>
          ) : filtered.length === 0 ? (
            <p className={s.empty}>
              {teams.length === 0
                ? "No teams have registered yet. Yours can be the first."
                : "No teams match those filters."}
            </p>
          ) : (
            <div className={s.rows}>
              {filtered.map((t) => (
                <Link
                  key={t.id}
                  to="/teams/$teamNumber"
                  params={{ teamNumber: t.team_number }}
                  onMouseEnter={() => setSelectedIds([t.id])}
                  className={s.row}
                >
                  <span className={s.num}>#{t.team_number}</span>
                  <div>
                    <h2 className={s.name}>{t.team_name}</h2>
                    <p className={s.place}>
                      <span aria-hidden="true">{countryToFlag(t.country)}</span>{" "}
                      {[t.city, t.country].filter(Boolean).join(", ")}
                      {t.ftc_region ? ` · ${t.ftc_region}` : ""}
                    </p>
                  </div>
                  {t.expertise && t.expertise.length > 0 && (
                    <div className={s.tags}>
                      {t.expertise.map((tag) => (
                        <span key={tag} className="k-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={s.mapBand}>
        <div className="k-shell">
          <span className="k-eyebrow">Geography</span>
          <h2 className="k-h2" style={{ marginTop: "var(--k-3)" }}>
            Where the network is. Select a marker to see the teams there.
          </h2>

          <div className={s.mapLayout}>
            <div>
              <WorldMap
                className="w-full"
                pins={pins}
                onSelect={(ids) => setSelectedIds(ids.flatMap((k) => (groups.get(k) ?? []).map((t) => t.id)))}
              />
              <p className={s.mapCaption}>
                {teamsWithCoords.length} team{teamsWithCoords.length === 1 ? "" : "s"} mapped ·{" "}
                {countries.length} {countries.length === 1 ? "country" : "countries"}
              </p>
            </div>

            {selectedTeams.length > 0 && (
              <div className={s.selected}>
                <div className={s.selectedHead}>
                  <span className="k-eyebrow">
                    {selectedTeams.length} team{selectedTeams.length === 1 ? "" : "s"} here
                  </span>
                  <button type="button" className={s.closeBtn} onClick={() => setSelectedIds([])}>
                    Clear
                  </button>
                </div>
                <div className={s.selectedList}>
                  {selectedTeams.map((t) => (
                    <Link
                      key={t.id}
                      to="/teams/$teamNumber"
                      params={{ teamNumber: t.team_number }}
                      className={s.selectedItem}
                    >
                      <span className={s.num}>#{t.team_number}</span>
                      <h3 className={s.name}>{t.team_name}</h3>
                      <p className={s.place}>
                        {[t.city, t.country].filter(Boolean).join(", ")}
                        {t.ftc_region ? ` · ${t.ftc_region}` : ""}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
