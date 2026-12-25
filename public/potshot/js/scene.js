// Puts the simulation on screen: camera, ground, tanks, shells, particles and score pop-ups.
import { W, H } from './terrain.js';
import { TAU, clamp, lerp } from './util.js';
import { sprite, FLY, drawTank, backdrop } from './art.js';

const R = Math.random, rr = (a, b) => a + (b - a) * R(), MAXP = 750;
const PAL = { fire: ['#fff6cf', '#ffd257', '#ff8a2f', '#d8432a', '#5c4643'], nuke: ['#ffffff', '#ffe27a', '#ff8a2f', '#d8432a', '#54393c'], ice: ['#ffffff', '#dff4ff', '#a8dcf2', '#74b3d6', '#cfe6f0'], hail: ['#ffffff', '#dff4ff', '#a8dcf2', '#74b3d6', '#cfe6f0'], acid: ['#f4ffc2', '#c6f04e', '#8fce2c', '#55911f', '#40571f'], zap: ['#ffffff', '#d6fbff', '#7fe8ff', '#3b8fd4', '#3a4a66'], spark: ['#ffffff', '#fff1cf', '#f6b73c', '#c98a4b', '#7d5a3a'], void: ['#ffffff', '#ffc1e6', '#b06be0', '#5a2f8a', '#241436'], puff: ['#ffffff', '#fff8e2', '#efe4c4', '#d8c9a0', '#cbbd97'], corn: ['#ffffff', '#fff4cf', '#ffe08a', '#f6b73c', '#d9b777'], star: ['#ffffff', '#ffe9b8', '#ff7f9c', '#3b8fd4', '#5b5470'], bubble: ['#ffffff', '#dffaff', '#a5e6f0', '#8fd3ea', '#cfeef5'] };
const css = (c, k = 1) => `rgb(${c.map(v => clamp(v * k, 0, 255) | 0)})`;
let glowCv; function glow() { if (glowCv) return glowCv; glowCv = document.createElement('canvas'); glowCv.width = glowCv.height = 128; const g = glowCv.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,244,214,1)'); q.addColorStop(0.3, 'rgba(255,210,120,.55)'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return glowCv; }

