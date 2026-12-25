// Copied by `npm run gen:games` from public/patchlands/world.js: do not edit here.
/* Patchlands: the rules. Who owns which cell of the mat, spools and their thread, rivals that think, and power-ups.
   Nothing here draws or listens: game.js does that for one player, and the server runs the same file for a match with
   friends (docs/multiplayer.md). There, every page keeps a copy of the world and follows it with the server's log.
   A copy must come out the same in every browser, so what decides about cells uses only + - * / and comparisons:
   sin, cos and hypot may differ in the last digit from one browser to the next. */
const { PI, sin, cos, hypot, atan2, min, max, abs, floor, round, sqrt } = Math;
const TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
export const angd = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
/** Places are kept to a hundredth: that is how they travel, and every copy has to work with the same numbers. */
const cent = (v) => round(v * 100) / 100;

/* =====================================================================  difficulty
   A rival has a level (1 to 5), shown as pips on its name tag, and a style. The level is how well it plays: how fast it
   reacts, how far it sees, whether it notices danger, how straight it steers. The style is what it likes to do.
   A difficulty is how many rivals there are and which levels they come in. */
export const BOTS = [
  { name: 'Rookie', c: '#8fe0a6', react: .4, notice: .3, sense: .5, hunt: .12, nerve: .6, care: .75, size: .7, wob: .42, sp: .9, raid: .6, loot: 0 },
  { name: 'Stitcher', c: '#7cc0ff', react: .25, notice: .6, sense: .75, hunt: .45, nerve: .8, care: .9, size: .85, wob: .2, sp: .95, raid: .9, loot: .15 },
  { name: 'Tailor', c: '#ffd23e', react: .15, notice: .88, sense: 1, hunt: 1, nerve: 1, care: 1, size: 1, wob: .07, sp: 1, raid: 1.1, loot: .4 },
  { name: 'Snipper', c: '#ff9d45', react: .09, notice: 1, sense: 1.3, hunt: 1.7, nerve: 1.04, care: 1.05, size: 1.12, wob: 0, sp: 1.02, raid: 1.35, loot: .7 },
  { name: 'Master', c: '#ff5f74', react: .05, notice: 1, sense: 1.6, hunt: 2.6, nerve: 1.08, care: 1.1, size: 1.25, wob: 0, sp: 1.05, raid: 1.6, loot: 1 },
];
export const STYLES = [ // nibbler, patcher, hunter, baron
  { d: [4, 7], w: [4, 7], care: 1.4, sense: 7, nerve: .8, hunt: .15, len: 34 },
  { d: [6, 11], w: [5, 10], care: 1.2, sense: 10, nerve: .95, hunt: .35, len: 52 },
  { d: [4, 9], w: [4, 8], care: 1, sense: 15, nerve: 1.05, hunt: .6, len: 46 },
  { d: [10, 17], w: [8, 15], care: .95, sense: 10, nerve: .95, hunt: .35, len: 84 },
];
export const brainOf = (lv, st = STYLES[1]) => { const L = BOTS[lv - 1]; return { ...st, lv, st, d: st.d.map((v) => v * L.size), w: st.w.map((v) => v * L.size), len: st.len * L.size, care: st.care * L.care, sense: st.sense * L.sense, nerve: st.nerve * L.nerve, hunt: st.hunt * L.hunt, react: L.react, notice: L.notice, wob: L.wob, sp: L.sp, raid: L.raid, loot: L.loot }; };
// mix: how many rivals of each level. sp: their pace next to a person's. vsMe: how keen they are on a person's thread.
export const MODES = [
  { name: 'Easy', desc: 'Sleepy rivals. Crossing your own thread is safe.', mix: [5, 3, 0, 0, 0], sp: .86, self: false, vsMe: .35 },
  { name: 'Medium', desc: "Rivals start to bite. Don't cross your own thread.", mix: [2, 5, 3, 0, 0], sp: .94, self: true, vsMe: .7 },
  { name: 'Hard', desc: 'Quick rivals who watch for a loose thread.', mix: [0, 3, 5, 4, 0], sp: 1, self: true, vsMe: 1 },
  { name: 'Elite', desc: 'Fourteen sharp rivals, and most carry scissors.', mix: [0, 0, 3, 6, 5], sp: 1.03, self: true, vsMe: 1.3 },
  { name: 'Adaptive', desc: 'Rivals keep up with you, run after run.', self: true },
];
/** The level of a rival coming in, by a difficulty's mix. */
export const levelOf = (mix, random) => { let r = random() * mix.reduce((a, b) => a + b); for (let l = 0; l < 5; l++) if ((r -= mix[l]) < 0) return l + 1; return 3; };
export const NAMES = ['Bobbin', 'Moss', 'Tweed', 'Pippa', 'Nettle', 'Corduroy', 'Selvedge', 'Juno', 'Velcro', 'Biscuit', 'Felix', 'Paisley', 'Otto', 'Mango', 'Ribbon', 'Hemlock', 'Dot', 'Tassel', 'Waffle', 'Kiki', 'Bramble', 'Seamus', 'Frankie', 'Olive', 'Needles', 'Pom Pom', 'Zigzag', 'Yarnold'];

