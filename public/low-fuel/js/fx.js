// Particles, fire, smoke, ragdolls, water ripples, damage numbers and screen shake.
import { TAU, clamp, lerp, damp, rand, pick, chance, noise } from './util.js';
import { TRAILS, POWERS } from './data.js';
import { nozzle, paintOf, drawSaw, drawNade, INK } from './art.js';

// ---------- cached sprites ----------
const cache = new Map();
function sprite(key, size, draw) { let s = cache.get(key); if (!s) { s = document.createElement('canvas'); s.width = s.height = size; draw(s.getContext('2d'), size); cache.set(key, s); } return s; }
export const glow = (col) => sprite('g' + col, 64, (c, n) => { const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, col); g.addColorStop(0.25, col + 'b0'); g.addColorStop(0.55, col + '3c'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, n, n); });
const puff = (col, v) => sprite('p' + col + v, 96, (c, n) => {
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + v, r = i ? 17 : 0, x = n / 2 + Math.cos(a) * r, y = n / 2 + Math.sin(a) * r, q = 17 + ((i * 7 + v * 5) % 9), g = c.createRadialGradient(x - 3, y - 4, 1, x, y, q); g.addColorStop(0, col + 'a0'); g.addColorStop(0.6, col + '55'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, n, n); }
});
const FIRE = ['#fffbe0', '#ffe680', '#ffbe3d', '#ff8a24', '#f2541b', '#b32d14', '#5a1b12'];
const flameSpr = (i) => sprite('f' + i, 64, (c, n) => { const a = FIRE[i], g = c.createRadialGradient(n / 2, n * 0.52, 0, n / 2, n / 2, n * 0.48); g.addColorStop(0, i < 2 ? '#ffffff' : i < 4 ? '#ffe9a0' : a); g.addColorStop(0.3, a + 'e8'); g.addColorStop(0.65, a + '66'); g.addColorStop(1, a + '00'); c.fillStyle = g; c.fillRect(0, 0, n, n); });
const TRACE = { bullet: '#ffd98a', nail: '#ffe14d', orb: '#b9a1ff', arc: '#8fd8ff', beam: '#c77dff' };

export class FX {
  constructor(terrain, opts) { this.ter = terrain; this.o = opts; this.p = []; this.rag = []; this.text = []; this.beams = []; this.lights = []; this.trauma = 0; this.kick = { x: 0, y: 0 }; this.punch = 0; this.freeze = 0; this.t = 0; this.flash = 0; this.pools = (terrain.map.liquids || []).map((q) => ({ q, n: Math.ceil((q.x1 - q.x0) / 14), h: new Float32Array(Math.ceil((q.x1 - q.x0) / 14)), v: new Float32Array(Math.ceil((q.x1 - q.x0) / 14)) })); this.g = 900 * terrain.map.gravity; }
  max() { return this.o.quality === 0 ? 260 : this.o.quality === 1 ? 520 : 1000; }
  add(k, x, y, o) { if (this.p.length > this.max()) { if (o.min) return; this.p.splice(0, 20); } const life = o.life || 0.5; this.p.push({ k, x, y, vx: 0, vy: 0, size: 4, grow: 0, rot: 0, vr: 0, g: 0, drag: 0, col: '#ffffff', a: 1, max: life, ...o, life }); }
  shake(v, x, y) { const d = this.view ? Math.hypot(x - this.view.x, y - this.view.y) : 0; this.trauma = Math.min(1, this.trauma + v * clamp(1.2 - d / 1000, 0, 1)); }
  light(x, y, r, col, life = 0.1) { this.lights.push({ x, y, r, col, life, max: life }); }
  near(x, y) { const v = this.view; return !v || (Math.abs(x - v.x) < v.w * 0.75 + 100 && Math.abs(y - v.y) < v.h * 0.8 + 100); }

