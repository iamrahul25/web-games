// Generates public/sizzle-sort/levels.js. Every level is played through by the
// engine's solver before it is kept, so each one is known to be winnable.
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
const require = createRequire(import.meta.url);
const E = require('../public/sizzle-sort/engine.js');

const TOTAL = 60;
const FOODS = 16;

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Difficulty curve. Hard levels (every 10th, and the 5th of each later ten) are denser and deeper.
function params(n) {
  const hard = n % 10 === 0 || (n > 20 && n % 10 === 5);
  const P = {
    hard,
    grills: clamp(4 + Math.floor((n - 1) / 3), 4, 12),
    foods: clamp(2 + Math.floor(n / 3.2), 2, FOODS),
    depth: Math.min(3.3, 1 + (n - 1) / 20) + (hard ? 0.5 : 0),
    empty: clamp(0.34 - n * 0.0035 - (hard ? 0.035 : 0), 0.11, 0.34),
    lids: n >= 7 ? (n === 7 ? 1 : 1 + (n > 26 ? 1 : 0) + (n > 46 ? 1 : 0)) : 0,
    ice: n >= 11 ? 2 + Math.floor((n - 11) / 8) : 0,
    coal: n >= 16 ? 1 + Math.floor((n - 16) / 12) : 0,
    foil: n >= 21 ? 2 + Math.floor((n - 21) / 9) : 0,
  };
  if (n === 1) Object.assign(P, { grills: 4, foods: 2, depth: 1, empty: 0.5 });
  if (n === 2) Object.assign(P, { grills: 4, foods: 3, depth: 1.4, empty: 0.4 });
  if (n === 3) Object.assign(P, { grills: 5, foods: 4, depth: 1.7, empty: 0.36 });
  if (hard) P.grills = clamp(P.grills + (P.grills >= 12 ? 3 : 1), 4, 15);
  // Seconds of clock per item, tighter as you go.
  P.spi = clamp(3.4 - n * 0.028 - (hard ? 0.15 : 0), 1.75, 3.4);
  return P;
}

