// Number and date formats for the analytics dashboard. Days are UTC strings like "2026-12-12".

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat("en");

/** 1,284 under ten thousand, 12.9K above. */
export function num(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  return Math.abs(n) < 10_000 ? whole.format(Math.round(n)) : compact.format(n);
}

export function dec(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  return n.toFixed(digits);
}

/** 0.4567 → "46%", small shares keep a decimal ("4.5%"). */
export function pct(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "–";
  const v = n * 100;
  return `${v < 10 && v > 0 ? v.toFixed(1) : Math.round(v)}%`;
}

/** Minutes → "42s", "4.2 min", "1h 05m". */
export function minutes(m: number | null | undefined): string {
  if (m === null || m === undefined || !Number.isFinite(m)) return "–";
  if (m < 1) return `${Math.round(m * 60)}s`;
  if (m < 60) return `${m < 10 ? m.toFixed(1) : Math.round(m)} min`;
  const h = Math.floor(m / 60);
  return `${h}h ${String(Math.round(m - h * 60)).padStart(2, "0")}m`;
}

/** Milliseconds → "8s", "1m 05s", "1h 02m". */
export function duration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return "–";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

const dayFmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const weekdayFmt = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

/** "2026-12-12" → "Dec 12". */
export const day = (d: string) => dayFmt.format(new Date(`${d}T00:00:00Z`));
/** "2026-12-12" → "Sat, Dec 12". */
export const longDay = (d: string) => weekdayFmt.format(new Date(`${d}T00:00:00Z`));

const timeFmt = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });
export const clock = (t: string | number | Date) => timeFmt.format(new Date(t));

/** "just now", "4 min ago", "3 h ago", "2 days ago". */
export function ago(t: string | number | Date | null | undefined): string {
  if (!t) return "–";
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 45) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

export function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

/** Change from `before` to `now` as a share, or null when there is nothing to compare. */
export function change(now: number | null | undefined, before: number | null | undefined): number | null {
  if (now === null || now === undefined || before === null || before === undefined || !Number.isFinite(now) || !Number.isFinite(before)) return null;
  if (before === 0) return now === 0 ? 0 : null;
  return (now - before) / Math.abs(before);
}

/** A guest by the start of their browser id, which the Players search also finds: "Guest 3f9a1c". */
export const guestName = (id: string) => `Guest ${id.replace(/^[a-z]+-/, "").slice(0, 6)}`;
