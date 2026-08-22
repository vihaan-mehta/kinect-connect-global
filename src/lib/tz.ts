// Wall-clock <-> UTC conversion for a specific IANA time zone.
// Server code runs in UTC, so `new Date("2026-08-22T21:00")` must never be
// used to interpret a host team's local time.

export function tzOffsetMs(date: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(date);
    const p: Record<string, string> = {};
    for (const part of parts) p[part.type] = part.value;
    const hour = p.hour === "24" ? "0" : p.hour;
    const asUTC = Date.UTC(
      Number(p.year),
      Number(p.month) - 1,
      Number(p.day),
      Number(hour),
      Number(p.minute),
      Number(p.second),
    );
    return asUTC - date.getTime();
  } catch {
    return 0;
  }
}

/** "2026-08-22T21:00" + "America/New_York" -> UTC ISO string */
export function zonedToUtcISO(local: string, timeZone?: string | null): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(local.trim());
  if (!m || !timeZone) return new Date(local).toISOString();
  const [, y, mo, d, h, mi] = m;
  const guess = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
  let ms = guess - tzOffsetMs(new Date(guess), timeZone);
  const off2 = tzOffsetMs(new Date(ms), timeZone);
  ms = guess - off2;
  return new Date(ms).toISOString();
}

/** UTC ISO -> "YYYY-MM-DDTHH:mm" wall clock in the given zone (for datetime-local inputs) */
export function utcToZonedInputValue(iso: string, timeZone?: string | null): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  if (!timeZone) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  const shifted = new Date(date.getTime() + tzOffsetMs(date, timeZone));
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`;
}
