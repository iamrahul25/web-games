/**
 * Generates src/games/trail/levels.ts: random paths, walls and checkpoints, kept only when
 * the solver proves the puzzle has exactly one solution. Deterministic (seeded), so
 * re-running gives the same levels.
 *   npx tsx scripts/gen-trail-levels.ts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Difficulty, edgeKey, type Level, solve } from "../src/games/trail/engine";

interface Spec {
  name: string;
  size: number;
  /** Try to get down to this many checkpoints (fewer = harder). */
  minNums: number;
  walls: number;
  difficulty: Difficulty;
}

const SPECS: Spec[] = [
  { name: "First Steps", size: 4, minNums: 7, walls: 0, difficulty: "Easy" },
  { name: "Switchback", size: 4, minNums: 5, walls: 2, difficulty: "Easy" },
  { name: "Meadow", size: 5, minNums: 8, walls: 0, difficulty: "Easy" },
  { name: "Creek", size: 5, minNums: 6, walls: 3, difficulty: "Easy" },
  { name: "Fern Gully", size: 5, minNums: 5, walls: 4, difficulty: "Easy" },
  { name: "Lookout", size: 6, minNums: 10, walls: 0, difficulty: "Medium" },
  { name: "Old Bridge", size: 6, minNums: 8, walls: 4, difficulty: "Medium" },
  { name: "Pine Loop", size: 6, minNums: 7, walls: 5, difficulty: "Medium" },
  { name: "Boulder Field", size: 6, minNums: 6, walls: 6, difficulty: "Medium" },
  { name: "Waterfall", size: 6, minNums: 5, walls: 7, difficulty: "Medium" },
  { name: "Ridge Line", size: 7, minNums: 11, walls: 3, difficulty: "Hard" },
  { name: "Canyon", size: 7, minNums: 9, walls: 5, difficulty: "Hard" },
  { name: "Cedar Pass", size: 7, minNums: 8, walls: 7, difficulty: "Hard" },
  { name: "Hidden Lake", size: 7, minNums: 7, walls: 8, difficulty: "Hard" },
  { name: "Fog Valley", size: 7, minNums: 6, walls: 10, difficulty: "Hard" },
  { name: "Glacier", size: 8, minNums: 13, walls: 5, difficulty: "Expert" },
  { name: "Scree Slope", size: 8, minNums: 11, walls: 7, difficulty: "Expert" },
  { name: "Night Hike", size: 8, minNums: 10, walls: 9, difficulty: "Expert" },
  { name: "Knife Edge", size: 8, minNums: 9, walls: 11, difficulty: "Expert" },
  { name: "Summit", size: 8, minNums: 8, walls: 13, difficulty: "Expert" },
];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function neighbours(i: number, n: number): number[] {
  const r = Math.floor(i / n);
  const c = i % n;
  const out: number[] = [];
  if (r > 0) out.push(i - n);
  if (c < n - 1) out.push(i + 1);
  if (r < n - 1) out.push(i + n);
  if (c > 0) out.push(i - 1);
  return out;
}

/** Random Hamiltonian path on an n×n grid via "backbite" moves from a serpentine. */
function randomPath(n: number, rand: () => number): number[] {
  let path: number[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) path.push(r * n + (r % 2 ? n - 1 - c : c));
  const steps = 40 * n * n * n;
  for (let s = 0; s < steps; s++) {
    if (rand() < 0.5) path.reverse();
    const last = path.length - 1;
    const tail = path[last];
    const opts = neighbours(tail, n).filter((v) => v !== path[last - 1]);
    const v = opts[Math.floor(rand() * opts.length)];
    const i = path.indexOf(v);
    path = path.slice(0, i + 1).concat(path.slice(i + 1).reverse());
  }
  return path;
}