/* =====================================================================  the mat  */
export const R = 70, C = .3, W = Math.ceil(2 * R / C) + 10, OFF = W * C / 2, OUT = 255, NMAX = 16;
export const ci = (v) => clamp(floor((v + OFF) / C), 0, W - 1), cw = (i) => (i + .5) * C - OFF;
const BARE = new Uint8Array(W * W);
let cells = 0;
for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (cw(x) * cw(x) + cw(y) * cw(y) > R * R) BARE[y * W + x] = OUT; else cells++;
export const CELLS = cells;
export function eachDisc(x, z, r, f) { const x0 = ci(x - r), x1 = ci(x + r), y0 = ci(z - r), y1 = ci(z + r), r2 = r * r; for (let y = y0; y <= y1; y++) for (let q = x0; q <= x1; q++) { const dx = cw(q) - x, dz = cw(y) - z; if (dx * dx + dz * dz <= r2) f(y * W + q); } }
// Scratch space for the searches. One search ends before the next begins, so all worlds share it.
const vis = new Uint32Array(W * W), stack = new Int32Array(W * W);
let mark = 1;

/* =====================================================================  spools  */
export const SPEED = 9.4, TURN = 7.2, ZIP = 1.42;
/** With friends, the n-th person wears the n-th of these fabrics (their places in game.js): eight that nobody mixes up. */
export const WORN = [0, 2, 1, 6, 4, 5, 10, 3], FABRIC_COUNT = 16;
export const LASTS = { zip: 5, wax: 7 }; // seconds
const KINDS = ['zip', 'wax', 'swatch'];
/** One step of a spool on its own: turns towards `ta`, moves, stays on the mat. Pages use it to move ahead of the server. */
export function glide(p, v, dt) {
  const step = clamp(angd(p.a, p.ta), -TURN * dt, TURN * dt); p.a += step;
  p.x += cos(p.a) * v * dt; p.z += sin(p.a) * v * dt;
  const r = hypot(p.x, p.z), lim = R - 1; if (r > lim) { p.x *= lim / r; p.z *= lim / r; }
  return step;
}
/** The thread behind a spool. */
export class Path {
  constructor() { this.x = []; this.z = []; this.clear(); }
  clear() { this.x.length = this.z.length = 0; this.bx = [1e9, 1e9, -1e9, -1e9]; }
  add(x, z) { this.x.push(x); this.z.push(z); const b = this.bx; b[0] = min(b[0], x); b[1] = min(b[1], z); b[2] = max(b[2], x); b[3] = max(b[3], z); }
}
/** How far a point is from a spool's thread, and which point of it is nearest. `skip`: leave out the newest points. */
export function toThread(x, z, q, skip = 0) { const X = q.th.x, Z = q.th.z; let b = 1e9, j = -1; for (let i = 0, n = X.length - skip; i < n; i++) { const dx = X[i] - x, dz = Z[i] - z, d = dx * dx + dz * dz; if (d < b) { b = d; j = i; } } return [sqrt(b), j]; }

