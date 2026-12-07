/**
 * Trail puzzle rules, shared by the game UI and the level scripts.
 *
 * A board is a w×h grid. Cells are numbered r * w + c. The player draws one path that
 * starts on checkpoint 1, visits every checkpoint in order, fills every cell exactly once
 * and ends on the last checkpoint. Walls sit between two neighbouring cells and block moves.
 */

export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

export interface Puzzle {
  w: number;
  h: number;
  /** Checkpoint cells in order: nums[0] is "1", the last one is where the path ends. */
  nums: number[];
  /** Blocked edges, each a pair of neighbouring cells. */
  walls: [number, number][];
}

export interface Level extends Puzzle {
  id: number;
  name: string;
  difficulty: Difficulty;
  /** The one valid path, used for hints. */
  solution: number[];
}

export const edgeKey = (a: number, b: number) => (a < b ? a * 1024 + b : b * 1024 + a);

/** Neighbour lists with walls removed. */
export function buildAdjacency(p: Puzzle): number[][] {
  const blocked = new Set(p.walls.map(([a, b]) => edgeKey(a, b)));
  const adj: number[][] = [];
  for (let r = 0; r < p.h; r++)
    for (let c = 0; c < p.w; c++) {
      const i = r * p.w + c;
      const out: number[] = [];
      if (r > 0) out.push(i - p.w);
      if (c < p.w - 1) out.push(i + 1);
      if (r < p.h - 1) out.push(i + p.w);
      if (c > 0) out.push(i - 1);
      adj.push(out.filter((j) => !blocked.has(edgeKey(i, j))));
    }
  return adj;
}

/** Cell -> checkpoint index (0-based), or -1. */
export function checkpointMap(p: Puzzle): Int16Array {
  const m = new Int16Array(p.w * p.h).fill(-1);
  p.nums.forEach((c, i) => (m[c] = i));
  return m;
}

/** Index of the last checkpoint the path has reached (-1 when empty). */
export function reachedCheckpoint(path: number[], numAt: Int16Array): number {
  for (let i = path.length - 1; i >= 0; i--) if (numAt[path[i]] >= 0) return numAt[path[i]];
  return -1;
}

export type MoveResult = { ok: true } | { ok: false; reason: "blocked" | "visited" | "order" | "finished" };

/** Can the path step from its head into `cell`? */
export function canExtend(p: Puzzle, adj: number[][], numAt: Int16Array, path: number[], cell: number): MoveResult {
  const head = path[path.length - 1];
  if (head === undefined) return numAt[cell] === 0 ? { ok: true } : { ok: false, reason: "order" };
  if (head === p.nums[p.nums.length - 1]) return { ok: false, reason: "finished" };
  if (!adj[head].includes(cell)) return { ok: false, reason: "blocked" };
  if (path.includes(cell)) return { ok: false, reason: "visited" };
  const n = numAt[cell];
  if (n >= 0 && n !== reachedCheckpoint(path, numAt) + 1) return { ok: false, reason: "order" };
  return { ok: true };
}

export function isSolved(p: Puzzle, path: number[]): boolean {
  return path.length === p.w * p.h && path[path.length - 1] === p.nums[p.nums.length - 1];
}

/**
 * Depth-first solver. Returns up to `limit` distinct solutions. `aborted` is true when
 * the node budget ran out before the search finished (treat as "not proven unique").
 */
export function solve(p: Puzzle, limit = 2, nodeBudget = 4_000_000) {
  const N = p.w * p.h;
  const adj = buildAdjacency(p);
  const numAt = checkpointMap(p);
  const end = p.nums[p.nums.length - 1];
  const visited = new Uint8Array(N);
  const path: number[] = [];
  const found: number[][] = [];
  const queue = new Int16Array(N);
  const seen = new Uint8Array(N);
  let nodes = 0;
  let aborted = false;

  // Every unvisited cell must still be reachable, and each needs enough free neighbours.
  const feasible = (head: number, remaining: number): boolean => {
    for (let u = 0; u < N; u++) {
      if (visited[u]) continue;
      let deg = 0;
      for (const v of adj[u]) if (!visited[v] || v === head) deg++;
      if (deg < (u === end ? 1 : 2)) return false;
    }
    seen.fill(0);
    let qh = 0;
    let qt = 0;
    queue[qt++] = head;
    seen[head] = 1;
    let reached = 0;
    while (qh < qt) {
      const u = queue[qh++];
      for (const v of adj[u])
        if (!visited[v] && !seen[v]) {
          seen[v] = 1;
          reached++;
          queue[qt++] = v;
        }
    }
    return reached === remaining;
  };

  const dfs = (head: number, next: number) => {
    if (found.length >= limit || aborted) return;
    if (++nodes > nodeBudget) {
      aborted = true;
      return;
    }
    if (path.length === N) {
      if (head === end) found.push(path.slice());
      return;
    }
    if (head === end) return;
    if (!feasible(head, N - path.length)) return;
    for (const v of adj[head]) {
      if (visited[v]) continue;
      const n = numAt[v];
      if (n >= 0 && n !== next) continue;
      if (v === end && path.length + 1 !== N) continue;
      visited[v] = 1;
      path.push(v);
      dfs(v, n >= 0 ? next + 1 : next);
      path.pop();
      visited[v] = 0;
    }
  };

  const start = p.nums[0];
  visited[start] = 1;
  path.push(start);
  dfs(start, 1);
  return { solutions: found, nodes, aborted };
}
