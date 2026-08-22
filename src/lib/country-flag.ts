// Minimal country name → ISO-2 → flag emoji helper.
const NAME_TO_ISO: Record<string, string> = {
  "united states": "US", "usa": "US", "us": "US",
  "united kingdom": "GB", "uk": "GB", "great britain": "GB", "england": "GB",
  "canada": "CA", "mexico": "MX", "brazil": "BR", "argentina": "AR", "chile": "CL",
  "colombia": "CO", "peru": "PE", "france": "FR", "germany": "DE", "spain": "ES",
  "italy": "IT", "netherlands": "NL", "belgium": "BE", "sweden": "SE",
  "norway": "NO", "denmark": "DK", "finland": "FI", "poland": "PL",
  "romania": "RO", "turkey": "TR", "russia": "RU", "ukraine": "UA",
  "israel": "IL", "saudi arabia": "SA", "uae": "AE", "united arab emirates": "AE",
  "india": "IN", "china": "CN", "japan": "JP", "south korea": "KR", "korea": "KR",
  "singapore": "SG", "malaysia": "MY", "indonesia": "ID", "philippines": "PH",
  "vietnam": "VN", "thailand": "TH", "australia": "AU", "new zealand": "NZ",
  "south africa": "ZA", "egypt": "EG", "morocco": "MA", "nigeria": "NG",
  "kenya": "KE", "ghana": "GH", "ireland": "IE", "portugal": "PT",
  "switzerland": "CH", "austria": "AT", "czech republic": "CZ", "czechia": "CZ",
  "greece": "GR", "hungary": "HU", "pakistan": "PK", "bangladesh": "BD",
  "taiwan": "TW", "hong kong": "HK",
  "venezuela": "VE",
  "kazakhstan": "KZ",
  "moldova": "MD", "republic of moldova": "MD",
  "libya": "LY",
  "lebanon": "LB", "qatar": "QA", "estonia": "EE", "iceland": "IS",
  "slovakia": "SK", "belgium": "BE", "chile": "CL", "peru": "PE",
  "korea, south": "KR", "south korea ": "KR",
};

export function countryToFlag(name: string): string {
  if (!name) return "🌐";
  const iso = NAME_TO_ISO[name.trim().toLowerCase()];
  if (!iso) return "🌐";
  return iso
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}

export function countryToIso(name: string): string | null {
  return NAME_TO_ISO[name?.trim().toLowerCase()] ?? null;
}
