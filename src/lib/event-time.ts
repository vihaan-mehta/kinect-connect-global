// Event times are always displayed in the host team's time zone so every
// visitor sees the same wall-clock time the host submitted.

function fmt(date: Date, timeZone: string | undefined, opts: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat("en-US", { ...opts, timeZone }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", opts).format(date);
  }
}

export function formatEventDate(event_date: string, timezone?: string | null) {
  return fmt(new Date(event_date), timezone ?? undefined, { month: "short", day: "numeric" });
}

/** e.g. "9:00 – 10:00 PM EST" or "9:00 PM EST" */
export function formatEventTimeRange(
  event_date: string,
  end_date?: string | null,
  timezone?: string | null,
) {
  const tz = timezone ?? undefined;
  const start = new Date(event_date);
  const zoneLabel = fmt(start, tz, { timeZoneName: "short", hour: "numeric" })
    .split(" ")
    .slice(-1)[0];

  const startFull = fmt(start, tz, { hour: "numeric", minute: "2-digit" });
  if (!end_date) return `${startFull} ${zoneLabel}`;

  const end = new Date(end_date);
  const endFull = fmt(end, tz, { hour: "numeric", minute: "2-digit" });
  const startMeridiem = startFull.slice(-2);
  const endMeridiem = endFull.slice(-2);
  const startShort = startMeridiem === endMeridiem ? startFull.slice(0, -3) : startFull;
  return `${startShort} – ${endFull} ${zoneLabel}`;
}

export function localTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

/** Value for an <input type="datetime-local"> from an ISO string, in local time. */
export function toLocalInputValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
