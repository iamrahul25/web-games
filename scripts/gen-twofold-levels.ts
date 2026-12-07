/**
 * Generates src/games/twofold/levels.ts. Each board is built backwards from one tile by
 * splitting tiles into equal halves, so every level is solvable by construction. Many
 * candidates are made per level; random-play success rate picks how forgiving each one is.
 * Deterministic (seeded).
 *   npx tsx scripts/gen-twofold-levels.ts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Difficulty, isDead, type Level, listMoves, merge, neighbours, solve, tileCount } from "../src/games/twofold/engine";

interface Spec {
  name: string;
  w: number;
  h: number;
  holes: number[];
  /** Extra powers of two above the minimum, so values spread out. */
  extra: number;
  difficulty: Difficulty;
  /** 0 = most forgiving candidate, 1 = least forgiving. */
  pick: number;
}

const S: Spec[] = [
  { name: "First Pair", w: 3, h: 3, holes: [], extra: 3, difficulty: "Easy", pick: 0 },
  { name: "Double Up", w: 3, h: 3, holes: [], extra: 4, difficulty: "Easy", pick: 0.1 },
  { name: "Ladder", w: 3, h: 4, holes: [], extra: 3, difficulty: "Easy", pick: 0.1 },
  { name: "Snowball", w: 3, h: 4, holes: [], extra: 4, difficulty: "Easy", pick: 0.2 },
  { name: "Square One", w: 4, h: 4, holes: [], extra: 3, difficulty: "Easy", pick: 0.2 },
  { name: "Doubletake", w: 4, h: 4, holes: [], extra: 4, difficulty: "Medium", pick: 0.3 },
  { name: "Keyhole", w: 4, h: 4, holes: [5], extra: 3, difficulty: "Medium", pick: 0.35 },
  { name: "Long Hall", w: 4, h: 5, holes: [], extra: 3, difficulty: "Medium", pick: 0.3 },
  { name: "Two Rooms", w: 4, h: 5, holes: [9, 10], extra: 3, difficulty: "Medium", pick: 0.35 },
  { name: "Cascade", w: 4, h: 5, holes: [], extra: 4, difficulty: "Medium", pick: 0.4 },
  { name: "Courtyard", w: 5, h: 5, holes: [12], extra: 3, difficulty: "Hard", pick: 0.4 },
  { name: "Hourglass", w: 5, h: 5, holes: [11, 13], extra: 3, difficulty: "Hard", pick: 0.45 },
  { name: "Tower", w: 4, h: 6, holes: [], extra: 4, difficulty: "Hard", pick: 0.5 },
  { name: "Crossroads", w: 5, h: 5, holes: [0, 4, 20, 24], extra: 4, difficulty: "Hard", pick: 0.55 },
  { name: "Full House", w: 5, h: 5, holes: [], extra: 3, difficulty: "Hard", pick: 0.6 },
  { name: "Fortress", w: 5, h: 6, holes: [12, 17], extra: 3, difficulty: "Expert", pick: 0.6 },
  { name: "Lantern", w: 5, h: 6, holes: [0, 4, 25, 29], extra: 4, difficulty: "Expert", pick: 0.7 },
  { name: "Labyrinth", w: 5, h: 6, holes: [7, 22], extra: 3, difficulty: "Expert", pick: 0.75 },
  { name: "Grand Hall", w: 5, h: 6, holes: [], extra: 4, difficulty: "Expert", pick: 0.8 },
  { name: "Twofold", w: 6, h: 5, holes: [0, 5, 24, 29], extra: 4, difficulty: "Expert", pick: 0.9 },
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

function build(spec: Spec, rand: () => number): { cells: number[]; solution: [number, number][] } | null {
  const { w, h } = spec;
  const N = w * h;
  const cells = new Array<number>(N).fill(0);
  for (const i of spec.holes) cells[i] = -1;
  const open = N - spec.holes.length;
  const K = Math.ceil(Math.log2(open)) + spec.extra;
  const starts = cells.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  cells[starts[Math.floor(rand() * starts.length)]] = 2 ** K;
  const solution: [number, number][] = [];
  let last = -1;
  for (let placed = 1; placed < open; placed++) {
    const cands: { i: number; j: number; wgt: number }[] = [];
    for (let i = 0; i < N; i++) {
      if (cells[i] < 2) continue;
      for (const j of neighbours(i, w, h)) {
        if (cells[j] !== 0) continue;
        // Favour big tiles (keeps values varied) and continuing from the last split (makes chains).
        let wgt = Math.log2(cells[i]) + 0.5;
        if (i === last || j === last) wgt *= 2.2;
        cands.push({ i, j, wgt });
      }
    }
    if (!cands.length) return null;
    let r = rand() * cands.reduce((a, c) => a + c.wgt, 0);
    let c = cands[0];
    for (const x of cands) {
      r -= x.wgt;
      if (r <= 0) {
        c = x;
        break;
      }
    }
    const half = cells[c.i] / 2;
    cells[c.i] = half;
    cells[c.j] = half;
    solution.unshift([c.j, c.i]);
    last = c.j;
  }
  return { cells, solution };
}

/** Share of games won by a player who picks a random merge that does not obviously strand a tile. */
function successRate(cells: number[], w: number, h: number, rand: () => number, runs = 1500): number {
  let wins = 0;
  for (let r = 0; r < runs; r++) {
    let c = cells;
    for (;;) {
      if (tileCount(c) === 1) {
        wins++;
        break;
      }
      // A sensible player avoids merges that obviously strand a tile.
      const all = listMoves(c, w, h);
      if (!all.length) break;
      const safe = all.filter((m) => !isDead(merge(c, m[0], m[1]), w, h));
      const ms = safe.length ? safe : all;
      const m = ms[Math.floor(rand() * ms.length)];
      c = merge(c, m[0], m[1]);
    }
  }
  return wins / runs;
}

const levels: Level[] = [];
S.forEach((spec, idx) => {
  const rand = rng(1000 + idx * 7919);
  const cands: { cells: number[]; solution: [number, number][]; rate: number }[] = [];
  let tries = 0;
  while (cands.length < 30 && tries < 3000) {
    tries++;
    const b = build(spec, rand);
    if (!b) continue;
    // Boards where a single tile value dominates are dull; require variety.
    const distinct = new Set(b.cells.filter((v) => v > 0)).size;
    if (distinct < Math.min(5, 2 + spec.extra)) continue;
    if (isDead(b.cells, spec.w, spec.h)) continue;
    const s = solve(b.cells, spec.w, spec.h, 60_000);
    if (s === "unknown" || s === null) continue; // hints must be able to solve it quickly
    cands.push({ ...b, rate: successRate(b.cells, spec.w, spec.h, rand) });
  }
  cands.sort((a, b) => b.rate - a.rate);
  for (const c of cands) {
    let x = c.cells;
    for (const [f, t] of c.solution) {
      if (x[f] <= 0 || x[f] !== x[t]) throw new Error("bad solution");
      x = merge(x, f, t);
    }
    if (tileCount(x) !== 1) throw new Error("solution does not finish");
  }
  const chosen = cands[Math.min(cands.length - 1, Math.round(spec.pick * (cands.length - 1)))];
  console.log(
    `${idx + 1}`.padStart(2),
    spec.name.padEnd(12),
    `${spec.w}x${spec.h}`,
    `cands=${cands.length}`,
    `rate=${(chosen.rate * 100).toFixed(1)}%`,
    `range=${(cands[cands.length - 1].rate * 100).toFixed(1)}–${(cands[0].rate * 100).toFixed(1)}%`,
  );
  levels.push({ id: idx + 1, name: spec.name, difficulty: spec.difficulty, w: spec.w, h: spec.h, cells: chosen.cells, solution: chosen.solution });
});

const out = [
  "// Generated by scripts/gen-twofold-levels.ts. Every level is built backwards from one tile, so it is always solvable.",
  'import type { Level } from "./engine";',
  "",
  "export const LEVELS: Level[] = [",
  ...levels.map((l) => `  ${JSON.stringify(l)},`),
  "];",
  "",
].join("\n");
writeFileSync(join(__dirname, "../src/games/twofold/levels.ts"), out);
console.log("wrote", levels.length, "levels");
