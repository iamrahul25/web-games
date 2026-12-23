/**
 * Which rows of the home page the player has collapsed. All are open until they collapse one, and their choice is kept
 * on this device.
 */
const KEY = "oolo:home-collapsed";
const listeners = new Set<() => void>();
/** The ids with commas between them. Kept here too, so it also works where storage is blocked. */
let current: string | null = null;

export function readCollapsed(): string {
  if (current === null) {
    try {
      current = localStorage.getItem(KEY) ?? "";
    } catch {
      current = "";
    }
  }
  return current;
}

export function setCollapsed(ids: Iterable<string>) {
  current = [...ids].join(",");
  try {
    if (current) localStorage.setItem(KEY, current);
    else localStorage.removeItem(KEY);
  } catch {}
  for (const l of listeners) l();
}

export function onCollapsedChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