// A thread travels as whole hundredths: the first point, then the way to each next one.
const thin = (X, Z) => { const o = []; let px = 0, pz = 0; for (let i = 0; i < X.length; i++) { const x = round(X[i] * 100), z = round(Z[i] * 100); o.push(x - px, z - pz); px = x; pz = z; } return o; };
const thick = (o) => { const X = [], Z = []; let x = 0, z = 0; for (let i = 0; i < o.length; i += 2) { x += o[i]; z += o[i + 1]; X.push(x / 100); Z.push(z / 100); } return [X, Z]; };

/**
 * What a page adds to the rules, all optional:
 *   dying(p, by, how), died(p, by, how, pct)   a patch comes apart: before and after its cells are free
 *   land(p, cells, lost, x, z) => true         new land. True: the page clears the thread itself, when it is done with it
 *   spawn(p, cells), power(p, kind), drop(d), take(d), lead(id, was), level(p, tagged)
 */
export class World {
  /** `log`: collects what happens, as short lists that `apply` of another world understands. */
  constructor({ random = Math.random, on = {}, log = null } = {}) {
    Object.assign(this, { random, on, log });
    this.owner = BARE.slice();
    this.count = new Int32Array(NMAX);
    this.dirty = new Uint8Array(NMAX);
    this.bb = Array.from({ length: NMAX }, () => [0, 0, 0, 0]);
    this.players = []; // a player's place in here is their id - 1
    this.drops = [];
    this.T = 0; this.leader = 0; this.dropN = 0;
    this.mode = MODES[0];
  }
  reset() { this.owner.set(BARE); this.count.fill(0); this.dirty.fill(0); this.players.length = this.drops.length = 0; this.leader = 0; }
  rnd(a, b) { return a + this.random() * (b - a); }
  at(x, z) { return this.owner[ci(z) * W + ci(x)]; }
  pctOf(id) { return this.count[id] / CELLS * 100; }
  /** The level of a rival that comes back. The page has its own way for Adaptive. */
  nextLevel() { return levelOf(this.mode.mix, this.random); }

  /** A spool, not on the mat yet. `person`: moves at full speed, and rivals treat its thread as the difficulty says. */
  add({ name, brain = null, person = false, again = true, th = new Path() }) {
    const p = { id: this.players.length + 1, name, brain, person, again, alive: false, hold: false, go: 0, x: 0, z: 0, a: 0, ta: 0, kills: 0, out: false, back: 0, hd: 0, zip: 0, wax: 0, safe: 0, think: 0, look: 0, plan: 'idle', way: [], lean: 0, th };
    this.players.push(p); return p;
  }

