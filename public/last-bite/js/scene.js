// Draws the street and everything on it, straight down, with walls and trees leaning away from the camera.
import { TAU, clamp, damp, dist, lerp, rng, wrap } from './util.js';
import { WORLD, THINGS } from './data.js';
import { ROADS, ROAD } from './world.js';
import { Rig, drawMonster, drawChunk, zombieSprite, carSprite, wreckSprite, splatSprite, glowSprite, pickupSprite, stamp, sprite, box, tone, mix, bladeTone } from './art.js';

export const THEMES = {
  maple: { pave: '#c3b9ae', line: '#b3a89c', road: '#5b5d74', paint: '#efe9db', grass: '#93b06c', blade: '#7f9d59', wall: '#fdf6ea', side: '#bd7f63', floors: ['#d9c7a8', '#cfd3cf', '#d8bfb0'], lot: '#8d8a98', leaf: '#5d9148', goo: '#7fae5e', dark: '8,6,24' },
  dock: { pave: '#a3b5b6', line: '#94a7a9', road: '#46586b', paint: '#f1e2a8', grass: '#86a08b', blade: '#738f79', wall: '#eef4f2', side: '#3f7f8f', floors: ['#b9c4bf', '#c6bda9', '#a9bcc4'], lot: '#7e9094', leaf: '#4d8468', goo: '#7fae5e', dark: '4,14,26' },
  frost: { pave: '#dbe5ef', line: '#c8d5e3', road: '#8b99b1', paint: '#ffffff', grass: '#f1f6fb', blade: '#dde8f2', wall: '#ffffff', side: '#8d6e97', floors: ['#cdb79a', '#c3cad6', '#c9b0ae'], lot: '#b2bfd0', leaf: '#6fa394', goo: '#7db06a', dark: '10,18,44', snow: true },
  night: { pave: '#4a4570', line: '#403b63', road: '#2a2745', paint: '#a79fd0', grass: '#3a5560', blade: '#314a55', wall: '#8b80c4', side: '#4a3f86', floors: ['#6f5f86', '#5c638e', '#7a5a78'], lot: '#38345a', leaf: '#3c6b62', goo: '#5f9a5c', dark: '2,2,12', night: true },
};
const BOXES = ['#d9534a', '#2f86c4', '#e8a33b', '#4aa37a', '#8a93a6'];

