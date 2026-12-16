/**
 * One browser, several accounts: the games' saves in localStorage belong to one account at a time. When another
 * account signs in, the saves of the one before are moved aside under its id and come back when it signs in again,
 * so nobody sees or uploads someone else's progress and play that was not synced yet is not lost.
 *
 * Pages that were open before the switch still hold the previous player's progress in memory. They must not write it
 * back: they count as stale until they reload. The standalone games have the same check in public/shared/gshell.js.
 */

/** When the saves last changed hands. Also read by public/shared/gshell.js. */
const SWITCHED_KEY = "oolo.switched.v1";
const keptKey = (owner: string, key: string) => `oolo.kept.${owner}.${key}`;

function lastSwitch(): string | null {
  try {
    return localStorage.getItem(SWITCHED_KEY);
  } catch {
    return null;
  }
}
const atLoad = typeof window === "undefined" ? null : lastSwitch();

/** The saves went to another account after this page loaded: it must not write or upload anything any more. */
export const pageIsStale = () => typeof window !== "undefined" && lastSwitch() !== atLoad;

/** Writes a game save, unless it would put the previous account's progress into the current one's. */
export function writeSave(key: string, value: string) {
  if (pageIsStale()) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage full or unavailable */
  }
}

/** Moves the given saves of `from` aside and puts back those `to` left here earlier. Makes this page stale. */
export function swapSaves(from: string, to: string, keys: string[]) {
  const move = (a: string, b: string) => {
    const value = localStorage.getItem(a);
    if (value === null) return;
    // Removed first: both copies may not fit. A save must never stay where the other account finds it.
    localStorage.removeItem(a);
    try {
      localStorage.setItem(b, value);
    } catch {
      /* storage full */
    }
  };
  localStorage.setItem(SWITCHED_KEY, String(Date.now()));
  for (const key of keys) move(key, keptKey(from, key));
  for (const key of keys) move(keptKey(to, key), key);
}

/** Reloads this page when the saves change hands in another tab, or did while this page was frozen in the back/forward cache. */
export function reloadWhenStale() {
  const check = () => {
    if (pageIsStale()) location.reload();
  };
  addEventListener("storage", check);
  addEventListener("pageshow", check);
}
