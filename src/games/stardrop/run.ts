import { TIERS, World, type WorldSave } from "./physics";

/**
 * The run being played, kept while the tab is in the background: a phone short of memory closes the page of an app the
 * player switched away from and loads it again when they come back. In sessionStorage, so it belongs to this tab alone
 * and never reaches the account.
 */
const KEY = "oolo.stardrop.run";

export interface Run {
  world: WorldSave;
  cur: number;
  next: number;
  used: number;
  hammers: number;
  swaps: number;
}

export function keepRun(run: Run) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(run));
  } catch {
    /* no storage: the run just isn't kept */
  }
}

export function forgetRun() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* no storage */
  }
}

/** The run this tab was playing when its page was closed, or null. */
export function keptRun(width: number): (Omit<Run, "world"> & { world: World }) | null {
  try {
    const run = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Run | null;
    if (!run || !TIERS[run.cur] || !TIERS[run.next]) return null;
    return { ...run, world: World.load(width, run.world) };
  } catch {
    return null;
  }
}