export class Scene {
  constructor(canvas) {
    this.canvas = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 0, s: 1 }; this.shake = 0; this.quality = 1; this.slowFrames = 0; this.shakeOn = true;
    this.resize();
  }
  resize() {
    const k = Math.min(devicePixelRatio || 1, 2) * this.quality;
    this.w = innerWidth; this.h = innerHeight; this.k = k;
    this.canvas.width = Math.round(this.w * k); this.canvas.height = Math.round(this.h * k);
  }
  reset(match) {
    this.match = match; this.theme = THEMES[match.arena.id]; this.bits = []; this.decals = []; this.trails = []; this.texts = []; this.waves = [];
    this.rigs = new Map(match.monsters.map(m => [m, new Rig()])); this.eye = match.player || match.monsters[0]; this.shake = 0;
    this.cam.x = this.eye.x; this.cam.y = this.eye.y; this.cam.lx = this.cam.ly = 0; this.cam.s = this.wantScale() * 1.5; this.map = this.drawMap();
  }
  wantScale() { return clamp(Math.sqrt(this.w * this.h) / ((this.w < 600 ? 970 : 880) * (1 + 0.06 * ((this.eye?.size || 1) - 1))), 0.4, 2.4); }
  sees(x, y, pad = 80) { const { w, h } = this, s = this.cam.s; return Math.abs(x - this.cam.x) < w / 2 / s + pad && Math.abs(y - this.cam.y) < h / 2 / s + pad; }
  toWorld(px, py) { return { x: this.cam.x + (px - this.w / 2) / this.cam.s, y: this.cam.y + (py - this.h / 2) / this.cam.s }; }

  /* ---------- Events become things to look at ---------- */
  on(e) {
    const m = e.m, me = m && m === this.eye;
    switch (e.type) {
      case 'lunge': if (this.sees(m.x, m.y, 200)) this.trails.push({ m, x: m.x, y: m.y, t: 0, col: m.color }); break;
      case 'eat': if (this.sees(e.z.x, e.z.y)) { this.goo(e.z.x, e.z.y, this.theme.goo, 5, 90); if (Math.random() < 0.5) this.splat(e.z.x, e.z.y, this.theme.goo, 0.3 + Math.random() * 0.25); if (me) this.bit({ shape: 'meat', x: e.z.x, y: e.z.y, col: '#d8404a' }); } break;
      case 'chew': if (this.sees(e.x, e.y)) this.goo(e.x, e.y, this.theme.goo, 8, 160); break;
      case 'bite': if (this.sees(e.x, e.y)) {
        this.goo(e.x, e.y, e.foe.color, 12, 260, e.a); this.splat(e.x, e.y, e.foe.color, 0.35); this.wave(e.x, e.y, m.r * 1.3, '#ffffff');
        if (me || e.foe === this.eye) { this.kick(me ? 5 : 8); this.text(e.x, e.y, (e.behind ? 'Back bite ' : '') + Math.round(e.dmg), me ? (e.behind ? '#ffd23f' : '#ffffff') : '#ff6b60', e.behind ? 1.25 : 1); }
      } break;
      case 'miss': if (this.sees(m.x, m.y)) this.text(e.foe.x, e.foe.y - e.foe.r, 'Dodged', '#cfe6ff'); break;
      case 'clank': if (me) { this.text(e.t.x, e.t.y, `Needs size ${e.need}`, '#ff8a7a'); this.kick(2); } break;
      case 'chip': if (this.sees(e.t.x, e.t.y)) this.rubble(e.t, 3); break;
      case 'smash': if (this.sees(e.t.x, e.t.y, 150)) { this.rubble(e.t, e.t.kind === 'car' || e.t.kind === 'container' ? 22 : 9); if (me) this.kick(e.t.kind === 'car' || e.t.kind === 'container' ? 9 : 4); } break;
      case 'grow': if (this.sees(m.x, m.y)) { this.wave(m.x, m.y, m.r * 2.6, me ? '#ffd23f' : m.color); if (me) this.text(m.x, m.y - m.r * 1.6, `Size ${m.size}`, '#ffd23f', 1.35); } break;
      case 'kill': if (this.sees(m.x, m.y, 250)) {
        for (let i = 0; i < 13; i++) this.bit({ shape: i % 3, chunk: true, x: m.x, y: m.y, col: m.color, s: m.r * (0.35 + Math.random() * 0.35), v: 120 + Math.random() * 260, eater: e.by, life: 5 });
        this.goo(m.x, m.y, m.color, 26, 340); this.splat(m.x, m.y, m.color, m.r / 22); this.splat(m.x + 20, m.y - 14, m.color, m.r / 34); this.wave(m.x, m.y, m.r * 3, m.color);
        if (e.by === this.eye || m === this.eye) this.kick(12);
      } break;
      case 'bones': this.text(e.x, e.y, `+${e.n}`, '#fff1cf', 1, 'bones'); break;
      case 'pickup': if (this.sees(e.x, e.y)) this.wave(e.x, e.y, 46, { rage: '#ff4b4b', rush: '#ffb31a', shell: '#7fb2ff', gene: '#5dffa8' }[e.kind] || '#ffffff'); break;
      case 'over': this.wave(m.x, m.y, 500, '#ffd23f'); break;
    }
  }
  kick(n) { if (this.shakeOn) this.shake = Math.min(16, Math.max(this.shake, n)); }
  bit(o) { if (this.bits.length > 420) this.bits.shift(); const a = o.dir ?? Math.random() * TAU, v = o.v ?? 60 + Math.random() * 120; this.bits.push({ a: Math.random() * TAU, spin: (Math.random() - 0.5) * 14, t: 0, life: 3, s: 5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ...o }); }
  goo(x, y, col, n, v, dir) { for (let i = 0; i < n * this.quality; i++) this.bit({ shape: 'dot', x, y, col: i % 3 ? col : tone(col, 0.35), s: 1.5 + Math.random() * 3.5, v: v * (0.3 + Math.random()), dir: dir == null ? undefined : dir + (Math.random() - 0.5) * 1.6, life: 0.5 + Math.random() * 0.4 }); }
  splat(x, y, col, k) { if (this.decals.length > 260) this.decals.shift(); this.decals.push({ x, y, s: splatSprite(col, (Math.random() * 5) | 0), a: Math.random() * TAU, k }); }
  wave(x, y, r, col) { this.waves.push({ x, y, r, col, t: 0 }); }
  text(x, y, str, col, k = 1, icon) { if (this.texts.length > 24) this.texts.shift(); this.texts.push({ x: x + (Math.random() - 0.5) * 16, y, str, col, k, icon, t: 0 }); }
  rubble(t, n) {
    const T = this.theme, cols = { wall: [T.wall, T.side], glass: ['#bff2ff', '#7fd6ea'], door: ['#8a5a38', '#5f3c25'], desk: ['#c98b4e', '#8f5d30'], crate: ['#d6a25c', '#94692f'], fridge: ['#eef6f6', '#9fd8c0'], safe: ['#6d7788', '#e4b93c'], tree: [T.leaf, '#7a5434'], car: [['#d8332f', '#f1efe9', '#a7cf26', '#2f7fd6', '#f0a428', '#3a3f4c', '#e76a9a'][t.paint], '#24232e'], container: [BOXES[t.paint], tone(BOXES[t.paint] || '#888888', -0.4)] }[t.kind];
    for (let i = 0; i < n; i++) { const u = (Math.random() * 2 - 1) * t.hl, v = (Math.random() * 2 - 1) * t.hw; this.bit({ shape: 'shard', x: t.x + u * t.cos - v * t.sin, y: t.y + u * t.sin + v * t.cos, col: cols[i % 2], s: t.kind === 'glass' ? 5 : 4 + Math.random() * 8, v: 50 + Math.random() * 190, life: 7 }); }
    for (let i = 0; i < n / 3; i++) this.bit({ shape: 'dust', x: t.x, y: t.y, s: 14 + Math.random() * 16, v: 40, life: 0.6 });
  }

  /* ---------- Smooth motion ---------- */
  // The rules run 60 times a second but screens refresh at 60, 90, 120 or 144. Drawing the last step as it stands
  // makes bodies stand still on some frames while the camera glides on, which looks like trembling. So note where
  // everyone was before each step, and draw them part-way between the two.
  remember() {
    const m = this.match; m.watch = this.eye;
    for (const list of [m.monsters, m.zombies]) for (const o of list) { o.wasX = o.x; o.wasY = o.y; o.wasAng = o.ang; }
  }
  between(t) {
    for (const list of [this.match.monsters, this.match.zombies]) for (const o of list) {
      o.nowX = o.x; o.nowY = o.y; o.nowAng = o.ang; if (o.wasX === undefined) continue;
      o.x = lerp(o.wasX, o.x, t); o.y = lerp(o.wasY, o.y, t); o.ang = o.wasAng + wrap(o.ang - o.wasAng) * t;
    }
  }
  settle() { for (const list of [this.match.monsters, this.match.zombies]) for (const o of list) { o.x = o.nowX; o.y = o.nowY; o.ang = o.nowAng; } }

  /* ---------- One frame ---------- */
  // part: how far the clock is between the last rules step and the next, 0 to 1.
  draw(dt, pointer, part = 1) { this.between(part); this.paint(dt, pointer); this.settle(); }
  paint(dt, pointer) {
    const { c, cam, match, theme: T } = this, eye = this.eye;
    cam.s = damp(cam.s, this.wantScale(), 2.4, dt);
    // Look slightly ahead. The lead is eased and capped, so a lunge or a shove does not jerk the view.
    const v = Math.hypot(eye.vx, eye.vy), lead = eye.alive && v > 1 ? 0.1 * Math.min(1, 220 / v) : 0;
    cam.lx = damp(cam.lx || 0, eye.vx * lead, 5, dt); cam.ly = damp(cam.ly || 0, eye.vy * lead, 5, dt);
    cam.x = damp(cam.x, eye.x + cam.lx, 7, dt); cam.y = damp(cam.y, eye.y + cam.ly, 7, dt);
    this.shake = damp(this.shake, 0, 9, dt);
    const sx = (Math.random() - 0.5) * this.shake / cam.s, sy = (Math.random() - 0.5) * this.shake / cam.s, k = this.k * cam.s;
    const X0 = cam.x - this.w / 2 / cam.s, X1 = cam.x + this.w / 2 / cam.s, Y0 = cam.y - this.h / 2 / cam.s, Y1 = cam.y + this.h / 2 / cam.s;
    this.box = { X0, X1, Y0, Y1 };
    c.setTransform(k, 0, 0, k, this.canvas.width / 2 - (cam.x + sx) * k, this.canvas.height / 2 - (cam.y + sy) * k);

    ground(c, T, X0 - 20, Y0 - 20, X1 + 20, Y1 + 20, cam.s, match.world);
    this.floors();
    for (const d of this.decals) if (this.sees(d.x, d.y, 80)) { c.globalAlpha = 0.6; stamp(c, d.s, d.x, d.y, d.a, d.k); } c.globalAlpha = 1;
    for (const h of match.world.holes) if (this.sees(h.x, h.y)) manhole(c, h.x, h.y, h.r, T);

    if (T.night) this.lights();   // before anything alive, so monsters stay bright

    const seen = new Set(), solid = [];
    match.world.grid.each(X0 - 120, Y0 - 120, X1 + 120, Y1 + 120, t => { if (!seen.has(t)) { seen.add(t); solid.push(t); } });
    for (const t of solid) if (t.dead) this.remains(t);
    this.moveBits(dt); this.drawBits(false);
    for (const p of match.pickups) if (this.sees(p.x, p.y, 40)) {
      const e = Math.min(1, p.age / 0.35), x = lerp(p.fx, p.x, e), y = lerp(p.fy, p.y, e) - Math.sin(e * Math.PI) * 26, s = pickupSprite(p.kind);
      if (p.kind !== 'bones' && p.kind !== 'haunch') { c.globalAlpha = 0.35 + 0.15 * Math.sin(match.time * 4 + p.x); c.beginPath(); c.arc(x, y, 25, 0, TAU); c.fillStyle = p.kind === 'gene' ? '#5dffa8' : '#ffffff'; c.fill(); c.globalAlpha = 1; }
      stamp(c, s, x, y, Math.sin(match.time * 2 + p.y) * 0.08, 0.86 + Math.sin(match.time * 3 + p.x) * 0.04);
    }
    for (const t of solid) if (!t.dead) this.low(t);
    for (const z of match.zombies) if (this.sees(z.x, z.y, 40)) {
      const s = zombieSprite(z);
      if (z.kind === 'glower') { c.globalAlpha = 0.5; stamp(c, glowSprite('#5dffa8'), z.x, z.y, 0, 0.36); c.globalAlpha = 1; }
      stamp(c, s, z.x, z.y, z.ang, (z.rise > 0 ? 1 - z.rise / 0.8 : 1) * (z.by && z.pull > 0.08 ? 0.86 : 1) * (z.hitT > 0 ? 1.38 : 1.2));
    }
    this.drawTrails(dt);
    const shown = match.monsters.filter(m => m.alive).sort((a, b) => a.r - b.r);
    for (const m of shown) { if (!this.sees(m.x, m.y, m.r * 3)) { const g = this.rigs.get(m); g.feet = null; continue; } this.monster(m, dt); }
    this.walls(solid);
    this.drawBits(true);
    for (const t of solid) if (!t.dead && t.kind === 'tree') this.tree(t);
    this.lamps();
    this.ring();
    for (const m of shown) if (this.sees(m.x, m.y, 60)) this.plate(m);
    this.floaters(dt);
    if (T.snow) this.snow(dt);
    if (pointer) this.pointer(pointer);
  }

  floors() {
    const { c, theme: T, box: B } = this;
    for (const f of this.match.world.floors) {
      if (f.x > B.X1 || f.y > B.Y1 || f.x + f.w < B.X0 || f.y + f.h < B.Y0) continue;
      const col = T.floors[f.tone]; c.fillStyle = 'rgba(18,12,44,.2)'; c.fillRect(f.x - 5, f.y - 1, f.w + 22, f.h + 24);
      c.fillStyle = col; c.fillRect(f.x, f.y, f.w, f.h);
      c.strokeStyle = tone(col, -0.14); c.lineWidth = 1.6; c.beginPath();
      if (f.tone === 0) for (let y = f.y + 16; y < f.y + f.h; y += 16) { c.moveTo(f.x, y); c.lineTo(f.x + f.w, y); }
      else { for (let y = f.y + 28; y < f.y + f.h; y += 28) { c.moveTo(f.x, y); c.lineTo(f.x + f.w, y); } for (let x = f.x + 28; x < f.x + f.w; x += 28) { c.moveTo(x, f.y); c.lineTo(x, f.y + f.h); } }
      c.stroke();
    }
  }
  // What is left once something is broken.
  remains(t) {
    const { c, theme: T } = this;
    if (t.kind === 'wall') { c.fillStyle = tone(T.side, -0.3); c.globalAlpha = 0.5; c.fillRect(t.x - t.hl, t.y - t.hw, t.hl * 2, t.hw * 2); c.globalAlpha = 1; }
    else if (t.kind === 'car') stamp(c, wreckSprite(), t.x, t.y, t.ang);
    else if (t.kind === 'tree') { c.beginPath(); c.arc(t.x, t.y, 13, 0, TAU); c.fillStyle = '#8a6240'; c.fill(); c.beginPath(); c.arc(t.x, t.y, 8, 0, TAU); c.fillStyle = '#b98a5c'; c.fill(); }
    else if (t.kind === 'container') { c.save(); c.translate(t.x, t.y); c.rotate(t.ang); c.globalAlpha = 0.45; c.fillStyle = '#1d1b2a'; c.fillRect(-t.hl, -t.hw, t.hl * 2, t.hw * 2); c.restore(); c.globalAlpha = 1; }
  }
  low(t) {
    if (t.kind === 'wall' || t.kind === 'door' || t.kind === 'glass' || t.kind === 'tree' || t.kind === 'container') return;
    const c = this.c, j = t.hitT > 0 ? (Math.random() - 0.5) * 5 : 0; if (t.hitT > 0) t.hitT -= 0.016;
    if (t.kind === 'car') {
      c.save(); c.translate(t.x + 6, t.y + 9); c.rotate(t.ang); box(c, -52, -25, 104, 50, 12, 'rgba(18,12,44,.28)'); c.restore();
      stamp(c, carSprite(t, 'body'), t.x + j, t.y, t.ang); const h = t.model === 2 ? 0.06 : 0.035; stamp(c, carSprite(t, 'cabin'), t.x + (t.x - this.cam.x) * h + j, t.y + (t.y - this.cam.y) * h, t.ang);
    } else {
      c.save(); c.translate(t.x + 3, t.y + 5); c.rotate(t.ang); box(c, -t.hl, -t.hw, t.hl * 2, t.hw * 2, 3, 'rgba(18,12,44,.26)'); c.restore();
      const h = 0.03; stamp(c, furniture(t), t.x + (t.x - this.cam.x) * h + j, t.y + (t.y - this.cam.y) * h, t.ang);
    }
    this.mark(t);
  }
  // Near you, things glow green if you are big enough to break them and red if not.
  mark(t) {
    const m = this.eye; if (!m.alive || !m.isPlayer) return;
    const d = Math.hypot(t.x - m.x, t.y - m.y), far = m.r + 190; if (d > far) return;
    const c = this.c, h = t.kind === 'container' ? 0.12 : 0.03; c.save(); c.globalAlpha = 0.95 * (1 - d / far); c.translate(t.x + (t.x - this.cam.x) * h, t.y + (t.y - this.cam.y) * h); c.rotate(t.ang);
    c.lineWidth = 3; c.strokeStyle = m.canBreak(t) ? '#3ddc84' : '#ff4b4b'; c.beginPath(); c.roundRect(-t.hl - 2, -t.hw - 2, t.hl * 2 + 4, t.hw * 2 + 4, t.kind === 'car' ? 13 : 4); c.stroke(); c.restore();
  }
  // Extruded boxes. Sides facing the middle of the screen show; tops slide outwards.
  walls(list) {
    const { c, cam, theme: T } = this, eye = this.eye, mine = eye.alive && eye.isPlayer;
    const lit = [0.12, -0.3, -0.42, 0.02], sides = lit.map(() => new Path2D()), tops = new Path2D(), good = new Path2D(), bad = new Path2D(), H = 0.085;
    const P = (v, o) => v + (v - o) * H;
    for (const t of list) {
      if (t.dead) continue;
      if (t.kind === 'wall' || t.kind === 'door' || t.kind === 'glass') {
        if (t.hitT > 0) t.hitT -= 0.016;
        const j = t.hitT > 0 ? (Math.random() - 0.5) * 4 : 0, x0 = t.x - t.hl + j, x1 = t.x + t.hl + j, y0 = t.y - t.hw, y1 = t.y + t.hw, a0 = P(x0, cam.x), a1 = P(x1, cam.x), b0 = P(y0, cam.y), b1 = P(y1, cam.y);
        if (t.kind === 'wall') {
          const q = (p, ax, ay, bx, by, cx, cy, dx, dy) => { p.moveTo(ax, ay); p.lineTo(bx, by); p.lineTo(cx, cy); p.lineTo(dx, dy); p.closePath(); };
          if (cam.x < x0) q(sides[0], x0, y0, x0, y1, a0, b1, a0, b0); if (cam.x > x1) q(sides[1], x1, y0, x1, y1, a1, b1, a1, b0);
          if (cam.y > y1) q(sides[2], x0, y1, x1, y1, a1, b1, a0, b1); if (cam.y < y0) q(sides[3], x0, y0, x1, y0, a1, b0, a0, b0);
          tops.rect(a0 - 0.6, b0 - 0.6, a1 - a0 + 1.2, b1 - b0 + 1.2);
          if (mine && Math.hypot(t.x - eye.x, t.y - eye.y) < eye.r + 170) (eye.canBreak(t) ? good : bad).rect(a0, b0, a1 - a0, b1 - b0);
        } else if (t.kind === 'glass') { c.fillStyle = 'rgba(140,232,250,.5)'; c.fillRect(Math.min(x0, a0), Math.min(y0, b0), Math.max(x1, a1) - Math.min(x0, a0), Math.max(y1, b1) - Math.min(y0, b0)); c.fillStyle = '#d6faff'; c.fillRect(a0, b0, a1 - a0, b1 - b0); }
        else { c.fillStyle = '#5f3c25'; c.fillRect(Math.min(x0, a0), Math.min(y0, b0), Math.max(x1, a1) - Math.min(x0, a0), Math.max(y1, b1) - Math.min(y0, b0)); c.fillStyle = '#a56d42'; c.fillRect(a0, b0, a1 - a0, b1 - b0); }
      } else if (t.kind === 'container') this.crateBox(t);
    }
    sides.forEach((p, i) => { c.fillStyle = tone(T.side, lit[i]); c.fill(p); });
    c.fillStyle = T.wall; c.fill(tops);
    c.lineWidth = 3; c.strokeStyle = '#3ddc84'; c.stroke(good); c.strokeStyle = '#ff5a52'; c.stroke(bad);
  }
  crateBox(t) {
    const { c, cam } = this, H = 0.13, col = BOXES[t.paint], pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const a = u * t.hl, b = v * t.hw; return [t.x + a * t.cos - b * t.sin, t.y + a * t.sin + b * t.cos]; });
    const up = pts.map(([x, y]) => [x + (x - cam.x) * H, y + (y - cam.y) * H]);
    for (let i = 0; i < 4; i++) { const p = pts[i], q = pts[(i + 1) % 4], nx = q[1] - p[1], ny = -(q[0] - p[0]); if ((cam.x - p[0]) * nx + (cam.y - p[1]) * ny <= 0) continue; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.lineTo(...up[(i + 1) % 4]); c.lineTo(...up[i]); c.fillStyle = tone(col, -0.45 + (nx < 0 ? 0.15 : 0)); c.fill(); }
    c.beginPath(); up.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = col; c.fill();
    c.strokeStyle = tone(col, -0.22); c.lineWidth = 4; c.beginPath(); for (let i = 1; i < 11; i++) { const f = i / 11; c.moveTo(lerp(up[0][0], up[1][0], f), lerp(up[0][1], up[1][1], f)); c.lineTo(lerp(up[3][0], up[2][0], f), lerp(up[3][1], up[2][1], f)); } c.stroke(); this.mark(t);
  }
  tree(t) {
    const { c, cam, theme: T } = this, near = dist(t, this.eye) < t.crown + this.eye.r * 0.6;
    c.globalAlpha = near ? 0.45 : 1;
    const seed = rng(t.id * 31 + 7), bumps = Array.from({ length: 9 }, (_, i) => 0.84 + seed() * 0.3);
    [[0, -0.42, 1.02], [0.06, -0.12, 1], [0.12, 0.14, 0.72], [0.17, 0.4, 0.4]].forEach(([h, tn, k], n) => {
      const x = t.x + (t.x - cam.x) * h + (n ? -n * 2 : 5), y = t.y + (t.y - cam.y) * h + (n ? -n * 2.5 : 8), r = t.crown * k;
      c.beginPath(); for (let i = 0; i < 9; i++) { const a = t.ang + i / 9 * TAU + n * 0.3; i ? c.lineTo(x + Math.cos(a) * r * bumps[i], y + Math.sin(a) * r * bumps[i]) : c.moveTo(x + Math.cos(a) * r * bumps[i], y + Math.sin(a) * r * bumps[i]); } c.closePath();
      c.fillStyle = n ? (T.snow && n > 1 ? tone('#eaf3fb', n === 3 ? 0.3 : -0.08) : tone(T.leaf, tn)) : 'rgba(18,12,44,.3)'; c.fill();
    });
    c.globalAlpha = 1;
  }
  lamps() {
    const { c, cam, theme: T } = this;
    for (const l of this.match.world.lamps) if (this.sees(l.x, l.y, 60)) {
      const x = l.x + (l.x - cam.x) * 0.16, y = l.y + (l.y - cam.y) * 0.16;
      c.strokeStyle = tone('#5a5d72', T.night ? -0.3 : 0); c.lineWidth = 5; c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(x, y); c.stroke();
      c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fillStyle = '#6d7088'; c.fill(); c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fillStyle = T.night ? '#ffe9a8' : '#e9eef2'; c.fill();
    }
  }
  lights() {
    const { c, box: B } = this; c.fillStyle = 'rgba(8,4,34,.34)'; c.fillRect(B.X0 - 30, B.Y0 - 30, B.X1 - B.X0 + 60, B.Y1 - B.Y0 + 60);
    c.globalCompositeOperation = 'lighter';
    for (const l of this.match.world.lamps) if (this.sees(l.x, l.y, 260)) { c.globalAlpha = 0.34; stamp(c, glowSprite('#ffc46b'), l.x, l.y, 0, 2.6); }
    for (const f of this.match.world.floors) { const x = f.x + f.w / 2, y = f.y + f.h / 2; if (this.sees(x, y, 400)) { c.globalAlpha = 0.24; stamp(c, glowSprite(['#ff7ab8', '#6fd8ff', '#ffa85c'][f.tone]), x, y, 0, f.w / 110); } }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  ring() {
    const { c, box: B, match } = this, R = match.ring;
    c.beginPath(); c.rect(B.X0 - 40, B.Y0 - 40, B.X1 - B.X0 + 80, B.Y1 - B.Y0 + 80); if (R.r > 0.5) c.arc(R.x, R.y, R.r, 0, TAU, true);
    c.fillStyle = `rgba(${this.theme.dark},.84)`; c.fill();
    if (R.r > 0.5) { const p = 0.5 + 0.5 * Math.sin(match.time * 3); c.beginPath(); c.arc(R.x, R.y, R.r, 0, TAU); c.lineWidth = 14 + p * 8; c.strokeStyle = 'rgba(255,92,60,.22)'; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#ff7a4d'; c.stroke(); }
  }

  monster(m, dt) {
    const { c } = this, rig = this.rigs.get(m); rig.update(m, dt);
    if (m.riseT > 0) { const e = 1 - m.riseT / 0.9; c.save(); c.globalAlpha = e; drawMonster(c, m, rig, { scale: 0.3 + 0.7 * e }); c.restore(); return; }
    for (const z of this.match.zombies) if (z.by === m && !z.dead) {
      const a = m.ang, x = m.x + Math.cos(a) * m.r * 0.7, y = m.y + Math.sin(a) * m.r * 0.7; c.strokeStyle = '#8d1f3a'; c.lineWidth = 2.5 + m.r * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo((x + z.x) / 2 + Math.sin(z.pull * 40) * 7, (y + z.y) / 2 + Math.cos(z.pull * 40) * 7, z.x, z.y); c.stroke();
    }
    if (m.buffs.rush > 0) { c.globalAlpha = 0.5; stamp(c, glowSprite('#ffb31a'), m.x, m.y, 0, m.r / 42); c.globalAlpha = 1; }
    if (m.buffs.rage > 0) { c.globalAlpha = 0.55; stamp(c, glowSprite('#ff2a2a'), m.x, m.y, 0, m.r / 42); c.globalAlpha = 1; }
    const ghost = m.spec.ghost && m.lungeT > 0; if (ghost) c.globalAlpha = 0.45;
    drawMonster(c, m, rig); c.globalAlpha = 1;
    if (m.buffs.shell > 0) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU + this.match.time * 0.8; i ? c.lineTo(m.x + Math.cos(a) * m.r * 1.55, m.y + Math.sin(a) * m.r * 1.55) : c.moveTo(m.x + Math.cos(a) * m.r * 1.55, m.y + Math.sin(a) * m.r * 1.55); } c.lineWidth = 4; c.strokeStyle = 'rgba(140,190,255,.9)'; c.fillStyle = 'rgba(140,190,255,.14)'; c.fill(); c.stroke(); }
  }
  plate(m) {
    if (m.riseT > 0) return;
    const { c } = this, u = 1 / this.cam.s, me = m === this.eye && m.isPlayer, w = clamp(m.r * 2.1, 44 * u, 96 * u + 20), h = 6.5 * u, x = m.x - w / 2, y = m.y + m.r * 1.75 + 4 * u;
    box(c, x - 1.5 * u, y - 1.5 * u, w + 3 * u, h + 3 * u, 5 * u, 'rgba(20,14,44,.72)');
    m.ghostHp = damp(m.ghostHp ?? m.hp, m.hp, 4, 0.016);
    box(c, x, y, Math.max(0, w * m.ghostHp / m.maxHp), h, 3 * u, '#fff3c4'); const f = clamp(m.hp / m.maxHp, 0, 1);
    if (f > 0) box(c, x, y, Math.max(3 * u, w * f), h, 3 * u, me ? '#35d07f' : '#ff5e57');
    if (me) return;
    const mine = this.eye, ratio = mine.isPlayer ? (m.hp * m.bite()) / Math.max(1, mine.hp * mine.bite()) : 1, col = ratio > 1.4 ? '#ff4b4b' : ratio < 0.7 ? '#35c777' : '#ffc52e';
    c.font = `800 ${12 * u}px Overpass, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ty = y + h + 11 * u; c.lineWidth = 3.2 * u; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,14,44,.8)'; c.strokeText(m.name, m.x, ty); c.fillStyle = '#fff'; c.fillText(m.name, m.x, ty);
    c.save(); c.translate(x - 8 * u, y + h / 2); c.rotate(Math.PI / 4); box(c, -8 * u, -8 * u, 16 * u, 16 * u, 3 * u, '#1b1535'); box(c, -6.5 * u, -6.5 * u, 13 * u, 13 * u, 2 * u, col); c.restore();
    c.fillStyle = '#1b1535'; c.font = `900 ${11 * u}px Overpass, sans-serif`; c.fillText(m.size, x - 8 * u, y + h / 2 + 0.8 * u);
  }
  drawTrails(dt) {
    const c = this.c;
    for (const t of this.trails) {
      t.t += dt; const live = t.m.lungeT > 0 && t.m.alive; if (live) { t.x1 = t.m.x; t.y1 = t.m.y; t.t = 0; } if (t.x1 == null) continue;
      const a = Math.atan2(t.y1 - t.y, t.x1 - t.x), w = t.m.r * 0.75, f = Math.max(0, 1 - t.t / 0.35); c.globalAlpha = 0.6 * f; const g = c.createLinearGradient(t.x, t.y, t.x1, t.y1); g.addColorStop(0, t.col + '00'); g.addColorStop(1, t.col); c.fillStyle = g;
      c.beginPath(); c.moveTo(t.x - Math.sin(a) * w * 0.4, t.y + Math.cos(a) * w * 0.4); c.lineTo(t.x1 - Math.sin(a) * w, t.y1 + Math.cos(a) * w); c.lineTo(t.x1 + Math.sin(a) * w, t.y1 - Math.cos(a) * w); c.lineTo(t.x + Math.sin(a) * w * 0.4, t.y - Math.cos(a) * w * 0.4); c.fill();
    }
    c.globalAlpha = 1; this.trails = this.trails.filter(t => t.t < 0.35);
  }
  moveBits(dt) {
    for (const b of this.bits) {
      b.t += dt;
      if (b.chunk && b.eater && b.eater.alive && b.t > 0.35) { const e = b.eater, d = dist(b, e); if (d < e.r * 0.9 || b.t > 2.4) { b.t = 99; continue; } const v = Math.min(1100, 240 + b.t * 700) * dt / d; b.x += (e.x - b.x) * v; b.y += (e.y - b.y) * v; b.a += b.spin * dt; b.reel = true; continue; }
      const f = Math.exp(-5 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= f; b.vy *= f; b.a += b.spin * dt; b.spin *= f;
      if (b.shape === 'meat' && b.t > 0.25) { const e = this.eye; b.x = lerp(b.x, e.x, 0.2); b.y = lerp(b.y, e.y, 0.2); if (dist(b, e) < e.r) b.t = 99; }
    }
    this.bits = this.bits.filter(b => b.t < b.life); for (const w of this.waves) w.t += dt; this.waves = this.waves.filter(w => w.t < 0.45);
  }
  drawBits(top) {
    const c = this.c;
    for (const b of this.bits) {
      if (top !== (b.shape === 'dot' || b.shape === 'dust' || b.shape === 'meat' || !!b.chunk) || !this.sees(b.x, b.y, 30)) continue;
      const fade = clamp((b.life - b.t) / (b.life * 0.3), 0, 1); c.globalAlpha = fade;
      if (b.shape === 'dot') { c.beginPath(); c.arc(b.x, b.y, b.s, 0, TAU); c.fillStyle = b.col; c.fill(); }
      else if (b.shape === 'dust') { c.globalAlpha = 0.35 * (1 - b.t / b.life); c.beginPath(); c.arc(b.x, b.y, b.s * (1 + b.t * 2), 0, TAU); c.fillStyle = '#e9e2d8'; c.fill(); }
      else if (b.shape === 'meat') stamp(c, pickupSprite('bones'), b.x, b.y, b.a, 0.36);
      else if (b.shape === 'shard') { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.beginPath(); c.moveTo(-b.s, -b.s * 0.4); c.lineTo(b.s * 0.7, -b.s * 0.6); c.lineTo(b.s, b.s * 0.3); c.lineTo(-b.s * 0.4, b.s * 0.6); c.closePath(); c.fillStyle = b.col; c.fill(); c.restore(); }
      else { if (b.reel) { c.strokeStyle = '#8d1f3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(b.eater.x, b.eater.y); c.lineTo(b.x, b.y); c.stroke(); } drawChunk(c, b); }
    }
    c.globalAlpha = 1;
    if (top) for (const w of this.waves) { const e = 1 - (1 - w.t / 0.45) ** 3; c.globalAlpha = 1 - w.t / 0.45; c.beginPath(); c.arc(w.x, w.y, w.r * e, 0, TAU); c.lineWidth = 6 * (1 - e) + 1; c.strokeStyle = w.col; c.stroke(); c.globalAlpha = 1; }
  }
  floaters(dt) {
    const c = this.c, u = 1 / this.cam.s; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const t of this.texts) {
      t.t += dt; const e = Math.min(1, t.t / 0.14), y = t.y - (22 + 34 * t.t) * u, px = 17 * t.k * u * (1.35 - 0.35 * e); c.globalAlpha = clamp((1 - t.t) * 3, 0, 1);
      c.font = `900 ${px}px Overpass, sans-serif`; c.lineWidth = 4.5 * u; c.strokeStyle = '#1b1535'; c.strokeText(t.str, t.x, y); c.fillStyle = t.col; c.fillText(t.str, t.x, y);
      if (t.icon) stamp(c, pickupSprite('bones'), t.x + (t.str.length * 5.6 + 12) * u, y, 0, 0.5 * u);
    }
    c.globalAlpha = 1; this.texts = this.texts.filter(t => t.t < 1);
  }
  snow(dt) {
    const c = this.c; this.flakes ||= Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() }));
    c.setTransform(this.k, 0, 0, this.k, 0, 0); c.fillStyle = 'rgba(255,255,255,.8)';
    for (const f of this.flakes) { f.y += dt * 0.09 * f.z; f.x += dt * 0.03 * f.z; const x = ((f.x - this.cam.x * f.z / 1600) % 1 + 1) % 1 * this.w, y = ((f.y - this.cam.y * f.z / 1000) % 1 + 1) % 1 * this.h; c.beginPath(); c.arc(x, y, 1.2 + f.z * 1.4, 0, TAU); c.fill(); }
  }
  // The pointer doubles as the jaw gauge.
  pointer(p) {
    const c = this.c, m = this.eye; if (!m.alive) return; c.setTransform(this.k, 0, 0, this.k, 0, 0); const full = m.load >= 1, r = full ? 15 : 13;
    c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(27,21,53,.75)'; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    c.strokeStyle = full ? '#ff3040' : bladeTone(m.load); c.beginPath(); c.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, m.load)); c.stroke(); c.beginPath(); c.arc(p.x, p.y, 2.5, 0, TAU); c.fillStyle = '#fff'; c.fill();
  }

  /* ---------- Map ---------- */
  drawMap() {
    const N = 300, k = N / WORLD, m = document.createElement('canvas'); m.width = m.height = N; const c = m.getContext('2d'), T = this.theme, w = this.match.world;
    c.fillStyle = T.pave; c.fillRect(0, 0, N, N); for (const p of w.parks) { c.fillStyle = T.grass; c.fillRect(p.x * k, p.y * k, p.w * k, p.h * k); }
    c.fillStyle = T.road; for (const r of ROADS) { c.fillRect((r - ROAD) * k, 0, ROAD * 2 * k, N); c.fillRect(0, (r - ROAD) * k, N, ROAD * 2 * k); } c.fillStyle = T.side; for (const f of w.floors) c.fillRect(f.x * k, f.y * k, f.w * k, f.h * k); return m;
  }
  minimap(cv) {
    const c = cv.getContext('2d'), N = cv.width, k = N / WORLD, { match, eye } = this, R = match.ring; c.clearRect(0, 0, N, N); c.save(); c.beginPath(); c.roundRect(0, 0, N, N, N * 0.1); c.clip();
    c.drawImage(this.map, 0, 0, N, N); c.beginPath(); c.rect(0, 0, N, N); c.arc(R.x * k, R.y * k, Math.max(0, R.r * k), 0, TAU, true); c.fillStyle = 'rgba(8,6,24,.68)'; c.fill(); c.beginPath(); c.arc(R.x * k, R.y * k, Math.max(0, R.r * k), 0, TAU); c.strokeStyle = '#ff7a4d'; c.lineWidth = N * 0.014; c.stroke();
    for (const m of match.monsters) if (m.alive && m !== eye && (dist(m, eye) < 1500 || match.alive < 8)) { c.beginPath(); c.arc(m.x * k, m.y * k, N * (0.012 + m.size * 0.0022), 0, TAU); c.fillStyle = m.size > eye.size ? '#ff4b4b' : m.size < eye.size ? '#35c777' : '#ffc52e'; c.fill(); c.lineWidth = N * 0.006; c.strokeStyle = '#1b1535'; c.stroke(); }
    c.save(); c.translate(eye.x * k, eye.y * k); c.rotate(eye.ang); c.beginPath(); c.moveTo(N * 0.055, 0); c.lineTo(-N * 0.035, N * 0.036); c.lineTo(-N * 0.018, 0); c.lineTo(-N * 0.035, -N * 0.036); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = N * 0.014; c.strokeStyle = '#1b1535'; c.stroke(); c.restore(); c.restore();
  }
}

/* ---------- Shared street drawing (also used behind the menu) ---------- */
export function ground(c, T, x0, y0, x1, y1, s, world) {
  c.fillStyle = tone(T.pave, -0.75); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const ax = Math.max(0, x0), ay = Math.max(0, y0), bx = Math.min(WORLD, x1), by = Math.min(WORLD, y1);
  c.fillStyle = T.pave; c.fillRect(ax, ay, bx - ax, by - ay);
  const g = s < 0.55 ? 50 : 25; c.strokeStyle = T.line; c.lineWidth = 1.5; c.beginPath();
  for (let x = Math.ceil(ax / g) * g; x < bx; x += g) { c.moveTo(x, ay); c.lineTo(x, by); } for (let y = Math.ceil(ay / g) * g; y < by; y += g) { c.moveTo(ax, y); c.lineTo(bx, y); } c.stroke();
  if (world) {
    for (const p of world.parks) if (p.x < x1 && p.y < y1 && p.x + p.w > x0 && p.y + p.h > y0) { box(c, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 34, tone(T.pave, 0.25)); box(c, p.x, p.y, p.w, p.h, 30, T.grass); c.fillStyle = T.blade; const r = rng(p.x * 7 + p.y); for (let i = 0; i < p.w * p.h / 5200; i++) { const x = p.x + 16 + r() * (p.w - 40), y = p.y + 16 + r() * (p.h - 32); if (x > x0 && x < x1 && y > y0 && y < y1) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - 9); c.lineTo(x + 6, y); c.lineTo(x + 12, y - 7); c.lineTo(x + 12, y + 1); c.fill(); } } }
    for (const p of world.lots) if (p.x < x1 && p.y < y1 && p.x + p.w > x0 && p.y + p.h > y0) { box(c, p.x, p.y, p.w, p.h, 8, T.lot); c.strokeStyle = T.paint; c.globalAlpha = 0.6; c.lineWidth = 4; c.beginPath(); if (!p.yard) for (let x = p.x + 18; x < p.x + p.w; x += 105) { c.moveTo(x, p.y + 24); c.lineTo(x, p.y + 158); c.moveTo(x, p.y + p.h - 24); c.lineTo(x, p.y + p.h - 158); } else c.rect(p.x + 14, p.y + 14, p.w - 28, p.h - 28); c.stroke(); c.globalAlpha = 1; }
  }
  // Roads, kerbs, then paint.
  const V = ROADS.filter(r => r + ROAD + 8 > x0 && r - ROAD - 8 < x1), H = ROADS.filter(r => r + ROAD + 8 > y0 && r - ROAD - 8 < y1);
  c.fillStyle = tone(T.pave, 0.3); for (const r of V) c.fillRect(r - ROAD - 7, ay, ROAD * 2 + 14, by - ay); for (const r of H) c.fillRect(ax, r - ROAD - 7, bx - ax, ROAD * 2 + 14);
  c.fillStyle = T.road; for (const r of V) c.fillRect(r - ROAD, ay, ROAD * 2, by - ay); for (const r of H) c.fillRect(ax, r - ROAD, bx - ax, ROAD * 2);
  c.fillStyle = T.paint;
  const gap = v => ROADS.some(r => Math.abs(v - r) < 172);
  for (const r of V) for (let y = Math.floor(ay / 90) * 90; y < by; y += 90) if (!gap(y + 26) && !gap(y)) c.fillRect(r - 6, y, 12, 52);
  for (const r of H) for (let x = Math.floor(ax / 90) * 90; x < bx; x += 90) if (!gap(x + 26) && !gap(x)) c.fillRect(x, r - 6, 52, 12);
  for (const rx of ROADS) for (const ry of ROADS) {
    if (rx + 190 < x0 || rx - 190 > x1 || ry + 190 < y0 || ry - 190 > y1) continue;
    for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) { c.fillRect(rx - 84 + i * 31, ry + q * 128 - 22, 15, 44); c.fillRect(rx + q * 128 - 22, ry - 84 + i * 31, 44, 15); } c.fillRect(rx - ROAD + 4, ry + q * 162 - 5, ROAD * 2 - 8, 10); c.fillRect(rx + q * 162 - 5, ry - ROAD + 4, 10, ROAD * 2 - 8); }
  }
}
export function manhole(c, x, y, r, T) {
  const s = sprite('hole' + T.pave, 124, 124, 2, k => {
    k.fillStyle = 'rgba(18,12,44,.26)'; k.beginPath(); k.arc(2, 5, 50, 0, TAU); k.fill();
    const m = mix(T.road, '#8d8f9d', 0.62);
    for (let i = 0; i < 8; i++) { k.save(); k.rotate(i / 8 * TAU); box(k, 42, -7, 12, 14, 3, tone(m, -0.5)); k.restore(); }
    k.fillStyle = tone(m, -0.42); k.beginPath(); k.arc(0, 0, 48, 0, TAU); k.fill(); k.fillStyle = m; k.beginPath(); k.arc(0, 0, 43, 0, TAU); k.fill();
    k.strokeStyle = tone(m, -0.2); k.lineWidth = 3; for (const q of [36, 24, 12]) { k.beginPath(); k.arc(0, 0, q, 0, TAU); k.stroke(); }
    k.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); k.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); } k.stroke();
    k.strokeStyle = tone(m, 0.35); k.lineWidth = 2; k.beginPath(); k.arc(0, 0, 45, 3.4, 5.2); k.stroke();
  });
  stamp(c, s, x, y, 0, r / 48);
}
function furniture(t) {
  return sprite('f' + t.kind + (t.id % 3), t.hl * 2 + 6, t.hw * 2 + 6, 3, c => {
    const a = t.hl, b = t.hw;
    if (t.kind === 'desk') { box(c, -a, -b, a * 2, b * 2, 4, '#7d4f2a'); box(c, -a + 1, -b + 1, a * 2 - 2, b * 2 - 5, 4, '#cf935a'); box(c, -8, -b + 4, 22, 13, 2, '#26293d'); box(c, -6, -b + 6, 18, 9, 1, '#67c3dd'); box(c, -7, 3, 18, 6, 1.5, '#ece7da'); box(c, -a + 6, -6, 10, 13, 1, '#f7f2e4'); }
    else if (t.kind === 'crate') { box(c, -a, -b, a * 2, b * 2, 3, '#8a5f2b'); box(c, -a + 1, -b + 1, a * 2 - 3, b * 2 - 4, 3, '#dcaa63'); c.strokeStyle = '#a8763a'; c.lineWidth = 4; c.strokeRect(-a + 4, -b + 4, a * 2 - 9, b * 2 - 10); c.beginPath(); c.moveTo(-a + 5, -b + 5); c.lineTo(a - 6, b - 7); c.stroke(); }
    else if (t.kind === 'fridge') { box(c, -a, -b, a * 2, b * 2, 4, '#8fb0b0'); box(c, -a + 1, -b + 1, a * 2 - 3, b * 2 - 5, 4, '#eff8f7'); c.fillStyle = '#24c27c'; c.fillRect(-3.5, -10, 7, 18); c.fillRect(-9, -4.5, 18, 7); }
    else { box(c, -a, -b, a * 2, b * 2, 4, '#363c4e'); box(c, -a + 1, -b + 1, a * 2 - 3, b * 2 - 5, 4, '#78839a'); c.strokeStyle = '#f0c33c'; c.lineWidth = 3; c.beginPath(); c.arc(0, -1, 7.5, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-10, -1); c.lineTo(10, -1); c.moveTo(0, -11); c.lineTo(0, 9); c.stroke(); }
  });
}
