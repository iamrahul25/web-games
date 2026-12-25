// Everything alive (and the cars), drawn in code. A monster is a faceted body, planted legs and a pair of jaws.
import { TAU, clamp, lerp, wrap } from './util.js';

/* ---------- Color ---------- */
const cache = new Map();
export function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function mix(a, b, t) { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); }
// t from -1 (deep shade) to 1 (bright). Shades drift towards indigo, lights towards warm white.
export function tone(hex, t) {
  const k = Math.round(clamp(t, -1, 1) * 12), key = hex + k;
  let c = cache.get(key);
  if (!c) { c = k < 0 ? mix(hex, '#1a1240', -k / 12 * 0.8) : mix(hex, '#fff6e0', k / 12 * 0.75); cache.set(key, c); }
  return c;
}
const LIGHT = -2.2;   // where the light comes from, in screen angle

/* ---------- Species ---------- */
// Half outlines run from nose to tail; the other half is mirrored. Units are body radii, nose along +x.
const SPECIES = {
  gnaw: { half: [[1.1, 0.24], [0.88, 0.58], [0.3, 0.84], [-0.4, 0.78], [-0.92, 0.42], [-1.02, 0]], plate: [0.6, 0.52, 0.02], legs: [1.2, 1.8, 2.45], len: 1.75, w: 0.34, eye: [0.56, 0.3, 0.17, 0.5], horn: 'swept' },
  skitter: { half: [[1.15, 0.12], [0.82, 0.42], [0.2, 0.6], [-0.55, 0.52], [-1.15, 0.16], [-1.25, 0]], plate: [0.62, 0.4, 0], legs: [1.0, 1.42, 1.9, 2.45], len: 2.05, w: 0.17, eye: [0.66, 0.22, 0.13, 0.2], pair: true, horn: 'feeler' },
  brick: { half: [[0.98, 0.34], [0.78, 0.76], [0.2, 0.98], [-0.45, 0.94], [-0.9, 0.62], [-1.0, 0]], plate: [0.72, 0.68, -0.08], legs: [1.2, 1.8, 2.45], len: 1.6, w: 0.44, eye: [0.72, 0.36, 0.13, 0.35], shell: true, horn: 'stub' },
  slurp: { half: [[0.95, 0.4], [0.62, 0.72], [0, 0.8], [-0.7, 0.62], [-1.3, 0.24], [-1.5, 0]], plate: [0.58, 0.5, -0.18], legs: [1.1, 1.5, 1.98, 2.5], len: 1.85, w: 0.27, eye: [0.44, 0.42, 0.2, 0.05], soft: true, horn: 'fin' },
  mawler: { half: [[1.25, 0.4], [1.05, 0.74], [0.45, 0.86], [-0.3, 0.66], [-0.82, 0.36], [-0.95, 0]], plate: [0.58, 0.56, 0.16], legs: [1.3, 1.88, 2.5], len: 1.7, w: 0.36, eye: [0.5, 0.36, 0.15, 0.7], jaw: 1.35, horn: 'swept' },
  dozer: { half: [[1.05, 0.62], [0.86, 0.9], [0.25, 0.88], [-0.55, 0.84], [-0.95, 0.6], [-0.98, 0]], plate: [0.62, 0.6, -0.05], legs: [1.25, 1.8, 2.4], len: 1.65, w: 0.42, eye: [0.52, 0.34, 0.14, 0.4], horn: 'ram' },
  thornet: { half: [[1.1, 0.2], [0.72, 0.6], [0.1, 0.72], [-0.35, 0.56], [-0.85, 0.66], [-1.35, 0]], plate: [0.55, 0.42, -0.02], legs: [1.15, 1.7, 2.3], len: 1.95, w: 0.2, eye: [0.62, 0.3, 0.18, 0.35], horn: 'spines' },
  vesper: { half: [[1.2, 0.1], [0.7, 0.44], [0.15, 0.62], [-0.3, 1.02], [-0.75, 0.5], [-1.2, 0]], plate: [0.6, 0.38, 0.04], legs: [1.1, 1.65, 2.6], len: 1.9, w: 0.22, eye: [0.6, 0.2, 0.15, 0.6], horn: 'wing' },
  glutton: { half: [[0.92, 0.42], [0.72, 0.82], [0.1, 1.08], [-0.6, 1.02], [-1.08, 0.58], [-1.2, 0]], plate: [0.66, 0.62, -0.12], legs: [1.2, 1.8, 2.45], len: 1.62, w: 0.38, eye: [0.6, 0.4, 0.12, 0.2], belly: true, horn: 'stub' },
  sovereign: { half: [[1.25, 0.2], [0.98, 0.6], [0.4, 0.86], [-0.35, 0.86], [-0.95, 0.5], [-1.2, 0]], plate: [0.62, 0.54, 0], legs: [1.08, 1.5, 2.0, 2.55], len: 1.85, w: 0.3, eye: [0.62, 0.3, 0.17, 0.6], jaw: 1.15, horn: 'crown' },
};
for (const s of Object.values(SPECIES)) {
  const mir = s.half.filter(p => p[1] > 0).map(([x, y]) => [x, -y]).reverse();
  s.ring = [...s.half, ...mir];
  const [px, py, ox] = s.plate;
  s.top = s.ring.map(([x, y]) => [x * px + ox, y * py]);
  s.facing = s.ring.map((p, i) => { const q = s.ring[(i + 1) % s.ring.length]; return Math.atan2(-(q[0] - p[0]), q[1] - p[1]) + (0); });
  // Make sure normals point outwards.
  s.facing = s.facing.map((a, i) => { const p = s.ring[i], q = s.ring[(i + 1) % s.ring.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; return Math.cos(a) * mx + Math.sin(a) * my < 0 ? a + Math.PI : a; });
}

/* ---------- Legs: each foot stays planted until the body leaves it behind ---------- */
export class Rig {
  constructor() { this.feet = null; this.open = 0.5; this.bob = Math.random() * 9; }
  update(m, dt, still) {
    const s = SPECIES[m.spec.id], R = m.shownR || m.r;
    this.bob += dt;
    const want = [];
    for (const side of [1, -1]) s.legs.forEach((a, i) => want.push({ a: a * side, i, side }));
    if (!this.feet || this.feet.length !== want.length) this.feet = want.map((w, n) => ({ x: m.x + Math.cos(m.ang + w.a) * R * s.len, y: m.y + Math.sin(m.ang + w.a) * R * s.len, t: 1, group: (w.i + (w.side > 0 ? 0 : 1)) % 2, ...w, ox: 0, oy: 0, tx: 0, ty: 0 }));
    const speed = Math.hypot(m.vx || 0, m.vy || 0), busy = [0, 0];
    for (const f of this.feet) if (f.t < 1) busy[f.group]++;
    for (const f of this.feet) {
      const lead = still ? 0 : 0.09, wob = still ? Math.sin(this.bob * 1.6 + f.i * 2 + f.side) * 0.05 : 0;
      const rx = m.x + Math.cos(m.ang + f.a + wob) * R * s.len + (m.vx || 0) * lead, ry = m.y + Math.sin(m.ang + f.a + wob) * R * s.len + (m.vy || 0) * lead;
      const d = Math.hypot(rx - f.x, ry - f.y);
      if (f.t >= 1) {
        if (d > R * 3.2) { f.x = rx; f.y = ry; }
        else if (d > R * (speed < 12 ? 0.3 : 0.62) && !busy[1 - f.group]) { f.t = 0; f.ox = f.x; f.oy = f.y; busy[f.group]++; }
      } else {
        f.t = Math.min(1, f.t + dt / (speed > 400 ? 0.05 : clamp(R * 1.1 / Math.max(speed, 60), 0.07, 0.2)));
        const e = f.t * f.t * (3 - 2 * f.t); f.x = lerp(f.ox, rx, e); f.y = lerp(f.oy, ry, e);
      }
    }
    // Jaws: open wide when loaded, slam shut on a bite.
    const target = m.snapT > 0.1 ? 0.02 : m.lungeT > 0 ? 1.05 : m.load >= 1 ? 0.78 : 0.42 + 0.2 * (m.load || 0);
    this.open += (target - this.open) * Math.min(1, dt * (m.snapT > 0.1 ? 60 : 14));
  }
}

function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
const both = (c, pts, fill, fill2 = fill) => { poly(c, pts, fill); poly(c, pts.map(([x, y]) => [x, -y]), fill2); };

function leg(c, hx, hy, f, R, s, col, thick, bend) {
  const dx = f.x - hx, dy = f.y - hy, d = Math.max(1, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
  const L = R * (s.len - 0.62) * (s.pair ? 0.68 : 0.59), h = Math.sqrt(Math.max(0, L * L - d * d / 4)), k = Math.min(h, R * 0.55) * bend;
  const kx = hx + dx / 2 - Math.sin(a) * k, ky = hy + dy / 2 + Math.cos(a) * k;
  const w0 = R * s.w * thick, w1 = w0 * 0.86, w2 = w0 * (s.soft ? 0.34 : 0.62);
  const seg = (x0, y0, x1, y1, a0, b0) => {
    const g = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(g), ny = Math.cos(g), lit = Math.cos(g + Math.PI / 2 - LIGHT);
    poly(c, [[x0 + nx * a0, y0 + ny * a0], [x1 + nx * b0, y1 + ny * b0], [x1, y1], [x0, y0]], tone(col, -0.12 + lit * 0.32));
    poly(c, [[x0 - nx * a0, y0 - ny * a0], [x1 - nx * b0, y1 - ny * b0], [x1, y1], [x0, y0]], tone(col, -0.12 - lit * 0.32));
    return g;
  };
  seg(hx, hy, kx, ky, w0, w1);
  c.beginPath(); c.arc(kx, ky, w1 * 0.92, 0, TAU); c.fillStyle = tone(col, -0.05); c.fill();
  const g = seg(kx, ky, f.x, f.y, w1, w2);
  // Two-toed foot.
  if (!s.soft) for (const q of [-0.42, 0.42]) {
    const cx = Math.cos(g + q), cy = Math.sin(g + q);
    poly(c, [[f.x - cy * w2 * 0.7, f.y + cx * w2 * 0.7], [f.x + cx * w0 * 0.95, f.y + cy * w0 * 0.95], [f.x + cy * w2 * 0.7, f.y - cx * w2 * 0.7]], tone(col, -0.55));
  } else { c.beginPath(); c.arc(f.x, f.y, w2, 0, TAU); c.fillStyle = tone(col, -0.2); c.fill(); }
}

/* ---------- Jaws ---------- */
// One mandible along +x with its cutting edge towards +y. n: teeth, d: tooth depth.
const BLADES = {
  nippers: { len: 0.95, wide: 0.24, n: 4, d: 0.14 },
  saw: { len: 1.0, wide: 0.22, n: 8, d: 0.12 },
  crusher: { len: 0.9, wide: 0.4, n: 3, d: 0.16, flat: true },
  hook: { len: 1.28, wide: 0.2, n: 3, d: 0.1, curl: 0.34 },
  venom: { len: 1.0, wide: 0.22, n: 2, d: 0.26, tint: '#8be34a' },
  leech: { len: 0.98, wide: 0.18, n: 11, d: 0.17, tint: '#c2185b' },
  king: { len: 1.12, wide: 0.32, n: 5, d: 0.19, tint: '#ffc93c' },
};
export function bladeTone(load) { return load >= 1 ? '#f01f2d' : mix('#fffaf0', '#ff8f86', clamp(load, 0, 1) ** 1.5); }
function mandible(c, id, col, load, grow) {
  const b = BLADES[id] || BLADES.nippers, L = b.len * grow, W = b.wide * (0.85 + 0.15 * grow), curl = b.curl || 0.12;
  const at = t => [L * t, -W * Math.sin(Math.PI * (0.3 + 0.7 * t)) * 0.9 + curl * t * t * 0.9];      // back of the blade
  const edge = t => [L * t, W * 0.42 * (1 - t) + curl * t * t * 0.95 + 0.01];
  const back = [], front = [], n = b.n + Math.round((grow - 1) * 5);
  for (let i = 0; i <= 8; i++) back.push(at(i / 8));
  for (let i = n; i >= 1; i--) {
    const t1 = 0.22 + 0.76 * i / n, t0 = 0.22 + 0.76 * (i - 1) / n, e1 = edge(t1), e0 = edge(t0), dep = b.d * (1.1 - 0.5 * t1);
    front.push(e1);
    b.flat ? front.push([e1[0], e1[1] + dep], [e0[0] + 0.05, e0[1] + dep]) : front.push([lerp(e0[0], e1[0], 0.62), lerp(e0[1], e1[1], 0.62) + dep]);
    front.push(e0);
  }
  front.push([0, W * 0.5]);
  const c0 = bladeTone(load);
  poly(c, [...back, ...front], c0);
  poly(c, [...back, ...Array.from({ length: 9 }, (_, i) => { const p = at(1 - i / 8), q = edge(1 - i / 8); return [p[0], lerp(p[1], q[1], 0.45)]; })], mix(c0, b.tint || '#5a2a4a', b.tint ? 0.75 : 0.28));
  poly(c, [[-0.12, -W * 0.75], [L * 0.3, -W * 1.0], [L * 0.36, -W * 0.1], [L * 0.24, W * 0.6], [-0.12, W * 0.7]], tone(col, -0.18));
  poly(c, [[-0.12, -W * 0.75], [L * 0.3, -W * 1.0], [L * 0.33, -W * 0.45], [-0.12, -W * 0.05]], tone(col, 0.12));
}

/* ---------- The whole monster ---------- */
export function drawMonster(c, m, rig, o = {}) {
  const s = SPECIES[m.spec.id], R = (m.shownR || m.r) * (o.scale || 1), col = m.hurtT > 0 ? mix(m.color, '#ffffff', 0.75) : m.color, g = m.gear || {};
  const evo = (g.hide || 0) / 4 + (m.size - 1) / 5, brawn = 1 + (g.legs || 0) * 0.018 + (m.size - 1) * 0.015, horn = (g.strength || 0) / 4 + (m.size - 1) / 5;
  const cos = Math.cos(m.ang), sin = Math.sin(m.ang), hips = rig.feet.map(f => { const a = f.a, q = 0.62; return [m.x + (Math.cos(a) * cos - Math.sin(a) * sin) * R * q, m.y + (Math.cos(a) * sin + Math.sin(a) * cos) * R * q]; });

  if (!o.flat) {   // shadow
    c.save(); c.translate(R * 0.16, R * 0.24); c.globalAlpha *= 0.26; c.strokeStyle = c.fillStyle = '#120c2c'; c.lineCap = 'round'; c.lineWidth = R * s.w * 1.7;
    c.beginPath(); rig.feet.forEach((f, i) => { c.moveTo(hips[i][0], hips[i][1]); c.lineTo(f.x, f.y); }); c.stroke();
    c.beginPath(); s.ring.forEach(([x, y], i) => { const X = m.x + (x * cos - y * sin) * R, Y = m.y + (x * sin + y * cos) * R; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fill();
    c.restore();
  }
  rig.feet.forEach((f, i) => leg(c, hips[i][0], hips[i][1], f, R, s, col, brawn, (f.a > 0 ? 1 : -1) * (Math.abs(f.a) > 1.5 ? 1 : -1)));

  c.save(); c.translate(m.x, m.y); c.rotate(m.ang); c.scale(R, R);
  const lit = LIGHT - m.ang, grow = (s.jaw || 1) * (1 + (g.teeth || 0) * 0.025 + (m.size - 1) * 0.015);
  for (const side of [1, -1]) {
    c.save(); c.translate(s.half[0][0] * 0.62, side * (0.26 + s.half[0][1] * 0.5)); if (side > 0) c.scale(1, -1); c.scale(1.45, 1.6);
    // Cutting edges face each other; opening swings them apart.
    c.rotate(-rig.open * 0.72 - 0.06); mandible(c, m.jaws.id, col, m.load ?? 0, grow); c.restore();
  }
  horns(c, s, col, horn);
  // Outline, then facets, then the raised plate.
  c.lineJoin = 'round'; c.lineWidth = 0.09; c.strokeStyle = tone(col, -0.62); poly(c, s.ring, tone(col, -0.2)); c.stroke();
  const n = s.ring.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; poly(c, [s.ring[i], s.ring[j], s.top[j], s.top[i]], tone(col, -0.16 + Math.cos(s.facing[i] - lit) * 0.36)); }
  const h = s.half.length, L = s.top.slice(0, h), Rr = [s.top[h - 1], ...s.top.slice(h), s.top[0]];
  const k = Math.sin(lit) * 0.1;
  poly(c, [...L, [s.top[0][0], 0]], tone(col, 0.2 + k)); poly(c, [...Rr, [s.top[0][0], 0]], tone(col, 0.2 - k));
  poly(c, [[s.top[0][0], 0.07], [s.top[0][0], -0.07], [s.top[h - 1][0], 0]], tone(col, 0.42));
  if (s.shell) for (const x of [0.36, -0.08, -0.5]) both(c, [[x, 0.04], [x - 0.1, 0.62], [x - 0.36, 0.5], [x - 0.3, 0.04]], tone(col, -0.28 + k), tone(col, -0.28 - k));
  if (s.belly) for (const [x, y, r] of [[-0.4, 0.42, 0.16], [-0.05, 0.6, 0.1], [-0.7, 0.18, 0.1]]) for (const q of [1, -1]) { c.beginPath(); c.arc(x, y * q, r, 0, TAU); c.fillStyle = tone(col, 0.5); c.fill(); }
  if (s.soft) for (const [x, y, r] of [[-0.5, 0.2, 0.12], [-0.86, 0.06, 0.09], [-0.15, 0.36, 0.08]]) for (const q of [1, -1]) { c.beginPath(); c.arc(x, y * q, r, 0, TAU); c.fillStyle = tone(col, -0.4); c.fill(); }
  // Armour grows down the spine with Hide and with size.
  const plates = Math.min(4, Math.floor(evo + 0.2));
  for (let i = 0; i < plates; i++) { const x = 0.16 - i * 0.32, w = 0.34 - i * 0.045; poly(c, [[x + 0.2, 0], [x - 0.08, w], [x - 0.24, w * 0.8], [x - 0.02, 0]], tone(col, 0.05 + k)); poly(c, [[x + 0.2, 0], [x - 0.08, -w], [x - 0.24, -w * 0.8], [x - 0.02, 0]], tone(col, -0.42 - k)); }
  // Eyes under heavy brows.
  const [ex, ey, er0, slant] = s.eye, er = er0 * 1.2;
  for (const q of [1, -1]) {
    c.save(); c.translate(ex, ey * q); c.scale(1, q); c.rotate(1.36 - slant * 0.6); c.scale(1, -1);
    poly(c, [[-er * 1.25, -er * 0.35], [er * 1.2, -er * 0.75], [er * 1.35, er * 0.35], [-er * 0.6, er * 0.75]], '#17102e');
    poly(c, [[er * 0.05, -er * 0.4], [er * 0.95, -er * 0.52], [er * 1.0, er * 0.12], [er * 0.2, er * 0.36]], m.buffs && m.buffs.rage > 0 ? '#ff3b30' : '#fff3c4');
    poly(c, [[-er * 1.5, er * 0.45], [er * 0.2, er * 0.92], [er * 1.5, er * 0.4], [er * 0.1, er * 0.5]], tone(col, 0.3));
    c.restore();
  }
  c.restore();
}
function horns(c, s, col, lvl) {
  const k = 0.55 + Math.min(1.1, lvl * 0.32), d = tone(col, -0.48), l = tone(col, 0.32), bone = '#efe4cc';
  switch (s.horn) {
    case 'swept': both(c, [[0.35, 0.62], [0.02, 0.7], [-0.25 * k - 0.1, 0.8 + 0.5 * k]], d, l); if (lvl > 1.4) both(c, [[-0.1, 0.72], [-0.38, 0.66], [-0.7, 0.78 + 0.32 * k]], d, l); break;
    case 'feeler': c.lineWidth = 0.06; c.strokeStyle = d; for (const q of [1, -1]) { c.beginPath(); c.moveTo(0.8, 0.26 * q); c.quadraticCurveTo(1.5, 0.75 * q, 1.35 + 0.3 * k, 1.1 * q); c.stroke(); } both(c, [[-0.8, 0.3], [-1.2, 0.1], [-1.15 - 0.5 * k, 0.34]], d, l); break;
    case 'stub': for (const [x, y] of [[0.5, 0.8], [0, 0.96], [-0.5, 0.86]]) both(c, [[x + 0.14, y - 0.08], [x - 0.14, y - 0.06], [x - 0.06, y + 0.3 * k]], bone, bone); break;
    case 'fin': both(c, [[-0.6, 0.5], [-1.25, 0.2], [-1.3 - 0.3 * k, 0.7 + 0.25 * k]], d, l); break;
    case 'ram': both(c, [[0.7, 0.8], [0.35, 0.86], [0.55, 1.05 + 0.2 * k], [1.0 + 0.32 * k, 1.0 + 0.1 * k]], bone, bone); break;
    case 'spines': for (const [x, y, a] of [[0.25, 0.62, 1.3], [-0.15, 0.58, 1.75], [-0.6, 0.56, 2.2], [-1.0, 0.3, 2.7]]) both(c, [[x + 0.1, y], [x - 0.1, y], [x + Math.cos(a) * 0.75 * k, y + Math.sin(a) * 0.75 * k]], d, l); break;
    case 'wing': both(c, [[0.3, 0.5], [-0.5, 0.5], [-1.0 - 0.3 * k, 1.1 + 0.35 * k], [-0.25, 1.1]], tone(col, -0.5), tone(col, -0.32)); break;
    case 'crown': for (const [x, y, a, q] of [[0.5, 0.66, 1.0, 1], [0.1, 0.8, 1.45, 1.15], [-0.35, 0.8, 1.9, 1]]) both(c, [[x + 0.13, y - 0.05], [x - 0.13, y], [x + Math.cos(a) * 0.62 * k * q, y + Math.sin(a) * 0.62 * k * q]], '#ffc93c', '#ffe08a'); break;
  }
}

/* ---------- Sprites: drawn once, stamped many times ---------- */
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sprites = new Map();
export function sprite(key, w, h, scale, draw) {
  let s = sprites.get(key);
  if (!s) { s = make(Math.ceil(w * scale), Math.ceil(h * scale)); const c = s.getContext('2d'); c.scale(scale, scale); c.translate(w / 2, h / 2); draw(c); s.w = w; s.h = h; sprites.set(key, s); }
  return s;
}
export const stamp = (c, s, x, y, a, k = 1) => {
  c.save(); c.translate(x, y); if (a) c.rotate(a);
  s.sheet ? c.drawImage(s.sheet, s.sx, s.sy, s.sw, s.sw, -s.w * k / 2, -s.h * k / 2, s.w * k, s.h * k) : c.drawImage(s, -s.w * k / 2, -s.h * k / 2, s.w * k, s.h * k);
  c.restore();
};
const oval = (c, x, y, rx, ry, fill, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fillStyle = fill; c.fill(); };
export const box = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };

const SHIRTS = ['#e9e4dc', '#c9566b', '#4f79b8', '#e0a848', '#8a6bb0', '#59626e'], HAIR = ['#5a3a28', '#2b2530', '#a86b35', '#5a3a28', '#77716f', '#d8b36a'];
// All zombies live on one sheet: a crowd of them is then a single texture to draw from.
const KINDS = ['shambler', 'runner', 'brute', 'glower'], CELL = 60, ZOOM = 2.2; let sheet = null;
function zombieSheet() {
  const px = CELL * ZOOM, cv = make(px * 12, px * 8), c = cv.getContext('2d'); sheet = {};
  KINDS.forEach((kind, n) => { for (let look = 0; look < 6; look++) for (let f = 0; f < 4; f++) {
    const i = n * 24 + look * 4 + f, sx = (i % 12) * px, sy = Math.floor(i / 12) * px;
    c.setTransform(ZOOM, 0, 0, ZOOM, sx + px / 2, sy + px / 2); drawZombie(c, kind, look, f);
    sheet[kind + look + f] = { sheet: cv, sx, sy, sw: px, w: CELL, h: CELL };
  } });
}
export function zombieSprite(z) { if (!sheet) zombieSheet(); return sheet[z.kind + z.look + (Math.floor(z.t * (z.kind === 'runner' ? 9 : 5)) & 3)]; }
function drawZombie(c, kind, look, f) {
  const k = kind === 'brute' ? 1.75 : kind === 'runner' ? 0.92 : 1, sw = [0, 1, 0, -1][f];
  c.scale(k, k);
  const skin = kind === 'glower' ? '#7dffb0' : kind === 'brute' ? '#7f9a5a' : kind === 'runner' ? '#b9c26a' : '#93bf86', dark = tone(skin, -0.4), shirt = kind === 'brute' ? '#4c5262' : kind === 'glower' ? '#2f8f74' : SHIRTS[look], hair = HAIR[look];
  oval(c, 1.5, 2.5, 9, 9, 'rgba(18,12,44,.24)');
  oval(c, -3 + sw * 4.5, -3.6, 5, 2.5, '#3c4056'); oval(c, -3 - sw * 4.5, 3.6, 5, 2.5, '#3c4056');
  c.lineCap = 'round'; c.lineWidth = 3.4;
  for (const q of [-1, 1]) { c.strokeStyle = dark; c.beginPath(); c.moveTo(0, q * 6.4); c.lineTo(7, q * 6.6 + sw * 0.5); c.stroke(); c.strokeStyle = skin; c.lineWidth = 2.8; c.beginPath(); c.moveTo(5, q * 6.6); c.lineTo(12 + sw * q * 1.2, q * 4.6); c.stroke(); oval(c, 13 + sw * q * 1.2, q * 4.4, 2, 1.7, skin); }
  oval(c, -0.8, 0, 5.6, 8.4, tone(shirt, -0.35)); oval(c, -1.2, -0.7, 5, 7.6, shirt);
  oval(c, -2.6, 4, 2, 1.5, '#a8323e'); oval(c, -3.6, -3.6, 1.4, 2, '#a8323e');
  if (kind === 'brute') { box(c, -5, -7.5, 5, 15, 1.6, '#333849'); box(c, -4, -1.2, 3, 2.4, 1, '#e4b93c'); }
  oval(c, 2.6, 0.3, 4.9, 4.7, dark); oval(c, 2.4, 0, 4.6, 4.4, skin);
  oval(c, 0.9, 0, 3.9, 4.3, hair); if (look % 2) oval(c, 1.0, 1.1, 2, 1.7, '#f08a90'); else oval(c, 0.4, -1.4, 1.5, 1.2, tone(hair, 0.3));
  oval(c, 5.9, -1.7, 0.8, 0.8, '#2a1a30'); oval(c, 5.9, 1.7, 0.8, 0.8, '#2a1a30');
}

export const PAINTS = ['#d8332f', '#f1efe9', '#a7cf26', '#2f7fd6', '#f0a428', '#3a3f4c', '#e76a9a'];
export function carSprite(t, part) {
  return sprite(`car${part}${t.paint}${t.model}`, 124, 74, 2.4, c => {
    const p = PAINTS[t.paint], van = t.model === 2, L = 52, W = 24;
    if (part === 'body') {
      for (const [x, y] of [[-32, -W], [30, -W], [-32, W], [30, W]]) box(c, x - 9, y - 4, 18, 8, 2.5, '#16151f');
      box(c, -L, -W, L * 2, W * 2, [12, 15, 15, 12], tone(p, -0.42)); box(c, -L + 1.5, -W + 1, L * 2 - 4, W * 2 - 5, [11, 14, 14, 11], p);
      box(c, 26, -17, 18, 31, 8, tone(p, 0.22)); if (!van) box(c, -47, -17, 12, 31, 5, tone(p, 0.12));
      for (const q of [-1, 1]) { box(c, 43, q * 16 - 4.5, 7, 8, 3, '#fff2b8'); box(c, -51, q * 17 - 4, 4, 7, 2, '#ff5a4a'); box(c, 13, q * 26 - 2.5, 6, 5, 2, tone(p, -0.3)); }
      c.fillStyle = tone(p, -0.35); c.fillRect(20, -20, 1.2, 38);
    } else if (van) {
      box(c, -48, -20, 66, 39, 5, tone(p, -0.2)); box(c, -47, -20, 64, 36, 5, tone(p, 0.12)); box(c, 14, -18, 11, 34, 5, '#232a3f'); poly(c, [[16, -16], [23, -12], [23, -2], [16, 2]], '#4d6a8c');
      for (let i = 0; i < 4; i++) box(c, -41 + i * 13, -15, 7, 26, 2, tone(p, -0.02));
    } else {
      box(c, -34, -19, 54, 37, 9, '#1d2235'); poly(c, [[8, -15], [18, -13], [18, 0], [8, 3]], '#44607f'); poly(c, [[-31, -13], [-24, -14], [-24, 2], [-31, 0]], '#33496a');
      box(c, -23, -17, 30, 32, 5, tone(p, -0.12)); box(c, -22, -17, 28, 28, 5, tone(p, 0.16)); if (t.model === 1) { box(c, -52, -20, 6, 39, 2, tone(p, -0.35)); for (const y of [-6, 2]) c.fillStyle = tone(p, -0.5), c.fillRect(-20, y, 24, 4); }
    }
  });
}
export const wreckSprite = () => sprite('wreck', 124, 74, 2, c => {
  for (const [x, y, a] of [[-32, -25, 0.2], [31, -24, -0.3], [-30, 25, 0], [34, 27, 0.6]]) { c.save(); c.translate(x, y); c.rotate(a); box(c, -9, -4, 18, 8, 2, '#121019'); c.restore(); }
  poly(c, [[-50, -18], [-20, -23], [10, -19], [48, -20], [51, 14], [20, 22], [-14, 18], [-47, 21]], '#24232e'); poly(c, [[-42, -12], [-14, -17], [2, -13], [0, 13], [-38, 14]], '#3a3a48');
  for (const [x, y] of [[-32, -10], [-32, 2], [-12, -11], [-12, 2]]) box(c, x, y, 13, 9, 3, '#575868'); box(c, 16, -12, 22, 23, 3, '#15141d'); poly(c, [[20, -8], [33, -6], [31, 6], [22, 7]], '#4a4b59');
});
export const splatSprite = (col, n) => sprite(`s${col}${n}`, 120, 120, 1.1, c => {
  let s = n * 977 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.fillStyle = col;
  for (let i = 0; i < 46; i++) { const a = r() * TAU, d = r() ** 1.4 * 54, q = (1 - d / 62) * 7 * r() + 1.1; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, q * (1.2 + r()), q * 0.75, a, 0, TAU); c.fill(); }
});
export const glowSprite = col => sprite('g' + col, 200, 200, 0.7, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 100); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); });