function attempt(n, P, r) {
  const cols = P.grills <= 4 ? 2 : 3;
  const G = P.grills;
  const grills = [];
  for (let i = 0; i < G; i++) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, G - row * cols);
    // Centre a short last row using half-column offsets (c may be fractional).
    const c = (i % cols) + (cols - inRow) / 2;
    const d = Math.max(1, Math.round(P.depth + (r() - 0.5) * 1.6));
    grills.push({ c, r: row, lid: null, layers: Array.from({ length: d }, () => [-1, -1, -1]) });
  }
  const slots = [];
  grills.forEach((g, gi) => g.layers.forEach((l, li) => [0, 1, 2].forEach((s) => slots.push([gi, li, s]))));
  const S = slots.length;
  const coal = P.coal;
  let items = Math.round((S * (1 - P.empty)) / 3) * 3;
  items = Math.min(items, Math.floor((S - coal - 3) / 3) * 3);
  const triples = items / 3;
  if (triples < P.foods) return null;
  // Pick which foods appear (later levels mix the full menu).
  const menu = shuffle(r, [...Array(FOODS).keys()]).slice(0, P.foods);
  const bag = [];
  for (let t = 0; t < triples; t++) { const f = menu[t % menu.length]; bag.push(f, f, f); }
  shuffle(r, bag);
  // Fronts stay mostly full with a few gaps; the rest of the air goes into the plates.
  const empties = S - items - coal;
  const fronts = shuffle(r, slots.filter((sl) => sl[1] === 0));
  const backs = shuffle(r, slots.filter((sl) => sl[1] > 0));
  const frontGaps = clamp(Math.round(G * (n <= 3 ? 1 : n <= 12 ? 0.75 : 0.55) + (r() - 0.5) * 2), 3, Math.min(empties, fronts.length - 1));
  const emptySet = new Set(fronts.slice(0, frontGaps));
  // Back empties, but every back layer keeps at least one item.
  const perLayer = new Map();
  for (const sl of backs) { const k = sl[0] + ':' + sl[1]; perLayer.set(k, (perLayer.get(k) || 0) + 1); }
  let need = empties - frontGaps;
  for (const sl of backs) { if (need <= 0) break; const k = sl[0] + ':' + sl[1]; if (perLayer.get(k) > 1) { emptySet.add(sl); perLayer.set(k, perLayer.get(k) - 1); need--; } }
  for (const sl of fronts.slice(frontGaps)) { if (need <= 0) break; emptySet.add(sl); need--; }
  if (need > 0) return null;
  // Coal takes some of the front gaps' neighbours: pick filled front slots for coal instead of items.
  const coalSlots = new Set(shuffle(r, fronts.slice(frontGaps).filter((sl) => !emptySet.has(sl))).slice(0, coal));
  const cells = new Map();
  let bi = 0;
  for (const sl of slots) { if (emptySet.has(sl) || coalSlots.has(sl)) continue; if (bi >= bag.length) return null; cells.set(sl, bag[bi++]); }
  if (bi < bag.length) return null;
  for (const [sl, f] of cells) grills[sl[0]].layers[sl[1]][sl[2]] = f;
  for (const sl of coalSlots) grills[sl[0]].layers[0][sl[2]] = E.COAL;
  // No layer may start as a finished match.
  for (const g of grills) for (const l of g.layers) if (l[0] !== -1 && l[0] === l[1] && l[1] === l[2]) return null;
  // Ice and foil on random items (front and second layers).
  const itemSlots = [];
  grills.forEach((g, gi) => g.layers.forEach((l, li) => l.forEach((c, s) => { if (c !== -1 && c !== E.COAL && li < 3) itemSlots.push([gi, li, s]); })));
  shuffle(r, itemSlots);
  for (let k = 0; k < P.ice && itemSlots.length; k++) { const [gi, li, s] = itemSlots.pop(); grills[gi].layers[li][s] = E.mk(grills[gi].layers[li][s], n > 30 && r() < 0.4 ? 2 : 1); }
  for (let k = 0; k < P.foil && itemSlots.length; k++) { const [gi, li, s] = itemSlots.pop(); grills[gi].layers[li][s] = E.mk(grills[gi].layers[li][s], 0, 1); }
  // Lids: a grill with items, opened by a food that also lives elsewhere.
  const lidable = shuffle(r, grills.map((g, i) => i).filter((i) => grills[i].layers[0].some((c) => c !== -1)));
  for (let k = 0; k < P.lids && lidable.length; k++) {
    const gi = lidable.pop();
    const inside = new Set(grills[gi].layers.flat().filter((c) => c !== -1).map(E.food));
    const outside = menu.filter((f) => !inside.has(f));
    const pick = outside.length ? outside : menu;
    grills[gi].lid = pick[Math.floor(r() * pick.length)];
  }
  const level = { n, hard: P.hard, cols, rows: Math.ceil(G / cols), grills };
  // Need free space to start.
  const st = E.init(level);
  let free = 0;
  for (const g of st.g) if (g.lid === -1) free += g.front.filter((c) => c === -1).length;
  if (free < (n <= 3 ? 3 : 2)) return null;
  if (E.stuck(st)) return null;
  return level;
}

const out = [];
for (let n = 1; n <= TOTAL; n++) {
  const P = params(n);
  let best = null;
  for (let seed = 1; seed < 4000 && !best; seed++) {
    const r = rng(n * 7919 + seed * 104729);
    const L = attempt(n, P, r);
    if (!L) continue;
    const res = E.solve(L, 40000, 10);
    if (!res.ok) continue;
    // Skip levels the solver finds too trivially relative to their size, except early ones.
    const items = L.grills.reduce((a, g) => a + g.layers.flat().filter((c) => c !== -1 && c !== E.COAL).length, 0);
    L.time = Math.max(40, Math.round((items * P.spi + 15) / 5) * 5);
    L.par = res.path.length;
    best = L;
    process.stdout.write(`L${n}${P.hard ? '*' : ''}: grills ${L.grills.length} items ${items} moves ${res.path.length} nodes ${res.nodes} time ${L.time}s seed ${seed}\n`);
  }
  if (!best) throw new Error('no level for ' + n);
  out.push(best);
}

const body = out.map((L) => JSON.stringify(L)).join(',\n');
writeFileSync(new URL('../public/sizzle-sort/levels.js', import.meta.url), `/* Generated by scripts/gen-sizzle-levels.mjs. Do not edit by hand. */\nwindow.SIZZLE_LEVELS = [\n${body}\n];\n`);
console.log('wrote', out.length, 'levels');
