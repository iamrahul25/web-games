"use client";

import * as shared from "@/lib/level-progress";

export { formatTime, unlockedUpTo, type Progress } from "@/lib/level-progress";

export const PROGRESS_KEY = "oolo.trail.progress.v1";

export const loadProgress = () => shared.loadProgress(PROGRESS_KEY);
export const saveResult = (p: shared.Progress, levelId: number, stars: number, ms: number) => shared.saveResult(PROGRESS_KEY, p, levelId, stars, ms);

/** Target times: 3 stars under par3, 2 stars under par2. A hint caps the result at 1 star. */
export function parTimes(cells: number) {
  return { par3: cells * 1500, par2: cells * 4000 };
}

export function starsFor(cells: number, ms: number, usedHint: boolean): number {
  if (usedHint) return 1;
  const { par3, par2 } = parTimes(cells);
  return ms <= par3 ? 3 : ms <= par2 ? 2 : 1;
}
