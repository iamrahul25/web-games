// Proves every Fickle Floor level can be beaten: a breadth-first search over inputs (left/right/none x jump held or
// not, held for 0.1 s each) using the game's own engine, then an exact replay of the found inputs from the start.
// Also checks that running straight at the door (holding right and jumping at walls) does not beat the level, so
// every level has at least one trap that bites a first try.
//   node scripts/check-fickle-floor.mjs            all levels
//   node scripts/check-fickle-floor.mjs 12 13      only these
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isPart, runParts } from "./parts.mjs";

const require = createRequire(import.meta.url);
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "fickle-floor");
const FF = require(path.join(dir, "engine.js"));
const LEVELS = require(path.join(dir, "levels.js"));

const K = 6; // frames per decision
const MAX_T = 45;
const CAP = 9000;
const ACTS = [];
for (const d of [1, 0, -1]) for (const j of [0, 1]) ACTS.push({ l: d < 0, r: d > 0, j: !!j });

function key(S) {
  const p = S.p;
  let f = 0;
  for (let i = 0; i < S.fired.length; i++) if (S.fired[i]) f |= 1 << i;
  return `${Math.round(p.x / 5)},${Math.round(p.y / 5)},${Math.round(p.vx / 70)},${Math.round(p.vy / 90)},${p.held ? 1 : 0},${f},${S.got ? 1 : 0},${S.flip},${Math.floor(S.t * 2)}`;
}

function run(L, S, a) {
  for (let i = 0; i < K; i++) { FF.step(L, S, a); if (S.dead || S.won) break; }
}

function solve(L) {
  let front = [{ S: FF.init(L), path: null }];
  const seen = new Set();
  const steps = Math.ceil(MAX_T / (K * FF.DT));
  let explored = 0;
  for (let s = 0; s < steps && front.length; s++) {
    const next = [];
    for (const n of front) {
      for (let ai = 0; ai < ACTS.length; ai++) {
        const S = FF.clone(n.S);
        run(L, S, ACTS[ai]);
        explored++;
        if (S.dead) continue;
        const path = { a: ai, up: n.path };
        if (S.won) return { path, explored };
        const k = key(S);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ S, path });
      }
    }
    if (next.length > CAP) {
      // keep a spread: sort by position so every region of the room stays represented, then thin evenly
      next.sort((a, b) => a.S.p.x - b.S.p.x || a.S.p.y - b.S.p.y);
      const keep = [];
      const stride = next.length / CAP;
      for (let i = 0; i < CAP; i++) keep.push(next[Math.floor(i * stride)]);
      front = keep;
    } else front = next;
  }
  return { path: null, explored };
}

function replay(L, path) {
  const acts = [];
  for (let n = path; n; n = n.up) acts.push(n.a);
  acts.reverse();
  const S = FF.init(L);
  for (const ai of acts) { run(L, S, ACTS[ai]); if (S.dead || S.won) break; }
  return { won: S.won, t: S.t, acts };
}

// a naive first try: hold right, jump when a wall is just ahead or the floor runs out
function naive(L) {
  const S = FF.init(L);
  let lastX = -1, stuck = 0;
  for (let f = 0; f < 60 * 25; f++) {
    const p = S.p;
    const ahead = p.x + FF.PH.w + 6, foot = p.y + FF.PH.h + 4;
    const noFloor = !FF.blocked(L, S, ahead, foot, 1, 1);
    stuck = Math.abs(p.x - lastX) < 0.5 ? stuck + 1 : 0;
    lastX = p.x;
    FF.step(L, S, { r: true, l: false, j: (noFloor || stuck > 3) && p.ground ? true : f % 2 === 0 && !p.ground });
    if (S.dead) return "dies";
    if (S.won) return "WINS";
  }
  return "stalls";
}

const only = process.argv.slice(2).map(Number).filter(Boolean);
let bad = 0;
const t0 = Date.now();
function check(n) {
  const def = LEVELS[n - 1];
  let L;
  try { L = FF.compile(def); } catch (e) { console.log(`${String(n).padStart(2)} ${def.name}: COMPILE ${e.message}`); bad++; return; }
  const t1 = Date.now();
  const { path: p, explored } = solve(L);
  const nv = naive(L);
  if (!p) { console.log(`${String(n).padStart(2)} ${def.name.padEnd(22)} UNSOLVED  (${explored} tries, ${Date.now() - t1} ms) naive: ${nv}`); bad++; return; }
  const r = replay(L, p);
  const flag = !r.won ? "  REPLAY FAILED" : nv === "WINS" ? "  (naive run wins: no trap bites)" : "";
  if (!r.won || nv === "WINS") bad++;
  console.log(`${String(n).padStart(2)} ${def.name.padEnd(22)} ok ${r.t.toFixed(1).padStart(5)} s  naive: ${nv.padEnd(6)} ${String(Date.now() - t1).padStart(5)} ms${flag}`);
}
/** Levels don't depend on each other: each is a part of its own. */
const failed = await runParts(import.meta.url, LEVELS.map((_, i) => i + 1).filter((n) => !only.length || only.includes(n)).map((n) => () => check(n)));
if (isPart) process.exit(bad ? 1 : 0);
console.log(`${failed ? failed + " problem(s)" : "all good"} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
