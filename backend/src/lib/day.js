/** "2026-12-12": the UTC day a time falls on. All stats are kept per UTC day. */
export const dayOf = (time) => new Date(time).toISOString().slice(0, 10);

export function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return dayOf(d);
}