  // ---------- events ----------
  handle(e, w) {
    const me = w.me;
    switch (e.t) {
      case 'shot': {
        const W = e.w; if (e.f === me) { this.kick.x -= Math.cos(e.a) * W.shake * 1.7; this.kick.y -= Math.sin(e.a) * W.shake * 1.7; this.trauma = Math.min(1, this.trauma + W.shake * 0.022); }
        if (!this.near(e.x, e.y)) return;
        const col = W.kind === 'arc' ? '#8fd8ff' : W.kind === 'orb' ? '#b9a1ff' : W.kind === 'beam' ? '#c77dff' : '#ffc45a';
        if (W.kind !== 'flame') { this.add('muzzle', e.x, e.y, { rot: e.a, size: 8 + W.shake * 3.6, life: 0.05, col, v: rand(9) | 0 }); this.light(e.x, e.y, 90 + W.shake * 26, col, 0.07); }
        else if (chance(0.4)) this.light(e.x, e.y, 130, '#ff9a3c', 0.07);
        if (['bullet', 'nail'].includes(W.kind)) {
          this.add('shell', e.f.x, e.f.y - 4, { vx: -e.f.face * rand(60, 170) + e.f.vx * 0.5, vy: rand(-260, -130), g: this.g, vr: rand(-22, 22), life: 1.6, size: W.pellets ? 5 : W.dmg > 30 ? 4.5 : 3.2, col: W.pellets ? '#e0523a' : '#f0c24a', bounce: 0.45, min: 1 });
          if (W.shake > 3) for (let i = 0; i < 3; i++) this.add('smoke', e.x, e.y, { vx: Math.cos(e.a) * rand(30, 120), vy: Math.sin(e.a) * rand(30, 120) - 20, size: 9, grow: 34, life: rand(0.3, 0.6), col: '#c9c4bb', a: 0.4, drag: 3, min: 1 });
        }
        if (W.kind === 'rocket') for (let i = 0; i < 8; i++) this.add('smoke', e.f.x - Math.cos(e.a) * 26, e.f.y - 4 - Math.sin(e.a) * 26, { vx: -Math.cos(e.a) * rand(80, 260), vy: -Math.sin(e.a) * rand(80, 260), size: 12, grow: 46, life: rand(0.4, 0.8), col: '#d9d2c6', a: 0.55, drag: 4 });
        break;
      }
      case 'wall': {
        if (!this.near(e.x, e.y)) return;
        const c = this.dust; for (let i = 0; i < 4; i++) this.add('spark', e.x, e.y, { vx: e.nx * rand(60, 260) + rand(-130, 130), vy: e.ny * rand(60, 260) + rand(-130, 130), g: 600, life: rand(0.12, 0.35), size: 1.8, col: '#ffd98a', min: 1 });
        this.add('smoke', e.x, e.y, { vx: e.nx * 60, vy: e.ny * 60, size: 6, grow: 38, life: 0.4, col: c, a: 0.55, drag: 3, min: 1 });
        for (let i = 0; i < 2; i++) this.add('chunk', e.x, e.y, { vx: e.nx * rand(50, 180) + rand(-80, 80), vy: e.ny * rand(50, 180) - rand(120), g: this.g, life: rand(0.4, 0.8), size: rand(1.6, 3), col: c, vr: rand(-10, 10), min: 1 });
        this.stage && this.stage.decal(e.x, e.y, e.w.kind === 'saw' ? 6 : 3.6, 0.5);
        break;
      }
      case 'bounce': if (!this.near(e.x, e.y)) return; for (let i = 0; i < (e.kind === 'saw' ? 7 : 2); i++) this.add('spark', e.x, e.y, { vx: e.nx * rand(80, 300) + rand(-160, 160), vy: e.ny * rand(80, 300) + rand(-160, 160), g: 700, life: rand(0.15, 0.4), size: 1.8, col: '#ffe9a8', min: 1 }); break;
      case 'hurt': this.hurt(e, me); break;
      case 'boom': this.boom(e, w); break;
      case 'die': this.die(e, w); break;
      case 'beam': this.beams.push({ k: 'beam', x: e.x, y: e.y, x2: e.x2, y2: e.y2, life: 0.32, max: 0.32 }); { const n = Math.min(24, Math.hypot(e.x2 - e.x, e.y2 - e.y) / 50); for (let i = 0; i < n; i++) { const t = i / n; this.light(lerp(e.x, e.x2, t), lerp(e.y, e.y2, t), 110, '#c77dff', 0.2); this.add('glow', lerp(e.x, e.x2, t) + rand(-6, 6), lerp(e.y, e.y2, t) + rand(-6, 6), { vx: rand(-30, 30), vy: rand(-30, 30), size: rand(5, 10), life: rand(0.2, 0.6), col: '#c77dff', min: 1 }); } } this.add('ring', e.x2, e.y2, { size: 6, grow: 180, life: 0.25, col: '#e0b8ff' }); this.stage && this.stage.decal(e.x2, e.y2, 14, 0.8); break;
      case 'arc': if (this.near(e.pts[0][0], e.pts[0][1])) { this.beams.push({ k: 'arc', pts: e.pts, life: 0.07, max: 0.07, seed: rand(99) }); const q = e.pts[e.pts.length - 1]; this.light(q[0], q[1], 120, '#8fd8ff', 0.08); if (e.hit) for (let i = 0; i < 2; i++) this.add('spark', q[0], q[1], { vx: rand(-200, 200), vy: rand(-240, 100), g: 500, life: 0.25, size: 1.8, col: '#bfe9ff', min: 1 }); } break;
      case 'pulse': this.add('ring', e.x, e.y, { size: 10, grow: e.r * 2.4, life: 0.45, col: '#b58cff', w: 9 }); this.add('ring', e.x, e.y, { size: 4, grow: e.r * 1.6, life: 0.5, col: '#ffffff', w: 3 }); this.light(e.x, e.y, e.r * 1.6, '#b58cff', 0.4); for (let i = 0; i < 22; i++) { const a = rand(TAU), v = rand(100, 420); this.add('glow', e.x, e.y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, size: rand(4, 9), life: rand(0.3, 0.8), col: '#cbb0ff' }); } this.shake(0.3, e.x, e.y); break;
      case 'gas': for (let i = 0; i < 10; i++) this.add('smoke', e.x, e.y - 6, { vx: rand(-120, 120), vy: rand(-120, 20), size: 20, grow: 60, life: rand(0.8, 1.5), col: '#b7d94c', a: 0.5, drag: 2 }); break;
      case 'splash': case 'plop': {
        const big = e.t === 'splash' ? clamp(Math.abs(e.v) / 380, 0.35, 1.6) : 0.45, col = e.lava ? '#ff9a3c' : '#c9f6ff'; this.ripple(e.x, e.y, big * 190); if (!this.near(e.x, e.y)) return;
        for (let i = 0; i < 14 * big; i++) this.add(e.lava ? 'glow' : 'drop', e.x + rand(-14, 14), e.y - 2, { vx: rand(-150, 150) * big, vy: rand(-420, -90) * big, g: 900, life: rand(0.4, 0.9), size: e.lava ? rand(5, 10) : rand(2, 4), col }); break;
      }
      case 'hop': for (let i = 0; i < 5; i++) this.add('smoke', e.f.x + rand(-8, 8), e.f.y + 24, { vx: rand(-110, 110), vy: rand(-30, 0), size: 7, grow: 26, life: rand(0.25, 0.5), col: this.dust, a: 0.5, drag: 4, min: 1 }); break;
      case 'land': { const n = clamp(e.v / 70, 3, 12); for (let i = 0; i < n; i++) this.add('smoke', e.f.x + rand(-10, 10), e.f.y + 25, { vx: rand(-1, 1) * e.v * 0.5, vy: rand(-50, 0), size: 8, grow: 32, life: rand(0.3, 0.6), col: this.dust, a: 0.55, drag: 4, min: 1 }); if (e.f === me && e.v > 520) this.trauma = Math.min(1, this.trauma + 0.12); break; }
      case 'dry': for (let i = 0; i < 4; i++) { const [x, y] = nozzle(e.f); this.add('smoke', x, y, { vx: rand(-20, 20), vy: rand(30, 90), size: 7, grow: 26, life: 0.7, col: '#4b4f5a', a: 0.6, drag: 2 }); } break;
      case 'punch': this.add('arcs', e.x, e.y, { rot: e.f.aim, size: 30, life: 0.16, col: '#ffffff' }); if (e.hit) { this.add('ring', e.x, e.y, { size: 6, grow: 210, life: 0.2, col: '#fff3c4', w: 6 }); if (e.f === me) { this.freeze = Math.max(this.freeze, 0.05); this.trauma = Math.min(1, this.trauma + 0.25); } } break;
      case 'parry': this.add('star4', e.x, e.y, { size: 34, life: 0.2, col: '#ffffff' }); this.float(e.x, e.y - 26, 'Returned!', '#fff3c4', 1.1); break;
      case 'spawn': if (e.f.age === 0) { this.add('ring', e.f.x, e.f.y, { size: 46, grow: -90, life: 0.4, col: '#bff4ff', w: 4 }); for (let i = 0; i < 12; i++) this.add('glow', e.f.x + rand(-16, 16), e.f.y + 26, { vy: rand(-200, -60), size: rand(4, 8), life: rand(0.3, 0.8), col: '#bff4ff' }); } break;
      case 'take': { const col = e.it.kind === 'power' ? POWERS[e.it.item].color : e.it.kind === 'health' ? '#ff7d92' : '#ffe9a8'; this.add('ring', e.f.x, e.f.y, { size: 14, grow: 90, life: 0.3, col, w: 4 }); for (let i = 0; i < 8; i++) this.add('glow', e.f.x + rand(-14, 14), e.f.y + rand(-20, 20), { vy: rand(-120, -30), size: rand(3, 7), life: rand(0.3, 0.7), col }); if (e.f === me) this.float(e.f.x, e.f.y - 46, e.label, col, 1.2); break; }
      case 'itemUp': this.add('ring', e.it.x, e.it.y, { size: 4, grow: 70, life: 0.35, col: '#ffffff', w: 3 }); break;
      case 'shieldBreak': for (let i = 0; i < 16; i++) { const a = rand(TAU); this.add('chunk', e.f.x + Math.cos(a) * 24, e.f.y + Math.sin(a) * 30, { vx: Math.cos(a) * rand(80, 240), vy: Math.sin(a) * rand(80, 240), g: 500, life: rand(0.3, 0.7), size: rand(2, 5), col: '#9be9ff', vr: 9 }); } break;
      case 'flag': if (e.k === 'cap') for (let i = 0; i < 50; i++) this.add('petal', e.f.x, e.f.y - 20, { vx: rand(-260, 260), vy: rand(-480, -100), g: 300, drag: 1.4, life: rand(1, 2), size: rand(3, 6), col: pick(['#ffd166', '#ff6b35', '#5ad1ff', '#9be8c4']), vr: rand(-9, 9) }); break;
      case 'trip': this.light(e.x, e.y, 90, '#ff5a5a', 0.16); break;
    }
  }
  hurt(e, me) {
    if (e.quiet) { if (e.by === me && e.e !== me) this.tally(e, true); return; }
    if (this.near(e.x, e.y)) {
      const n = clamp(e.amt / 6, 2, 9), col = e.shield ? '#9be9ff' : '#ffcf6b';
      for (let i = 0; i < n; i++) this.add('spark', e.x, e.y, { vx: e.px * 0.5 + rand(-190, 190), vy: e.py * 0.5 + rand(-230, 110), g: 700, life: rand(0.15, 0.45), size: 2.2, col, min: 1 });
      if (e.amt > 14) for (let i = 0; i < 2; i++) this.add('bolt', e.x, e.y, { vx: e.px * 0.6 + rand(-140, 140), vy: rand(-320, -80), g: this.g, vr: rand(-16, 16), life: 1.3, size: rand(2.4, 4), col: pick(['#c9d3df', '#8b96a8', '#ffd166']), bounce: 0.4, min: 1 });
      this.add('flash', e.x, e.y, { size: 9 + e.amt * 0.25, life: 0.07, col: '#ffffff' });
    }
    if (e.by === me && e.e !== me) { this.tally(e); if (e.head) { this.freeze = Math.max(this.freeze, 0.035); this.add('star4', e.x, e.y, { size: 26, life: 0.16, col: '#fff3c4' }); } }
    if (e.e === me) { this.trauma = Math.min(1, this.trauma + clamp(e.amt / 90, 0.04, 0.45)); this.flash = Math.min(1, this.flash + e.amt / 60); }
  }
  tally(e, quiet) {
    // Hits close together add up into one number.
    const last = this.text.find((q) => q.f === e.e && q.t < 0.45);
    if (last) { last.n += e.amt; last.t = Math.min(last.t, quiet ? 0.2 : 0.02); last.head = last.head || e.head; last.pop = quiet ? last.pop : 1; } else this.text.push({ f: e.e, n: e.amt, x: e.x + rand(-8, 8), y: e.e.y - 42, t: 0, head: e.head, pop: 1 });
  }
  float(x, y, s, col, big = 1) { this.text.push({ s, x, y, t: 0, col, big, pop: 1 }); }
  boom(e, w) {
    const { x, y, r } = e, small = e.how === 'lullaby', k = r / 145, col = small ? '#b9a1ff' : '#ff9a3c'; this.shake(small ? 0.1 : 0.62 * k, x, y); this.stage && this.stage.decal(x, y, r * (small ? 0.3 : 0.5), 1);
    for (const p of this.pools) if (Math.abs(p.q.y - y) < r * 1.2) this.ripple(x, y, 260);
    if (!this.near(x, y)) return;
    this.light(x, y, r * 3, col, small ? 0.18 : 0.5); this.add('flash', x, y, { size: r * 0.62, life: 0.08, col: '#ffdf9a' }); this.add('ring', x, y, { size: r * 0.25, grow: r * 4.4, life: 0.3, col: small ? '#d9c8ff' : '#fff0cf', w: 9 * k });
    if (small) { for (let i = 0; i < 10; i++) { const a = rand(TAU), v = rand(60, 260); this.add('glow', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, size: rand(6, 14), life: rand(0.2, 0.5), col }); } return; }
    const n = this.o.quality ? 1 : 0.6;
    for (let i = 0; i < 17 * k * n; i++) { const a = rand(TAU), v = rand(40, 420) * k; this.add('fire', x + Math.cos(a) * 8, y + Math.sin(a) * 8, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, drag: 4.2, size: rand(20, 40) * k, grow: 52 * k, life: rand(0.32, 0.75), vr: rand(-3, 3), rot: rand(6), rise: 80 }); }
    for (let i = 0; i < 11 * k * n; i++) { const a = rand(TAU), v = rand(30, 230) * k; this.add('smoke', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, drag: 2.4, size: rand(22, 38) * k, grow: 46, life: rand(0.9, 1.9), col: pick(['#3a3638', '#4d484a', '#625b5a']), a: 0.62, rise: 42, delay: rand(0.05, 0.2), vr: rand(-1, 1), rot: rand(6) }); }
    for (let i = 0; i < 22 * k * n; i++) { const a = rand(TAU), v = rand(200, 820); this.add('spark', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, g: 900, drag: 0.7, life: rand(0.3, 0.95), size: rand(1.8, 3.2), col: pick(['#ffe9a8', '#ffbe3d', '#ff8a24']), bounce: 0.4 }); }
    for (let i = 0; i < 9 * k * n; i++) { const a = -rand(0.2, 2.9), v = rand(160, 520); this.add('chunk', x, y - 4, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: this.g, life: rand(0.8, 1.7), size: rand(2.5, 6), col: i % 3 ? this.dust : INK, vr: rand(-14, 14), bounce: 0.35, trail: i < 4 }); }
    const f = this.ter.floorBelow(x, y - 4, 90); if (f != null) for (let i = 0; i < 12 * n; i++) { const s = i % 2 ? 1 : -1; this.add('smoke', x + s * 10, f - 5, { vx: s * rand(120, 520), vy: rand(-40, 0), drag: 3.6, size: rand(9, 16), grow: 44, life: rand(0.4, 0.9), col: this.dust, a: 0.5 }); }
    if (w.me && w.me.alive && Math.hypot(w.me.x - x, w.me.y - y) < r * 1.3) this.freeze = Math.max(this.freeze, 0.045);
  }
  die(e, w) {
    const f = e.e, p = paintOf(f, w.teams), s = f.scale, k = Math.min(1, 520 / (Math.hypot(e.px, e.py) || 1)), vx = f.vx * 0.7 + e.px * k * 0.55, vy = f.vy * 0.6 + e.py * k * 0.55 - 130;
    if (e.by === w.me) { this.freeze = Math.max(this.freeze, 0.06); this.trauma = Math.min(1, this.trauma + 0.2); }
    if (!this.near(f.x, f.y)) return;
    const pt = (x, y) => ({ x: f.x + x * f.face * s, y: f.y + y * s, vx: vx + rand(-90, 90), vy: vy + rand(-90, 60) });
    if (e.how !== 'fall') {
      const q = { head: pt(1, -17), chest: pt(0, -5), hip: pt(0, 9), hb: pt(-6, 10), hf: pt(14, 2), fb: pt(-6, 25), ff: pt(5, 25) }, st = [['head', 'chest', 13], ['chest', 'hip', 14], ['chest', 'hb', 15], ['chest', 'hf', 15], ['hip', 'fb', 17], ['hip', 'ff', 17], ['head', 'hip', 25]];
      if (e.head) { q.head.vy -= 330; q.head.vx += clamp(e.px, -220, 220); }
      this.rag.push({ p: q, st: st.map(([a, b, l]) => [a, b, l * s]).filter((z) => !(e.head && (z[0] === 'head'))), loose: e.head, spin: 0, vs: rand(-9, 9), life: 4.2, look: f.look, suit: f.suit, face: f.face, scale: s, paint: p });
      if (this.rag.length > 8) this.rag.shift();
    }
    for (let i = 0; i < 16; i++) this.add('bolt', f.x, f.y, { vx: vx * 0.5 + rand(-300, 300), vy: vy * 0.5 + rand(-380, 40), g: this.g, vr: rand(-18, 18), life: rand(1.2, 2.6), size: rand(2.4, 5), col: pick([p.a, p.b, '#c9d3df', '#8b96a8', '#ffd166']), bounce: 0.42 });
    for (let i = 0; i < 7; i++) this.add('smoke', f.x + rand(-9, 9), f.y + rand(-14, 14), { vx: rand(-70, 70), vy: rand(-110, 0), size: 13, grow: 34, life: rand(0.5, 1.1), col: '#575a66', a: 0.55, drag: 2 });
    this.add('star4', f.x, f.y, { size: 46, life: 0.18, col: '#fff3c4' }); this.light(f.x, f.y, 190, '#ffd98a', 0.18);
  }
  ripple(x, y, v) { for (const p of this.pools) { if (Math.abs(p.q.y - y) > 200) continue; const i = Math.round((x - p.q.x0) / 14); for (let k = -3; k <= 3; k++) if (i + k >= 0 && i + k < p.n) p.v[i + k] += v * (1 - Math.abs(k) / 4); } }

  // ---------- per frame ----------
  update(dt, w) {
    this.t += dt; const ter = this.ter;
    this.trauma = Math.max(0, this.trauma - dt * 1.9); this.flash = Math.max(0, this.flash - dt * 2.4); this.kick.x = damp(this.kick.x, 0, 16, dt); this.kick.y = damp(this.kick.y, 0, 16, dt);
    // emitters
    for (const f of w.fighters) {
      if (!f.alive) continue; f.spinA = (f.spinA || 0) + dt * f.spinT * 34;
      if (!this.near(f.x, f.y)) continue;
      const ghost = f.hidden > 0.5;
      if (f.jetting && f.thrust > 0.2 && !ghost) this.jet(f, dt);
      if (f.burnT > 0 && chance(dt * 34)) this.add('fire', f.x + rand(-10, 10), f.y + rand(-20, 18), { vx: f.vx * 0.4, vy: rand(-90, -30), size: rand(9, 16), grow: 8, life: rand(0.25, 0.45), rise: 90, vr: rand(-4, 4) });
      if (f.hp < f.maxHp * 0.35 && chance(dt * 9) && !ghost) this.add('smoke', f.x - f.face * 10, f.y - 10, { vx: rand(-20, 20), vy: rand(-60, -20), size: 7, grow: 20, life: 0.8, col: '#3f434e', a: 0.5, min: 1 });
      if (f.powerT > 0 && chance(dt * 22)) this.add('glow', f.x + rand(-14, 14), f.y + rand(-24, 24), { vy: rand(-60, -20), size: rand(4, 8), life: 0.4, col: '#ff5a4d', min: 1 });
      if (f.jam > 0 && chance(dt * 22)) this.beams.push({ k: 'arc', pts: [[f.x + rand(-14, 14), f.y - 20], [f.x + rand(-14, 14), f.y + 20]], life: 0.05, max: 0.05, seed: rand(99), thin: 1 });
      if (f.chargeT > 0) { const m = w.muzzle(f, 50), a = rand(TAU); this.add('glow', m.x + Math.cos(a) * 26, m.y + Math.sin(a) * 26, { vx: -Math.cos(a) * 150, vy: -Math.sin(a) * 150, size: 5, life: 0.16, col: '#c77dff', min: 1 }); }
      if (f.wet && chance(dt * 6)) this.add('bubble', f.x + rand(-6, 6), f.y - 18, { vx: rand(-10, 10), vy: -60, size: rand(2, 4), life: 0.9, col: '#dff8ff', min: 1 });
    }
    for (const s of w.shots) {
      if (!this.near(s.x, s.y)) continue;
      if (s.kind === 'rocket') { this.add('fire', s.x - s.vx * 0.012, s.y - s.vy * 0.012, { vx: rand(-20, 20), vy: rand(-20, 20), size: 10, grow: 6, life: 0.16, min: 1 }); if (chance(dt * 60)) this.add('smoke', s.x - s.vx * 0.02, s.y - s.vy * 0.02, { vx: rand(-20, 20), vy: rand(-20, 10), size: 8, grow: 24, life: rand(0.5, 0.9), col: '#cfc8bd', a: 0.5, vr: rand(-2, 2), min: 1 }); }
      if (s.kind === 'lob' && chance(dt * 40)) this.add('smoke', s.x, s.y, { size: 4, grow: 14, life: 0.4, col: '#c8d0b0', a: 0.4, min: 1 });
      if (s.kind === 'orb' && chance(dt * 34)) this.add('glow', s.x + rand(-4, 4), s.y + rand(-4, 4), { size: rand(5, 9), life: 0.35, col: '#b9a1ff', min: 1 });
      if (s.kind === 'flame' && s.age > s.life * 0.65 && chance(dt * 7)) this.add('smoke', s.x, s.y, { vx: s.vx * 0.1, vy: -50, size: 12, grow: 26, life: 0.7, col: '#3a3436', a: 0.35, min: 1 });
    }
    for (const q of w.fires) if (chance(dt * 5) && this.near(q.x, q.y)) this.add(chance(0.6) ? 'glow' : 'smoke', q.x + rand(-9, 9), q.y - 20, { vx: rand(-15, 15), vy: rand(-90, -40), size: rand(3, 6), grow: 5, life: rand(0.5, 1), col: chance(0.6) ? '#ffb347' : '#4d484a', a: 0.6, min: 1 });
    for (const c of w.clouds) if (c.t < c.life && chance(dt * 26) && this.near(c.x, c.y)) { const a = rand(TAU), r = Math.sqrt(rand()) * c.r * 0.85; this.add('smoke', c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, { vx: rand(-16, 16), vy: rand(-22, 4), size: rand(26, 44), grow: 18, life: rand(1, 1.8), col: pick(['#b7d94c', '#93b83a', '#d2e67a']), a: 0.42, soft: 1, vr: rand(-0.6, 0.6), rot: rand(6) }); }
    for (const n of w.nades) if (n.type === 'fire' && chance(dt * 40)) this.add('fire', n.x, n.y - 8, { size: 8, life: 0.2, rise: 60, min: 1 });
    for (const d of w.drums) if (d.alive && d.burn > 0 && chance(dt * 26)) this.add('fire', d.x + rand(-10, 10), d.y - 14, { vy: -60, size: rand(8, 15), life: 0.35, rise: 80, min: 1 });
    // particles
    let n = 0; const P = this.p;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (p.delay > 0) { p.delay -= dt; P[n++] = p; continue; }
      if ((p.life -= dt) <= 0) continue;
      if (p.g) p.vy += p.g * dt; if (p.rise) p.vy -= p.rise * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; }
      if (p.bounce) {
        const d = ter.dist(p.x + p.vx * dt, p.y + p.vy * dt);
        if (d < 2) { const q = ter.normal(p.x, p.y), vn = p.vx * q.x + p.vy * q.y; if (vn < 0) { p.vx = (p.vx - q.x * vn * (1 + p.bounce)) * 0.75; p.vy = (p.vy - q.y * vn * (1 + p.bounce)) * 0.75; p.vr *= 0.6; } if (Math.abs(p.vx) + Math.abs(p.vy) < 40) { p.vx = p.vy = p.g = p.vr = 0; p.bounce = 0; } }
        else { p.x += p.vx * dt; p.y += p.vy * dt; }
      } else { p.x += p.vx * dt; p.y += p.vy * dt; }
      p.rot += p.vr * dt; p.size = Math.max(0, p.size + p.grow * dt);
      if (p.trail && chance(dt * 40)) this.add('smoke', p.x, p.y, { size: 5, grow: 14, life: 0.4, col: '#4d484a', a: 0.5, min: 1 });
      P[n++] = p;
    }
    P.length = n;
    for (const l of this.lights) l.life -= dt; this.lights = this.lights.filter((l) => l.life > 0);
    for (const b of this.beams) b.life -= dt; this.beams = this.beams.filter((b) => b.life > 0);
    for (const q of this.text) { q.t += dt; q.pop = Math.max(0, q.pop - dt * 5); if (q.f && q.f.alive) q.x = damp(q.x, q.f.x, 5, dt); } this.text = this.text.filter((q) => q.t < (q.s ? 1.3 : 0.9));
    for (const r of this.rag) this.ragdoll(r, dt); this.rag = this.rag.filter((r) => r.life > 0);
    for (const p of this.pools) { const { h, v, n: c } = p, lava = p.q.type === 'lava', st = Math.min(dt, 0.02); for (let i = 0; i < c; i++) { const a = h[i ? i - 1 : 0], b = h[i < c - 1 ? i + 1 : i]; v[i] += ((a + b - 2 * h[i]) * (lava ? 90 : 420) - h[i] * 26) * st; v[i] *= 1 - (lava ? 3 : 1.1) * st; } for (let i = 0; i < c; i++) h[i] = clamp(h[i] + v[i] * st, -40, 40); if (lava && chance(dt * 9) && this.view) { const x = this.view.x + rand(-0.6, 0.6) * this.view.w; if (x > p.q.x0 && x < p.q.x1 && ter.dist(x, p.q.y) > 10) { this.ripple(x, p.q.y, rand(30, 90)); for (let i = 0; i < 3; i++) this.add('glow', x, p.q.y, { vx: rand(-50, 50), vy: rand(-240, -90), g: 420, size: rand(4, 8), life: rand(0.5, 1.1), col: '#ffb347', min: 1 }); } } }
  }
  jet(f, dt) {
    const T = TRAILS[f.look.trail] || TRAILS.burner, [x, y] = nozzle(f), n = this.o.quality ? 62 : 34;
    for (let k = f.jetAcc = (f.jetAcc || 0) + dt * n; f.jetAcc >= 1; f.jetAcc--) {
      const vx = f.vx * 0.35 + rand(-26, 26), vy = f.vy * 0.25 + rand(180, 330), col = pick(T.cols), o = { vx, vy, drag: 2.6, min: 1 };
      if (T.style === 'bubble') this.add('bubble', x, y, { ...o, vy: vy * 0.6, size: rand(2.5, 6), life: rand(0.4, 0.9), col, rise: 260 });
      else if (T.style === 'star') { this.add('star4', x, y, { ...o, size: rand(5, 11), life: rand(0.3, 0.7), col, vr: 5 }); }
      else if (T.style === 'petal') this.add('petal', x, y, { ...o, vy: vy * 0.7, size: rand(3, 5.5), life: rand(0.6, 1.2), col, vr: rand(-8, 8), g: 60 });
      else if (T.style === 'rainbow') this.add('glow', x, y, { ...o, vx: vx * 0.4, size: rand(9, 14), life: 0.5, col: ['#ff5a5a', '#ffa63d', '#ffe64d', '#5fe07a', '#5a9bff', '#b06bff'][((this.t * 14) | 0) % 6] });
      else this.add('jet', x + rand(-3, 3), y, { ...o, size: rand(9, 14), grow: -8, life: rand(0.16, 0.34), cols: T.cols });
      if (chance(0.16)) this.add('smoke', x, y + 8, { vx: vx * 0.5, vy: vy * 0.5, drag: 2, size: 6, grow: 24, life: rand(0.4, 0.8), col: '#d8d6d2', a: 0.3, min: 1 }); void k;
    }
    // Exhaust kicks dust up from nearby ground.
    const d = this.ter.cast(x, y, 0, 110); if (d <= 1 && chance(dt * 34)) { const s = chance(0.5) ? 1 : -1; this.add('smoke', x, y + 110 * d - 4, { vx: s * rand(80, 240) * (1.2 - d), vy: rand(-40, -5), drag: 3, size: 7, grow: 34, life: rand(0.3, 0.7), col: this.dust, a: 0.4 * (1.15 - d), min: 1 }); }
    for (const p of this.pools) if (Math.abs(p.q.y - y) < 130 && y < p.q.y) this.ripple(x, p.q.y, 260 * dt * 4);
  }
  ragdoll(r, dt) {
    r.life -= dt; r.spin += r.vs * dt; const ter = this.ter, ks = Object.keys(r.p);
    for (const k of ks) { const p = r.p[k]; p.vy += this.g * 1.1 * dt; p.ox = p.x; p.oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (let i = 0; i < 4; i++) {
      for (const [a, b, l] of r.st) { const p = r.p[a], q = r.p[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = ((d - l) / d) * 0.5; p.x += dx * m; p.y += dy * m; q.x -= dx * m; q.y -= dy * m; }
      for (const k of ks) { const p = r.p[k], rad = k === 'head' ? 11 : 5, d = ter.dist(p.x, p.y); if (d < rad) { const n = ter.normal(p.x, p.y); p.x += n.x * (rad - d); p.y += n.y * (rad - d); p.hit = true; } }
    }
    for (const k of ks) { const p = r.p[k]; p.vx = (p.x - p.ox) / dt; p.vy = (p.y - p.oy) / dt; if (p.hit) { p.vx *= 1 - 5 * dt; p.vy *= 0.96; p.hit = false; if (k === 'head') r.vs = p.vx / 12; } const v = Math.hypot(p.vx, p.vy); if (v > 1100) { p.vx *= 1100 / v; p.vy *= 1100 / v; } }
  }

  // ---------- drawing ----------
  drawBack(c) {
    for (const p of this.p) {
      if (p.delay > 0) continue; const k = p.life / p.max;
      switch (p.k) {
        case 'smoke': { const s = puff(p.col, (p.max * 1000) % 3 | 0), r = p.size * 1.25; c.globalAlpha = p.a * (p.soft ? Math.sin(k * Math.PI) : Math.min(1, k * 1.6)); if (p.rot) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(s, -r, -r, r * 2, r * 2); c.restore(); } else c.drawImage(s, p.x - r, p.y - r, r * 2, r * 2); break; }
        case 'shell': c.globalAlpha = Math.min(1, k * 4); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = INK; c.fillRect(-p.size - 1, -p.size * 0.5 - 1, p.size * 2 + 2, p.size + 2); c.fillStyle = p.col; c.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); c.restore(); break;
        case 'chunk': case 'bolt': c.globalAlpha = Math.min(1, k * 4); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); { const s = p.size; if (p.k === 'bolt') { c.fillStyle = INK; c.fillRect(-s - 1.2, -s * 0.7 - 1.2, s * 2 + 2.4, s * 1.4 + 2.4); } c.fillStyle = p.col; c.fillRect(-s, -s * 0.7, s * 2, s * 1.4); } c.restore(); break;
        case 'petal': c.globalAlpha = Math.min(1, k * 3); c.fillStyle = p.col; c.beginPath(); c.ellipse(p.x, p.y, p.size, Math.max(0.6, p.size * 0.55 * Math.abs(Math.cos(p.rot))), p.rot * 0.4, 0, TAU); c.fill(); break;
        case 'bubble': c.globalAlpha = Math.min(1, k * 2) * 0.9; c.strokeStyle = p.col; c.lineWidth = 1.3; c.beginPath(); c.arc(p.x, p.y, p.size, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, 1.4, 1.4); break;
        case 'drop': c.globalAlpha = Math.min(1, k * 3); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size * k + 0.6, 0, TAU); c.fill(); break;
      }
    }
    c.globalAlpha = 1;
  }
  drawShots(c, w) {
    for (const s of w.shots) {
      if (!this.near(s.x, s.y)) continue;
      if (s.kind === 'rocket') { c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx)); c.fillStyle = INK; c.beginPath(); c.roundRect(-13, -6, 26, 12, 5); c.fill(); c.fillStyle = '#ffe3b3'; c.beginPath(); c.roundRect(-11, -4, 22, 8, 4); c.fill(); c.fillStyle = '#e0432f'; c.fillRect(3, -4, 6, 8); c.fillRect(-12, -7, 5, 3); c.fillRect(-12, 4, 5, 3); c.restore(); }
      if (s.kind === 'saw') { c.save(); c.translate(s.x, s.y); c.rotate(s.spin); drawSaw(c, 10); c.restore(); }
      if (s.kind === 'lob') { c.fillStyle = INK; c.beginPath(); c.arc(s.x, s.y, 7.4, 0, TAU); c.fill(); c.fillStyle = Math.sin(s.age * 26) > 0 ? '#fff3c4' : '#a9cf5e'; c.beginPath(); c.arc(s.x, s.y, 5.2, 0, TAU); c.fill(); }
    }
    for (const n of w.nades) { c.save(); c.translate(n.x, n.y); c.rotate(n.type === 'mine' && n.rest ? Math.atan2(n.ny, n.nx) + Math.PI / 2 : n.rot); if (n.type !== 'mine') c.scale(1.05, 1.05); drawNade(c, n.type, this.t, n.type === 'mine' ? w.t > n.armed && n.rest : n.fuse < 1); c.restore(); }
  }
  // Emissive pass, drawn after the lighting so it stays bright.
  drawGlow(c, w) {
    c.globalCompositeOperation = 'lighter';
    const flame = (x, y, r, k, rot = 0) => { const i = clamp((k * 7) | 0, 0, 6); c.globalCompositeOperation = i < 1 ? 'lighter' : 'source-over'; c.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, 0.82); c.drawImage(flameSpr(i), -r, -r, r * 2, r * 2); c.restore(); } else c.drawImage(flameSpr(i), x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = 'lighter'; };
    for (const q of w.fires) if (this.near(q.x, q.y)) {
      const s = Math.min(1, q.life * 1.4, (q.full - q.life) * 5 + 0.2), t = this.t * 7 + q.seed;
      for (let i = 0; i < 5; i++) { const u = (t * 0.17 + i / 5) % 1; flame(q.x + Math.sin(t + i * 2) * 7 * (1 - u) + q.nx * u * 14, q.y - u * 34 * s + 1, (15 - u * 10) * s + 2, 0.12 + u * 0.62); }
      c.globalAlpha = 0.32 * s; c.drawImage(glow('#ff8a24'), q.x - 48, q.y - 56, 96, 96);
    }
    for (const s of w.shots) {
      if (!this.near(s.x, s.y)) continue;
      if (s.kind === 'flame') { const k = clamp(s.age / s.life, 0, 1); flame(s.x, s.y, 8 + s.age * 52, k * 0.95, s.id % 7); continue; }
      if (s.kind === 'bullet' || s.kind === 'nail') {
        const v = Math.hypot(s.vx, s.vy), l = Math.min(v * 0.034, Math.hypot(s.x - s.sx, s.y - s.sy) + 4), ux = s.vx / v, uy = s.vy / v, big = s.w.dmg > 30, col = s.hot ? '#ff6a5a' : s.w.id === 'longshot' ? '#a9e6ff' : TRACE[s.kind];
        c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha = 0.35; c.lineWidth = big ? 8 : 5; c.beginPath(); c.moveTo(s.x - ux * l * 1.5, s.y - uy * l * 1.5); c.lineTo(s.x, s.y); c.stroke(); c.globalAlpha = 1; c.lineWidth = big ? 3.4 : 2.1; c.beginPath(); c.moveTo(s.x - ux * l, s.y - uy * l); c.lineTo(s.x, s.y); c.stroke();
      }
      if (s.kind === 'orb') { const r = 26 + Math.sin(s.age * 16) * 3; c.globalAlpha = 1; c.drawImage(glow('#9a7bff'), s.x - r, s.y - r, r * 2, r * 2); c.drawImage(glow('#ffffff'), s.x - 11, s.y - 11, 22, 22); }
      if (s.kind === 'rocket') { c.globalAlpha = 0.8; c.drawImage(glow('#ffae4d'), s.x - 40, s.y - 40, 80, 80); }
    }
    for (const p of this.p) {
      if (p.delay > 0) continue; const k = p.life / p.max;
      switch (p.k) {
        case 'fire': flame(p.x, p.y, p.size, 1 - k, p.rot); break;
        case 'jet': { const i = k > 0.62 ? 0 : k > 0.28 ? 1 : 2, r = p.size; c.globalAlpha = Math.min(1, k * 1.7); c.drawImage(glow(p.cols[i]), p.x - r, p.y - r, r * 2, r * 2); break; }
        case 'glow': c.globalAlpha = Math.min(1, k * 1.8) * p.a; c.drawImage(glow(p.col), p.x - p.size, p.y - p.size, p.size * 2, p.size * 2); break;
        case 'spark': c.globalAlpha = Math.min(1, k * 2); c.strokeStyle = p.col; c.lineWidth = p.size; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.026, p.y - p.vy * 0.026); c.stroke(); break;
        case 'flash': c.globalAlpha = k; c.drawImage(glow(p.col), p.x - p.size * 1.6, p.y - p.size * 1.6, p.size * 3.2, p.size * 3.2); break;
        case 'ring': c.globalAlpha = k * 0.9; c.strokeStyle = p.col; c.lineWidth = Math.max(0.5, (p.w || 5) * k); c.beginPath(); c.arc(p.x, p.y, Math.max(0, p.size), 0, TAU); c.stroke(); break;
        case 'star4': { const r = p.size * (0.5 + k * 0.6); c.globalAlpha = Math.min(1, k * 2); c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.22 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); break; }
        case 'muzzle': { const s = p.size; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = 0.9; c.fillStyle = p.col; c.beginPath(); c.moveTo(-2, -s * 0.3); c.lineTo(s * 0.7, -s * (0.45 + (p.v % 3) * 0.12)); c.lineTo(s * 0.8, -s * 0.12); c.lineTo(s * (1.7 + (p.v % 4) * 0.2), 0); c.lineTo(s * 0.8, s * 0.12); c.lineTo(s * 0.7, s * (0.45 + (p.v % 2) * 0.16)); c.lineTo(-2, s * 0.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * 0.35, 0, s * 0.5, s * 0.17, 0, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 0.6; c.drawImage(glow(p.col), p.x - s * 2, p.y - s * 2, s * 4, s * 4); break; }
        case 'arcs': c.globalAlpha = k; c.strokeStyle = p.col; c.lineWidth = 7 * k; c.lineCap = 'round'; c.beginPath(); c.arc(p.x - Math.cos(p.rot) * 26, p.y - Math.sin(p.rot) * 26, p.size + (1 - k) * 16, p.rot - 0.8, p.rot + 0.8); c.stroke(); break;
      }
    }
    for (const b of this.beams) {
      const k = b.life / b.max;
      if (b.k === 'beam') { c.lineCap = 'round'; for (const [lw, col, a] of [[26, '#8a2be2', 0.35], [12, '#c77dff', 0.7], [4, '#ffffff', 1]]) { c.globalAlpha = a * k; c.strokeStyle = col; c.lineWidth = lw * k; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x2, b.y2); c.stroke(); } }
      else for (let pass = 0; pass < 2; pass++) {
        c.globalAlpha = pass ? 1 : 0.4; c.strokeStyle = pass ? '#ffffff' : '#5ab8ff'; c.lineWidth = (pass ? 1.8 : 7) * (b.thin ? 0.6 : 1); c.lineJoin = 'round'; c.beginPath(); c.moveTo(b.pts[0][0], b.pts[0][1]);
        for (let i = 1; i < b.pts.length; i++) { const [x1, y1] = b.pts[i - 1], [x2, y2] = b.pts[i], n = Math.max(3, Math.hypot(x2 - x1, y2 - y1) / 22 | 0), nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1; for (let j = 1; j <= n; j++) { const t = j / n, o = j === n ? 0 : noise(j * 1.7, b.seed + i * 5, 3) * 17; c.lineTo(lerp(x1, x2, t) + (nx / l) * o, lerp(y1, y2, t) + (ny / l) * o); } } c.stroke();
      }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  drawText(c, z) {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const q of this.text) {
      const s = q.s || String(Math.max(1, Math.round(q.n))), y = q.y - q.t * 34, big = q.s ? 15 * q.big : clamp(13 + q.n * 0.13, 14, 27), size = (big * (1 + q.pop * 0.35)) / Math.min(1, z * 0.95);
      c.globalAlpha = clamp((q.s ? 1.3 - q.t : 0.9 - q.t) * 3.2, 0, 1); c.font = `800 ${size}px ${FONT}`; c.strokeStyle = INK; c.lineWidth = size * 0.26; c.strokeText(s, q.x, y); c.fillStyle = q.col || (q.head ? '#ffcf3f' : '#ffffff'); c.fillText(s, q.x, y);
    }
    c.globalAlpha = 1;
  }
}
export const FONT = 'Bahnschrift,"DIN Alternate","DIN Condensed","Roboto Condensed","Avenir Next Condensed","Arial Narrow",sans-serif';