export class Scene {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.gc = document.createElement('canvas'); this.gc.width = W; this.gc.height = H; this.gg = this.gc.getContext('2d'); this.bg = document.createElement('canvas'); this.parts = []; this.beams = []; this.pops = []; this.waves = []; this.amb = []; this.clouds = []; this.shake = 0; this.flash = 0; this.t = 0; this.shakeOn = true; this.anim = [{ key: 0, roll: 0, rec: 0, x: 0 }, { key: 0, roll: 0, rec: 0, x: 0 }]; }
  // bottom: pixels covered by controls. lift: extra pixels of plain soil under the world.
  fit(w, h, bottom = 0, title = false) {
    const dpr = Math.min(window.devicePixelRatio || 1, w * h > 1.6e6 ? 1.5 : 2); this.w = w; this.h = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); const area = h - bottom;
    let s = Math.min(w / W, area / 560); if (title) s = Math.max(s, Math.min(w / 1130, area / 900)); this.s = s; this.ox = (w - W * s) / 2; this.oy = area - H * s; if (title) this.oy = Math.max(Math.min(this.oy, h * 0.5 - 432 * s), h - 1500 * s > 0 && w < h ? h * 0.44 - 432 * s : -1e9); this.paintBack();
  }
  box() { return { x0: -this.ox / this.s, y0: -this.oy / this.s, x1: (this.w - this.ox) / this.s, y1: (this.h - this.oy) / this.s }; }
  paintBack() { if (!this.land || !this.w) return; this.bg.width = this.cv.width; this.bg.height = this.cv.height; const g = this.bg.getContext('2d'), k = this.dpr * this.s; g.setTransform(k, 0, 0, k, this.ox * this.dpr, this.oy * this.dpr); backdrop(g, this.land, this.box()); }
  toWorld(px, py) { return [(px - this.ox) / this.s, (py - this.oy) / this.s]; }
  toScreen(x, y) { return [x * this.s + this.ox, y * this.s + this.oy]; }
  use(sim, land, looks) {
    this.sim = sim; this.land = land; this.looks = looks; this.img = new ImageData(new Uint8ClampedArray(sim.ter.px.buffer), W, H); sim.ter.mark(0, 0, W - 1, H - 1); this.parts.length = this.beams.length = this.pops.length = this.waves.length = 0; this.mark = null; this.shake = 0;
    this.clouds = land.cloud ? Array.from({ length: 6 }, (_, i) => ({ x: R() * 1900 - 150, y: 60 + R() * 210, k: 0.6 + R() * 0.8, v: 5 + R() * 8, s: i })) : []; const n = { pines: 70, cones: 46, reeds: 24, trees: 12, mesas: 18, sweets: 14, town: 16, craters: 12 }[land.style]; this.amb = Array.from({ length: n }, () => ({ x: R() * W, y: R() * 700 - 60, p: R() * 9, k: R() })); this.paintBack();
  }
  add(o) { if (this.parts.length < MAXP) { o.age = 0; o.life *= 0.8 + R() * 0.4; this.parts.push(o); } }
  soil(x, y) { return this.sim.ter.color(x, y) || this.sim.soil; }
  dirt(x, y, n, v, c) { c ||= this.soil(x, y + 6); for (let i = 0; i < n; i++) { const a = -Math.PI * R(), q = v * (0.3 + R() * 0.9); this.add({ k: 'clod', x: x + rr(-6, 6), y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 1.25, r: rr(1.4, 4.6), c: css(c, rr(0.75, 1.15)), life: 1.5, a: R() * 6, w: rr(-9, 9) }); } }
  smoke(x, y, n, c, r = 9, v = 26) { for (let i = 0; i < n; i++) this.add({ k: 'puff', x: x + rr(-r, r), y: y + rr(-r, r) * 0.6, vx: rr(-v, v), vy: rr(-v, 0) - 8, r: r * rr(0.6, 1.2), c, life: 0.9, up: 26 }); }
  ring(x, y, r, c, life = 0.4, w = 7) { this.add({ k: 'ring', x, y, r, c, life, w, vx: 0, vy: 0 }); }

  event(e) {
    const s = this.sim;
    switch (e.t) {
      case 'fire': { const a = this.anim[e.i]; a.rec = 9; for (let i = 0; i < 9; i++) this.add({ k: 'puff', x: e.x, y: e.y, vx: Math.cos(e.a) * rr(20, 170) + rr(-20, 20), vy: -Math.sin(e.a) * rr(20, 170) + rr(-20, 20), r: rr(3, 8), c: i < 4 ? '#ffd98a' : '#e9e2d6', life: 0.5, up: 12 }); this.add({ k: 'glow', x: e.x, y: e.y, vx: 0, vy: 0, r: 46, life: 0.14 }); break; }
      case 'boom': {
        const r = e.r, p = PAL[e.k] || PAL.fire, dust = e.k === 'dust' || e.k === 'mud', big = Math.min(1.5, r / 60); if (r < 11 || e.k === 'hail') { for (let i = 0; i < 4; i++) this.add({ k: 'spark', x: e.x, y: e.y, vx: rr(-90, 90), vy: rr(-140, 10), r: 1.8, c: p[1 + (i & 1)], life: 0.3 }); if (R() < 0.4) this.dirt(e.x, e.y, 1, 90); break; }
        if (dust) { this.smoke(e.x, e.y, 6 + r / 9, css(this.soil(e.x, e.y), 1.3), r * 0.4, r); this.dirt(e.x, e.y, 6 + r / 5, 90 + r * 2); this.shake = Math.max(this.shake, r / 14); break; }
        this.add({ k: 'glow', x: e.x, y: e.y, vx: 0, vy: 0, r: r * 3, life: 0.24 + big * 0.1 }); this.ring(e.x, e.y, r * 1.55, p[0], 0.32 + big * 0.1, 3 + r / 14);
        for (let i = 0, n = 6 + r / 6; i < n; i++) { const a = R() * TAU, q = R() * r * 0.62; this.add({ k: 'fire', x: e.x + Math.cos(a) * q * 0.5, y: e.y + Math.sin(a) * q * 0.5, vx: Math.cos(a) * q * 2.6, vy: Math.sin(a) * q * 2.6 - 20, r: r * rr(0.24, 0.46), pal: p, life: 0.42 + big * 0.25, up: 40 }); }
        for (let i = 0, n = 5 + r / 6; i < n; i++) { const a = R() * TAU, q = rr(120, 330) * (0.6 + big * 0.6); this.add({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, r: rr(1.4, 2.8), c: p[1 + (i % 2)], life: 0.5 }); }
        if (e.k !== 'star' && e.k !== 'bubble') this.dirt(e.x, e.y + r * 0.5, 4 + r / 4, 100 + r * 2.4); if (r > 26) this.smoke(e.x, e.y, 3 + r / 14, p[4], r * 0.42, r * 0.5); this.shake = Math.max(this.shake, clamp(r / 7, 1, 13));
        if (e.k === 'nuke') { this.flash = 1; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; this.add({ k: 'fire', x: e.x + Math.cos(a) * 60, y: e.y - 150 + Math.sin(a) * 28, vx: Math.cos(a) * 70, vy: -120 + Math.sin(a) * 30, r: rr(26, 46), pal: p, life: 1.7, up: 30 }); if (i < 26) this.add({ k: 'fire', x: e.x + rr(-18, 18), y: e.y - i * 6, vx: rr(-10, 10), vy: -110, r: rr(18, 30), pal: p, life: 1.4, up: 20 }); } this.ring(e.x, e.y, 420, '#fff6cf', 0.7, 16); } break;
      }
      case 'hurt': { let q = this.pops.find(q => q.i === e.i && q.live); if (!q) this.pops.push(q = { i: e.i, n: 0, live: true, age: 0, idle: 0, self: e.self }); q.n += e.n; q.idle = 0; q.bump = e.quiet ? Math.max(q.bump || 0, 0.25) : 1; break; }
      case 'steal': if (e.n >= 1) this.pops.push({ i: e.i, txt: `Stolen ${Math.round(e.n)}`, live: false, age: -0.3, idle: 0, dy: -30 }); break;
      case 'beam': this.beams.push({ ...e, age: 0, life: e.k === 'bolt' ? 0.22 : 0.55, seed: R() }); if (e.k !== 'bolt') { this.flash = Math.max(this.flash, 0.3); for (const q of e.pts) this.add({ k: 'glow', x: q[0], y: q[1], vx: 0, vy: 0, r: 60, life: 0.3 }); } else { const q = e.pts[1]; if (e.w > 5) this.flash = Math.max(this.flash, 0.45); for (let i = 0; i < 6; i++) this.add({ k: 'spark', x: q[0], y: q[1], vx: rr(-150, 150), vy: rr(-190, 30), r: 1.8, c: '#bff6ff', life: 0.3 }); } break;
      case 'spark': for (let i = 0; i < 3; i++) this.add({ k: 'spark', x: e.x, y: e.y, vx: rr(-140, 140), vy: rr(-220, -20), r: 1.7, c: '#ffd257', life: 0.35 }); if (R() < 0.6) this.dirt(e.x, e.y, 1, 150); break;
      case 'bounce': this.smoke(e.x, e.y, 2, '#f1e7d2', 3, 18); break;
      case 'boing': this.ring(e.x, e.y, 34, '#ff9dbd', 0.3, 4); break;
      case 'thud': if (e.v > 90) { this.smoke(e.x, e.y, 5, css(this.soil(e.x, e.y), 1.35), 7, 60); this.shake = Math.max(this.shake, Math.min(7, e.v / 60)); } break;
      case 'dig': { const y = e.top ? s.ter.surface(e.x) : e.y; this.dirt(e.x, y, 2, 130); if (R() < 0.4) this.smoke(e.x, y, 1, css(this.soil(e.x, y), 1.3), 7, 25); break; }
      case 'pop': { const c = { dust: '#ead9b8', glass: '#cfeaf5', stars: '#ffe9b8', bubble: '#dffaff', jelly: '#ff9dbd' }[e.k] || '#fff'; this.ring(e.x, e.y, e.k === 'bubble' ? 16 : 40, c, 0.28, 4); if (e.k !== 'bubble') this.smoke(e.x, e.y, 5, c, 8, 60); break; }
      case 'poof': this.smoke(e.x, e.y - 14, 14, '#e8d3f5', 16, 70); this.ring(e.x, e.y - 14, 60, '#d6a8f5', 0.4, 5); break;
      case 'gust': for (let i = 0; i < 34; i++) this.add({ k: 'streak', x: e.x + rr(-150, 60) * e.d, y: e.y - rr(-10, 110), vx: e.d * rr(400, 800), vy: rr(-40, 10), r: rr(1, 2.4), c: '#ffffff', life: 0.45 }); this.dirt(e.x, e.y, 12, 300); break;
      case 'mark': this.mark = { x: e.x, y: e.y, age: 0 }; break;
      case 'shake': this.shake = Math.max(this.shake, e.n); break;
      case 'drive': this.anim[e.i].drive = 1; break;
    }
  }
  update(dt) {
    this.t += dt; const s = this.sim, ter = s.ter; this.shake = Math.max(0, this.shake - dt * (8 + this.shake * 3)); this.flash = Math.max(0, this.flash - dt * 2.4); if (this.mark && (this.mark.age += dt) > 1.6) this.mark = null;
    let k = 0; for (const p of this.parts) { p.age += dt; if (p.age > p.life) continue; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 'clod') { p.vy += 640 * dt; p.a += p.w * dt; if (p.vy > 0 && ter.solid(p.x, p.y)) continue; } else if (p.k === 'spark') { p.vy += 380 * dt; p.vx *= 0.985; } else if (p.k === 'fire' || p.k === 'puff') { p.vx *= 0.93; p.vy = p.vy * 0.93 - (p.up || 0) * dt; if (p.k === 'puff') p.vx += s.wind * dt * 0.5; }
      this.parts[k++] = p; } this.parts.length = k;
    this.beams = this.beams.filter(b => (b.age += dt) < b.life);
    this.pops = this.pops.filter(q => { q.idle += dt; q.bump = Math.max(0, (q.bump || 0) - dt * 5); if (q.live && q.idle > 0.55) q.live = false; if (!q.live) q.age += dt; return q.age < 1.5; });
    for (const b of s.bodies) { if (b.trail === 'smoke' && R() < 0.8) this.add({ k: 'puff', x: b.x, y: b.y, vx: rr(-8, 8), vy: rr(-8, 8), r: rr(2, 4.5), c: '#e9e2d6', life: 0.7, up: 6 }); else if (b.trail === 'spark' || b.trail === 'fire') { this.add({ k: 'fire', x: b.x, y: b.y, vx: rr(-14, 14), vy: rr(-14, 14), r: b.trail === 'fire' ? rr(6, 13) : rr(2, 4), pal: PAL.fire, life: b.trail === 'fire' ? 0.5 : 0.3 }); } else if (b.trail === 'soil' && R() < 0.5 && ter.near(b.x, ter.surface(b.x), 1, 3) !== null) this.dirt(b.x, ter.surface(b.x), 1, 90); else if (b.trail === 'chalk') this.add({ k: 'puff', x: b.x, y: b.y, vx: 0, vy: 0, r: 2.2, c: '#fff', life: 1.6 }); }
    s.tanks.forEach((t, i) => { const a = this.anim[i], d = t.x - a.x; a.x = t.x; if (Math.abs(d) < 12) a.roll += d; a.rec = Math.max(0, a.rec - dt * 34); if (t.mv) { a.key += dt * 11; if (R() < 0.3) this.smoke(t.x - t.mv.d * 26, t.y - 2, 1, css(this.soil(t.x, t.y), 1.35), 4, 14); } });
    for (const c of this.clouds) { c.x += (c.v + s.wind * 0.35) * dt; if (c.x > 1900) c.x = -250; if (c.x < -260) c.x = 1890; }
  }
  body(g, p, a) {
    const x = lerp(p.px, p.x, a), y = lerp(p.py, p.y, a), t = p.age, L = p.look; if (Math.abs(p.x - p.px) > 200) return;
    switch (L) {
      case 'none': return;
      case 'flame': case 'jet': case 'lava': if (L !== 'lava' || p.lit) { const k = p.life ? clamp((p.life - t) * 1.6, 0, 1) : 1, f = Math.sin(t * 23 + p.x) * 0.25 + 1, q = (L === 'jet' ? 5 + t * 9 : 7) * f * k; g.fillStyle = L === 'jet' && t < 0.25 ? '#ffe27a' : '#ff8a2f'; g.beginPath(); g.moveTo(x - q, y); g.quadraticCurveTo(x - q * 0.7, y - q * 1.2, x + Math.sin(t * 17) * 3, y - q * 2.3); g.quadraticCurveTo(x + q * 0.7, y - q * 1.2, x + q, y); g.arc(x, y, q, 0, Math.PI); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y - q * 0.2, q * 0.5, 0, TAU); g.fill(); return; } break;
      case 'bubble': g.fillStyle = 'rgba(214,248,255,.28)'; g.strokeStyle = 'rgba(240,253,255,.95)'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y, p.r * (1 + Math.sin(t * 6 + p.z) * 0.07), p.r * (1 - Math.sin(t * 6 + p.z) * 0.07), 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, p.r * 0.62, 3.5, 4.5); g.stroke(); return;
      case 'vortex': { g.save(); g.translate(x, y); g.fillStyle = '#120a20'; g.beginPath(); g.arc(0, 0, p.r * 0.8, 0, TAU); g.fill(); for (let i = 0; i < 5; i++) { g.strokeStyle = ['#ff7f9c', '#b06be0', '#ffd257', '#8a4fb5', '#ffffff'][i]; g.lineWidth = 3.4 - i * 0.4; g.beginPath(); g.ellipse(0, 0, p.r * (1.5 - i * 0.18), p.r * (0.62 - i * 0.05), t * (5 + i) + i, 0, 4.3); g.stroke(); } g.restore(); return; }
      case 'wave': { const k = 1 - t / 1.3; g.fillStyle = css(this.soil(x, y + 4), 1.12); g.beginPath(); g.moveTo(x - 34, y + 8); g.quadraticCurveTo(x - 6 * p.d, y - 44 * k, x + 12 * p.d, y - 26 * k); g.quadraticCurveTo(x + 20, y, x + 34, y + 8); g.fill(); if (R() < 0.7) this.dirt(x, y - 12, 1, 120); return; }
      case 'leg': g.strokeStyle = '#2b1d1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(p.fx, p.fy); g.quadraticCurveTo((p.fx + x) / 2, Math.min(p.fy, y) - 46, x, y); g.stroke(); g.strokeStyle = '#7a4fa0'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#e0402f'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); return;
      case 'balloons': g.strokeStyle = '#fff8e6'; g.lineWidth = 1.4; [[-24, -62, '#e0402f'], [20, -70, '#3b8fd4'], [-2, -88, '#f6b73c']].forEach(([dx, dy, c], i) => { const X = x + dx + Math.sin(t * 3 + i) * 4, Y = y + dy; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x, y - 24, X, Y + 19); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, 15, 19, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(X - 5, Y - 7, 3, 5, 0.5, 0, TAU); g.fill(); }); return;
      case 'cloud': { const k = clamp(t * 3, 0, 1) * clamp((p.life - t) * 3, 0, 1); g.globalAlpha = k; }
    }
    if (L === 'orb') { g.globalCompositeOperation = 'lighter'; g.drawImage(glow(), x - 32, y - 40, 64, 64); g.globalCompositeOperation = 'source-over'; }
    const im = sprite(L, L === 'marble' || L === 'star' ? p.hue : undefined); if (!im || !im.complete || !im.naturalWidth) return; const sz = L === 'snow' ? p.r * 2.9 : FLY.size[L] || 27, up = p.own && ['snow', 'orb', 'drum', 'saw'].includes(L) ? sz * 0.36 : 0;
    g.save(); g.translate(x, y - up); if (this.s < 0.36 && L !== 'snow' && L !== 'cloud') g.scale(1.5, 1.5); if (FLY.spin.has(L)) g.rotate(L === 'snow' ? p.spin : L === 'saw' ? t * 22 : L === 'drum' ? x / 18 : t * 7 * (p.vx < 0 ? -1 : 1)); else if (L === 'mouse' || L === 'mole' && p.own) { g.translate(0, p.look === 'mouse' && p.own ? -6 : 0); const d = p.side || Math.sign(p.x - p.px) || Math.sign(p.vx) || 1; g.scale(d, 1); g.rotate(p.up ? -1.5 : (p.slope || 0) * d * 0.7); } else if (!FLY.still.has(L)) { const X = p.x - p.px || p.vx, Y = p.y - p.py || p.vy, q = Math.atan2(Y, X); g.rotate(q); if (Math.abs(q) > 1.571 && ['hound', 'mad', 'worm', 'plug', 'mole'].includes(L)) g.scale(1, -1); } else if (L === 'bee' && p.vx < 0) g.scale(-1, 1);
    g.drawImage(im, -sz / 2, -sz / 2, sz, sz); g.restore(); g.globalAlpha = 1;
  }
  bolt(g, b) { const [[x0, y0], [x1, y1]] = b.pts, n = Math.max(4, Math.hypot(x1 - x0, y1 - y0) / 26 | 0), path = () => { g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < n; i++) g.lineTo(lerp(x0, x1, i / n) + rr(-13, 13), lerp(y0, y1, i / n) + rr(-11, 11)); g.lineTo(x1, y1); g.stroke(); }; g.globalAlpha = 1 - b.age / b.life; g.strokeStyle = '#7fe8ff'; g.lineWidth = b.w * 2; path(); g.strokeStyle = '#fff'; g.lineWidth = b.w * 0.8; path(); g.globalAlpha = 1; }
  // o: { alpha, guide, ghost, turn }
  draw(o = {}) {
    const g = this.g, s = this.sim, ter = s.ter, k = this.dpr * this.s, a = o.alpha ?? 1;
    if (ter.x1 >= ter.x0) { const y0 = Math.max(0, ter.y0); this.gg.putImageData(this.img, 0, 0, ter.x0, y0, ter.x1 - ter.x0 + 1, ter.y1 - y0 + 1); ter.clean(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bg, 0, 0); const sh = this.shakeOn ? this.shake : 0, jx = Math.sin(this.t * 71) * sh * 0.8, jy = Math.cos(this.t * 83) * sh; g.setTransform(k, 0, 0, k, (this.ox + jx) * this.dpr, (this.oy + jy) * this.dpr); g.lineCap = 'round'; const box = this.box();
    g.fillStyle = this.land.cloud || '#fff'; for (const c of this.clouds) { g.globalAlpha = 0.8; g.beginPath(); for (const [x, y, r] of [[-46, 4, 20], [-20, -8, 29], [14, -13, 34], [46, 2, 22]]) { g.moveTo(c.x + (x + r) * c.k, c.y + y * c.k); g.arc(c.x + x * c.k, c.y + y * c.k, r * c.k, 0, TAU); } g.rect(c.x - 50 * c.k, c.y, 100 * c.k, 23 * c.k); g.fill('nonzero'); } g.globalAlpha = 1;
    this.ambient(g);
    // aim guide and the path of your last shot
    if (o.ghost?.length) { g.fillStyle = '#ffffff'; g.globalAlpha = 0.42; for (const q of o.ghost) { g.beginPath(); g.arc(q[0], q[1], 2.2, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    if (o.guide?.length) { const n = o.guide.length; o.guide.forEach((q, i) => { g.globalAlpha = o.long ? 0.95 : 1 - i / n * 0.8; g.fillStyle = '#2b1d1c'; g.beginPath(); g.arc(q[0], q[1], 4.6 - i / n * 1.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q[0], q[1], 3.1 - i / n * 1.3, 0, TAU); g.fill(); }); g.globalAlpha = 1; }
    s.tanks.forEach((t, i) => this.tank(g, t, i));
    const sw = Math.max(0, -box.x0) + 20; if (box.x0 < 0) { g.imageSmoothingEnabled = false; g.drawImage(this.gc, 0, 0, 1, H, -sw, 0, sw + 0.5, H); g.drawImage(this.gc, W - 1, 0, 1, H, W - 0.5, 0, sw, H); g.imageSmoothingEnabled = true; }
    g.drawImage(this.gc, 0, 0); if (box.y1 > H - 2) { g.fillStyle = this.land.bed; g.fillRect(box.x0 - 20, H - 2, box.x1 - box.x0 + 40, box.y1 - H + 24); }
    s.tanks.forEach((t, i) => { if (t.buried) { g.globalAlpha = 0.4; this.tank(g, t, i); g.globalAlpha = 1; } });
    if (o.turn !== undefined && s.tanks[o.turn]) { const t = s.tanks[o.turn], y = Math.min(t.y - 66, ter.surface(t.x) - 24) + Math.sin(this.t * 4.5) * 4; g.fillStyle = '#fff'; g.strokeStyle = '#2b1d1c'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(t.x - 10, y - 12); g.lineTo(t.x + 10, y - 12); g.lineTo(t.x, y + 1); g.closePath(); g.stroke(); g.fill(); }
    if (this.mark) { const m = this.mark, q = 1 + Math.sin(m.age * 14) * 0.12; g.strokeStyle = '#fff'; g.lineWidth = 7; for (let z = 0; z < 2; z++) { g.beginPath(); g.moveTo(m.x - 13 * q, m.y - 9 * q); g.lineTo(m.x + 13 * q, m.y + 9 * q); g.moveTo(m.x + 13 * q, m.y - 9 * q); g.lineTo(m.x - 13 * q, m.y + 9 * q); g.stroke(); g.strokeStyle = '#e0402f'; g.lineWidth = 4; } }
    for (const p of s.bodies) this.body(g, p, a);
    for (const b of this.beams) { if (b.k === 'bolt') { this.bolt(g, b); continue; } const f = 1 - b.age / b.life, c = b.k === 'mirror' ? ['#3b8fd4', '#bfeaff'] : ['#ff3d6e', '#ffc4d4']; g.lineJoin = 'round'; const go = () => { g.beginPath(); b.pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }; g.globalAlpha = f; g.strokeStyle = c[0]; g.lineWidth = b.w * 2.6 * f; go(); g.strokeStyle = c[1]; g.lineWidth = b.w * 1.5 * f; go(); g.strokeStyle = '#fff'; g.lineWidth = b.w * 0.6 * f; go(); g.globalAlpha = 1; }
    this.particles(g); for (const q of this.pops) this.popup(g, q);
    // shells above the top edge
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); let up = 0; for (const p of s.bodies) { if (p.own || ++up > 14) continue; const [x, y] = this.toScreen(p.x, p.y); if (y < -6 && x > 0 && x < this.w) { const q = clamp(1 - y / -900, 0.35, 1); g.globalAlpha = q; g.fillStyle = '#fff'; g.strokeStyle = '#2b1d1c'; g.lineWidth = 2; const Y = 74; g.beginPath(); g.moveTo(x, Y); g.lineTo(x + 8 * q, Y + 12 * q); g.lineTo(x - 8 * q, Y + 12 * q); g.closePath(); g.stroke(); g.fill(); g.globalAlpha = 1; } }
    if (this.flash > 0) { g.globalAlpha = this.flash * 0.6; g.fillStyle = '#fff8e2'; g.fillRect(0, 0, this.w, this.h); g.globalAlpha = 1; }
  }
  tank(g, t, i) { const l = this.looks[i], a = this.anim[i]; if (!l) return; g.save(); g.translate(t.x, t.y + 1); g.rotate(t.tilt); if (this.s < 0.36) g.scale(1.55, 1.55); drawTank(g, { paint: l.paint, kind: l.body, dir: t.dir, angle: t.world() * Math.PI / 180 + t.tilt, key: a.key, roll: a.roll, recoil: a.rec }); g.restore(); }
  particles(g) {
    let add = false; for (const p of this.parts) { const f = p.age / p.life;
      if (p.k === 'glow') { if (!add) { g.globalCompositeOperation = 'lighter'; add = true; } g.globalAlpha = 1 - f; g.drawImage(glow(), p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); continue; } if (add) { g.globalCompositeOperation = 'source-over'; add = false; }
      if (p.k === 'fire') { const c = p.pal[f < 0.12 ? 0 : f < 0.38 ? 1 : f < 0.64 ? 2 : f < 0.82 ? 3 : 4]; g.globalAlpha = f > 0.72 ? (1 - f) / 0.36 : 1; g.fillStyle = c; const q = p.r * (0.6 + Math.sin(Math.min(1, f * 1.5) * 1.57) * 0.55) * (f > 0.6 ? 1 - (f - 0.6) * 0.8 : 1); g.beginPath(); g.arc(p.x, p.y, q, 0, TAU); g.fill(); }
      else if (p.k === 'puff') { g.globalAlpha = (1 - f) * 0.72; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (0.7 + f * 0.9), 0, TAU); g.fill(); }
      else if (p.k === 'clod') { g.globalAlpha = 1; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r, -p.r, p.r * 2, p.r * 1.7); g.restore(); }
      else if (p.k === 'spark' || p.k === 'streak') { g.globalAlpha = 1 - f; g.strokeStyle = p.c; g.lineWidth = p.r; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); g.stroke(); }
      else if (p.k === 'ring') { const q = 1 - (1 - f) ** 3; g.globalAlpha = 1 - f; g.strokeStyle = p.c; g.lineWidth = p.w * (1 - f) + 0.5; g.beginPath(); g.arc(p.x, p.y, p.r * q, 0, TAU); g.stroke(); }
      else if (p.k === 'conf') { g.globalAlpha = 1; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.age * p.w); g.scale(1, Math.cos(p.age * p.w * 1.7)); g.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); g.restore(); }
    } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  popup(g, q) { const t = this.sim.tanks[q.i]; if (!t || q.age < 0) return; const n = Math.round(q.n), txt = q.txt || (q.self ? `Own goal ${n}` : String(n)); if (!q.txt && n < 1) return; const y = Math.min(t.y, this.sim.ter.surface(t.x)) - 62 - q.age * 42 + (q.dy || 0), k = Math.max(0.55 / this.s, 1) * (1 + (q.bump || 0) * 0.16) * (q.txt || q.self ? 0.75 : 1); g.save(); g.translate(clamp(t.x, 90, W - 90), y); g.scale(k, k); g.globalAlpha = clamp((1.5 - q.age) * 2, 0, 1); g.font = '400 38px "Saira Stencil One", Impact, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#2b1d1c'; g.strokeText(txt, 0, 0); g.fillStyle = q.self ? '#ff9d8f' : n > 49 ? '#ffd257' : '#fff'; g.fillText(txt, 0, 0); g.restore(); }
  confetti(x) { for (let i = 0; i < 130; i++) this.add({ k: 'conf', x: x + rr(-260, 260), y: rr(-260, 60), vx: rr(-30, 30), vy: rr(110, 230), r: rr(4, 7), c: ['#e0402f', '#f6b73c', '#3b8fd4', '#fff1cf', '#5dab45', '#ff7f9c'][i % 6], life: 4, a: R() * 6, w: rr(-7, 7) }); }
  ambient(g) {
    const st = this.land.style, t = this.t, w = this.sim.wind; for (const q of this.amb) {
      const drift = (vx, vy) => [((q.x + (vx + w * 0.6) * t * (0.5 + q.k)) % W + W) % W, ((q.y + 60 + vy * t * (0.5 + q.k)) % 700 + 700) % 700 - 60];
      if (st === 'pines') { const [x, y] = drift(8, 46); g.globalAlpha = 0.85; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + Math.sin(t + q.p) * 8, y, 1.3 + q.k * 1.8, 0, TAU); g.fill(); }
      else if (st === 'cones') { const [x, y] = drift(12, -40); g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5 + q.p); g.fillStyle = '#ffb35c'; g.fillRect(x + Math.sin(t * 1.4 + q.p) * 10, y, 1.6 + q.k * 2, 1.6 + q.k * 2); }
      else if (st === 'reeds') { g.globalAlpha = Math.max(0, Math.sin(t * 1.3 + q.p)); g.fillStyle = '#e6f58f'; g.beginPath(); g.arc(q.x + Math.sin(t * 0.5 + q.p) * 40, 330 + (q.y + 60) * 0.32 + Math.cos(t * 0.7 + q.p) * 16, 2.3, 0, TAU); g.fill(); }
      else { const [x, y] = drift(22, 5); g.globalAlpha = 0.45; g.fillStyle = { trees: '#ffffff', mesas: '#fbe3ab', sweets: '#ffffff', town: '#ffce8a', craters: '#d8875f' }[st]; g.beginPath(); g.arc(x, y + Math.sin(t + q.p) * 12, 1.2 + q.k * 1.2, 0, TAU); g.fill(); }
    } g.globalAlpha = 1;
  }
}
