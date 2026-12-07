/**
 * Parcel rules: split the whole grid into rectangles. Each rectangle holds exactly one clue.
 * A clue says the rectangle's shape (square, tall, wide, or any) and, when it shows a number,
 * its area in squares.
 */
export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";
export type Shape = "square" | "tall" | "wide" | "any";

export interface Clue {
  cell: number;
  shape: Shape;
  size?: number;
}

/** [x, y, w, h] in squares. */
export type Rect = [number, number, number, number];

export interface Level {
  id: number;
  name: string;
  difficulty: Difficulty;
  w: number;
  h: number;
  clues: Clue[];
  /** solution[k] is the rectangle for clue k. */
  solution: Rect[];
}

export function shapeOf(r: Rect): Exclude<Shape, "any"> {
  return r[2] === r[3] ? "square" : r[3] > r[2] ? "tall" : "wide";
}

export function contains(r: Rect, cell: number, w: number): boolean {
  const x = cell % w;
  const y = Math.floor(cell / w);
  return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
}

/** Does this rectangle satisfy the clue's shape and size? */
export function fits(clue: Clue, r: Rect): boolean {
  if (clue.size !== undefined && r[2] * r[3] !== clue.size) return false;
  return clue.shape === "any" || clue.shape === shapeOf(r);
}

/** Index of the only clue inside r, -1 if none, -2 if more than one. */
export function clueInside(level: Level, r: Rect): number {
  let found = -1;
  for (let k = 0; k < level.clues.length; k++) {
    if (contains(r, level.clues[k].cell, level.w)) {
      if (found >= 0) return -2;
      found = k;
    }
  }
  return found;
}

/** Every rectangle that could belong to clue k on its own. */
export function candidates(level: Level, k: number, maxArea = 16): Rect[] {
  const { w, h, clues } = level;
  const c = clues[k];
  const cx = c.cell % w;
  const cy = Math.floor(c.cell / w);
  const out: Rect[] = [];
  for (let x0 = 0; x0 <= cx; x0++)
    for (let y0 = 0; y0 <= cy; y0++)
      for (let x1 = cx; x1 < w; x1++)
        for (let y1 = cy; y1 < h; y1++) {
          const r: Rect = [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
          const area = r[2] * r[3];
          if (area > (c.size ?? maxArea)) continue;
          if (!fits(c, r)) continue;
          if (clueInside(level, r) !== k) continue;
          out.push(r);
        }
  return out;
}

/** Count solutions (stops at `limit`). Returns the count and the first solution found. */
export function solve(level: Level, limit = 2, maxArea = 16): { count: number; first: Rect[] | null; nodes: number } {
  const { w, h, clues } = level;
  const N = w * h;
  const cands = clues.map((_, k) => candidates(level, k, maxArea));
  // Which (clue, candidate) pairs cover each cell.
  const byCell: [number, number][][] = Array.from({ length: N }, () => []);
  cands.forEach((list, k) =>
    list.forEach((r, j) => {
      for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) byCell[y * w + x].push([k, j]);
    }),
  );
  const covered = new Uint8Array(N);
  const used = new Uint8Array(clues.length);
  const pick: Rect[] = new Array(clues.length);
  let count = 0;
  let first: Rect[] | null = null;
  let nodes = 0;

  const free = (r: Rect) => {
    for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) if (covered[y * w + x]) return false;
    return true;
  };
  const mark = (r: Rect, v: number) => {
    for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) covered[y * w + x] = v;
  };

  const rec = (left: number) => {
    if (count >= limit) return;
    nodes++;
    if (left === 0) {
      count++;
      if (!first) first = pick.slice();
      return;
    }
    // Branch on the uncovered cell with the fewest options.
    let best = -1;
    let bestOpts: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      if (covered[i]) continue;
      const opts = byCell[i].filter(([k, j]) => !used[k] && free(cands[k][j]));
      if (opts.length === 0) return;
      if (best < 0 || opts.length < bestOpts.length) {
        best = i;
        bestOpts = opts;
        if (opts.length === 1) break;
      }
    }
    for (const [k, j] of bestOpts) {
      const r = cands[k][j];
      used[k] = 1;
      pick[k] = r;
      mark(r, 1);
      rec(left - r[2] * r[3]);
      mark(r, 0);
      used[k] = 0;
      if (count >= limit) return;
    }
  };
  rec(N);
  return { count, first, nodes };
}
