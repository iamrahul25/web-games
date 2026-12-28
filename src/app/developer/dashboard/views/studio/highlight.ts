/**
 * Finds the best part of a take. While it plays, the autopilot marks what happens (a goal, a flip, a close call), each with
 * a weight. The clip is put where the marks inside it weigh the most.
 */
export interface Mark {
  /** Seconds from the start of the take. */
  t: number;
  label: string;
  weight: number;
}

/** Seconds of play wanted before a mark, and after it. */
const BEFORE = 1.2;
const AFTER = 1.2;
const STEP = 0.1;

const round = (n: number) => Math.round(n * 10) / 10;

export function weightIn(marks: Mark[], from: number, to: number) {
  return marks.reduce((sum, m) => (m.t >= from + BEFORE && m.t <= to - AFTER ? sum + m.weight : sum), 0);
}

/** Where a clip of `length` seconds should start and end in a take of `duration` seconds. */
export function bestPart(marks: Mark[], duration: number, length: number): { from: number; to: number } {
  const len = Math.min(length, duration);
  const last = Math.max(0, duration - len);
  let best = { from: 0, score: -1 };
  for (let from = 0; from <= last + 1e-6; from += STEP) {
    const to = from + len;
    const inside = marks.filter((m) => m.t >= from + BEFORE && m.t <= to - AFTER);
    const top = inside.reduce<Mark | null>((a, m) => (!a || m.weight >= a.weight ? m : a), null);
    // Equal parts: the one that ends soon after its biggest moment, so the clip stops on the high.
    const score = inside.reduce((s, m) => s + m.weight, 0) + (top ? 0.4 * (1 - (to - AFTER - top.t) / len) : 0);
    if (score > best.score + 1e-6) best = { from, score };
  }
  return { from: round(best.from), to: round(best.from + len) };
}

/** How good a take is, to put the best one first: what its best `length` seconds weigh. */
export function takeScore(marks: Mark[], duration: number, length = 12) {
  const { from, to } = bestPart(marks, duration, length);
  return weightIn(marks, from, to);
}