/** Walls on edges the solution never crosses, grown into short straight segments. */
function pickWalls(n: number, sol: number[], count: number, rand: () => number): [number, number][] {
  const used = new Set<number>();
  for (let i = 1; i < sol.length; i++) used.add(edgeKey(sol[i - 1], sol[i]));
  const free: [number, number][] = [];
  for (let i = 0; i < n * n; i++) for (const j of neighbours(i, n)) if (i < j && !used.has(edgeKey(i, j))) free.push([i, j]);
  const walls = new Map<number, [number, number]>();
  let guard = 0;
  while (walls.size < count && guard++ < 500) {
    let [a, b] = free[Math.floor(rand() * free.length)];
    if (walls.has(edgeKey(a, b))) continue;
    walls.set(edgeKey(a, b), [a, b]);
    // Extend along the wall's line: shift both cells perpendicular to the a→b direction.
    const shift = b - a === 1 ? n : 1;
    while (walls.size < count && rand() < 0.55) {
      const na = a + shift;
      const nb = b + shift;
      const sameRow = shift === 1 ? Math.floor(na / n) === Math.floor(a / n) && Math.floor(nb / n) === Math.floor(b / n) : true;
      if (nb >= n * n || !sameRow || used.has(edgeKey(na, nb)) || walls.has(edgeKey(na, nb))) break;
      walls.set(edgeKey(na, nb), [na, nb]);
      a = na;
      b = nb;
    }
  }
  return [...walls.values()];
}

function tryBuild(spec: Spec, seed: number): Omit<Level, "id" | "name" | "difficulty"> | null {
  const rand = rng(seed);
  const n = spec.size;
  const N = n * n;
  const sol = randomPath(n, rand);
  const walls = pickWalls(n, sol, spec.walls, rand);

  // Checkpoints are positions along the solution; 0 and N-1 are always included.
  const idx = new Set<number>([0, N - 1]);
  const start = spec.minNums + 1;
  for (let k = 1; k < start - 1; k++) {
    const base = (k * (N - 1)) / (start - 1);
    const jitter = Math.round((rand() - 0.5) * ((N - 1) / (start - 1)) * 0.8);
    idx.add(Math.min(N - 2, Math.max(1, Math.round(base) + jitter)));
  }
  const puzzleFor = (s: Set<number>) => ({ w: n, h: n, walls, nums: [...s].sort((a, b) => a - b).map((i) => sol[i]) });

  // Add checkpoints where a rival solution first departs, until unique.
  for (let guard = 0; guard < N; guard++) {
    const res = solve(puzzleFor(idx), 2, 3_000_000);
    if (res.aborted) return null;
    if (res.solutions.length === 1) break;
    const alt = res.solutions.find((s) => s.some((c, i) => c !== sol[i]));
    if (!alt) return null;
    const k = alt.findIndex((c, i) => c !== sol[i]);
    idx.add(k);
    if (guard === N - 1) return null;
  }

  // Then remove checkpoints while the puzzle stays unique, down to the target.
  const order = [...idx].filter((i) => i !== 0 && i !== N - 1).sort(() => rand() - 0.5);
  for (const i of order) {
    if (idx.size <= spec.minNums) break;
    idx.delete(i);
    const res = solve(puzzleFor(idx), 2, 3_000_000);
    if (res.aborted || res.solutions.length !== 1) idx.add(i);
  }
  if (idx.size > spec.minNums + 3) return null;
  const p = puzzleFor(idx);
  return { ...p, solution: sol };
}

const levels: Level[] = [];
SPECS.forEach((spec, li) => {
  for (let attempt = 0; attempt < 400; attempt++) {
    const seed = (li + 1) * 7919 + attempt * 104729;
    const built = tryBuild(spec, seed);
    if (built) {
      levels.push({ id: li + 1, name: spec.name, difficulty: spec.difficulty, ...built });
      console.log(`level ${li + 1} ${spec.size}x${spec.size}: ${built.nums.length} numbers, ${built.walls.length} walls (seed attempt ${attempt})`);
      return;
    }
  }
  throw new Error(`could not build level ${li + 1}`);
});

const body = `// Generated by scripts/gen-trail-levels.ts. Every level is proven to have exactly one solution.
import type { Level } from "./engine";

export const LEVELS: Level[] = [
${levels.map((l) => `  ${JSON.stringify(l)},`).join("\n")}
];
`;
writeFileSync(join(__dirname, "../src/games/trail/levels.ts"), body);
console.log(`wrote ${levels.length} levels`);
