// Plays the engine's phases back as motion: swaps, squash, bursts, beams,
// ribbons and flights. Everything is placed in cell units and scaled at draw time.
import { W, H, N, K, S, HUMBUG_NEED } from './engine.js';
import { Gfx } from './gfx.js';

export const NAMES = ['heart', 'orange', 'star', 'leaf', 'ring', 'plum'];
const SUF = ['', 'h', 'v', 'w', 's'];
const TINT = [[1, .16, .32], [1, .52, .10], [1, .82, .12], [.16, .82, .28], [.18, .60, 1], [.68, .26, 1]];
const RAIN = [0, 1, 2, 3, 4, 5];
const xOf = c => c % W, yOf = c => (c / W) | 0, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k, io = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
const back = k => 1 + 2.6 * (k - 1) ** 3 + 1.6 * (k - 1) ** 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// Falling: time taken for the first n steps. Quickens, then holds a top speed.
const T_FALL = n => n <= 3 ? 88 * Math.sqrt(n) : 88 * Math.sqrt(3) + 27 * (n - 3);
const N_FALL = t => { const a = 88 * Math.sqrt(3); return t <= a ? (t / 88) ** 2 : 3 + (t - a) / 27; };

export class Board {
  constructor(canvas, hooks) {
    this.cv = canvas; this.k = hooks; this.g = new Gfx(canvas); this.P = new Map(); this.now = 0; this.evs = []; this.anims = []; this.parts = []; this.beamsL = []; this.arcs = []; this.pops = []; this.flights = []; this.gfx2 = [];
    this.jam = new Float32Array(N); this.honey = new Float32Array(N); this.jamT = new Float32Array(N); this.honeyT = new Float32Array(N); this.bytes = new Uint8Array(N * 4);
    this.shake = 0; this.zoom = 0; this.ox = this.oy = 0; this.cell = 50; this.busy = false; this.calm = false; this.sel = -1; this.cur = -1; this.mode = null; this.hint = null; this.glT = 0; this.slow = 1;
    this.input();
    canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => this.g.init());
  }
  async loadArt() {
    const img = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = 'art/' + s; });
    const [atlas, map, ham, pin, gin, fly] = await Promise.all([img('atlas.webp'), fetch('art/atlas.json').then(r => r.json()), img('hammer.webp'), img('pin.webp'), img('ginger.webp'), img('bug-fly.webp')]);
    this.A = map; const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); const U = this.U = {}, reg = (n, X, Y, w, h) => { U[n] = [(X + .5) / 1024, (Y + .5) / 1024, (w - 1) / 1024, (h - 1) / 1024]; };
    x.drawImage(ham, 4, 4, 248, 248); reg('hammer', 0, 0, 256, 256); x.drawImage(pin, 260, 4, 248, 248); reg('pin', 256, 0, 256, 256); x.drawImage(gin, 516, 4, 165, 248); reg('ginger', 512, 0, 172, 256); x.drawImage(fly, 772, 4, 248, 248); reg('fly', 768, 0, 256, 256);
    // swirl gate, belt arrow, exit arrow, cursor, pointing hand
    const at = (X, Y, f) => { x.save(); x.translate(X, Y); f(); x.restore(); };
    at(128, 384, () => { for (let i = 0; i < 5; i++) { x.rotate(Math.PI * 2 / 5); x.strokeStyle = '#fff'; x.lineCap = 'round'; for (let j = 0; j < 26; j++) { const a = j * .11, r = 104 - j * 3.3; x.globalAlpha = .95 - j * .03; x.lineWidth = 20 - j * .6; x.beginPath(); x.arc(0, 0, r, a, a + .13); x.stroke(); } } }); reg('gate', 0, 256, 256, 256);
    at(320, 320, () => { x.strokeStyle = '#fff'; x.lineWidth = 17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-13, -26); x.lineTo(15, 0); x.lineTo(-13, 26); x.stroke(); }); reg('chev', 256, 256, 128, 128);
    at(448, 320, () => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-44, -20); x.lineTo(44, -20); x.quadraticCurveTo(52, -14, 44, -6); x.lineTo(8, 34); x.quadraticCurveTo(0, 42, -8, 34); x.lineTo(-44, -6); x.quadraticCurveTo(-52, -14, -44, -20); x.fill(); }); reg('exit', 384, 256, 128, 128);
    at(640, 384, () => { x.strokeStyle = '#fff'; x.lineWidth = 15; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(-104, -52); x.lineTo(-104, -74); x.quadraticCurveTo(-104, -104, -74, -104); x.lineTo(-52, -104); x.stroke(); } }); reg('cursor', 512, 256, 256, 256);
    at(896, 384, () => { x.fillStyle = '#fff'; x.strokeStyle = '#4a1238'; x.lineWidth = 12; x.lineJoin = 'round'; x.rotate(-.35); const p = new Path2D('M-14,-96 Q0,-112 14,-96 L16,-22 Q38,-34 46,-12 Q68,-18 72,6 Q92,8 88,34 Q84,96 36,104 L-14,104 Q-40,96 -78,34 Q-88,12 -66,8 Q-48,8 -16,38 Z'); x.stroke(p); x.fill(p); }); reg('hand', 768, 256, 256, 256);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; const f = '"Caprasimo", Georgia, serif';
    for (let i = 0; i < 10; i++) { x.font = '96px ' + f; x.lineWidth = 16; x.strokeStyle = 'rgba(66,14,48,.92)'; x.strokeText(i, 48 + i * 96, 618); x.fillStyle = '#fff'; x.fillText(i, 48 + i * 96, 618); reg('d' + i, i * 96, 528, 96, 112); x.font = '104px ' + f; x.fillStyle = '#5a1030'; x.fillText(i, 48 + i * 96, 762); reg('k' + i, i * 96, 668, 96, 112); }
    this.g.textures(atlas, c); this.uiCanvas = c;
  }

  // ---- setting up ----
  start(game, world, seen) {
    this.G = game; this.world = world; this.P.clear(); this.evs.length = this.anims.length = this.parts.length = this.beamsL.length = this.arcs.length = this.pops.length = this.flights.length = this.gfx2.length = 0; this.sel = this.cur = -1; this.hint = null; this.mode = null; this.busy = true; this.queued = null; this.shake = this.zoom = 0; this.drag = null; this.idle = 0; this.freed = new Set(); this.gone = false;
    this.col = { tray: hex(world.tray), rim: hex(world.rim), jam: hex(world.jam), icing: !!game.L.gi };
    let x0 = 9, x1 = 0, y0 = 9, y1 = 0; for (const c of game.P.cells) { x0 = Math.min(x0, xOf(c)); x1 = Math.max(x1, xOf(c)); y0 = Math.min(y0, yOf(c)); y1 = Math.max(y1, yOf(c)); } this.bb = { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    for (const c of game.P.cells) if (game.kind[c]) this.make(game.id[c], c);
    for (let c = 0; c < N; c++) { this.jam[c] = this.jamT[c] = game.jam[c]; this.honey[c] = this.honeyT[c] = game.honey[c]; }
    this.belts = []; for (const b of game.L.be || []) b.forEach((c, i) => { const n = b[(i + 1) % b.length], dx = xOf(n) - xOf(c), dy = yOf(n) - yOf(c); this.belts.push({ c, a: Math.abs(dx) + Math.abs(dy) === 1 ? Math.atan2(dy, dx) : this.belts.length ? this.belts[this.belts.length - 1].a : 0 }); });
    this.layout(); if (seen) this.busy = false;
  }
  make(id, c, o = {}) {
    const G = this.G, p = { id, c, x: xOf(c), y: yOf(c), kind: G.kind[c], col: G.col[c], spec: G.spec[c], hp: G.hp[c], timer: G.timer[c], lock: G.lock[c], ox: 0, oy: 0, vx: 0, vy: 0, q: 0, vq: 0, sc: 1, a: 1, fl: 0, rot: 0, gl: -1, z: 0, ph: (id * .618 % 1) * 6.28, ...o }; this.P.set(id, p); return p;
  }
  async intro() {
    // The tray fills from the bottom up, column by column.
    const G = this.G; let last = 0;
    for (const p of this.P.values()) { const x = xOf(p.c), y = yOf(p.c), d = (this.bb.y0 + this.bb.h - 1 - y) * 38 + Math.abs(x - 4) * 26, from = y - 7.5; p.y = from; p.a = 0; last = Math.max(last, d); this.at(d, () => { p.a = 1; }); this.tw(330, k => { p.y = lerp(from, y, in2(k)); p.a = cl(k * 3); }, () => { p.y = y; p.vq = -7; if (Math.random() < .35) this.k.snd('land', x); }, d); }
    this.k.snd('pour'); await this.wait(last + 430); this.sync(); this.busy = false; this.idle = 0;
  }
  layout() {
    const r = this.k.rect(), b = this.bb || { x0: 0, y0: 0, w: 9, h: 9 }; this.dpr = Math.min(window.devicePixelRatio || 1, 2.5); const px = r.W * r.H * this.dpr * this.dpr; if (px > 5e6) this.dpr *= Math.sqrt(5e6 / px); if (this.lowRes) this.dpr = Math.min(this.dpr, 1.25);
    this.cell = Math.min(r.w / (b.w + .34), r.h / (b.h + .34), 92); this.ox = r.x + r.w / 2 - (b.x0 + b.w / 2) * this.cell; this.oy = r.y + r.h / 2 - (b.y0 + b.h / 2) * this.cell; this.g.size(r.W, r.H, this.dpr);
  }

  // ---- clock ----
  at(ms, f) { this.evs.push({ t: this.now + ms, f }); }
  wait(ms) { return new Promise(r => this.at(ms, r)); }
  tw(ms, f, end, delay = 0) { this.anims.push({ t: this.now + delay, d: ms, f, end }); }
  tick(ms) {
    const dt = Math.min(ms, 50) * this.slow; this.now += dt; const s = dt / 1000;
    // Run each event at the moment it was due, so whatever it starts keeps time even when a frame is long.
    for (const end = this.now; ;) { let n = -1; for (let i = 0; i < this.evs.length; i++) if (this.evs[i].t <= end && (n < 0 || this.evs[i].t < this.evs[n].t)) n = i; if (n < 0) { this.now = end; break; } const [e] = this.evs.splice(n, 1); this.now = e.t; e.f(); }
    for (let i = 0; i < this.anims.length; i++) { const a = this.anims[i]; if (this.now < a.t) continue; const k = a.d ? cl((this.now - a.t) / a.d) : 1; a.f(k); if (k >= 1) { a.dead = true; a.end && a.end(); } } this.anims = this.anims.filter(a => !a.dead);
    for (const p of this.P.values()) {
      if (p.ox || p.oy || p.vx || p.vy) { p.vx += (-380 * p.ox - 17 * p.vx) * s; p.vy += (-380 * p.oy - 17 * p.vy) * s; p.ox += p.vx * s; p.oy += p.vy * s; if (Math.abs(p.ox) + Math.abs(p.oy) + (Math.abs(p.vx) + Math.abs(p.vy)) * .05 < .002) p.ox = p.oy = p.vx = p.vy = 0; }
      if (p.q || p.vq) { p.vq += (-520 * p.q - 19 * p.vq) * s; p.q += p.vq * s; if (Math.abs(p.q) + Math.abs(p.vq) * .05 < .002) p.q = p.vq = 0; }
      if (p.fl > 0 && !p.keep) p.fl = Math.max(0, p.fl - s * 5); if (p.gl >= 0) { p.gl += s * 1.9; if (p.gl > 1) p.gl = -1; }
    }
    for (let c = 0; c < N; c++) { this.jam[c] += cl(this.jamT[c] - this.jam[c], -s * 5, s * 5); this.honey[c] += cl(this.honeyT[c] - this.honey[c], -s * 6, s * 5); }
    let w = 0; for (const p of this.parts) { p.life -= s; if (p.life <= 0) continue; p.vy += p.g * s; const f = Math.exp(-p.dr * s); p.vx *= f; p.vy *= f; p.x += p.vx * s; p.y += p.vy * s; p.rot += p.vr * s; this.parts[w++] = p; } this.parts.length = w;
    this.shake *= Math.exp(-s * 9); this.zoom *= Math.exp(-s * 10);
    this.glT -= s; if (this.glT < 0 && !this.calm) { this.glT = .32 + Math.random() * .5; const a = [...this.P.values()]; const p = a[(Math.random() * a.length) | 0]; if (p && p.kind === K.CANDY) p.gl = 0; }
    if (!this.busy && this.G && !this.gone) { this.idle += s; if (this.idle > 5 && !this.hint && !this.mode) this.findHint(); } if (this.hint) this.hint.t += s;
    this.stats(ms);
  }
  stats(ms) { // drop to a lighter mode if the device cannot keep up
    if (document.hidden) return; this.av = lerp(this.av || 16, ms, .02); if (!this.lowRes && this.now > 6000 && this.av > 26) { this.lowRes = true; this.layout(); }
  }
  findHint() {
    const m = this.G.listMoves(); if (!m.length) return; const G = this.G; let best = null, bs = -1;
    for (const [a, b] of m) { let s = Math.random(); if (G.isCombo(a, b)) s += 6; else { G.sw(a, b); for (const g of G.findGroups()) s += g.cells.size * 1.2 + [...g.cells].reduce((n, c) => n + (G.jam[c] ? .6 : 0), 0); G.sw(a, b); } if (s > bs) { bs = s; best = [a, b]; } }
    this.hint = { a: best[0], b: best[1], t: 0 };
  }

  // ---- playing phases ----
  async play(phases) {
    this.busy = true; this.sel = -1; this.hint = null; let top = 0;
    for (const p of phases) { if (p.cascade) top = Math.max(top, p.cascade); await this['p_' + p.p](p); }
    this.sync(); return top;
  }
  sync() { // the engine is always right
    const G = this.G, keep = new Set();
    for (const c of G.P.cells) { const id = G.id[c]; if (!G.kind[c]) continue; keep.add(id); let p = this.P.get(id); if (!p) p = this.make(id, c); p.c = c; p.x = xOf(c); p.y = yOf(c); p.kind = G.kind[c]; p.col = G.col[c]; p.spec = G.spec[c]; p.hp = G.hp[c]; p.timer = G.timer[c]; p.lock = G.lock[c]; p.a = 1; p.sc = 1; p.z = 0; p.rot = 0; p.keep = false; }
    for (const id of [...this.P.keys()]) if (!keep.has(id)) this.P.delete(id);
    for (let c = 0; c < N; c++) { this.jamT[c] = G.jam[c]; this.honeyT[c] = G.honey[c]; }
  }
  async p_swap(p) {
    const [A, B] = p.ids.map(i => this.P.get(i)); this.k.snd('swap'); const ax = A.x, ay = A.y, bx = xOf(p.b), by = yOf(p.b), cx = xOf(p.a), cy = yOf(p.a); A.z = 2; const d = p.combo ? 200 : 165;
    this.tw(d, k => { const e = io(k), h = Math.sin(k * Math.PI); A.x = lerp(ax, bx, e); A.y = lerp(ay, by, e); B.x = lerp(bx, cx, e); B.y = lerp(by, cy, e); A.sc = 1 + .16 * h; B.sc = 1 - .14 * h; }, () => { A.sc = B.sc = 1; A.z = 0; A.c = p.b; B.c = p.a; A.vq = B.vq = -3; }); A.ox = A.oy = 0; await this.wait(d);
  }
  async nope(a, b) {
    const G = this.G, A = this.P.get(G.id[a]), B = this.P.get(G.id[b]); if (!A) return; this.busy = true; this.k.snd('no'); this.k.buzz(12); const dx = xOf(b) - xOf(a), dy = yOf(b) - yOf(a), m = B && G.canMove(b) ? 1 : 0;
    this.tw(240, k => { const e = Math.sin(k * Math.PI) * (m ? .55 : .22); A.x = xOf(a) + dx * e; A.y = yOf(a) + dy * e; if (m) { B.x = xOf(b) - dx * e; B.y = yOf(b) - dy * e; } }, () => { A.x = xOf(a); A.y = yOf(a); A.vx = -dx * 3; A.vy = -dy * 3; if (m) { B.x = xOf(b); B.y = yOf(b); B.vx = dx * 3; B.vy = dy * 3; } }); await this.wait(250); this.busy = false;
  }
  async p_clear(p) {
    let end = 0; this.casc = p.cascade; this.conv = new Map(); this.popN = 0; for (const e of p.ev) if (e.k === 'pop') this.popN++;
    for (const e of p.ev) { const f = this['e_' + e.k]; if (f) this.at(e.t, () => f.call(this, e)); end = Math.max(end, e.t + (e.k === 'gift' ? 310 : e.k === 'pop' || e.k === 'make' ? 150 : 40)); }
    await this.wait(end + 20);
  }
  p_gifts(p) { return this.p_clear(p); }
  async p_bonus(p) { this.k.rush(); await this.wait(700); await this.p_clear(p); await this.wait(420); }
  async p_fall(p) {
    const t0 = this.now, L = []; let dur = 0;
    for (const f of p.paths) {
      let o = this.P.get(f.id), fresh = f.from < 0; if (!o) { const c0 = f.s[1]; o = this.make(f.id, c0, { kind: f.k, col: f.col, spec: 0, hp: 0, timer: f.timer || 0, lock: 0, x: xOf(c0), y: yOf(c0) - 1, a: 0 }); }
      const pts = [[fresh ? xOf(f.s[1]) : xOf(f.from), fresh ? yOf(f.s[1]) - 1 : yOf(f.from)]], ts = []; for (let i = 0; i < f.s.length; i += 2) { ts.push(f.s[i]); pts.push([xOf(f.s[i + 1]), yOf(f.s[i + 1])]); }
      const last = ts[ts.length - 1] + 1; dur = Math.max(dur, T_FALL(last)); o.c = f.s[f.s.length - 1]; L.push({ o, pts, ts, last, fresh, end: T_FALL(last) });
    }
    let live = L.length;
    this.tw(dur, k => {
      const u = N_FALL(k * dur + .001);
      for (const m of L) {
        if (m.done) continue; const { o, pts, ts } = m; let i = 0; while (i < ts.length && u >= ts[i] + 1) i++;
        if (i >= ts.length) { o.x = pts[i][0]; o.y = pts[i][1]; o.a = 1; o.sc = 1; o.st = 0; m.done = true; o.vq = -Math.min(5 + m.last * 1.3, 13); this.bump(o, m.last); live--; continue; }
        const f = cl(u - ts[i]), [ax, ay] = pts[i], [bx, by] = pts[i + 1], far = Math.abs(by - ay) > 1.5 || Math.abs(bx - ax) > 1.5;
        if (far) { o.sc = Math.abs(1 - 2 * f); o.x = f < .5 ? ax : bx; o.y = (f < .5 ? ay : by) + (f < .5 ? f * .6 : (f - 1) * .6); } else { o.x = lerp(ax, bx, f); o.y = lerp(ay, by, f); }
        o.st = u > ts[i] ? Math.min(.13, .03 * u) : 0; if (m.fresh && i === 0) o.a = cl(f * 1.6); else o.a = 1;
      }
    });
    await this.wait(dur + 45);
  }
  bump(o, n) { this.k.snd('land', o.x, n); }
  async p_belt(p) { this.k.snd('belt'); for (const [id, a, b] of p.mv) { const o = this.P.get(id); if (!o) continue; const ax = xOf(a), ay = yOf(a), bx = xOf(b), by = yOf(b), far = Math.abs(ax - bx) + Math.abs(ay - by) > 1.5; o.c = b; this.tw(250, k => { const e = io(k); if (far) { o.sc = Math.abs(1 - 2 * e); o.x = e < .5 ? ax : bx; o.y = e < .5 ? ay : by; } else { o.x = lerp(ax, bx, e); o.y = lerp(ay, by, e); } }, () => { o.sc = 1; }); } this.beltRun = this.now; await this.wait(265); }
  async p_creep(p) {
    this.k.snd('creep'); const old = this.P.get(p.old), dx = xOf(p.from) - xOf(p.c), dy = yOf(p.from) - yOf(p.c); if (old) this.tw(200, k => { old.sc = 1 - k; old.a = 1 - k; }, () => this.P.delete(p.old));
    const o = this.make(p.id, p.c, { kind: K.CHOC, spec: 0, timer: 0, lock: 0, sc: 0 }); this.tw(330, k => { const e = back(k); o.sc = e; o.x = xOf(p.c) + dx * (1 - e) * .5; o.y = yOf(p.c) + dy * (1 - e) * .5; }, () => { o.vq = -8; }); await this.wait(300);
  }
  async p_tick(p) { let low = 99; for (const [id, v] of p.list) { const o = this.P.get(id); if (o) { o.timer = v; o.vq = v < 4 ? -9 : -4; low = Math.min(low, v); } } if (low < 4) { this.k.snd('fizz', low); await this.wait(160); } else await this.wait(30); }
  async p_boom(p) { const c = p.c, x = xOf(c), y = yOf(c); this.k.snd('boom'); this.shake = 1.6; this.flash(x, y, 7, [1, .5, .3]); this.shock(x, y, 6, [1, .8, .6]); this.push(x, y, 9, 26); for (let i = 0; i < 60; i++) this.burst(x, y, 1, TINT[i % 6], 9); this.k.buzz([40, 40, 120]); await this.wait(700); }
  async p_shuffle(p) {
    this.k.snd('shuffle'); this.k.note?.('No moves left. Shaking the jar!'); if (p.cols) for (const [id, c] of p.cols) { const o = this.P.get(id); if (o) o.nc = c; } const cx = this.bb.x0 + this.bb.w / 2 - .5, cy = this.bb.y0 + this.bb.h / 2 - .5;
    p.mv.forEach(([id, a, b], i) => { const o = this.P.get(id); if (!o) return; const r = Math.random() * 6.28, mx = cx + Math.cos(r) * 1.1, my = cy + Math.sin(r) * 1.1, d = (i % 9) * 14; o.c = b; o.z = 1; this.tw(280, k => { const e = io(k); o.x = lerp(xOf(a), mx, e); o.y = lerp(yOf(a), my, e); o.rot = e * 3; }, () => { if (o.nc !== undefined) { o.col = o.nc; delete o.nc; } }, d); this.tw(330, k => { const e = back(k); o.x = lerp(mx, xOf(b), e); o.y = lerp(my, yOf(b), e); o.rot = 3 - e * 3; }, () => { o.rot = 0; o.z = 0; o.vq = -6; }, d + 360); }); await this.wait(860);
  }
  async p_tool(p) {
    const x = xOf(p.a), y = yOf(p.a);
    if (p.name === 'hammer') { const h = { s: 'hammer', x: x + .55, y: y - .5, w: .85, rot: .9, a: 0 }; this.gfx2.push(h); this.tw(230, k => { h.a = cl(k * 4); h.rot = .5 + .65 * Math.sin(k * 1.57); }); this.tw(110, k => { h.rot = 1.15 - 1.75 * in2(k); h.x = x + .55 - .25 * k; h.y = y - .5 + .25 * k; }, () => { this.k.snd('hammer'); this.shake = .7; this.shock(x, y, 1.5, [1, 1, 1]); this.k.buzz(30); }, 230); this.tw(200, k => { h.a = 1 - k; }, () => { h.dead = true; }, 420); await this.wait(345); }
    else { this.k.snd('pin'); const x0 = -1.2, x1 = 9.2, h = { s: 'pin', x: x0, y, w: .95, rot: -.75, a: 1 }; this.gfx2.push(h); this.tw(640, k => { h.x = lerp(x0, x1, k); h.a = cl(k * 8) * cl((1 - k) * 6); h.y = y - .06 * Math.abs(Math.sin(k * 22)); }, () => { h.dead = true; }); await this.wait(70); }
  }

  // ---- things that happen inside a clear ----
  e_match(e) { this.k.snd('match', e.n, this.casc, e.col); if (this.casc > 1) this.k.buzz(8); }
  e_make(e) {
    const x = xOf(e.c), y = yOf(e.c); for (const id of e.from) this.conv.set(id, e);
    this.at(150, () => { if (!e.id) return; const p = this.make(e.id, e.c, { kind: K.CANDY, spec: e.spec, col: e.col, hp: 0, timer: 0, lock: 0, sc: 0, fl: 1, z: 1 }); this.tw(300, k => { p.sc = back(k) * (1 + .15 * Math.sin(k * 3.14)); }, () => { p.sc = 1; p.z = 0; }); this.k.snd('make', e.spec); this.k.buzz(18); const t = e.spec === S.GOB ? [1, 1, 1] : TINT[e.col]; this.flash(x, y, 1.9, t); this.shock(x, y, 1.25, t); for (let i = 0; i < 8; i++) this.spark(x, y, e.spec === S.GOB ? TINT[i % 6] : t, 3.4); p.gl = 0; });
  }
  e_pop(e) {
    const p = this.P.get(e.id); if (!p) return; const x = xOf(e.c), y = yOf(e.c), t = e.spec === S.GOB ? [1, 1, 1] : TINT[e.col]; const m = this.conv.get(e.id);
    if (m && !e.spec) { const X = xOf(m.c), Y = yOf(m.c), sx = p.x, sy = p.y; p.fl = .7; p.keep = true; p.z = 1; this.tw(150, k => { const q = in2(k); p.x = lerp(sx, X, q); p.y = lerp(sy, Y, q); p.sc = 1 - .45 * q; }, () => { this.P.delete(e.id); }); this.burst(x, y, 2, t, 2.4); return; }
    const big = e.by === 'match' || e.by === 'tool'; p.keep = true; p.z = 1;
    this.tw(62, k => { p.sc = 1 + .2 * out3(k); p.fl = k * .85; }, () => { const n = this.popN > 34 ? 3 : this.popN > 16 ? 5 : 7; this.burst(x, y, this.calm ? 2 : n, t, 4.2); this.flash(x, y, 1.15, t, .5); if (big) this.shock(x, y, .82, t); if (!this.calm) this.spark(x, y, t, 2.6); if (e.by !== 'match') this.k.snd('pop', e.col); });
    this.tw(95, k => { p.sc = 1.2 * (1 - in2(k)); p.a = 1 - k * k; }, () => this.P.delete(e.id), 62);
  }
  e_score(e) { this.k.score(e.total); if (e.show && e.n >= 60) { const G = this.G; let t = [1, 1, 1]; this.pops.push({ x: xOf(e.c), y: yOf(e.c), n: e.n, t: this.now, s: cl(.30 + e.n / 2600, .30, .62), c: t }); } }
  e_jam(e) { this.jamT[e.c] = e.v; this.k.snd('jam'); const j = this.col.icing ? [.92, .97, 1] : this.col.jam; for (let i = 0; i < 4; i++) this.bit('drop', xOf(e.c), yOf(e.c), j.map(v => .25 + v * .75), 3.2, .055); }
  e_honey(e) { this.honeyT[e.c] = 1; this.k.snd('honey'); for (let i = 0; i < 2; i++) this.bit('drop', xOf(e.c), yOf(e.c), [1, .7, .12], 2.4, .08); }
  e_lock(e) { const p = this.P.get(e.id); if (p) { p.lock = 0; p.fl = 1; p.vq = -10; } this.k.snd('snap'); for (let i = 0; i < 9; i++) this.bit('crumb', xOf(e.c), yOf(e.c), [.16, .07, .16], 4, .09); }
  e_frost(e) { const p = this.P.get(e.id); if (!p) return; const x = xOf(e.c), y = yOf(e.c); this.k.snd('frost', e.v); for (let i = 0; i < 9; i++) this.bit(i % 2 ? 'crumb' : 'shard', x, y, i % 3 ? [1, 1, 1] : [.75, .9, 1], 4.4, .12); p.hp = e.v; p.fl = .45; p.vq = -12; if (!e.v) this.vanish(p); }
  e_choc(e) { const p = this.P.get(e.id); if (!p) return; this.k.snd('choc'); for (let i = 0; i < 9; i++) this.bit(i % 2 ? 'shard' : 'crumb', xOf(e.c), yOf(e.c), [.42, .20, .10], 4.4, .13); this.vanish(p); }
  e_wheel(e) { const p = this.P.get(e.id); if (!p) return; this.k.snd('snap'); for (let i = 0; i < 9; i++) this.bit('crumb', xOf(e.c), yOf(e.c), i % 4 ? [.17, .08, .18] : [1, .3, .55], 4.4, .11); this.vanish(p); }
  e_bag(e) { const p = this.P.get(e.id); if (!p) return; const x = xOf(e.c), y = yOf(e.c); this.k.snd('bag', e.v); p.hp = e.v; p.vq = -14; p.fl = .7; for (let i = 0; i < (e.v ? 5 : 18); i++) this.bit(e.v ? 'crumb' : 'disc', x, y, TINT[i % 6], e.v ? 3 : 6, .08); if (!e.v) { this.vanish(p); this.shock(x, y, 2, [1, .8, .9]); this.shake = .5; } }
  e_pot(e) { const p = this.P.get(this.G.id[e.c]); if (p) p.vq = -9; this.k.snd('choc'); }
  vanish(p) { p.keep = true; this.tw(150, k => { p.sc = 1 + .15 * k; p.a = 1 - k; }, () => this.P.delete(p.id)); }
  e_apple(e) { const p = this.P.get(e.id); if (!p) return; p.z = 3; this.k.snd('apple'); const y = p.y; this.shock(p.x, y, 1.4, [1, .85, .3]); this.tw(260, k => { p.y = y + in2(k) * 1.3; p.a = 1 - in2(k); }, () => this.P.delete(e.id)); for (let i = 0; i < 9; i++) this.spark(p.x, y, [1, .85, .35], 4); }
  e_ginger(e) { this.freed.add(e.i); this.k.snd('ginger'); this.k.buzz(25); const [x, y, w, h] = this.G.L.gi[e.i], X = x + w / 2 - .5, Y = y + h / 2 - .5; const g = { s: 'ginger', x: X, y: Y, w: Math.min(w, h * .67) * .5, r: 1.5, rot: w > h ? 1.57 : 0, a: 1 }, s0 = g.w, r0 = g.rot; this.gfx2.push(g); this.shock(X, Y, 1.8, [1, .9, .6]); for (let i = 0; i < 14; i++) this.spark(X, Y, [1, .9, .6], 5); this.tw(420, k => { g.w = s0 * (1 + .5 * back(k)); g.rot = r0 * (1 - k) + Math.sin(k * 14) * .16; }, () => { g.dead = true; }); }
  e_beam(e) { this.beamsL.push({ x: xOf(e.c), y: yOf(e.c), h: e.dir === S.H, t: this.now, c: Math.random() < 0 ? 0 : this.beamTint(e) }); this.k.snd('beam', e.dir); this.shake = Math.max(this.shake, .35); this.k.buzz(14); for (const p of this.P.values()) { const d = e.dir === S.H ? p.y - yOf(e.c) : p.x - xOf(e.c); if (Math.abs(d) === 1 && p.kind === K.CANDY) { const q = d * 1.6; if (e.dir === S.H) p.vy += q; else p.vx += q; } } }
  beamTint(e) { return [1, .95, .82]; }
  e_cross(e) { this.flash(xOf(e.c), yOf(e.c), 3, [1, 1, .9]); this.shake = e.r ? 1.1 : .6; this.zoom = .02; }
  e_blast(e) { const x = xOf(e.c), y = yOf(e.c), r = e.r + .9; this.k.snd('blast', e.r); this.shake = Math.max(this.shake, .5 + e.r * .4); this.zoom = Math.max(this.zoom, .012 * e.r); this.flash(x, y, r * 1.8, [1, .85, .6]); this.shock(x, y, r * 1.25, [1, .95, .8]); this.push(x, y, r + 1.8, 7 + 5 * e.r); const p = this.P.get(this.G.id[e.c]); for (const q of this.P.values()) if (q.c === e.c && q.kind === K.CANDY && q.spec === S.WRAP) { q.spec = S.PRIMED; q.vq = -14; q.fl = 1; } for (let i = 0; i < 10; i++) this.spark(x, y, [1, .85, .5], 6); this.k.buzz(24); }
  push(x, y, r, f) { for (const p of this.P.values()) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d > .1 && d < r && (p.kind === K.CANDY || p.kind === K.WHEEL || p.kind === K.APPLE)) { const k = f * (1 - d / r) / d; p.vx += dx * k; p.vy += dy * k; } } }
  e_gob(e) {
    const x = xOf(e.c), y = yOf(e.c); this.k.snd('gob', e.to.length); this.flash(x, y, 3, [1, 1, 1]); let src = null; for (const p of this.P.values()) if (p.c === e.c && p.spec === S.GOB) src = p; if (src) { src.z = 3; src.keep = true; const d = 260 + e.to.length * e.step; this.tw(d, k => { src.rot = k * k * 14; src.sc = 1 + .22 * Math.sin(k * 3.14); }); }
    e.to.forEach((c, i) => this.at(120 + i * e.step, () => { this.arcs.push({ x, y, X: xOf(c), Y: yOf(c), t: this.now, c: TINT[i % 6], b: (i % 2 ? 1 : -1) * (.4 + Math.random() * .7) }); this.k.snd('zap', i); const id = this.G0?.[c]; for (const p of this.P.values()) if (p.c === c) { p.fl = .8; p.vq = -8; p.z = 2; this.tw(700, k => { if (p.spec !== S.GOB) p.rot = Math.sin(k * 50) * .10 * (1 - k); }); break; } }));
  }
  e_turn(e) { const p = this.P.get(e.id); if (p) { p.spec = e.spec; p.fl = 1; p.vq = -12; this.spark(p.x, p.y, TINT[e.col], 3); } }
  e_nova(e) { const x = xOf(e.c), y = yOf(e.c); this.k.snd('nova'); this.zoom = .03; const own = [...this.P.values()].filter(p => p.spec === S.GOB && Math.hypot(p.x - x, p.y - y) < 1.5); this.tw(480, k => { for (const p of own) { p.rot = k * k * 20; p.sc = 1 + k * .6; } }); for (let i = 0; i < 5; i++) this.at(420 + i * 90, () => { this.shock(x, y, 4 + i * 2, TINT[i]); this.shake = 1.2; }); this.at(430, () => { this.flash(x, y, 12, [1, 1, 1]); for (let i = 0; i < 50; i++) this.spark(x, y, TINT[i % 6], 13); this.push(x, y, 9, 14); }); }
  e_combo(e) { this.k.snd('combo'); this.shock(xOf(e.c), yOf(e.c), 2, [1, 1, 1]); }
  e_fly(e) {
    const x = xOf(e.c), y = yOf(e.c), X = xOf(e.to), Y = yOf(e.to), f = { slot: this.A[NAMES[e.col] + 's'], x, y, w: .5, rot: 0, a: 1, z: 0 }; this.gfx2.push(f); this.k.snd('ufo', e.dur); const bend = (X >= x ? 1 : -1) * 1.3;
    this.tw(e.dur, k => { const q = io(k), h = Math.sin(q * 3.14); f.x = lerp(x, X, q) - (Y - y) * .12 * h; f.y = lerp(y, Y, q) - h * bend * .5 * (Y > y ? 1 : 1) - h * .5; f.w = .5 * (1 + .45 * h); f.rot = Math.sin(k * 20) * .16 * (1 - k); f.z = h; if (Math.random() < .7) this.bit('glow', f.x, f.y + .12, TINT[e.col], .6, .16, 1); }, () => { f.dead = true; this.k.snd('zap', 6); this.shock(X, Y, 1.2, TINT[e.col]); this.flash(X, Y, 1.7, TINT[e.col]); });
    if (e.carry) this.gfx2.push({ slot: this.A[NAMES[e.col] + SUF[e.carry]], follow: f, w: .3 });
  }
  e_gift(e) {
    const p = this.P.get(e.id); if (!p) return; let x, y; if (e.from >= 0) { x = xOf(e.from); y = yOf(e.from); } else { const q = this.k.spot(e.from === -2 ? 'moves' : 'bug'); x = (q.x - this.ox) / this.cell - .5; y = (q.y - this.oy) / this.cell - .5; if (e.left !== undefined) this.k.movesLeft(e.left); }
    const X = p.x, Y = p.y, d = 300; const h = { slot: this.A.spark, x, y, w: .55, rot: 0, a: 1, add: 1, c: TINT[e.col] }; this.gfx2.push(h); this.tw(d, k => { h.x = lerp(x, X, k); h.y = lerp(y, Y, k) - Math.sin(k * 3.14) * 1.2; h.rot = k * 7; this.bit('glow', h.x, h.y, TINT[e.col], .5, .13, 1); }, () => { h.dead = true; p.spec = e.spec; p.fl = 1; p.vq = -13; this.k.snd('gift'); this.shock(X, Y, 1, TINT[e.col]); for (let i = 0; i < 4; i++) this.spark(X, Y, TINT[e.col], 3); });
  }
  e_goal(e) {
    const q = this.k.goalSpot(e.i); if (!q) { this.k.goal(e.i, e.left); return; } const A = this.A, L = { jam: this.A.drop, frost: A.frost1, apple: A.apple, lock: A.lock, choc: A.choc, wheel: A.wheel, bag: A.bag1, stripe: A.hearth, wrap: A.heartw, saucer: A.hearts, gob: A.gob, honey: A.drop };
    const slot = e.type[0] === 'c' && e.type.length === 2 ? A[NAMES[+e.type[1]]] : e.type === 'ginger' ? 'ginger' : L[e.type]; if (this.flights.length > 26 || (e.type === 'honey' && Math.random() < .5)) { this.k.goal(e.i, e.left); return; }
    this.flights.push({ slot, x: xOf(e.c), y: yOf(e.c), i: e.i, t: this.now + (e.type === 'ginger' ? 380 : 40), d: 520, left: e.left, r: Math.random() * 2 - 1, c: e.type === 'jam' ? this.col.jam : e.type === 'honey' ? [1, .72, .15] : [1, 1, 1] });
  }

  // ---- particles ----
  put(p) { if (this.parts.length < (this.lowRes ? 260 : 800)) this.parts.push(p); }
  bit(slot, x, y, c, v, s, add = 0) { const a = Math.random() * 6.28, w = v * (.4 + Math.random() * .8); this.put({ s: this.A[slot], x: x + Math.cos(a) * .18, y: y + Math.sin(a) * .18, vx: Math.cos(a) * w, vy: Math.sin(a) * w - v * .35, g: add ? 0 : 13, dr: add ? 3 : 1.2, life: .45 + Math.random() * .35, m: .8, z: s * (.7 + Math.random() * .7), rot: a, vr: (Math.random() - .5) * 14, c, add }); }
  burst(x, y, n, c, v) { for (let i = 0; i < n; i++) this.bit(i % 3 ? 'shard' : 'drop', x, y, c, v, .115); }
  spark(x, y, c, v) { const a = Math.random() * 6.28, w = v * (.3 + Math.random()); this.put({ s: this.A.spark, x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g: 1.5, dr: 3.6, life: .4 + Math.random() * .35, m: .7, z: .16 + Math.random() * .16, rot: a, vr: 3, c: c.map(v => .45 + v * .55), add: 1 }); }
  flash(x, y, s, c, a = .62) { this.pops.push({ fx: 'glow', x, y, s: this.calm ? s * .6 : s, t: this.now, d: 260, c, a: this.calm ? a * .4 : a }); }
  shock(x, y, s, c) { this.pops.push({ fx: 'shock', x, y, s, t: this.now, d: 330, c, a: .8 }); }

  // ---- drawing ----
  slotOf(p) { const A = this.A; switch (p.kind) { case K.CANDY: return p.spec === S.GOB ? A.gob : A[NAMES[p.col] + (p.spec === S.PRIMED ? 'w' : SUF[p.spec])]; case K.APPLE: return A.apple; case K.WHEEL: return A.wheel; case K.FROST: return A['frost' + cl(p.hp || 1, 1, 4)]; case K.CHOC: return A.choc; case K.BAG: return A['bag' + cl(p.hp || 1, 1, 3)]; case K.POT: return A.pot; } return A.disc; }
  draw() {
    const g = this.g, G = this.G; g.clear(); if (!G || !this.A || this.gone === 2) return; const T = this.now / 1000, A = this.A, sh = this.calm ? 0 : this.shake;
    const z = 1 + (this.calm ? 0 : this.zoom), C = this.cell * z, mx = (this.bb.x0 + this.bb.w / 2), my = (this.bb.y0 + this.bb.h / 2), ox = this.ox + mx * this.cell - mx * C + Math.sin(T * 71) * sh * C * .055, oy = this.oy + my * this.cell - my * C + Math.cos(T * 83) * sh * C * .055, X = x => ox + (x + .5) * C, Y = y => oy + (y + .5) * C;
    const B = this.bytes; let any = false; for (let c = 0; c < N; c++) { B[c * 4] = G.P.hole[c] ? 0 : 255; const j = this.jam[c], h = this.honey[c]; B[c * 4 + 1] = j * 127.5; B[c * 4 + 2] = h * 255; B[c * 4 + 3] = 0; if (j > .02 || h > .02) any = true; }
    const o = { ...this.col, any }; g.skin(0, B, ox, oy, C, T, o);
    if (G.L.gi) G.L.gi.forEach(([x, y, w, h], i) => { if (this.freed.has(i)) return; const s = Math.min(w, h * .667) * .5, r = w > h, q = r ? Math.min(h, w * .667) * .5 : s; g.add(this.U.ginger, X(x + w / 2 - .5), Y(y + h / 2 - .5), q * C * .94, q * 1.5 * C * .94, r ? 1.5708 : 0, 1, 1, 1, 1); });
    if (G.L.po) G.L.po.forEach(([a, b], i) => { const t = [[.35, .85, 1], [1, .55, .85], [.7, 1, .45], [1, .8, .3], [.8, .6, 1], [.4, 1, .85], [1, .6, .4], [.6, .7, 1]][i % 8]; for (const [c, s, d] of [[a, 1, .42], [b, -1, -.42]]) { g.add(A.glow, X(xOf(c)), Y(yOf(c) + d), C * .62, C * .26, 0, t[0], t[1], t[2], .9, .6); g.add(this.U.gate, X(xOf(c)), Y(yOf(c) + d), C * .46, C * .16, 0, t[0], t[1], t[2], 1); } });
    g.skin(1, null, ox, oy, C, T, o);
    if (this.belts.length) { const run = this.beltRun ? cl((this.now - this.beltRun) / 250) : 1; for (const b of this.belts) { const s = ((run + T * .22) % 1) - .5; g.add(A.disc, X(xOf(b.c)), Y(yOf(b.c)), C * .5, C * .5, 0, 0, 0, 0, .30); for (const k of [0, .5]) { const u = ((s + k + 1.5) % 1) - .5; g.add(this.U.chev, X(xOf(b.c) + Math.cos(b.a) * u), Y(yOf(b.c) + Math.sin(b.a) * u), C * .36, C * .36, b.a, 1, .90, .55, .95 * (1 - Math.abs(u) * 1.8)); } } }
    if (G.apples) for (const c of G.P.cells) if (G.P.exits[c]) { const b = Math.sin(T * 3.2) * .035; g.add(this.U.exit, X(xOf(c)), Y(yOf(c) + .60 + b), C * .15, C * .15, 0, 1, .9, .5, .95); }
    // sweets, with soft shadows underneath
    const L = [...this.P.values()].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x), hint = this.hint, sel = this.sel, dr = this.drag;
    const pose = p => {
      let x = p.x + p.ox, y = p.y + p.oy, sx = p.sc, sy = p.sc, r = p.rot; const st = p.st || 0; sx *= 1 - p.q * .9 - st * .55; sy *= 1 + p.q + st;
      if (p.q < 0) y -= p.q * .35; if (p.kind === K.CANDY && !this.calm) { if (p.spec === S.GOB) { r += Math.sin(T * .9 + p.ph) * .25; const b = 1 + .025 * Math.sin(T * 3 + p.ph); sx *= b; sy *= b; } else if (p.spec === S.WRAP) r += Math.sin(T * 2.4 + p.ph) * .06; else if (p.spec === S.SAUCER) { y += Math.sin(T * 2.6 + p.ph) * .035 - .02; r += Math.sin(T * 1.9 + p.ph) * .07; } else if (p.spec === S.PRIMED) { const b = 1.06 + .07 * Math.sin(T * 26); sx *= b; sy *= b; } }
      if (p.timer && p.timer < 4) x += Math.sin(T * 46 + p.ph) * .025;
      if (p.c === sel && !p.keep) { const b = 1.12 + .035 * Math.sin(T * 7); sx *= b; sy *= b; } if (dr && dr.id === p.id) { x += dr.dx; y += dr.dy; } if (dr && dr.other === p.id) { x -= dr.dx * .55; y -= dr.dy * .55; }
      if (hint && (p.c === hint.a || p.c === hint.b)) { const u = hint.t % 1.6; if (u < .8) { const s = Math.sin(u / .8 * 6.28) * .10 * (1 - u / .8), q = p.c === hint.a ? 1 : -1; x += (xOf(hint.b) - xOf(hint.a)) * s * q * 1.4; y += (yOf(hint.b) - yOf(hint.a)) * s * q * 1.4; sx *= 1 + Math.abs(s) * .6; sy *= 1 + Math.abs(s) * .6; } }
      return [x, y, sx, sy, r];
    };
    const PS = L.map(pose), H2 = C * .5;
    for (let i = 0; i < L.length; i++) { const p = L[i], q = PS[i]; if (p.a < .05 || p.kind === K.CHOC || p.kind === K.FROST) continue; g.add(this.slotOf(p), X(q[0]) + C * .025, Y(q[1]) + C * (.075 + (p.c === sel ? .05 : 0)), H2 * q[2] * 1.02, H2 * q[3] * 1.02, q[4], 0, 0, 0, .40 * p.a, 0, 0, -1, 2.6); }
    for (let i = 0; i < L.length; i++) {
      const p = L[i], [x, y, sx, sy, r] = PS[i], s = p.kind === K.BAG ? 1.08 : p.kind === K.CHOC ? 1 : p.kind === K.FROST ? 1.01 : p.kind === K.CANDY && (p.spec === S.WRAP || p.spec === S.PRIMED) ? 1.06 : 1;
      if (p.kind === K.CANDY && (p.spec === S.H || p.spec === S.V || p.spec === S.PRIMED) && p.a > .5) { const t = TINT[p.col], b = p.spec === S.PRIMED ? .8 : .28 + .14 * Math.sin(T * 3 + p.ph); g.add(A.glow, X(x), Y(y), C * .85, C * .85, 0, t[0], t[1], t[2], b, 1); }
      if (p.c === sel && !p.keep) { const t = p.spec === S.GOB ? [1, 1, 1] : TINT[p.col] || [1, 1, 1]; g.add(A.glow, X(x), Y(y), C * .95, C * .95, 0, t[0], t[1], t[2], .75, 1); }
      g.add(this.slotOf(p), X(x), Y(y), H2 * sx * s, H2 * sy * s, r, 1, 1, 1, p.a, 0, cl(p.fl, 0, .9), p.gl);
      if (p.kind === K.CANDY && (p.spec === S.H || p.spec === S.V) && !this.calm) { const u = (T * .55 + p.ph) % 1.7; if (u < .5) { const e = (u / .5 - .5) * .7, k = Math.sin(u / .5 * 3.14); g.add(A.spark, X(x + (p.spec === S.H ? e : 0)), Y(y + (p.spec === S.V ? e : 0)), C * .2, C * .2, 0, 1, 1, 1, k * .8, 1); } }
      if (p.lock) g.add(A.lock, X(x), Y(y), H2 * 1.02, H2 * 1.02, 0, 1, 1, 1, p.a);
      if (p.timer) { const hot = p.timer < 4, b = hot ? 1 + .10 * Math.sin(T * 12) : 1; g.add(A.cap, X(x + .20), Y(y + .22), C * .27 * b * p.sc, C * .27 * b * p.sc, Math.sin(T * 2 + p.ph) * .15, 1, 1, 1, p.a); this.num('k', p.timer, X(x + .20), Y(y + .22), C * (p.timer > 9 ? .145 : .20) * b * p.sc, p.a, hot ? [2.4, .2, .4] : [1, 1, 1], .56); }
    }
    if (this.cur >= 0) g.add(this.U.cursor, X(xOf(this.cur)), Y(yOf(this.cur)), H2 * (1.04 + .03 * Math.sin(T * 6)), H2 * (1.04 + .03 * Math.sin(T * 6)), 0, 1, 1, 1, .95);
    if (this.mode && this.aim >= 0) { const y = yOf(this.aim); if (this.mode === 'pin') { for (const c of G.P.cells) if (yOf(c) === y) g.add(A.glow, X(xOf(c)), Y(y), C * .7, C * .7, 0, 1, .9, .6, .5, 1); } else g.add(this.U.cursor, X(xOf(this.aim)), Y(y), H2 * 1.08, H2 * 1.08, 0, 1, .92, .5, 1); }
    // light and motion on top
    for (const b of this.beamsL) { const u = (this.now - b.t) / 380; if (u >= 1) { b.dead = 1; continue; } const R = (this.now - b.t) / 34, B = this.bb, lo = b.h ? b.x - B.x0 + .5 : b.y - B.y0 + .5, hi = (b.h ? B.w : B.h) - lo, f = (1 - u) ** .8, th = .62 * f, c = b.c, sides = [[-1, Math.min(R, lo), lo], [1, Math.min(R, hi), hi]], q = (w, hh, a, k) => { for (const [s, l] of sides) { const m = l / 2 * s; if (b.h) g.add(A.streak, X(b.x + m), Y(b.y), l / 2 * C * w, C * hh, 0, ...k, a, 1); else g.add(A.streak, X(b.x), Y(b.y + m), l / 2 * C * w, C * hh, 1.5708, ...k, a, 1); } }; q(1.22, th * 1.5, .5 * f, [1, .55, .75]); q(1.16, th * .7, .85 * f, c); q(1.1, th * .28, f, [1, 1, 1]);
      for (const [s, l, end] of sides) if (l < end) { const px = b.x + (b.h ? l * s : 0), py = b.y + (b.h ? 0 : l * s); g.add(A.spark, X(px), Y(py), C * .8, C * .8, T * 6, 1, 1, .9, 1, 1); g.add(A.glow, X(px), Y(py), C * .7, C * .7, 0, 1, .8, .6, .8, 1); } } this.beamsL = this.beamsL.filter(b => !b.dead);
    for (const a of this.arcs) { const u = (this.now - a.t) / 420; if (u >= 1) { a.dead = 1; continue; } const hd = cl(u * 3.4), f = 1 - in2(cl((u - .35) / .65)), dx = a.X - a.x, dy = a.Y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, n = 14; let lx = 0, ly = 0; for (let i = 0; i <= n; i++) { const k = i / n * hd, w = Math.sin(k * 3.14) * a.b + Math.sin(k * 13 + T * 22) * .07, x = a.x + dx * k + nx * w, y = a.y + dy * k + ny * w; if (i) { const ex = x - lx, ey = y - ly, e = Math.hypot(ex, ey), an = Math.atan2(ey, ex); g.add(A.streak, X((x + lx) / 2), Y((y + ly) / 2), (e * .85 + .06) * C, C * .20, an, ...a.c, .9 * f, 1); g.add(A.streak, X((x + lx) / 2), Y((y + ly) / 2), (e * .8 + .05) * C, C * .07, an, 1, 1, 1, f, 1); } lx = x; ly = y; } if (hd < 1) g.add(A.spark, X(lx), Y(ly), C * .6, C * .6, T * 8, 1, 1, 1, 1, 1); } this.arcs = this.arcs.filter(a => !a.dead);
    for (const p of this.parts) { const k = cl(p.life / (p.m * .6)); g.add(p.s, X(p.x), Y(p.y), C * p.z * (.4 + .6 * k), C * p.z * (.4 + .6 * k), p.rot, p.c[0], p.c[1], p.c[2], k, p.add); }
    for (const p of this.pops) if (p.fx) { const u = (this.now - p.t) / p.d; if (u >= 1) { p.dead = 1; continue; } const s = p.fx === 'shock' ? p.s * (.25 + .75 * out3(u)) : p.s * (.7 + .3 * u); g.add(A[p.fx], X(p.x), Y(p.y), C * s, C * s, 0, p.c[0], p.c[1], p.c[2], p.a * (1 - u) ** 1.4, 1); }
    for (const f of this.gfx2) { if (f.dead) continue; if (f.follow) { if (f.follow.dead) { f.dead = true; continue; } const h = f.follow; g.add(f.slot, X(h.x), Y(h.y - .32), C * f.w, C * f.w, 0, 1, 1, 1, 1); continue; } const c = f.c || [1, 1, 1]; if (f.z) g.add(f.slot, X(f.x) + C * .1 * f.z, Y(f.y + .75 * f.z), C * f.w * .8, C * f.w * .8, 0, 0, 0, 0, .28, 0, 0, -1, 3); g.add(f.s ? this.U[f.s] : f.slot, X(f.x), Y(f.y), C * f.w, C * f.w * (f.r || 1), f.rot, ...c, f.a, f.add || 0); } this.gfx2 = this.gfx2.filter(f => !f.dead);
    for (const p of this.pops) if (!p.fx) { const u = (this.now - p.t) / 850; if (u >= 1) { p.dead = 1; continue; } const s = u < .2 ? back(u / .2) : 1; this.num('d', p.n, X(p.x), Y(p.y - .15 - .75 * out3(u)), C * p.s * s, 1 - in2(cl((u - .6) / .4)), p.c, .60); } this.pops = this.pops.filter(p => !p.dead);
    for (const f of this.flights) { const k = (this.now - f.t) / f.d; if (k < 0) continue; const q = this.k.goalSpot(f.i); if (k >= 1 || !q) { f.dead = 1; this.k.goal(f.i, f.left); continue; } const x0 = X(f.x), y0 = Y(f.y), e = k * k * (1.6 - .6 * k), px = lerp(x0, q.x, e) + Math.sin(k * 3.14) * f.r * C * .9, py = lerp(y0, q.y, e) + Math.sin(k * 3.14) * C * .35 * (1 - k), s = lerp(C * (f.slot === A.drop ? .24 : .46), q.r * (f.slot === A.drop ? .6 : 1), k) * (1 + .3 * Math.sin(k * 3.14)); if (f.slot === 'ginger') g.add(this.U.ginger, px, py, s * .8, s * 1.2, k * 6.28, 1, 1, 1, 1); else g.add(f.slot, px, py, s, s, Math.sin(k * 6) * .3, ...f.c, 1); } this.flights = this.flights.filter(f => !f.dead);
    if (this.guide) { const { a, b } = this.guide, u = (T * .75) % 1, e = u < .25 ? 0 : u < .7 ? io((u - .25) / .45) : 1, al = u < .12 ? u / .12 : u > .85 ? (1 - u) / .15 : 1; g.add(this.U.hand, X(lerp(xOf(a), xOf(b), e) + .22), Y(lerp(yOf(a), yOf(b), e) + .42), C * .48, C * .48, 0, 1, 1, 1, al); }
    g.flush();
  }
  num(set, n, x, y, s, a, c, sp) { const t = String(n), w = s * sp * 1.15; for (let i = 0; i < t.length; i++) this.g.add(this.U[set + t[i]], x + (i - (t.length - 1) / 2) * w, y, s * .857, s, 0, c[0], c[1], c[2], a); }

  // ---- fingers, mouse and keys ----
  cellAt(px, py) { const x = Math.floor((px - this.ox) / this.cell), y = Math.floor((py - this.oy) / this.cell); if (x < 0 || y < 0 || x >= W || y >= H) return -1; const c = y * W + x; return this.G && !this.G.P.hole[c] ? c : -1; }
  input() {
    const cv = this.k.touch || this.cv, pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => {
      if (!this.G || this.gone || e.button) return; const [px, py] = pos(e), c = this.cellAt(px, py); this.cur = -1; this.idle = 0; this.hint = null; this.k.wake?.();
      if (this.mode) { if (c >= 0 && !this.busy) { this.aim = c; this.k.useTool(this.mode, c); } return; }
      if (c < 0) { this.sel = -1; return; } try { cv.setPointerCapture(e.pointerId); } catch { }
      if (this.sel >= 0 && this.near(this.sel, c)) { const a = this.sel; this.sel = -1; this.try(a, c); return; }
      this.down = { c, px, py, id: this.G.id[c], again: this.sel === c }; if (!this.busy) { if (!this.G.canMove(c)) { const p = this.P.get(this.G.id[c]); if (p) p.vx = 2.5; this.sel = -1; } else { this.sel = c; this.k.snd('pick'); const p = this.P.get(this.G.id[c]); if (p) p.vq = 5; } }
    });
    cv.addEventListener('pointermove', e => {
      const [px, py] = pos(e); if (this.mode) { this.aim = this.cellAt(px, py); return; } const d = this.down; if (!d) return; let dx = (px - d.px) / this.cell, dy = (py - d.py) / this.cell; const h = Math.abs(dx) > Math.abs(dy); if (h) dy = 0; else dx = 0; const m = h ? dx : dy;
      const X = xOf(d.c) + (h ? Math.sign(dx) : 0), Y = yOf(d.c) + (h ? 0 : Math.sign(dy)), t = X >= 0 && Y >= 0 && X < W && Y < H ? Y * W + X : -1, ok = t >= 0 && !this.G.P.hole[t];
      if (!this.busy && this.G.canMove(d.c)) { const lim = ok ? .45 : .12, k = cl(m, -lim, lim); this.drag = { id: d.id, dx: h ? k : 0, dy: h ? 0 : k, other: ok && this.G.canMove(t) ? this.G.id[t] : 0 }; }
      if (Math.abs(m) > .38 && ok) { const o = this.drag; this.drag = null; this.down = null; this.sel = -1; if (o) { const A = this.P.get(o.id), B = this.P.get(o.other); if (A) { A.x += o.dx; A.y += o.dy; } if (B) { B.x -= o.dx * .55; B.y -= o.dy * .55; } } this.try(d.c, t); }
    });
    const up = () => { const o = this.drag, d = this.down; if (o) { const p = this.P.get(o.id), q = this.P.get(o.other); if (p) { p.ox = o.dx; p.oy = o.dy; } if (q) { q.ox = -o.dx * .55; q.oy = -o.dy * .55; } } if (d && d.again) this.sel = -1; this.drag = this.down = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  near(a, b) { return Math.abs(xOf(a) - xOf(b)) + Math.abs(yOf(a) - yOf(b)) === 1; }
  try(a, b) { this.idle = 0; this.hint = null; if (this.busy) { this.queued = { a, b, i: this.G.id[a], j: this.G.id[b] }; return; } this.k.swap(a, b); }
  key(k) {
    if (!this.G || this.gone) return false; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (d) { if (this.cur < 0) { this.cur = this.G.P.cells[(this.G.P.cells.length / 2) | 0]; return true; } let x = xOf(this.cur) + d[0], y = yOf(this.cur) + d[1]; while (x >= 0 && y >= 0 && x < W && y < H && this.G.P.hole[y * W + x]) { x += d[0]; y += d[1]; } if (x < 0 || y < 0 || x >= W || y >= H) return true; const c = y * W + x; if (this.sel >= 0 && this.sel === this.cur && this.near(this.sel, c)) { const a = this.sel; this.sel = -1; this.cur = c; this.try(a, c); } else { this.cur = c; this.aim = c; this.k.snd('pick'); } return true; }
    if ((k === ' ' || k === 'Enter') && this.cur >= 0) { if (this.mode) { if (!this.busy) this.k.useTool(this.mode, this.cur); } else if (this.sel === this.cur) this.sel = -1; else if (!this.busy && this.G.canMove(this.cur)) { this.sel = this.cur; this.k.snd('pick'); } return true; } return false;
  }
}
