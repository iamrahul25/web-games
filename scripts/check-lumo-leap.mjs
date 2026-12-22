// Lumo Leap: plays whole runs without a screen, with a bot that has human reactions, and checks that you can always get out of a garden, that
// harder levels are harder, and that the save adds up over two devices. npm run check:lumo-leap (a number: runs per level)
import { readFileSync } from 'node:fs';
const store = {}, noop = () => {}, on = {};
Object.assign(globalThis, {
  localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } }, location: { pathname: '/lumo-leap/index.html', origin: 'http://x', hash: '' },
  addEventListener: (type, f) => (on[type] ||= []).push(f), innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, document: { hidden: false, getElementById: () => null }, Storage: class {},
});
globalThis.window = globalThis; globalThis.parent = globalThis;
new Function(readFileSync(new URL('../public/shared/gshell.js', import.meta.url), 'utf8'))();
let luck = 7; Math.random = () => { luck = (luck + 0x6d2b79f5) | 0; let t = Math.imul(luck ^ (luck >>> 15), 1 | luck); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const { Game } = await import('../public/lumo-leap/game.js'), { Store } = await import('../public/lumo-leap/store.js'), { DIFF_IDS, WORLDS, LUMOS, HATS } = await import('../public/lumo-leap/data.js'), A = await import('../public/lumo-leap/models.js');
const bad = (m) => { throw new Error(m); }, finite = (geo, what) => { for (const k of ['position', 'normal', 'color']) if (geo.attributes[k].array.some((v) => !Number.isFinite(v))) bad(`${what}: bad numbers in ${k}`); };
for (const l of LUMOS) { const m = A.buildLumo(l.id); finite(m.body, l.id); if (m.top) finite(m.top, l.id); } for (const h of HATS) if (h.id !== 'none') finite(A.buildHat(h.id), h.id);

const renderer = { shadowMap: {}, setPixelRatio: noop, setSize: noop }, hooks = Object.fromEntries(['hud', 'powers', 'over', 'banner', 'world', 'resize', 'danger', 'pop'].map((k) => [k, noop]));
const save = new Store(); save.d.set.gfx = 'low';
const g = new Game({}, save, { play: noop, mood: noop }, { ...hooks, renderer });

const HOP = 0.13;
/** One run. react: the bot's delay in seconds. */
function run(diff, { react = 0.11, limit = 150, dt = 1 / 60 } = {}) {
  save.d.diff = diff; save.d.skill = 0.18; g.begin(); let wait = 0, t = 0, stuck = 0, at = 0;
  const open = (r, x) => { const l = g.lanes.get(r); return l && Math.abs(x) <= 6 && !l.blocked.has(x); };
  const clear = (l, x, a, b) => l.movers.every((m) => { for (let s = a; s <= b; s += 0.04) if (Math.abs(m.x + l.v * s - x) < m.len / 2 + 0.32) return false; return true; });
  const ok = (r, x, stay) => {
    const l = g.lanes.get(r); if (!l) return false; if (l.type === 'garden') return open(r, Math.round(x)); if (l.type === 'road') return clear(l, Math.round(x), 0, HOP + react + stay);
    if (l.type === 'rail') return l.train.st === 'idle' || (l.train.st === 'warn' && l.train.t > HOP + react + 0.25);
    return l.movers.some((m) => { const mx = m.x + l.v * HOP; return Math.abs(mx - (l.v ? x : Math.round(x))) < m.len / 2 + 0.12 && Math.abs(mx + l.v * 0.5) < 6.8; });
  };
  const route = (r, x) => { // the first hop towards the nearest column of this garden that leads on
    const seen = new Set([r + ',' + x]), q = [[r, x, null]];
    while (q.length) {
      const [a, b, first] = q.shift(), up = g.lanes.get(a + 1); if (a > r && up?.type !== 'garden') return first; if (a === r && up?.type !== 'garden' && first && ok(a + 1, b, 0.3)) return first;
      for (const [dx, dr] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nr = a + dr, nx = b + dx, k = nr + ',' + nx; if (seen.has(k) || nr <= g.gloom + 0.5 || g.lanes.get(nr)?.type !== 'garden' || !open(nr, nx)) continue; seen.add(k); q.push([nr, nx, first || [dx, dr]]); }
    }
    return null;
  };
  while (g.state === 'play' && t < limit) {
    g.update(dt); t += dt; wait -= dt; const p = g.p; if (g.score > at) { at = g.score; stuck = 0; } else stuck += dt;
    if (![p.x, p.row, g.gloom].every(Number.isFinite)) bad(`${diff}: the Lumo is at ${p.x}, ${p.row}, the Gloom at ${g.gloom}`);
    if (g.lanes.size > 60) bad(`${diff}: ${g.lanes.size} lanes are kept`);
    if (p.hop || wait > 0) continue; const l = g.lanes.get(p.row); let m = null;
    if (ok(p.row + 1, p.x, 0.12)) m = [0, 1]; else if (l.type === 'garden') m = route(p.row, Math.round(p.x));
    else if (l.type === 'road' || l.type === 'rail') { if (!ok(p.row, p.x, 0.25) || stuck > 1.2) m = [[1, 0], [-1, 0], [0, -1]].find(([a, b]) => Math.abs(p.x + a) <= 6 && p.row + b > g.gloom + 1 && ok(p.row + b, p.x + a, 0.25)) || null; }
    else { const side = p.x + l.v * 0.8 > 5 ? -1 : p.x + l.v * 0.8 < -5 ? 1 : stuck > 1.5 ? (Math.random() < 0.5 ? 1 : -1) : 0; if (side && ok(p.row, p.x + side, 0)) m = [side, 0]; else if (side && ok(p.row - 1, p.x, 0.2) && p.row - 1 > g.gloom + 1) m = [0, -1]; }
    if (m) { g.move(...m); wait = HOP + react * (0.6 + Math.random() * 0.8); }
  }
  const score = g.score, end = g.dead?.cause || 'time'; for (let i = 0; g.dead && !g.dead.done && i < 120; i++) g.update(dt); return { score, end };
}

/** From every place you can stand in a garden or on still lilies there is a way on. */
function deadEnds(diff, rows = 400) {
  save.d.diff = diff; g.state = 'menu'; g.reset(); const all = new Map(); let cells = 0;
  for (let k = 0; k < rows; k += 10) { g.p.row = k; g.score = k; g.fill(); for (const [r, l] of g.lanes) if (!all.has(r)) all.set(r, l.cells ? new Set(l.cells) : null); }
  for (let r = 4; r < rows - 30; r++) for (const x of all.get(r) || []) {
    cells++; const seen = new Set([r + ',' + x]), q = [[r, x]]; let out = false;
    while (q.length && !out) { const [a, b] = q.shift(); if (all.get(a + 1) === null) { out = true; break; } for (const [nr, nx] of [[a + 1, b], [a, b + 1], [a, b - 1]]) { const k = nr + ',' + nx; if (!seen.has(k) && all.get(nr)?.has(nx)) { seen.add(k); q.push([nr, nx]); } } }
    if (!out) bad(`${diff}: no way on from row ${r}, column ${x}`);
  }
  return cells;
}

const N = +process.argv[2] || 12, mean = {};
for (const d of DIFF_IDS) { const cells = deadEnds(d), l = Array.from({ length: N }, () => run(d)), ends = {}; for (const r of l) ends[r.end] = (ends[r.end] || 0) + 1; mean[d] = l.reduce((a, r) => a + r.score, 0) / N; console.log(`${d.padEnd(9)} ${N} runs, ${mean[d].toFixed(0).padStart(4)} rows on average, best ${Math.max(...l.map((r) => r.score))}; ends ${JSON.stringify(ends)}; ${cells} places all lead on`); }
if (mean.easy < 25) bad('the bot barely gets anywhere on Easy'); if (mean.elite >= mean.easy) bad('Elite is not harder than Easy');
if (!WORLDS.every((w) => w.sky && w.road)) bad('a world has no look');

// the save: sparks add up over the copies, and what one device bought is there on the other
const KEY = 'lumo-leap-v1', SYNC = 'oolo.sync.lumo-leap.v1'; for (const k of Object.keys(store)) delete store[k];
const phone = new Store(); if (phone.d.sparks !== 50) bad(`a new player has ${phone.d.sparks} sparks`);
phone.d.sparks += 100; if (!phone.buy('lumo', { id: 'ember', cost: 60 })) bad('could not buy'); phone.record('hard', 41, 'pip'); phone.save(true); if (phone.d.sparks !== 90) bad(`90 sparks expected, got ${phone.d.sparks}`);
const account = store[SYNC]; delete store[KEY]; store[SYNC] = account; const pc = new Store();
if (pc.d.sparks !== 90 || !pc.d.own.lumo.includes('ember') || pc.d.best.hard !== 41) bad('the second device did not get the account’s progress');
pc.d.sparks += 10; pc.save(); if (new Store().d.sparks !== 100) bad('sparks were lost on reload');
if (phone.takeGift() !== 20 || phone.giftReady()) bad('the daily gift'); delete store[KEY]; if (new Store().giftReady()) bad('the daily gift could be taken again on another device');
console.log('ok   the save adds up over two devices');
process.exit(0);
