/**
 * Generates src/games/parcel/levels.ts. A grid is cut into random rectangles, each gets a clue
 * (shape + size) in a random square, then clue information is stripped away for as long as the
 * solver still proves exactly one solution. Harder levels strip more. Deterministic (seeded).
 *   npx tsx scripts/gen-parcel-levels.ts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Clue, type Difficulty, type Level, type Rect, shapeOf, solve } from "../src/games/parcel/engine";

interface Spec {
  name: string;
  w: number;
  h: number;
  maxArea: number;
  /** Share of removable clue details to strip (0..1). */
  strip: number;
  difficulty: Difficulty;
}

const S: Spec[] = [
  { name: "Allotment", w: 5, h: 5, maxArea: 6, strip: 0.2, difficulty: "Easy" },
  { name: "Back Garden", w: 5, h: 5, maxArea: 6, strip: 0.35, difficulty: "Easy" },
  { name: "Cottage", w: 6, h: 6, maxArea: 8, strip: 0.3, difficulty: "Easy" },
  { name: "Orchard Row", w: 6, h: 6, maxArea: 8, strip: 0.4, difficulty: "Easy" },
  { name: "Village Green", w: 6, h: 6, maxArea: 9, strip: 0.5, difficulty: "Easy" },
  { name: "Market Square", w: 7, h: 7, maxArea: 9, strip: 0.5, difficulty: "Medium" },
  { name: "Mill Lane", w: 7, h: 7, maxArea: 9, strip: 0.6, difficulty: "Medium" },
  { name: "Farmstead", w: 7, h: 7, maxArea: 10, strip: 0.65, difficulty: "Medium" },
  { name: "Riverside", w: 7, h: 8, maxArea: 10, strip: 0.7, difficulty: "Medium" },
  { name: "Old Town", w: 7, h: 8, maxArea: 10, strip: 0.75, difficulty: "Medium" },
  { name: "Harbour", w: 8, h: 8, maxArea: 10, strip: 0.75, difficulty: "Hard" },
  { name: "Vineyard", w: 8, h: 8, maxArea: 12, strip: 0.8, difficulty: "Hard" },
  { name: "Estate", w: 8, h: 8, maxArea: 12, strip: 0.85, difficulty: "Hard" },
  { name: "Quarry", w: 8, h: 9, maxArea: 12, strip: 0.9, difficulty: "Hard" },
  { name: "Highlands", w: 8, h: 9, maxArea: 12, strip: 0.9, difficulty: "Hard" },
  { name: "Patchwork", w: 9, h: 9, maxArea: 12, strip: 0.9, difficulty: "Expert" },
  { name: "Countryside", w: 9, h: 9, maxArea: 12, strip: 0.95, difficulty: "Expert" },
  { name: "Frontier", w: 9, h: 9, maxArea: 14, strip: 1, difficulty: "Expert" },
  { name: "Territory", w: 9, h: 10, maxArea: 14, strip: 1, difficulty: "Expert" },
  { name: "Grand Survey", w: 9, h: 10, maxArea: 14, strip: 1, difficulty: "Expert" },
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

/** Cut the grid into rectangles, scanning for the first free square each time. */
function partition(w: number, h: number, maxArea: number, rand: () => number): Rect[] | null {
  const owner = new Int16Array(w * h).fill(-1);
  const rects: Rect[] = [];
  for (;;) {
    const p = owner.indexOf(-1);
    if (p < 0) return rects;
    const x0 = p % w;
    const y0 = Math.floor(p / w);
    let maxW = 0;
    while (x0 + maxW < w && owner[y0 * w + x0 + maxW] === -1) maxW++;
    const opts: { r: Rect; wgt: number }[] = [];
    for (let rw = 1; rw <= maxW; rw++) {
      for (let rh = 1; y0 + rh <= h; rh++) {
        let ok = true;
        for (let x = x0; x < x0 + rw && ok; x++) if (owner[(y0 + rh - 1) * w + x] !== -1) ok = false;
        if (!ok) break;
        const area = rw * rh;
        if (area > maxArea) break;
        // Favour mid-sized pieces; single squares are rare and dull.
        const wgt = area === 1 ? 0.15 : area <= 2 ? 0.6 : area <= 6 ? 1.4 : 1;
        opts.push({ r: [x0, y0, rw, rh], wgt });
      }
    }
    if (!opts.length) return null;
    let t = rand() * opts.reduce((a, o) => a + o.wgt, 0);
    let pick = opts[0].r;
    for (const o of opts) {
      t -= o.wgt;
      if (t <= 0) {
        pick = o.r;
        break;
      }
    }
    const k = rects.length;
    rects.push(pick);
    for (let y = pick[1]; y < pick[1] + pick[3]; y++) for (let x = pick[0]; x < pick[0] + pick[2]; x++) owner[y * w + x] = k;
  }
}

const levels: Level[] = [];
S.forEach((spec, idx) => {
  const rand = rng(777 + idx * 15485863);
  let best: { level: Level; score: number } | null = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const rects = partition(spec.w, spec.h, spec.maxArea, rand);
    if (!rects) continue;
    if (rects.filter((r) => r[2] * r[3] === 1).length > 2) continue;
    const clues: Clue[] = rects.map((r) => {
      const cell = (r[1] + Math.floor(rand() * r[3])) * spec.w + r[0] + Math.floor(rand() * r[2]);
      return { cell, shape: shapeOf(r), size: r[2] * r[3] };
    });
    const level: Level = { id: idx + 1, name: spec.name, difficulty: spec.difficulty, w: spec.w, h: spec.h, clues, solution: rects };
    if (solve(level, 2, spec.w * spec.h).count !== 1) continue;

    // Strip details one at a time (sizes and shapes, random order) while the answer stays unique.
    const steps = [
      ...clues.map((_, k) => ({ k, kind: "size" as const })),
      ...clues.map((_, k) => ({ k, kind: "shape" as const })),
    ].sort(() => rand() - 0.5);
    const budget = Math.round(steps.length * spec.strip);
    let removed = 0;
    for (const st of steps) {
      if (removed >= budget) break;
      const c = clues[st.k];
      const saved = { ...c };
      if (st.kind === "size") delete c.size;
      else c.shape = "any";
      // A clue with neither shape nor size still works, but keep at least one detail on most.
      if (c.shape === "any" && c.size === undefined && rand() < 0.6) {
        Object.assign(c, saved);
        continue;
      }
      if (solve(level, 2, spec.w * spec.h).count === 1) removed++;
      else {
        c.shape = saved.shape;
        c.size = saved.size;
      }
    }
    const nodes = solve(level, 2, spec.w * spec.h).nodes;
    const score = removed + nodes / 50;
    if (!best || score > best.score) best = { level: JSON.parse(JSON.stringify(level)), score };
    if (attempt >= 12 && best) break;
  }
  if (!best) throw new Error(`no level for ${spec.name}`);
  const l = best.level;
  const sized = l.clues.filter((c) => c.size !== undefined).length;
  const anyShape = l.clues.filter((c) => c.shape === "any").length;
  console.log(`${idx + 1}`.padStart(2), spec.name.padEnd(14), `${spec.w}x${spec.h}`, `clues=${l.clues.length}`, `sized=${sized}`, `any=${anyShape}`, `nodes=${solve(l, 2, spec.w * spec.h).nodes}`);
  levels.push(l);
});

const out = [
  "// Generated by scripts/gen-parcel-levels.ts. Every level is proven to have exactly one solution.",
  'import type { Level } from "./engine";',
  "",
  "export const LEVELS: Level[] = [",
  ...levels.map((l) => `  ${JSON.stringify(l)},`),
  "];",
  "",
].join("\n");
writeFileSync(join(__dirname, "../src/games/parcel/levels.ts"), out);
console.log("wrote", levels.length, "levels");
