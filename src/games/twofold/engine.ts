/**
 * Twofold rules: tiles sit on a grid. Drag a tile onto an orthogonal neighbour with the same
 * value: the two merge into one tile of double value on the target square, and the source
 * square becomes empty for good. Win by leaving a single tile.
 */
export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

/** A square that is not part of the board. */
export const HOLE = -1;

export interface Level {
  id: number;
  name: string;
  difficulty: Difficulty;
  w: number;
  h: number;
  /** Row-major; tile value, 0 for empty, -1 for a hole. */
  cells: number[];
  /** One known solution, as [from, to] merges. */
  solution: [number, number][];
}

export function isAdjacent(a: number, b: number, w: number): boolean {
  return (Math.abs(a - b) === 1 && Math.floor(a / w) === Math.floor(b / w)) || Math.abs(a - b) === w;
}

export function neighbours(i: number, w: number, h: number): number[] {
  const out: number[] = [];
  const x = i % w;
  const y = Math.floor(i / w);
  if (y > 0) out.push(i - w);
  if (x < w - 1) out.push(i + 1);
  if (y < h - 1) out.push(i + w);
  if (x > 0) out.push(i - 1);
  return out;
}

export function canMerge(cells: number[], w: number, from: number, to: number): boolean {
  return from !== to && cells[from] > 0 && cells[from] === cells[to] && isAdjacent(from, to, w);
}

export function merge(cells: number[], from: number, to: number): number[] {
  const next = cells.slice();
  next[to] = cells[to] * 2;
  next[from] = 0;
  return next;
}

export function tileCount(cells: number[]): number {
  let n = 0;
  for (const v of cells) if (v > 0) n++;
  return n;
}

/** Every legal merge, both directions. */
export function listMoves(cells: number[], w: number, h: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] <= 0) continue;
    for (const j of neighbours(i, w, h)) if (cells[j] === cells[i]) out.push([i, j]);
  }
  return out;
}

/**
 * Cheap proof that a position can no longer be won:
 * - tiles never move into empty squares, so they must all stay in one connected group;
 * - values only grow, so each tile needs a neighbour no bigger than itself to ever merge.
 */
export function isDead(cells: number[], w: number, h: number): boolean {
  let first = -1;
  let count = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] > 0) {
      count++;
      if (first < 0) first = i;
    }
  }
  if (count <= 1) return false;
  for (let i = 0; i < cells.length; i++) {
    const v = cells[i];
    if (v <= 0) continue;
    let ok = false;
    for (const j of neighbours(i, w, h)) if (cells[j] > 0 && cells[j] <= v) ok = true;
    if (!ok) return true;
  }
  const seen = new Uint8Array(cells.length);
  const stack = [first];
  seen[first] = 1;
  let reached = 0;
  while (stack.length) {
    const i = stack.pop()!;
    reached++;
    for (const j of neighbours(i, w, h))
      if (!seen[j] && cells[j] > 0) {
        seen[j] = 1;
        stack.push(j);
      }
  }
  return reached !== count;
}

/**
 * Depth-first search for a winning sequence. Returns the moves, null when proven unwinnable,
 * or "unknown" if it gave up after `cap` positions.
 */
export function solve(cells: number[], w: number, h: number, cap = 250_000): [number, number][] | null | "unknown" {
  const dead = new Set<string>();
  let nodes = 0;
  const moves: [number, number][] = [];
  const rec = (c: number[]): boolean | "cap" => {
    if (tileCount(c) === 1) return true;
    if (isDead(c, w, h)) return false;
    const key = c.join(",");
    if (dead.has(key)) return false;
    if (++nodes > cap) return "cap";
    // Try merging the smallest values first: they have the fewest partners.
    const opts = listMoves(c, w, h).sort((a, b) => c[a[0]] - c[b[0]]);
    for (const m of opts) {
      moves.push(m);
      const r = rec(merge(c, m[0], m[1]));
      if (r === true) return true;
      if (r === "cap") return "cap";
      moves.pop();
    }
    dead.add(key);
    return false;
  };
  const r = rec(cells);
  if (r === "cap") return "unknown";
  return r ? moves.slice() : null;
}
