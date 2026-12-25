// Draws the page, both seas and all the action on one full-screen canvas.
// Boards sit wherever the page puts their slot elements, and glide when a slot moves.
import { WEAPONS } from './boards.js';
import { shipCells } from './engine.js';
import { THEMES, paintPage } from './themes.js';
import { paintSea, putShip, iceCell, forgetSprites, PAD, PAD2 } from './art.js';
import { sfx } from './audio.js';
import { clamp, lerp, ease, outQ } from './util.js';

const TAU = Math.PI * 2;
const still = matchMedia('(prefers-reduced-motion: reduce)');

export class Scene {
  constructor(canvas) {
    this.canvas = canvas; this.g = canvas.getContext('2d');
    this.views = [null, null]; this.slots = [null, null];
    this.fx = []; this.dust = []; this.shake = 0; this.speed = 1; this.aim = null; this.active = -1;
    this.seaArt = new Map(); this.webs = new Map(); this.now = performance.now();
    addEventListener('resize', () => this.size()); this.size();
    const tick = t => { this.frame(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  size() {
    this.dpr = Math.min(devicePixelRatio || 1, 2); this.W = innerWidth; this.H = innerHeight;
    this.canvas.width = this.W * this.dpr; this.canvas.height = this.H * this.dpr;
    forgetSprites(); this.seaArt.clear(); this.snap = true; if (this.board) this.page = this.makePage();
  }
  makePage() {
    const c = document.createElement('canvas'); c.width = this.canvas.width; c.height = this.canvas.height;
    const g = c.getContext('2d'); g.scale(this.dpr, this.dpr); paintPage(g, this.board.id, this.W, this.H);
    return c;
  }
  setBoard(board, terrain) {
    const changed = this.board !== board;
    this.board = board; this.terrain = terrain; this.T = THEMES[board.id]; this.seaArt.clear();
    if (changed) { this.oldPage = this.page; this.fadeAt = this.now; this.page = this.makePage(); forgetSprites(); }
    this.clear();
  }
  clear() { this.views = [null, null]; this.fx = []; this.dust = []; this.aim = null; this.active = -1; }

  // places: ships to lay out (setup). sea: a live sea (battle).
  setView(k, { sea = null, places = null, show = false }) {
    const n = this.terrain.w * this.terrain.h, old = this.views[k];
    this.views[k] = { k, sea, places, show, marks: Array(n).fill(null), ice: this.terrain.ice.slice(), seen: Array(n).fill(0), scans: [], wrecks: new Set(), rect: old?.rect, pick: -1 };
    if (sea) this.sync(k);
  }
  sync(k) {
    const v = this.views[k], s = v.sea;
    v.marks = s.shot.map((t, i) => t ? { t: ['', 'miss', 'hit', 'mine'][t], at: v.marks[i]?.at ?? 0 } : null);
    v.ice = s.ice.slice(); v.seen = s.seen.slice(); v.scans = s.scans.slice();
    v.wrecks = new Set(s.ships.filter(x => x.sunk).map(x => x.k));
  }
  setSlots(a, b) { this.slots = [a, b]; }

  /* ---------- where things are ---------- */
  fit(el) {
    const r = el.getBoundingClientRect(), { w, h } = this.terrain, bw = w + PAD + PAD2, bh = h + PAD + PAD2;
    const c = Math.max(1, Math.min(r.width / bw, r.height / bh));
    return { x: r.left + (r.width - c * bw) / 2 + c * PAD, y: r.top + (r.height - c * bh) / 2 + c * PAD, c };
  }
  // Which square is under a point on the screen? Fractions included, for dragging.
  locate(px, py, slack = .4) {
    for (const v of this.views) if (v?.rect && this.slots[v.k]) {
      const x = (px - v.rect.x) / v.rect.c, y = (py - v.rect.y) / v.rect.c;
      if (x > -slack && y > -slack && x < this.terrain.w + slack && y < this.terrain.h + slack)
        return { k: v.k, fx: x, fy: y, x: clamp(Math.floor(x), 0, this.terrain.w - 1), y: clamp(Math.floor(y), 0, this.terrain.h - 1) };
    }
    return null;
  }
  point(k, x, y) { const r = this.views[k].rect; return r ? [r.x + x * r.c, r.y + y * r.c] : [this.W / 2, this.H / 2]; }

  /* ---------- playing back a shot ---------- */
  wait(ms) { return new Promise(r => setTimeout(r, ms / this.speed)); }
  add(life, draw, extra) { const f = { at: this.now, life: life / this.speed, draw, ...extra }; this.fx.push(f); return f; }
  // Particles live in board squares, so they stay put if the board moves.
  spray(k, x, y, n, o) {
    if (this.dust.length > 500) return;
    for (let i = 0; i < n; i++) {
      const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * o.up : Math.random() * TAU, s = (o.v || 2) * (.3 + Math.random());
      this.dust.push({ k, x: x + (Math.random() - .5) * (o.wide || .2), y: y + (Math.random() - .5) * (o.wide || .2), vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g || 0, r: (o.r || .07) * (.5 + Math.random()), grow: o.grow || 0, col: o.col[Math.floor(Math.random() * o.col.length)], life: (o.life || .6) * (.6 + Math.random() * .7), age: -(o.wait || 0) * Math.random() });
    }
  }

  async playShot(p, shot) {
    const k = 1 - p, v = this.views[k], { w } = this.terrain, W = WEAPONS[shot.wid], at = i => [i % w + .5, Math.floor(i / w) + .5];
    const cx = shot.x + .5, cy = shot.y + .5;
    if (W.kind === 'scan') {
      if (W.count) {
        sfx.ping();
        if (W.area === 'line') this.sweep(k, shot, 650); else for (const d of [0, 220]) this.add(900 + d, (g, t) => { const q = clamp((t * (900 + d) - d) / 900, 0, 1); if (q <= 0) return; g.globalAlpha = 1 - q; g.strokeStyle = this.T.marks.aim; g.lineWidth = .09; g.beginPath(); g.arc(cx, cy, .2 + q * 2, 0, TAU); g.stroke(); }, { k });
        await this.wait(800);
      } else {
        sfx.flare();
        this.add(1100, (g, t) => { const f = g.createRadialGradient(cx, cy, 0, cx, cy, 2.4), a = Math.sin(Math.min(1, t * 1.1) * Math.PI) * .85; f.addColorStop(0, `rgba(255,250,215,${a})`); f.addColorStop(1, 'rgba(255,235,170,0)'); g.fillStyle = f; g.beginPath(); g.arc(cx, cy, 2.4, 0, TAU); g.fill(); }, { k });
        await this.wait(600);
      }
    } else if (W.stops) {
      sfx.torpedo();
      const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][shot.dir], cells = v.sea.reach(shot.wid, shot.x, shot.y, shot.dir);
      const last = shot.events.at(-1), end = last && (last.t === 'hit' || last.t === 'mine') ? cells.indexOf(last.i) : cells.length - 1;
      const [sx, sy] = at(cells[0]), step = 62, len = end + 1, x0 = sx - d[0], y0 = sy - d[1];
      this.add(step * len, (g, t) => {
        const q = t * len, x = x0 + d[0] * q, y = y0 + d[1] * q;
        g.save(); g.translate(x, y); g.rotate(Math.atan2(d[1], d[0]));
        const f = g.createLinearGradient(-2.6, 0, 0, 0); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(1, 'rgba(255,255,255,.8)');
        g.fillStyle = f; g.beginPath(); g.moveTo(-Math.min(2.6, q), -.17); g.lineTo(0, -.05); g.lineTo(0, .05); g.lineTo(-Math.min(2.6, q), .17); g.fill();
        g.fillStyle = '#1a2026'; g.beginPath(); g.roundRect(-.34, -.1, .68, .2, .1); g.fill(); g.fillStyle = this.T.css.accent; g.beginPath(); g.roundRect(.12, -.1, .22, .2, .1); g.fill(); g.restore();
      }, { k });
      for (let n = 0; n <= end; n++) { await this.wait(step); const e = shot.events.find(e => e.i === cells[n]); if (e) this.land(k, e, n < end); }
      if (end >= 0 && end === cells.length - 1 && (!last || (last.t !== 'hit' && last.t !== 'mine'))) this.spray(k, at(cells[end])[0] + d[0] * .5, at(cells[end])[1] + d[1] * .5, 10, { col: ['#ffffff'], v: 1.6, life: .5 });
    } else if (W.area === 'line' && this.board.id === 'orbit') {
      sfx.beam(); this.shake = 5;
      this.add(620, (g, t) => { const s = Math.sin(t * Math.PI); this.lane(g, shot, s * .34, 'rgba(142,240,106,.35)'); this.lane(g, shot, s * .16, '#d8ffc8'); }, { k });
      for (const e of shot.events) { await this.wait(38); this.land(k, e, e.t !== 'hit'); }
    } else {
      const gap = shot.events.length > 6 ? 75 : 95;
      let last = 0;
      shot.events.forEach((e, n) => { last = this.shell(p, k, e, n * gap); });
      await this.wait(last);
    }
    v.scans = v.sea.scans.slice(); v.seen = v.sea.seen.slice(); v.ice = v.sea.ice.slice();
  }
  shell(p, k, e, delay) {
    const { w } = this.terrain, tx = e.i % w + .5, ty = Math.floor(e.i / w) + .5, fly = 460;
    setTimeout(() => {
      sfx.shot();
      // Shells leave from the edge of the firing board, so they never give a position away.
      const from = this.views[p]?.rect && this.slots[p] ? this.point(p, this.terrain.w / 2, this.terrain.h / 2) : [this.W / 2, this.H + 40];
      this.add(fly, (g, t) => {
        const [bx, by] = this.point(k, tx, ty), c = this.views[k].rect?.c || 30, up = Math.sin(t * Math.PI);
        const x = lerp(from[0], bx, t), y = lerp(from[1], by, t), hgt = up * Math.min(170, 60 + Math.hypot(bx - from[0], by - from[1]) * .25), r = c * (.12 + up * .12);
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(x, y, r * .9, 0, TAU); g.fill();
        g.fillStyle = this.T.ship.line; g.beginPath(); g.arc(x, y - hgt, r + 1.5, 0, TAU); g.fill();
        g.fillStyle = this.T.css.accent; g.beginPath(); g.arc(x, y - hgt, r, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - r * .3, y - hgt - r * .3, r * .32, 0, TAU); g.fill();
      }, { screen: true });
      setTimeout(() => this.land(k, e), fly / this.speed);
    }, delay / this.speed);
    return delay + fly + 40;
  }
  async playErupt(hits) {
    const { crater, w } = this.terrain;
    sfx.rumble(); this.shake = 10;
    for (const k of [0, 1]) if (this.slots[k]) this.spray(k, crater[0] + .5, crater[1] + .5, 60, { col: ['#ff6a1f', '#ffb04a', '#ffe08a'], v: 3.4, g: 3, up: 1.6, life: 1.1, r: .11 });
    await this.wait(550);
    hits.forEach((e, n) => {
      const tx = e.i % w + .5, ty = Math.floor(e.i / w) + .5, k = e.sea;
      this.add(700 + n * 60, (g, t) => { const x = lerp(crater[0] + .5, tx, t), y = lerp(crater[1] + .5, ty, t) - Math.sin(t * Math.PI) * 3; g.fillStyle = 'rgba(255,110,30,.35)'; g.beginPath(); g.arc(x, y, .4, 0, TAU); g.fill(); g.fillStyle = '#ffce7a'; g.beginPath(); g.arc(x, y, .2, 0, TAU); g.fill(); }, { k });
      setTimeout(() => this.land(k, e), (700 + n * 60) / this.speed);
    });
    await this.wait(1250);
    for (const v of this.views) { v.scans = v.sea.scans.slice(); v.seen = v.sea.seen.slice(); }
  }

  // One square's result arrives: mark it, make a noise, throw some spray.
  land(k, e, quiet = false) {
    const v = this.views[k]; if (!v) return;
    const { w } = this.terrain, x = e.i % w + .5, y = Math.floor(e.i / w) + .5, M = this.T.marks, paper = M.hit === 'ink';
    if (e.t === 'dud') return;
    if (v.ice[e.i]) { v.ice[e.i] = false; sfx.crack(); this.spray(k, x, y, 14, { col: ['#ffffff', '#cfeaf6', '#a5d4ea'], v: 2.4, r: .1, life: .6 }); }
    if (e.t === 'crack') return;
    v.marks[e.i] = { t: e.t, at: this.now };
    if (e.t === 'miss') {
      if (!quiet) sfx.splash();
      if (!paper) { this.spray(k, x, y, quiet ? 5 : 14, { col: [M.miss, M.miss, this.T.sea.web || M.miss], v: 1.7, g: 3, up: 2.4, life: .55 }); this.add(700, (g, t) => { g.globalAlpha = 1 - t; g.strokeStyle = M.miss; g.lineWidth = .06; g.beginPath(); g.arc(x, y, .15 + outQ(t) * .7, 0, TAU); g.stroke(); }, { k }); }
    } else {
      const boom = { fire: ['#fff1b8', '#ffb02e', '#ff6a1f', '#d8341a'], spark: ['#ffffff', '#ff7ab0', '#ffd23f', '#8ef06a'], pop: ['#ff6b57', '#ffc93c', '#4c7df0', '#35b56a', '#ffffff'], ink: ['#d42a3c', '#2436a0'] }[M.hit];
      e.t === 'mine' ? sfx.mine() : sfx.hit();
      navigator.vibrate?.(e.sunk !== undefined ? [40, 30, 90] : 35);
      this.shake = Math.max(this.shake, e.t === 'mine' ? 12 : 6);
      this.spray(k, x, y, 26, { col: boom, v: 3.2, life: .55, r: .1 });
      if (!paper && M.hit !== 'pop') this.spray(k, x, y, 7, { col: ['rgba(40,36,40,.55)', 'rgba(80,74,76,.45)'], v: .6, g: -.7, life: 1.5, r: .16, grow: .25 });
      this.add(260, (g, t) => { g.globalAlpha = 1 - t; g.fillStyle = paper ? '#d42a3c' : '#fff6d5'; g.beginPath(); g.arc(x, y, .2 + t * .7, 0, TAU); g.fill(); }, { k });
      if (e.sunk !== undefined && (v.show || !this.board.rules.silent)) this.sink(k, e.sunk, boom);
    }
  }
  sink(k, n, boom) {
    const v = this.views[k], s = v.sea.ships[n], { w } = this.terrain;
    s.def.decoy ? sfx.quack() : sfx.sink();
    this.shake = 11;
    s.cells.forEach((i, j) => setTimeout(() => {
      const x = i % w + .5, y = Math.floor(i / w) + .5;
      this.spray(k, x, y, 18, { col: boom, v: 3.6, life: .7, r: .12 });
      this.add(420, (g, t) => { g.globalAlpha = 1 - t; g.strokeStyle = boom[0]; g.lineWidth = .16 * (1 - t) + .02; g.beginPath(); g.arc(x, y, t * 1.3, 0, TAU); g.stroke(); }, { k });
    }, j * 80 / this.speed));
    setTimeout(() => v.wrecks.add(n), 200 / this.speed);
  }
  lane(g, shot, half, col) {
    const { w, h } = this.terrain; g.fillStyle = col;
    if (shot.dir % 2) g.fillRect(shot.x + .5 - half, -.1, half * 2, h + .2); else g.fillRect(-.1, shot.y + .5 - half, w + .2, half * 2);
  }
  sweep(k, shot, ms) {
    const { w, h } = this.terrain;
    this.add(ms, (g, t) => { const q = ease(t); this.lane(g, shot, .5, `rgba(255,255,255,${.22 * (1 - t)})`); g.fillStyle = this.T.marks.aim; if (shot.dir % 2) g.fillRect(shot.x, q * h - .1, 1, .2); else g.fillRect(q * w - .1, shot.y, .2, 1); }, { k });
  }

  /* ---------- every frame ---------- */
  frame(t) {
    const dt = Math.min(.05, (t - this.now) / 1000); this.now = t;
    if (!this.board) return;
    const { g, dpr, W, H, T } = this, move = !still.matches;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1;
    g.drawImage(this.page, 0, 0, W, H);
    if (this.oldPage) { const a = 1 - (t - this.fadeAt) / 350; if (a > 0) { g.globalAlpha = a; g.drawImage(this.oldPage, 0, 0, W, H); g.globalAlpha = 1; } else this.oldPage = null; }
    if (move && T.air && T.air.kind !== 'beam') this.air(g, t);
    this.shake = this.shake < .2 ? 0 : this.shake * Math.exp(-dt * 9);
    if (this.shake && move) g.translate((Math.random() - .5) * this.shake, (Math.random() - .5) * this.shake);
    this.dust = this.dust.filter(p => (p.age += dt * this.speed) < p.life);
    this.fx = this.fx.filter(f => t - f.at < f.life);
    // The board in play goes on top, so shells and splashes are never hidden.
    for (const v of [...this.views].sort((a, b) => (a?.k === this.active) - (b?.k === this.active))) if (v && this.slots[v.k]) this.drawView(g, v, t, dt);
    for (const f of this.fx) if (f.screen) f.draw(g, clamp((t - f.at) / f.life, 0, 1));
    if (move && T.air?.kind === 'beam') this.air(g, t);
    this.snap = false;
  }
  drawView(g, v, t, dt) {
    const to = this.fit(this.slots[v.k]), r = v.rect ||= { ...to }, q = this.snap ? 1 : 1 - Math.exp(-dt * 11);
    for (const a of ['x', 'y', 'c']) r[a] = Math.abs(to[a] - r[a]) < .05 ? to[a] : lerp(r[a], to[a], q);
    const { T, terrain, board, dpr } = this, { w, h } = terrain, M = T.marks;
    // The still parts of the sea are drawn once per size.
    const px = Math.round(to.c * dpr);
    let art = this.seaArt.get(px);
    if (!art) {
      if (this.seaArt.size > 5) this.seaArt.clear();
      art = document.createElement('canvas'); art.width = Math.ceil((w + PAD + PAD2) * px); art.height = Math.ceil((h + PAD + PAD2) * px);
      const a = art.getContext('2d'); a.scale(px, px); a.translate(PAD, PAD); paintSea(a, board, terrain); this.seaArt.set(px, art);
    }
    g.save(); g.translate(r.x, r.y); g.scale(r.c, r.c);
    g.drawImage(art, -PAD, -PAD, art.width / px, art.height / px);
    if (T.sea.web) this.web(g, w, h, t);
    if (this.active === v.k) { g.strokeStyle = T.css.accent; g.lineWidth = .1; g.globalAlpha = .75 + .25 * Math.sin(t / 300); g.beginPath(); const o = board.id === 'bath' ? .4 : .15; g.roundRect(-o, -o, w + o * 2, h + o * 2, board.id === 'bath' ? 2.75 : .22); g.stroke(); g.globalAlpha = 1; }

    v.ice.forEach((on, i) => on && iceCell(g, i % w, Math.floor(i / w), i, v.ice, w));
    // Ships: your own, or the wrecks you have made.
    const size = r.c * dpr;
    board.fleet.forEach((def, k) => {
      const place = v.places ? v.places[k] : v.sea?.ships[k].place, wreck = v.wrecks.has(k);
      if (!place || (v.pick === k && v.drag)) return;
      if (!v.places && !v.show && (!wreck || board.rules.silent)) return;
      const bob = still.matches || T.ship.kind === 'ink' || wreck ? 0 : Math.sin(t / 900 + k * 1.7) * .02;
      putShip(g, board.id, def, k, place.x, place.y + bob, place.rot, place.flip, px, wreck);
      if (v.pick === k && v.places) this.outline(g, def, place, T.css.accent, t);
    });
    // Your ships lying under ice show through faintly.
    if (v.show || v.places) { g.globalAlpha = .55; v.ice.forEach((on, i) => { if (on && v.sea && v.sea.ship[i] >= 0) iceCell(g, i % w, Math.floor(i / w), i, v.ice, w); }); g.globalAlpha = 1; }

    v.marks.forEach((m, i) => m && this.mark(g, v, m, i % w + .5, Math.floor(i / w) + .5, i, t));
    v.seen.forEach((s, i) => {
      if (!s || v.marks[i]) return;
      const x = i % w + .5, y = Math.floor(i / w) + .5;
      if (s === 1) { g.strokeStyle = M.miss; g.globalAlpha = .6; g.lineWidth = .06; g.beginPath(); g.moveTo(x - .14, y); g.lineTo(x + .14, y); g.stroke(); g.globalAlpha = 1; }
      else if (!v.show) { const p = .3 + .05 * Math.sin(t / 200); g.fillStyle = M.aim; g.strokeStyle = T.ship.line; g.lineWidth = .06; g.beginPath(); g.moveTo(x, y - p); g.lineTo(x + p, y); g.lineTo(x, y + p); g.lineTo(x - p, y); g.closePath(); g.fill(); g.stroke(); }
    });
    this.scans(g, v);
    if (v.drag) {
      const { k, x, y, rot, flip, ok, sx, sy } = v.drag, def = board.fleet[k];
      this.outline(g, def, { x: sx, y: sy, rot, flip }, ok ? '#35c46a' : '#e23b3b', t, true);
      g.globalAlpha = .92; putShip(g, board.id, def, k, x, y - .12, rot, flip, px); g.globalAlpha = 1;
    }
    if (this.aim && this.aim.k === v.k) this.drawAim(g, v, t);
    for (const p of this.dust) if (p.k === v.k && p.age > 0) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= .97; p.vy *= .97;
      g.globalAlpha = clamp((1 - p.age / p.life) * 1.6, 0, 1); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r + p.grow * p.age, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    for (const f of this.fx) if (f.k === v.k && !f.screen) { g.save(); f.draw(g, clamp((t - f.at) / f.life, 0, 1)); g.restore(); }
    g.restore();
  }
  outline(g, def, p, col, t, fill) {
    const cells = shipCells(def, p), has = new Set(cells.map(String));
    if (fill) { g.fillStyle = col; g.globalAlpha = .4; for (const [x, y] of cells) g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
    this.edge(g, cells, has, col, fill ? 0 : t / 60);
  }
  edge(g, cells, has, col, dash) {
    g.strokeStyle = col; g.lineWidth = .08; g.lineCap = 'round'; if (dash) { g.setLineDash([.28, .2]); g.lineDashOffset = -dash * .02; }
    g.beginPath();
    for (const [x, y] of cells) {
      if (!has.has([x, y - 1] + '')) { g.moveTo(x, y); g.lineTo(x + 1, y); }
      if (!has.has([x + 1, y] + '')) { g.moveTo(x + 1, y); g.lineTo(x + 1, y + 1); }
      if (!has.has([x, y + 1] + '')) { g.moveTo(x + 1, y + 1); g.lineTo(x, y + 1); }
      if (!has.has([x - 1, y] + '')) { g.moveTo(x, y + 1); g.lineTo(x, y); }
    }
    g.stroke(); g.setLineDash([]);
  }
  mark(g, v, m, x, y, i, t) {
    const M = this.T.marks, age = clamp((t - m.at) / 260, 0, 1), s = m.at ? outQ(age) : 1;
    if (m.t === 'miss') {
      if (M.hit === 'ink') { g.fillStyle = M.miss; g.beginPath(); g.arc(x, y, .13 * s, 0, TAU); g.fill(); return; }
      g.globalAlpha = .28; g.fillStyle = M.miss; g.beginPath(); g.arc(x, y, .3 * s, 0, TAU); g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(x, y, .125 * s, 0, TAU); g.fill();
      return;
    }
    if (m.t === 'mine') {
      g.fillStyle = '#0a0d14'; g.strokeStyle = '#ff5a3c'; g.lineWidth = .07; g.lineCap = 'round';
      g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.moveTo(x + Math.cos(a) * .2, y + Math.sin(a) * .2); g.lineTo(x + Math.cos(a) * .38, y + Math.sin(a) * .38); } g.stroke();
      g.beginPath(); g.arc(x, y, .25 * s, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(x, y, .08, 0, TAU); g.fill();
      return;
    }
    const ship = v.sea?.ship[i], wreck = v.wrecks.has(ship) && (v.show || !this.board.rules.silent);
    if (M.hit === 'ink') { // two strokes of red pen
      g.strokeStyle = M.plate; g.lineWidth = .11; g.lineCap = 'round'; g.beginPath();
      const a = clamp((t - m.at) / 120, 0, 1), b = clamp((t - m.at - 120) / 120, 0, 1), q = m.at ? [a, b] : [1, 1];
      g.moveTo(x - .3, y - .27); g.lineTo(x - .3 + .6 * q[0], y - .27 + .56 * q[0]); if (q[1]) { g.moveTo(x + .28, y - .3); g.lineTo(x + .28 - .57 * q[1], y - .3 + .59 * q[1]); } g.stroke();
      return;
    }
    if (!v.show || M.hit === 'pop') {
      g.fillStyle = M.plate; g.globalAlpha = wreck ? .5 : .95; g.beginPath(); g.roundRect(x - .42 * s, y - .42 * s, .84 * s, .84 * s, .16); g.fill(); g.globalAlpha = 1;
    } else { g.fillStyle = 'rgba(20,6,2,.6)'; g.beginPath(); g.arc(x, y, .3 * s, 0, TAU); g.fill(); }
    if (wreck || M.hit === 'pop') {
      g.strokeStyle = '#ffffff'; g.lineWidth = .1; g.lineCap = 'round'; const e = .17 * s; g.beginPath(); g.moveTo(x - e, y - e); g.lineTo(x + e, y + e); g.moveTo(x + e, y - e); g.lineTo(x - e, y + e); g.stroke();
      return;
    }
    const cols = M.hit === 'spark' ? ['#ff5f9a', '#ffb3d0', '#ffffff'] : ['#ff5a14', '#ffab2e', '#fff0b0'], b = still.matches ? 0 : t / 110 + i * 1.9;
    cols.forEach((c, n) => {
      const k = (1 - n * .28) * s, hgt = (.36 + .06 * Math.sin(b + n)) * k, wd = .21 * k, sway = Math.sin(b * .7 + n) * .05, by = y + .24;
      g.fillStyle = c; g.beginPath(); g.moveTo(x - wd, by - wd * .5); g.quadraticCurveTo(x - wd * .9, by - hgt, x + sway, by - hgt * 1.6); g.quadraticCurveTo(x + wd * .9, by - hgt, x + wd, by - wd * .5); g.quadraticCurveTo(x + wd * .7, by + wd * .35, x, by + wd * .3); g.quadraticCurveTo(x - wd * .7, by + wd * .35, x - wd, by - wd * .5); g.fill();
    });
  }
  scans(g, v) {
    const { w, h } = this.terrain, { T } = this;
    for (const s of v.scans) {
      const left = v.sea.scanLeft(s); let x, y, x1, y1;
      if (!left) continue; // all found: the squares themselves say so
      if (s.area === 'line') { [x, y, x1, y1] = s.dir % 2 ? [s.x, 0, s.x + 1, h] : [0, s.y, w, s.y + 1]; }
      else { x = Math.max(0, s.x - 1); y = Math.max(0, s.y - 1); x1 = Math.min(w, s.x + 2); y1 = Math.min(h, s.y + 2); }
      g.strokeStyle = T.marks.aim; g.lineWidth = .06; g.setLineDash([.2, .14]); g.beginPath(); g.roundRect(x + .06, y + .06, x1 - x - .12, y1 - y - .12, .12); g.stroke(); g.setLineDash([]);
      const cx = s.area === 'line' && s.dir % 2 ? x + .5 : x1 - .05, cy = s.area === 'line' ? s.dir % 2 ? y1 : y + .5 : y + .05;
      g.fillStyle = T.css.panel; g.strokeStyle = T.css.ink; g.lineWidth = .05; g.beginPath(); g.arc(cx, cy, .34, 0, TAU); g.fill(); g.stroke();
      this.text(g, left, cx, cy + .02, .46, T.css.ink); g.globalAlpha = 1;
    }
  }
  text(g, s, x, y, size, col) { g.save(); g.translate(x, y); g.scale(size / 20, size / 20); g.font = '700 20px "Hanken Grotesk",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 1); g.restore(); }

  drawAim(g, v, t) {
    const { x, y, wid, dir, ok, locked } = this.aim, { w, h } = this.terrain, W = WEAPONS[wid], T = this.T, col = ok ? T.marks.aim : '#e23b3b';
    const cells = v.sea.reach(wid, x, y, dir).map(i => [i % w, Math.floor(i / w)]);
    if (!cells.length) cells.push([x, y]);
    const has = new Set(cells.map(String));
    if (W.area !== 'line') { g.fillStyle = col; g.globalAlpha = .13; g.fillRect(0, y, w, 1); g.fillRect(x, 0, 1, h); }
    g.globalAlpha = W.random || W.seeks ? .2 : .34; g.fillStyle = col; for (const [a, b] of cells) g.fillRect(a, b, 1, 1);
    g.globalAlpha = 1; this.edge(g, cells, has, T.ship.line, 0); g.lineWidth = .05; this.edge(g, cells, has, col, W.kind === 'scan' ? t / 8 : 0);
    if (W.stops && cells.length) { // chevrons show which way it runs
      const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][dir]; g.strokeStyle = col; g.lineWidth = .1; g.lineCap = g.lineJoin = 'round';
      cells.forEach(([a, b], n) => { g.save(); g.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t / 160 - n * .8)); g.translate(a + .5, b + .5); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.moveTo(-.1, -.18); g.lineTo(.1, 0); g.lineTo(-.1, .18); g.stroke(); g.restore(); });
    }
    if (W.area !== 'line') {
      const p = locked ? .34 : .4 + .04 * Math.sin(t / 160), a = x + .5, b = y + .5;
      for (const [c, l] of [[T.ship.line, .13], [col, .07]]) { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.arc(a, b, p, 0, TAU); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(a + dx * (p - .14), b + dy * (p - .14)); g.lineTo(a + dx * (p + .14), b + dy * (p + .14)); } g.stroke(); }
    }
  }
  // Light rippling on water: one tiling pattern slid over itself.
  web(g, w, h, t) {
    const { web, webA } = this.T.sea; let c = this.webs.get(web);
    if (!c) {
      const N = 256, n = parseInt(web.slice(1), 16); c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d'), d = x.createImageData(N, N), K = TAU / N;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i * K, v = j * K, a = u + .7 * Math.sin(2 * v + 1) + .4 * Math.sin(3 * u - v), b = v + .7 * Math.sin(2 * u + 2) + .4 * Math.sin(3 * v + u);
        const f = Math.sin(3 * a + Math.sin(2 * b)) + Math.sin(3 * b - Math.sin(2 * a)) + Math.sin(2 * a + 2 * b), p = (j * N + i) * 4;
        d.data[p] = n >> 16; d.data[p + 1] = n >> 8 & 255; d.data[p + 2] = n & 255; d.data[p + 3] = 255 * Math.max(0, 1 - Math.abs(f) * 1.1) ** 2;
      }
      x.putImageData(d, 0, 0); this.webs.set(web, c);
    }
    const p = g.createPattern(c, 'repeat'), s = still.matches ? 0 : t / 9000;
    g.save(); g.beginPath(); if (this.board.id === 'bath') g.roundRect(0, 0, w, h, 2.35); else g.rect(0, 0, w, h); g.clip(); g.fillStyle = p;
    for (const [k, dx, dy] of [[.014, s, s * .6], [.019, -s * .8, s * .5]]) { p.setTransform(new DOMMatrix().translate((dx * 5) % (256 * k), (dy * 5) % (256 * k)).scale(k)); g.globalAlpha = webA * .45; g.fillRect(0, 0, w, h); }
    g.restore();
  }
  // Things that drift: worked out from the clock, so there is nothing to keep track of.
  air(g, t) {
    const { kind, n, col } = this.T.air, { W, H } = this, s = t / 1000, wrap = (v, m) => ((v % m) + m) % m;
    g.save(); g.fillStyle = g.strokeStyle = col;
    for (let i = 0; i < n; i++) {
      const a = (i * .618034) % 1, b = (i * .414214) % 1, c = (i * .259921) % 1;
      if (kind === 'gull') {
        const x = wrap(a * W + s * (16 + 20 * b), W + 120) - 60, y = b * H + Math.sin(s * .4 + i) * 22, z = 7 + c * 6, f = Math.sin(s * 5 + i * 2) * .35 * (Math.sin(s * .7 + i) > 0 ? 1 : .15);
        g.globalAlpha = .8; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - z * 1.5, y - z * (.3 + f)); g.quadraticCurveTo(x - z * .6, y - z * .5, x, y); g.quadraticCurveTo(x + z * .6, y - z * .5, x + z * 1.5, y - z * (.3 + f)); g.stroke();
      } else if (kind === 'bubble') { const y = H + 20 - wrap(b * H + s * (14 + 26 * c), H + 40), x = a * W + Math.sin(s * .8 + i) * 12, r = 2 + c * 7; g.globalAlpha = .45; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .2, 0, TAU); g.fill(); }
      else if (kind === 'snow') { g.globalAlpha = .9; g.beginPath(); g.arc(wrap(a * W + Math.sin(s * .5 + i) * 30 + s * 9, W), wrap(b * H + s * (18 + c * 26), H), 1 + c * 2, 0, TAU); g.fill(); }
      else if (kind === 'ember') { const q = wrap(b + s * (.03 + c * .05), 1); g.globalAlpha = (1 - q) * .9; g.beginPath(); g.arc(a * W + Math.sin(s + i * 2) * 26, H * (1.02 - q), .8 + c * 1.8, 0, TAU); g.fill(); }
      else if (kind === 'star') { g.globalAlpha = .25 + .7 * Math.abs(Math.sin(s * (.4 + c) + i)); g.beginPath(); g.arc(a * W, b * H * .9, .7 + c * 1.1, 0, TAU); g.fill(); }
      else if (kind === 'beam') {
        const L = Math.hypot(W, H), x = i ? W * .98 : W * .02, y = H + 10, d = -Math.PI / 2 + (i ? -.45 : .45) + Math.sin(s * .22 + i * 2.4) * .5;
        const f = g.createRadialGradient(x, y, 0, x, y, L); f.addColorStop(0, 'rgba(255,233,176,.13)'); f.addColorStop(1, 'rgba(255,233,176,0)');
        g.fillStyle = f; g.beginPath(); g.moveTo(x, y); g.arc(x, y, L, d - .07, d + .07); g.fill();
      }
    }
    g.restore();
  }
}
