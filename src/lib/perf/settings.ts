/**
 * Performance monitor settings: a per-browser switch set on /developer (Performance). When on, every page of this
 * tab shows a floating panel with frame rate, main-thread load, memory, network and graphics details.
 */
export type PerfCorner = "tl" | "tr" | "bl" | "br";
export type PerfWindow = 60 | 300 | 900;

export interface PerfSettings {
  on: boolean;
  /** Corner the panel sits in. Dragging the panel snaps it to the nearest corner. */
  corner: PerfCorner;
  /** Seconds of history the graphs show. */
  windowSec: PerfWindow;
  /** Count canvas draw calls (wraps the canvas drawing functions while the monitor is on). */
  drawCalls: boolean;
  /** Show the panel only on game pages (it still records everywhere). */
  gamesOnly: boolean;
  /** Panel opened up (graphs and details) or folded to one line. */
  expanded: boolean;
}

const KEY = "oolo.dev.perf";
/** Fired on window when the settings change in this tab. Other tabs get the storage event. */
export const PERF_EVENT = "oolo:perf-settings";

export const PERF_DEFAULTS: PerfSettings = { on: false, corner: "tr", windowSec: 60, drawCalls: true, gamesOnly: false, expanded: true };

export function loadPerfSettings(): PerfSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...PERF_DEFAULTS };
    const v = JSON.parse(raw) as Partial<PerfSettings>;
    return {
      on: v.on === true,
      corner: v.corner === "tl" || v.corner === "bl" || v.corner === "br" ? v.corner : "tr",
      windowSec: v.windowSec === 300 || v.windowSec === 900 ? v.windowSec : 60,
      drawCalls: v.drawCalls !== false,
      gamesOnly: v.gamesOnly === true,
      expanded: v.expanded !== false,
    };
  } catch {
    return { ...PERF_DEFAULTS };
  }
}

export function savePerfSettings(patch: Partial<PerfSettings>): PerfSettings {
  const next = { ...loadPerfSettings(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(PERF_EVENT, { detail: next }));
  return next;
}

/** True when `key` (from a storage event) is the settings key. */
export const isPerfKey = (key: string | null) => key === KEY;

/** The game a path belongs to: /game/water-sort/play → "water-sort". Other pages → null. */
export const gameOfPath = (path: string) => path.match(/^\/game\/([a-z0-9-]+)\/play/)?.[1] ?? null;