export function pickupSprite(kind) {
  return sprite('p' + kind, 56, 56, 3, c => {
    const disc = (a, b) => { oval(c, 1.5, 3, 19, 19, 'rgba(18,12,44,.28)'); oval(c, 0, 0, 19, 19, a); oval(c, 0, -1, 16, 15.5, b); };
    if (kind === 'haunch') { oval(c, 2, 4, 17, 11, 'rgba(18,12,44,.25)', 0.5); c.rotate(0.6); box(c, 5, -3.2, 17, 6.4, 3, '#f6ecd8'); oval(c, 22, -3, 3.6, 3.4, '#f6ecd8'); oval(c, 22, 3, 3.6, 3.4, '#f6ecd8'); oval(c, -4, 0, 14.5, 11, '#8e2c2c'); oval(c, -5, -1.4, 12.6, 8.8, '#d9574a'); oval(c, -8, -4, 4.5, 2.6, '#f39a84', -0.3); }
    else if (kind === 'bones') { for (const a of [0.7, -0.6]) { c.save(); c.rotate(a); box(c, -13, -3, 26, 6, 3, '#d9ccb0'); for (const x of [-13, 13]) for (const y of [-3, 3]) oval(c, x, y, 4, 4, '#d9ccb0'); box(c, -12, -3, 24, 4, 2, '#fff8e6'); for (const x of [-13, 13]) oval(c, x, -3.4, 3, 2.8, '#fff8e6'); c.restore(); } }
    else if (kind === 'gene') { oval(c, 0, 0, 25, 25, 'rgba(110,255,180,.16)'); c.rotate(0.45); oval(c, 2, 4, 9, 17, 'rgba(18,12,44,.28)'); box(c, -8, -16, 16, 32, 8, '#dff7f2'); box(c, -6, -8, 12, 22, 6, '#2fe08c'); box(c, -8.5, -18, 17, 7, 2.5, '#3b4a6b'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -4); c.quadraticCurveTo(5, 0, -3, 4); c.quadraticCurveTo(-7, 7, 2, 10); c.stroke(); }
    else if (kind === 'rage') { disc('#7a1522', '#e8313c'); poly(c, [[-9, -6], [-4, 9], [-1, -6]], '#fff'); poly(c, [[1, -6], [4, 9], [9, -6]], '#fff'); }
    else if (kind === 'rush') { disc('#8a5200', '#ffb31a'); poly(c, [[3, -13], [-8, 2], [-1, 2], [-4, 12], [8, -3], [1, -3]], '#fff'); }
    else { disc('#243a5e', '#5b8fd0'); poly(c, [[0, -12], [10, -8], [9, 3], [0, 12], [-9, 3], [-10, -8]], '#fff'); poly(c, [[0, -8], [6, -5.5], [5.5, 2], [0, 7.5]], '#9fc2ee'); }
  });
}
// A torn-off body part, for when a monster goes down.
export function drawChunk(c, p) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(p.s, p.s);
  if (p.shape === 0) { poly(c, [[-1.2, -0.3], [0.2, -0.42], [1.3, -0.12], [1.2, 0.18], [0.1, 0.34], [-1.1, 0.26]], tone(p.col, -0.25)); poly(c, [[-1.2, -0.3], [0.2, -0.42], [1.3, -0.12], [0.1, 0]], tone(p.col, 0.1)); }
  else if (p.shape === 1) { poly(c, [[-0.8, -0.6], [0.3, -0.9], [0.95, 0], [0.3, 0.8], [-0.7, 0.55]], tone(p.col, -0.2)); poly(c, [[-0.8, -0.6], [0.3, -0.9], [0.35, 0], [-0.4, 0.05]], tone(p.col, 0.2)); oval(c, 0.35, 0.1, 0.3, 0.24, '#b3263a'); }
  else { poly(c, [[-0.5, -0.4], [0.6, -0.2], [0.3, 0.55]], tone(p.col, 0.05)); }
  c.restore();
}

/* ---------- A monster that only exists to be looked at (menus, cards) ---------- */
export const dummy = (spec, jaws, color, gear, extra) => ({ spec, jaws, color, gear, x: 0, y: 0, vx: 0, vy: 0, ang: -Math.PI / 2, r: 30, shownR: 30, size: 1, load: 0.4, snapT: 0, lungeT: 0, hurtT: 0, ...extra });
export function portrait(canvas, m, px) {
  const c = canvas.getContext('2d'), k = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.height = px * k;
  c.scale(px * k / 160, px * k / 160); c.translate(80, 88);
  const rig = new Rig(); rig.update(m, 0.016, true); rig.open = 0.55; drawMonster(c, m, rig);
}
export { wrap };