  /* ---------- land ---------- */
  setCell(i, id) {
    const { owner, count, dirty } = this, o = owner[i]; if (o === id || o === OUT) return false;
    if (o) { count[o]--; dirty[o] = 1; }
    owner[i] = id;
    if (id) { const b = this.bb[id], x = i % W, y = (i / W) | 0; if (!count[id]) { b[0] = b[2] = x; b[1] = b[3] = y; } else { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } count[id]++; dirty[id] = 1; }
    return true;
  }
  /** Claims the trail and everything it closes off. Returns the cells that changed hands. */
  claimLoop(id, X, Z) {
    const { owner } = this, fresh = [], lost = new Set(), rim = (R - 1.9) * (R - 1.9);
    const take = (i) => { const o = owner[i]; if (o === id || o === OUT) return; if (o) lost.add(o); this.setCell(i, id); fresh.push(i); };
    for (let k = 0; k < X.length; k++) {
      // Hugging the rim also claims the sliver between thread and rim, which nobody could ever reach.
      const r = X[k] * X[k] + Z[k] * Z[k] > rim ? 1.9 : .42; eachDisc(X[k], Z[k], r, take);
      if (k) eachDisc((X[k] + X[k - 1]) / 2, (Z[k] + Z[k - 1]) / 2, r, take);
    }
    const b = this.bb[id], x0 = b[0] - 1, y0 = b[1] - 1, x1 = b[2] + 1, y1 = b[3] + 1, m = ++mark;
    let sp = 0; const push = (i) => { if (vis[i] !== m && owner[i] !== id) { vis[i] = m; stack[sp++] = i; } };
    for (let x = x0; x <= x1; x++) { push(y0 * W + x); push(y1 * W + x); }
    for (let y = y0; y <= y1; y++) { push(y * W + x0); push(y * W + x1); }
    while (sp) { const i = stack[--sp], x = i % W, y = (i / W) | 0; if (x > x0) push(i - 1); if (x < x1) push(i + 1); if (y > y0) push(i - W); if (y < y1) push(i + W); }
    const n = fresh.length;
    for (let k = 0; k < n; k++) for (const s of [fresh[k] - 1, fresh[k] + 1, fresh[k] - W, fresh[k] + W]) {
      push(s); while (sp) { const i = stack[--sp]; push(i - 1); push(i + 1); push(i - W); push(i + W); take(i); }
    }
    return { fresh, lost };
  }
  /** Scraps too small to see go back to the mat. */
  dropScraps(id) {
    const { owner } = this, b = this.bb[id], m = ++mark;
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const s = y * W + x; if (owner[s] !== id || vis[s] === m) continue;
      let head = 0, n = 1; stack[0] = s; vis[s] = m;
      while (head < n) { const i = stack[head++]; for (const j of [i - 1, i + 1, i - W, i + W]) if (owner[j] === id && vis[j] !== m) { vis[j] = m; stack[n++] = j; } }
      if (n < 30) for (let k = 0; k < n; k++) this.setCell(stack[k], 0);
    }
  }
  /** The thread came home. */
  closeLoop(p) {
    p.th.x.push(p.x); p.th.z.push(p.z);
    const pts = thin(p.th.x, p.th.z); this.log?.push(['c', p.id, pts]);
    this.sewLoop(p, pts);
  }
  sewLoop(p, pts) {
    if (!p.keep) p.out = false; const [X, Z] = thick(pts), { fresh, lost } = this.claimLoop(p.id, X, Z);
    this.landed(p, fresh, lost, X.at(-1), Z.at(-1));
  }
  /** Land without a loop. If the spool is out, its thread counts as closed too. */
  swatch(p, x, z, pts) {
    const fresh = [], lost = new Set();
    eachDisc(x, z, 5.2, (i) => { const o = this.owner[i]; if (o === p.id || o === OUT) return; if (o) lost.add(o); this.setCell(i, p.id); fresh.push(i); });
    if (pts) { if (!p.keep) p.out = false; const c = this.claimLoop(p.id, ...thick(pts)); for (const i of c.fresh) fresh.push(i); c.lost.forEach((v) => lost.add(v)); }
    this.landed(p, fresh, lost, x, z);
  }
  landed(p, fresh, lost, x, z) {
    if (fresh.length) for (const v of lost) { this.dropScraps(v); const q = this.players[v - 1]; if (q && q.alive && this.count[v] < 40) this.die(q, p, 'swallowed'); }
    // keep: this copy's spool is already on its next trip, and that thread stays (follow.js)
    const later = fresh.length && this.on.land?.(p, fresh, lost, x, z); if (!later && !p.keep) p.th.clear();
  }

  /* ---------- coming and going ---------- */
  spawn(p, x, z) {
    const { random, players } = this;
    if (x === undefined) {
      let ok = false;
      for (let i = 0; i < 70 && !ok; i++) { const a = random() * TAU, r = random() ** .5 * (R - 7); x = cos(a) * r; z = sin(a) * r; ok = players.every((q) => q === p || !q.alive || hypot(q.x - x, q.z - z) > 13); for (let k = 0; ok && k < 12; k++) if (this.at(x + cos(k * TAU / 12) * 4.4, z + sin(k * TAU / 12) * 4.4)) ok = false; if (ok && this.at(x, z)) ok = false; }
      if (!ok) return false;
    }
    p.a = p.ta = cent(random() * TAU); this.log?.push(['s', p.id, round(x * 100), round(z * 100), round(p.a * 100)]);
    this.settle(p, cent(x), cent(z)); return true;
  }
  settle(p, x, z) {
    Object.assign(p, { x, z, alive: true, out: false, plan: 'idle', way: [], safe: this.T + 3, zip: 0, wax: 0, hd: 0, think: 0 }); p.th.clear();
    const fresh = []; eachDisc(x, z, 3.5, (i) => { if (this.setCell(i, p.id)) fresh.push(i); });
    this.on.spawn?.(p, fresh);
  }
  die(p, by, how) {
    if (!p.alive) return; p.alive = false;
    if (how !== 'swallowed') this.log?.push(['d', p.id, by?.id ?? 0, how]); // that one follows from the loop
    const pct = this.pctOf(p.id), b = this.bb[p.id]; this.on.dying?.(p, by, how);
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const i = y * W + x; if (this.owner[i] === p.id) this.setCell(i, 0); }
    this.dirty[p.id] = 0; p.th.clear(); p.out = false; p.back = this.T + (p.person ? 2 : this.rnd(2.5, 6));
    if (by && by !== p) by.kills++;
    this.on.died?.(p, by, how, pct);
  }
  setLevel(p, lv, st = STYLES[floor(this.random() * 4)]) { if (p.brain?.lv === lv) return; p.brain = brainOf(lv, st); this.log?.push(['l', p.id, lv]); this.on.level?.(p); }

  /* ---------- power-ups ---------- */
  addDrop() { for (let i = 0; i < 20; i++) { const a = this.random() * TAU, r = this.random() ** .5 * (R - 6), x = cent(cos(a) * r), z = cent(sin(a) * r); if (this.at(x, z)) continue; this.putDrop(++this.dropN, KINDS[floor(this.random() * 3)], x, z); return; } }
  putDrop(n, kind, x, z) { const d = { n, kind, x, z }; this.log?.push(['p', n, KINDS.indexOf(kind), round(x * 100), round(z * 100)]); this.drops.push(d); this.on.drop?.(d); }
  takeDrop(i) { const [d] = this.drops.splice(i, 1); this.on.take?.(d); return d; }
  power(p, kind, n = 0) {
    this.log?.push(['t', n, p.id, KINDS.indexOf(kind)]); this.on.power?.(p, kind);
    if (kind !== 'swatch') { p[kind] = this.T + LASTS[kind]; return; }
    const x = cent(p.x), z = cent(p.z), pts = p.out ? thin(p.th.x, p.th.z) : 0;
    this.log?.push(['w', p.id, round(x * 100), round(z * 100), pts]); this.swatch(p, x, z, pts);
  }

  /* ---------- rivals ---------- */
  nearestOwn(p, reach = 60) { let best = null; for (let r = .9; r < reach && !best; r += 1.1) { const n = min(40, 8 + floor(r * 1.2)); for (let k = 0; k < n; k++) { const a = p.a + PI + k * TAU / n, x = p.x + cos(a) * r, z = p.z + sin(a) * r; if (hypot(x, z) < R - .5 && this.at(x, z) === p.id) { best = { x: x + cos(a) * .7, z: z + sin(a) * .7, d: r }; break; } } } return best; }
  /** Every rival, however slow to think, turns away from its own thread just ahead (a Rookie now and then forgets). */
  reflex(p) {
    p.look = this.T + .07; if (!p.out || p.th.x.length < 9 || (p.brain.lv === 1 && this.random() < .12)) return;
    for (const r of [.9, 1.7, 2.5]) if (toThread(p.x + cos(p.a) * r, p.z + sin(p.a) * r, p, 6)[0] < .8) { this.steer(p, p.home ? atan2(p.home.z - p.z, p.home.x - p.x) : p.ta, true); return; }
  }
  steer(p, want, sure) {
    const w = sure ? 0 : p.brain.wob; if (w) want += (this.random() - .5) * 2 * w;
    let best = want, bc = 1e9;
    for (const o of [0, .35, -.35, .75, -.75, 1.2, -1.2, 1.8, -1.8, 2.6, -2.6]) {
      let c = abs(o); const a = want + o;
      for (const r of [1.1, 2.2, 3.6]) { const x = p.x + cos(a) * r, z = p.z + sin(a) * r; if (hypot(x, z) > R - 1) c += 6 / r; if (p.out && toThread(x, z, p, 6)[0] < .95) c += 14 / r; }
      if (c < bc) { bc = c; best = a; }
    }
    p.ta = best;
  }
  newPlan(p) {
    const B = p.brain, { random } = this; let best = null, bs = -1e9;
    for (let k = 0; k < 9; k++) {
      const a = random() * TAU, c = cos(a), s = sin(a), depth = this.rnd(...B.d), width = this.rnd(...B.w) * (random() < .5 ? -1 : 1); let r = 0; while (r < 44 && this.at(p.x + c * r, p.z + s * r) === p.id) r += .8; if (r >= 44) continue;
      const ex = p.x + c * r, ez = p.z + s * r, A = [ex + c * depth, ez + s * depth], D = [A[0] - s * width, A[1] + c * width], m = [(ex + D[0]) / 2, (ez + D[1]) / 2], o = this.at(...m);
      let sc = random() * 1.5 - r * .07 + (o === OUT ? -6 : o === p.id ? -2 : o ? B.raid : 1); if (hypot(...A) > R - 1.5) sc -= 3; for (const q of this.players) if (q !== p && q.alive && hypot(q.x - m[0], q.z - m[1]) < 9) sc -= 1;
      if (sc > bs) { bs = sc; best = [A, D]; }
    }
    if (best) { p.way = best.map(([x, z]) => { const l = hypot(x, z), k = l > R - 2 ? (R - 2) / l : 1; return [x * k, z * k]; }); p.plan = 'go'; }
  }
  think(p) {
    const B = p.brain, { T, players, random } = this; p.think = T + B.react * this.rnd(.75, 1.25);
    const len = p.th.x.length * .3;
    if (p.out) {
      const h = this.nearestOwn(p); p.home = h; p.hd = h ? h.d : 99; let threat = 99;
      for (const q of players) if (q !== p && q.alive && !(p.wax > T)) { if (hypot(q.x - p.x, q.z - p.z) < 40) threat = min(threat, toThread(q.x, q.z, p)[0]); }
      if (threat > 2 && random() > B.notice) threat = 99; // the low levels miss things
      if (p.plan !== 'back' && ((threat < p.hd * B.care + 2.2 && p.plan !== 'hunt') || len > B.len || threat < p.hd * .7)) p.plan = 'back';
    } else { p.hd = 0; if (p.plan === 'back') p.plan = 'idle'; }
    if (p.plan === 'hunt') { const q = p.prey; const [d, i] = q.alive && q.out ? toThread(p.x, p.z, q, 4) : [99, -1]; if (i < 0 || d > B.sense * 1.5) p.plan = p.out ? 'back' : 'idle'; else { this.steer(p, atan2(q.th.z[i] - p.z, q.th.x[i] - p.x)); return; } }
    if (p.plan === 'idle' || (p.plan === 'go' && len < 7)) for (const q of players) {
      if (q === p || !q.alive || !q.out || q.wax > T || q.safe > T || q.th.x.length < 8) continue; const k = q.person ? this.mode.vsMe : 1;
      if (random() > B.hunt * .35 * k) continue; const [d] = toThread(p.x, p.z, q, 4); if (d < B.sense * (.5 + .5 * k) && d < q.hd * B.nerve + 1.5) { p.plan = 'hunt'; p.prey = q; return; }
    }
    if (p.plan === 'idle' && B.loot && random() < B.loot) for (const d of this.drops) if (hypot(d.x - p.x, d.z - p.z) < 6 + B.loot * 12) { p.way = [[d.x, d.z]]; p.plan = 'go'; break; }
    if (p.plan === 'idle') this.newPlan(p);
    if (p.plan === 'go') { const w = p.way[0]; if (!w) p.plan = 'back'; else { if (hypot(w[0] - p.x, w[1] - p.z) < 1.4) p.way.shift(); this.steer(p, atan2(w[1] - p.z, w[0] - p.x)); } }
    if (p.plan === 'back') { const h = p.home; if (h) this.steer(p, atan2(h.z - p.z, h.x - p.x)); else if (!p.out) p.plan = 'idle'; else this.steer(p, p.a); }
  }

  /* ---------- one tick ---------- */
  tick(dt) {
    const T = this.T += dt, { players, mode, random } = this;
    // when a person has nearly the whole mat, rivals stop coming back, so that it can be finished
    const full = players.some((p) => p.person && this.pctOf(p.id) > 78);
    for (const p of players) {
      if (!p.alive) { if (p.again && T > p.back && !(full && !p.person)) { if (!this.spawn(p)) p.back = T + 2; else if (p.person) p.go = T + .8; else this.setLevel(p, this.nextLevel()); } continue; }
      if (p.hold || T < p.go) { p.a += angd(p.a, p.ta) * min(1, dt * 7); continue; }
      if (p.brain && T > p.think) this.think(p);
      if (p.brain && T > p.look) this.reflex(p);
      const ox = p.x, oz = p.z, step = glide(p, SPEED * (p.person ? 1 : mode.sp * p.brain.sp) * (p.zip > T ? ZIP : 1), dt); p.lean = lerp(p.lean, clamp(step / dt / TURN, -1, 1), dt * 9);
      const o = this.at(p.x, p.z);
      if (o === p.id) { if (p.out) this.closeLoop(p); }
      else {
        if (!p.out) { p.out = true; p.th.add(ox, oz); }
        const X = p.th.x, n = X.length; if (hypot(p.x - X[n - 1], p.z - p.th.z[n - 1]) >= .3) p.th.add(p.x, p.z);
        if (mode.self && n > 12 && toThread(p.x, p.z, p, 8)[0] < .34 && !(p.wax > T)) { this.die(p, null, 'self'); continue; }
      }
      for (let i = this.drops.length; i--;) if (hypot(p.x - this.drops[i].x, p.z - this.drops[i].z) < 1.9) { const d = this.takeDrop(i); this.power(p, d.kind, d.n); }
    }
    for (const p of players) { // snips and head-on bumps
      if (!p.alive || p.hold) continue;
      for (const q of players) {
        if (q === p || !q.alive || !p.alive || q.hold) continue;
        if (q.out && !(q.wax > T) && !(q.safe > T)) { const b = q.th.bx; if (p.x > b[0] - 1 && p.x < b[2] + 1 && p.z > b[1] - 1 && p.z < b[3] + 1 && toThread(p.x, p.z, q, 3)[0] < .62) { this.die(q, p, 'snip'); continue; } }
        if (p.id < q.id && hypot(p.x - q.x, p.z - q.z) < 1.7) { const a = p.out ? p.th.x.length : -1, b = q.out ? q.th.x.length : -1; if (a < 0 && b < 0) { const d = atan2(q.z - p.z, q.x - p.x); p.x -= cos(d) * .12; p.z -= sin(d) * .12; q.x += cos(d) * .12; q.z += sin(d) * .12; } else if (a === b) { this.die(p, q, 'bump'); this.die(q, p, 'bump'); } else if (a > b) { if (!(p.wax > T) && !(p.safe > T)) this.die(p, q, 'bump'); } else if (!(q.wax > T) && !(q.safe > T)) this.die(q, p, 'bump'); }
      }
    }
    if (random() < dt * .16 && this.drops.length < 4) this.addDrop();
    this.lead();
  }
  /** Who holds the most land. */
  lead() { let l = 0; for (const p of this.players) if (p.alive && this.count[p.id] > (l ? this.count[l] : 0)) l = p.id; if (l !== this.leader) { const was = this.leader; this.leader = l; this.on.lead?.(l, was); } }

  /* =====================================================================  copies of a world  */
  /** Everything another world needs to go on from here, small enough to send. */
  pack() {
    const { T, owner } = this, left = (t) => max(0, cent(t - T)); let land = '', run = 0, was = 0;
    // Runs of cells, row by row: a letter for the owner ("a" is nobody) and a number. The mat's round edge is known.
    for (let i = 0; i < owner.length; i++) { const o = owner[i]; if (o === OUT) continue; if (o !== was) { land += String.fromCharCode(97 + was) + run; was = o; run = 0; } run++; }
    return {
      land: `${land}${String.fromCharCode(97 + was)}${run}`, drops: this.drops.map((d) => [d.n, KINDS.indexOf(d.kind), round(d.x * 100), round(d.z * 100)]), dropN: this.dropN,
      players: this.players.map((p) => ({ name: p.name, lv: p.brain?.lv ?? 0, person: p.person, alive: p.alive, x: cent(p.x), z: cent(p.z), a: cent(p.a), out: p.out, th: p.out ? thin(p.th.x, p.th.z) : 0, kills: p.kills, back: left(p.back), go: left(p.go), safe: left(p.safe), zip: left(p.zip), wax: left(p.wax) })),
    };
  }
  /** Takes over a packed world. The players must be there already (`add`), in any order: `map` gives this world's id for one in the pack. */
  unpack(data, map = (id) => id) {
    const { T, owner } = this; let i = 0;
    for (const [, who, n] of data.land.matchAll(/([a-z])(\d+)/g)) { const id = who === 'a' ? 0 : map(who.charCodeAt(0) - 97); for (let k = +n; k > 0; i++) if (owner[i] !== OUT) { this.setCell(i, id); k--; } }
    data.players.forEach((d, k) => {
      const p = this.players[map(k + 1) - 1]; Object.assign(p, { alive: d.alive, x: d.x, z: d.z, a: d.a, ta: d.a, out: d.out, kills: d.kills }); for (const t of ['back', 'go', 'safe', 'zip', 'wax']) p[t] = d[t] ? T + d[t] : 0;
      p.th.clear(); if (d.th) { const [X, Z] = thick(d.th); X.forEach((x, j) => p.th.add(x, Z[j])); }
    });
    for (const [n, kind, x, z] of data.drops) this.putDrop(n, KINDS[kind], x / 100, z / 100);
    this.dropN = data.dropN; this.lead();
  }
  /** Something from another world's log happens here too. */
  apply([what, ...e], map = (id) => id) {
    const who = (id) => this.players[map(id) - 1];
    if (what === 's') { const p = who(e[0]); p.a = p.ta = e[3] / 100; this.settle(p, e[1] / 100, e[2] / 100); }
    else if (what === 'c') this.sewLoop(who(e[0]), e[1]);
    else if (what === 'w') this.swatch(who(e[0]), e[1] / 100, e[2] / 100, e[3]);
    else if (what === 'd') this.die(who(e[0]), e[1] ? who(e[1]) : null, e[2]);
    else if (what === 'p') this.putDrop(e[0], KINDS[e[1]], e[2] / 100, e[3] / 100);
    else if (what === 't') { const i = this.drops.findIndex((d) => d.n === e[0]), p = who(e[1]), kind = KINDS[e[2]]; if (i >= 0) this.takeDrop(i); this.on.power?.(p, kind); if (kind !== 'swatch') p[kind] = this.T + LASTS[kind]; }
    else if (what === 'l') { const p = who(e[0]); p.brain = brainOf(e[1]); this.on.level?.(p); }
  }
}
