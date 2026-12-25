// Vector drawing for characters, guns and items. Everything is drawn in world units, facing right.
import { TAU, clamp, lerp } from './util.js';
import { PAINTS, WEAPONS, NADES, POWERS, TEAM_COLORS } from './data.js';

export const INK = '#161b28';
let c = null;                                   // current 2D context
export const using = (ctx) => { c = ctx; return c; };

const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const box = (x, y, w, h, r, fill, line = 2.2) => { rr(x, y, w, h, r); c.fillStyle = fill; if (line) { c.strokeStyle = INK; c.lineWidth = line * 2; c.stroke(); } c.fill(); };
const disc = (x, y, r, fill, line = 2.2) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; if (line) { c.strokeStyle = INK; c.lineWidth = line * 2; c.stroke(); } c.fill(); };
const poly = (pts, fill, line = 2.2) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; if (line) { c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = line * 2; c.stroke(); } c.fill(); };
const limb = (x1, y1, x2, y2, x3, y3, col, w) => {
  c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.strokeStyle = INK; c.lineWidth = w + 4.4; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
};
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = (v) => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
export function mix(a, b, t) {
  const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), m = (s) => Math.round(lerp((p >> s) & 255, (q >> s) & 255, t));
  return `#${((m(16) << 16) | (m(8) << 8) | m(0)).toString(16).padStart(6, '0')}`;
}

// ---------- guns: grip at 0,0, barrel along +x ----------
const STEEL = '#76839a', DARK = '#3a4356', PALE = '#c9d3df';
const GUNS = {
  pip() { box(-3, -5, 21, 8, 2, PALE); box(-3, 1, 7, 9, 2, '#e8743b'); box(13, -4, 8, 5, 1, STEEL); },
  judge() { box(-4, 1, 7, 10, 3, '#8a5636'); box(5, -4, 21, 6, 1.5, PALE); disc(5, 0, 6, STEEL); disc(5, 0, 2, INK, 0); box(23, -6, 3, 3, 0, '#ffcf3f', 1); },
  rattler() { box(-6, -5, 24, 9, 2, '#48b0a0'); box(4, 2, 7, 13, 2, DARK); box(-3, 2, 6, 8, 2, DARK); box(16, -3, 11, 5, 1, STEEL); box(-1, -8, 10, 3, 1, DARK, 1.4); },
  brisk() { box(-14, -4, 13, 7, 2, '#4d7a58'); box(-4, -6, 26, 10, 2, '#6da06b'); box(9, 3, 8, 12, 2, DARK); box(-1, 3, 6, 8, 2, DARK); box(20, -4, 17, 5, 1, STEEL); box(3, -10, 12, 4, 2, DARK, 1.6); },
  doorbell() { box(-15, -3, 15, 8, 3, '#a8643a'); box(-2, -6, 38, 5, 1, PALE); box(-2, -1, 34, 5, 1, STEEL); box(11, 1, 13, 7, 2, '#c9773f'); disc(2, -2, 3, '#ffd166', 1.4); },
  tacker() { box(-12, -4, 12, 8, 2, DARK); box(-4, -7, 28, 11, 3, '#f0b429'); box(-1, 3, 6, 8, 2, DARK); box(22, -5, 13, 3, 1, PALE, 1.5); box(22, 0, 13, 3, 1, PALE, 1.5); disc(9, 8, 6.5, '#c23b3b'); disc(9, 8, 2, INK, 0); },
  longshot() { box(-18, -3, 18, 9, 3, '#5a4a86'); box(-3, -4, 26, 8, 2, '#7a66b0'); box(22, -3, 31, 4, 1, STEEL); box(50, -4.5, 5, 7, 1, DARK, 1.6); box(0, -12, 18, 6, 3, DARK, 1.8); disc(18, -9, 3, '#5ad1ff', 1.3); box(-1, 3, 6, 8, 2, DARK); },
  kettle(f) { box(-14, -7, 26, 15, 5, '#d8564a'); box(-2, 6, 7, 8, 2, DARK); const s = (f && f.spinA) || 0; for (let i = 0; i < 3; i++) box(12, -6 + 4 * (i + Math.sin(s + i * 2.1) * 0.35), 32, 3, 1, i === 1 ? PALE : STEEL, 1.5); box(24, -8, 5, 15, 2, DARK, 1.6); box(-6, -13, 9, 6, 3, '#ffd166', 1.8); },
  postman() { box(-22, -9, 60, 14, 4, '#c0392f'); box(36, -11, 9, 18, 3, '#ffe3b3'); box(-26, -8, 6, 12, 2, DARK); box(0, 4, 7, 9, 2, DARK); box(4, -6, 15, 8, 1, '#fff6e0', 1.2); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -6); c.lineTo(11.5, -1); c.lineTo(19, -6); c.stroke(); },
  skipper() { box(-13, -4, 13, 8, 3, '#6d5a3f'); box(8, -7, 27, 12, 3, '#7c9a4e'); disc(4, -1, 9, '#5f7a3a'); for (let i = 0; i < 5; i++) disc(4 + Math.cos(i * 1.257) * 5, -1 + Math.sin(i * 1.257) * 5, 1.6, INK, 0); box(-2, 5, 6, 8, 2, DARK); },
  toaster() { box(-15, -6, 21, 12, 5, '#e0762f'); box(5, -4, 24, 6, 2, STEEL); box(27, -6, 10, 10, 2, DARK); box(-9, 5, 18, 8, 4, '#ffcf3f'); disc(38, 4, 2.4, '#5ad1ff', 0); },
  ripsaw() { box(-14, -4, 14, 8, 2, DARK); box(-4, -6, 25, 11, 2, '#5b8bb0'); box(-1, 4, 6, 8, 2, DARK); c.save(); c.translate(27, -1); c.rotate(((f0t * 9) % TAU)); saw(10); c.restore(); box(12, -3, 17, 5, 2, '#87b3d4', 1.6); },
  static() { box(-13, -5, 24, 11, 3, '#3f6fd1'); box(-1, 5, 6, 8, 2, DARK); for (let i = 0; i < 3; i++) box(12 + i * 6, -7 + i, 4, 13 - i * 2, 1.5, '#ffd166', 1.4); disc(34, -0.5, 4.5, '#bfe9ff'); },
  needle(f) { box(-15, -4, 16, 9, 2, '#2f3950'); const k = f && f.chargeT ? clamp(f.chargeT / 0.55, 0, 1) : 0; box(-2, -8, 50, 4, 1, PALE); box(-2, 1, 50, 4, 1, PALE); c.fillStyle = mix('#8a2be2', '#ffffff', k); c.fillRect(0, -3.6, 47, 4.2); box(-1, 4, 6, 8, 2, DARK); },
  lullaby() { box(-13, -4, 15, 8, 4, '#b58cff'); disc(9, -1, 9, '#8fe3d9'); disc(7, -3, 3, '#ffffff', 0); box(17, -5, 12, 9, 2, '#b58cff'); poly([[29, -7], [38, -10], [38, 9], [29, 5]], '#d9c8ff'); box(-1, 5, 6, 8, 2, DARK); },
};
let f0t = 0;
function saw(r) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, q = i % 2 ? r : r * 0.74; c.lineTo(Math.cos(a) * q, Math.sin(a + 0.12) * q); } c.closePath(); c.fillStyle = '#dfe8f0'; c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fill(); disc(0, 0, r * 0.28, '#e0762f', 1); }
export function drawGun(ctx, id, f) { using(ctx); f0t = f && f.t ? f.t : performance.now() / 1000; GUNS[id](f); }
export function drawSaw(ctx, r) { using(ctx); saw(r); }

// ---------- helmets: centered on the head, radius about 12 ----------
function eyes(x, y, o, col = '#ffe9a8') {
  const { blink, sad, angry } = o; c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round';
  for (const k of [0, 1]) {
    const ex = x + k * 6.2;
    if (sad) { c.beginPath(); c.moveTo(ex - 1.8, y - 2); c.lineTo(ex + 1.8, y + 2); c.moveTo(ex + 1.8, y - 2); c.lineTo(ex - 1.8, y + 2); c.stroke(); }
    else { rr(ex - 1.6, y - (blink ? 0.6 : 3), 3.2, blink ? 1.2 : 6, 1.6); c.fill(); }
  }
  if (angry && !sad) { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 3, y - 4.6); c.lineTo(x + 3.4, y - 2.4); c.moveTo(x + 9.4, y - 4.6); c.lineTo(x + 3.6, y - 2.4); c.stroke(); }
}
const visor = (o) => { box(-1, -5.5, 14, 11, 5, '#20283a', 1.2); eyes(3.2, 0, o); };
const HATS = {
  dome(p, o) { disc(0, 0, 12.5, p.a); c.fillStyle = shade(p.a, 0.35); c.beginPath(); c.arc(-3, -5, 4.5, 0, TAU); c.fill(); box(-13.5, -2, 4, 7, 2, p.b, 1.4); visor(o); },
  bucket(p, o) { poly([[-11, -12], [11, -12], [13, 9], [-13, 9]], p.a); box(-13, -15, 26, 5, 2, p.b, 1.8); box(0, -4, 13, 7, 2, '#20283a', 1.2); eyes(3.6, -0.5, o); },
  diver(p, o) { disc(0, 0, 13, '#c98b3a'); disc(3.5, 0, 9, '#20283a', 1.6); eyes(1.4, 0, o); c.strokeStyle = '#f0c27a'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(3.5, -9); c.lineTo(3.5, -4.4); c.moveTo(3.5, 4.4); c.lineTo(3.5, 9); c.stroke(); box(-4, -17, 8, 5, 2, p.a, 1.6); disc(-11, 4, 3.4, p.b, 1.4); },
  prop(p, o) { disc(0, 1, 12, p.a); c.fillStyle = p.b; c.beginPath(); c.moveTo(0, 1); c.arc(0, 1, 11.8, -Math.PI, -Math.PI * 0.66); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 1); c.arc(0, 1, 11.8, -Math.PI * 0.33, 0); c.closePath(); c.fill(); visor(o); box(-1.2, -17, 2.4, 6, 1, STEEL, 1.2); const w = Math.cos(o.t * (o.fly ? 34 : 7)) * 12; box(-Math.abs(w), -19, Math.abs(w) * 2 + 1, 3, 1.5, '#ff5a5a', 1.3); },
  mohawk(p, o) { for (let i = 0; i < 6; i++) { const a = -2.75 + i * 0.36; poly([[Math.cos(a - 0.17) * 11, Math.sin(a - 0.17) * 11], [Math.cos(a - 0.12) * 21, Math.sin(a - 0.12) * 20], [Math.cos(a + 0.2) * 11, Math.sin(a + 0.2) * 11]], p.b, 1.6); } disc(0, 0, 12, p.a); visor(o); },
  horns(p, o) { poly([[-9, -7], [-17, -13], [-15, -22], [-8, -16], [-3, -10]], '#f4ead2', 1.8); poly([[7, -9], [15, -13], [16, -22], [8, -18], [2, -11]], '#f4ead2', 1.8); disc(0, 0, 12.3, STEEL); box(-13, -4, 26, 4, 1.5, p.a, 1.5); box(0, 0, 13, 8, 3, '#20283a', 1.2); eyes(3.6, 3.5, o); },
  cone(p, o) { box(-15, 5, 30, 6, 2, '#ff7b2e'); poly([[-10, 6], [-3, -24], [3, -24], [10, 6]], '#ff7b2e'); poly([[-6.7, -8], [-4.8, -16], [4.8, -16], [6.7, -8]], '#fff4e0', 0); box(-3, -4, 13, 8, 3, '#20283a', 1.1); eyes(1, 0, o); },
  tv(p, o) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -11); c.lineTo(-9, -21); c.moveTo(0, -11); c.lineTo(5, -21); c.stroke(); disc(-9, -21, 1.8, p.b, 1); disc(5, -21, 1.8, p.b, 1); box(-14, -12, 28, 23, 4, p.a); box(-9, -8, 20, 15, 4, '#123a3a', 1.2); eyes(-1.5, -0.5, o, '#8dffcf'); c.fillStyle = 'rgba(140,255,210,.13)'; for (let i = 0; i < 4; i++) c.fillRect(-9, -7 + ((i * 4 + o.t * 6) % 14), 20, 1.4); },
  pumpkin(p, o) { box(-2, -17, 4, 7, 1.5, '#5b8b3a', 1.6); for (const x of [-7, 7, 0]) { c.beginPath(); c.ellipse(x * 0.8, 0, 8.5, 12, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 4; if (x) c.stroke(); c.fillStyle = x ? '#ec7d1f' : '#ff9a35'; c.fill(); } const g = '#fff0a0'; if (o.sad) eyes(1, -2, o, g); else { poly([[0, 0], [2.5, -5], [5, 0]], g, 0); poly([[7, 0], [9.5, -5], [12, 0]], g, 0); } poly([[0, 3], [3, 5], [5, 3], [7, 5], [9, 3], [12, 3], [9, 8], [3, 8]], g, 0); },
  bowl(p, o) { box(-9, 7, 18, 5, 2, p.a, 1.8); c.beginPath(); c.arc(0, -2, 13, 0, TAU); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = '#bfeaf5'; c.fill(); c.save(); c.clip(); c.fillStyle = '#5cc3e6'; c.fillRect(-14, -6 + Math.sin(o.t * 3) * 1, 28, 24); c.restore(); const fx = Math.sin(o.t * 1.6) * 3 + 1, fy = Math.sin(o.t * 2.3) * 2 + 1; poly([[fx - 6, fy], [fx - 11, fy - 4], [fx - 11, fy + 4]], '#ff8a2a', 0); c.beginPath(); c.ellipse(fx, fy, 7, 4.8, 0, 0, TAU); c.fillStyle = '#ff9f3a'; c.fill(); disc(fx + 3.4, fy - 1, o.blink ? 0.5 : 1.7, INK, 0); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(0, -2, 9.5, 3.5, 4.4); c.stroke(); },
  crown(p, o) { disc(0, 1, 12, p.a); visor(o); poly([[-12, -6], [-13, -18], [-6, -12], [0, -21], [6, -12], [13, -18], [12, -6]], '#ffcf3f', 1.9); disc(0, -10, 2, '#e0344f', 0); disc(-7, -9, 1.4, '#5ad1ff', 0); disc(7, -9, 1.4, '#5ad1ff', 0); },
};
export function drawHead(ctx, look, o) { using(ctx); (HATS[look.helmet] || HATS.dome)(o.paint || PAINTS[look.paint], o); }

// ---------- body ----------
function pack(s, p) {
  if (s === 'skylark') { poly([[-9, -8], [-27, -15], [-23, 1], [-10, 4]], p.b, 1.8); }
  const w = s === 'skylark' ? 11 : 9.5;
  box(-19, -11, w, 20, 4, { mender: '#ffffff', haze: '#2c3448', blastcoat: '#6b5a44', bulwark: '#5d6a80' }[s] || '#8b96a8'); if (s === 'mender') { c.fillStyle = '#e0344f'; c.fillRect(-16, -7, 3.4, 11); c.fillRect(-19, -3.4, 9.4, 3.6); } else box(-19, -5, w, 5, 0, p.b, 0); box(-18, 8, w - 2, 5, 1.5, DARK, 1.8);
  if (s === 'magpie') { box(-23, -18, 16, 9, 4, '#a86c42', 1.8); box(-22, 9, 12, 9, 3, '#a86c42', 1.8); }
}
function torso(s, p) {
  if (s === 'haze') poly([[-9, -10], [9, -10], [11, 10], [4, 17], [-3, 12], [-10, 18], [-14, 8]], shade(p.a, -0.25));
  else if (s === 'blastcoat') poly([[-10, -9], [10, -9], [13, 16], [-13, 16]], p.a);
  else box(-10, -10, 20, 22, 7, p.a);
  c.fillStyle = shade(p.a, 0.22); rr(-6, -7, 9, 5, 2.5); c.fill();
  if (s === 'bulwark') { box(-11, -9, 23, 13, 4, STEEL, 1.8); box(-3, -6, 12, 7, 2, p.b, 0); }
  if (s === 'mender') { c.fillStyle = '#fff'; rr(-4, -5, 11, 11, 2.5); c.fill(); c.fillStyle = '#e0344f'; c.fillRect(0, -3.6, 3, 8.2); c.fillRect(-2.6, -1, 8.2, 3); }
  if (s === 'blastcoat') { c.strokeStyle = shade(p.a, -0.35); c.lineWidth = 1.8; c.beginPath(); for (const y of [-3, 3, 9]) { c.moveTo(-10, y); c.lineTo(11, y); } c.stroke(); }
  if (s !== 'haze') { c.fillStyle = p.b; c.fillRect(-9.5, 7, 19, 3.4); }
  if (s === 'magpie') { c.strokeStyle = '#8a5a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -8); c.lineTo(9, 7); c.stroke(); }
}
const knee = (x1, y1, x2, y2, l, bend) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * bend; return [mx + (dy / d) * h, my - (dx / d) * h]; };
const boot = (x, y, a, col) => { c.save(); c.translate(x, y); c.rotate(a); box(-5, -4.5, 12, 7, 2.6, col, 2); c.restore(); };

export function paintOf(f, teams) { const p = PAINTS[f.look.paint] || PAINTS.signal; return teams ? { a: mix(TEAM_COLORS[f.team], p.a, 0.12), b: p.b } : p; }

export function drawFighter(ctx, f, t, o = {}) {
  using(ctx);
  const s = f.suit, p = o.paint || PAINTS[f.look.paint] || PAINTS.signal, F = f.face, vx = f.vx * F, w = f.slots ? WEAPONS[f.slots[f.cur].id] : null;
  const ground = f.onGround, run = ground ? Math.min(1, Math.abs(vx) / 150) : 0, ph = f.walk * Math.PI * (vx < 0 ? -1 : 1);
  const land = f.landT < 0.22 ? Math.sin((f.landT / 0.22) * Math.PI) * 4 : 0, crouch = f.crouch ? 9 : 0;
  c.save(); c.translate(f.x, f.y); c.scale(f.scale * F, f.scale);
  const lean = ground ? clamp(vx / 2600, -0.1, 0.14) : clamp(vx / 1100, -0.32, 0.34);
  const bob = ground ? Math.abs(Math.sin(ph)) * 1.8 * run + Math.sin(t * 2.4 + f.id) * 0.5 : Math.sin(t * 4 + f.id) * 0.8;
  const hy = 9 + land + crouch * 0.7 - bob * 0.5, dark = shade(p.a, -0.32);
  const feet = [0, 1].map((k) => {
    if (ground) { const a = ph + k * Math.PI; return [Math.sin(a) * 12 * run + (k ? -4 : 4) * (1 - run), 24 - Math.max(0, Math.cos(a)) * 8 * run, run ? -Math.max(0, Math.cos(a)) * 0.35 - (Math.sin(a) < 0 ? 0.25 * run : 0) : 0]; }
    const kick = Math.sin(t * 5 + k * 2 + f.id) * 1.6; return [-vx * 0.022 + (k ? -5 : 3) + kick * 0.6, 24 + clamp(-f.vy * 0.006, -5, 2) - k * 3 + kick, 0.35 + clamp(vx * 0.0012, -0.3, 0.5)];
  });
  const leg = (k, col) => { const [x, y, a] = feet[k], hx = k ? -3.5 : 3; const [kx, ky] = knee(hx, hy, x, y - 2, 10, 0.9); limb(hx, hy, kx, ky, x, y - 3, col, 6); boot(x, y, a, k ? '#39435a' : '#4a566f'); };
  // aiming, in mirrored space
  const la = F > 0 ? f.aim : Math.PI - f.aim, ca = Math.cos(la), sa = Math.sin(la), sy = f.crouch ? 6 : -4, rec = (f.recoil || 0) * (w ? Math.min(9, 2 + w.shake * 1.7) : 0);
  const punching = f.meleeT > 0.12 ? Math.sin(clamp((0.46 - f.meleeT) / 0.34, 0, 1) * Math.PI) : 0, throwing = f.throwT ? clamp(1 - (o.now - f.throwT) / 0.28, 0, 1) : 0;
  const rl = f.reloadT > 0 ? Math.sin((1 - f.reloadT / f.reloadFull) * Math.PI) : 0, swap = f.swapT > 0 ? f.swapT / 0.22 : 0;
  const ga = la + rl * 0.55 + swap * 0.9 - (f.recoil || 0) * 0.06 * (w ? w.shake * 0.5 : 1);
  const gx = 1.5 + Math.cos(ga) * (9 - rec), gy = sy + 1 + Math.sin(ga) * (9 - rec) + bob * -0.3 + swap * 6;
  const gun = (dx, dy) => { c.save(); c.translate(gx + dx, gy + dy); c.rotate(ga); GUNS[w.id](f); c.restore(); };
  c.save(); c.translate(0, hy); c.rotate(lean); c.translate(0, -hy);
  const slot = f.slots && f.slots[f.cur], ty = land * 0.7 + crouch - bob * 0.6;
  if (w && slot.dual) { f0t = t; gun(5, -4); limb(3, sy + 1, gx + 3, gy + 3, gx + 5, gy, dark, 5); }
  c.save(); c.translate(0, ty); pack(s, p); c.restore();
  leg(1, dark);
  c.save(); c.translate(0, ty); torso(s, p); c.restore();
  leg(0, shade(p.a, -0.14));
  c.save(); c.translate(1.5, -16 + ty + crouch * 0.2); c.rotate(clamp(sa * 0.5, -0.45, 0.45));
  const hurt = f.hurtT < 0.3; drawHead(ctx, f.look, { paint: p, t: t + f.id, fly: f.jetting, blink: (t * 0.31 + f.id * 0.37) % 1 < 0.04, sad: hurt || o.sad, angry: f.in && f.in.fire }); c.restore();
  using(ctx); f0t = t;
  if (s === 'bulwark') { box(-15, -15 + ty, 15, 11, 5, STEEL, 2); box(-11, -12 + ty, 7, 4, 2, p.b, 0); }
  if (s === 'blastcoat') box(-11, -10 + ty, 21, 5, 2.5, p.b, 1.8);
  if (s === 'haze') poly([[-11, -8 + ty], [-13, -22 + ty], [-5, -31 + ty], [1, -28 + ty], [-5, -18 + ty], [-3, -7 + ty]], shade(p.a, -0.3), 2);
  if (w && !punching) gun(0, 0); else if (w) { c.save(); c.translate(-6, sy + 8); c.rotate(0.9); GUNS[w.id](f); c.restore(); }
  // front arm: holds the gun, throws or punches
  const hand = punching ? [2 + ca * (12 + 22 * punching), sy + sa * (12 + 22 * punching)] : throwing ? [2 + Math.cos(la - throwing * 1.6) * 17, sy + Math.sin(la - throwing * 1.6) * 17] : [gx + Math.cos(ga) * 1 - Math.sin(ga) * 4, gy + Math.sin(ga) * 1 + Math.cos(ga) * 4 + rl * 6];
  const [ex, ey] = knee(-1, sy + 1, hand[0], hand[1], 9.5, -0.9);
  limb(-1, sy + 1, ex, ey, hand[0], hand[1], p.a, 5.4); disc(hand[0], hand[1], punching ? 5.6 : 3.8, p.b, 1.8);
  if (f.hidden < 0.5 && f.shield > 0) { c.globalAlpha *= 0.5 + Math.sin(t * 6) * 0.12; c.strokeStyle = '#7fe3ff'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, -1, 27, 36, 0, 0, TAU); c.stroke(); c.globalAlpha *= 0.3; c.fillStyle = '#7fe3ff'; c.fill(); }
  c.restore(); c.restore();
}
// Where the jet flame leaves the pack, in world units.
export const nozzle = (f) => { const l = f.onGround ? 0 : clamp((f.vx * f.face) / 1100, -0.32, 0.34); return [f.x + f.face * (-14 - l * 10) * f.scale, f.y + (14 - l * 14) * f.scale]; };

export function drawRagdoll(ctx, r, t) {
  using(ctx); const p = r.paint, q = r.p, F = r.face;
  c.save(); c.globalAlpha *= clamp((r.life) / 0.6, 0, 1);
  const L = (a, b, d, col, w) => limb(q[a].x, q[a].y, q[b].x, q[b].y, q[d].x, q[d].y, col, w), dark = shade(p.a, -0.32);
  L('chest', 'chest', 'hb', dark, 5.4); L('hip', 'hip', 'fb', dark, 6);
  const a = Math.atan2(q.hip.y - q.chest.y, q.hip.x - q.chest.x) - Math.PI / 2;
  c.save(); c.translate((q.hip.x + q.chest.x) / 2, (q.hip.y + q.chest.y) / 2); c.rotate(a); c.scale(F * r.scale, r.scale); pack(r.suit, p); torso(r.suit, p); c.restore();
  L('hip', 'hip', 'ff', shade(p.a, -0.14), 6); for (const k of ['fb', 'ff']) disc(q[k].x, q[k].y, 5, '#4a566f', 2);
  const ha = Math.atan2(q.chest.y - q.head.y, q.chest.x - q.head.x) - Math.PI / 2;
  c.save(); c.translate(q.head.x, q.head.y); c.rotate(r.loose ? r.spin : ha); c.scale(F * r.scale, r.scale); drawHead(ctx, r.look, { paint: p, t, sad: true }); c.restore();
  using(ctx); L('chest', 'chest', 'hf', p.a, 5.4); disc(q.hf.x, q.hf.y, 3.8, p.b, 1.8);
  c.restore();
}

// ---------- grenades, drums, items ----------
export function drawNade(ctx, type, t = 0, live) {
  using(ctx); const n = NADES[type], col = n.color, blink = live && Math.sin(t * 24) > 0;
  switch (type) {
    case 'frag': disc(0, 1, 6.5, col); box(-2.5, -8, 5, 4, 1, DARK, 1.4); c.strokeStyle = shade(col, -0.3); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 1); c.lineTo(6, 1); c.moveTo(0, -5); c.lineTo(0, 7); c.stroke(); break;
    case 'stick': for (let i = 0; i < 6; i++) disc(Math.cos(i * 1.05) * 7, Math.sin(i * 1.05) * 7, 1.8, '#fff', 1); disc(0, 0, 6, blink ? '#fff' : col); break;
    case 'fire': box(-5, -3, 10, 11, 3, col); box(-2, -8, 4, 5, 1, '#fff1c9', 1.4); poly([[-2, -8], [0, -14 - Math.sin(t * 20) * 2], [2, -8]], '#ffd166', 0); break;
    case 'gas': box(-5.5, -7, 11, 14, 4, col); c.fillStyle = INK; c.fillRect(-5, -1, 10, 2.4); box(-2, -10, 4, 3, 1, DARK, 1.3); break;
    case 'mine': box(-10, -3, 20, 7, 3, '#4a5160'); disc(0, -3, 3, blink ? '#fff' : col, 1.4); break;
    case 'pulse': disc(0, 0, 7, col); c.strokeStyle = blink ? '#fff' : '#efe3ff'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 10, 3.4, t * 3, 0, TAU); c.stroke(); break;
  }
}
export function drawDrum(ctx, d) {
  using(ctx); c.save(); c.translate(d.x, d.y); c.rotate(d.rot); box(-15, -17, 30, 34, 4, d.hp < 18 ? '#ff7a3c' : '#e2503a'); box(-16.5, -8, 33, 3.6, 1, '#ff8a6a', 1.2); box(-16.5, 5, 33, 3.6, 1, '#ff8a6a', 1.2);
  poly([[0, -5], [4, 3], [-4, 3]], '#ffd166', 1); c.restore();
}
export function drawItem(ctx, it, t) {
  using(ctx); const y = it.y + Math.sin(t * 2.6 + it.id) * 3 - 2; c.save(); c.translate(it.x, y);
  if (it.kind === 'weapon') { c.rotate(-0.12); const w = WEAPONS[it.item]; c.translate(-w.len * 0.36, 2); f0t = t; GUNS[it.item](null); }
  else if (it.kind === 'health') { box(-13, -10, 26, 20, 5, '#f7f2e6'); c.fillStyle = '#e0344f'; c.fillRect(-2.6, -6.5, 5.2, 13); c.fillRect(-6.5, -2.6, 13, 5.2); }
  else if (it.kind === 'nade') { box(-14, -5, 28, 15, 3, '#6d7d4c'); box(-14, -9, 28, 5, 2, '#87985e'); c.save(); c.translate(0, -12); c.scale(0.8, 0.8); drawNade(ctx, 'frag'); c.restore(); }
  else { const p = POWERS[it.item]; c.rotate(Math.sin(t * 1.5) * 0.12); disc(0, 0, 16, p.color, 2.6); disc(0, 0, 12, shade(p.color, -0.45), 0); powerIcon(ctx, it.item, 8); }
  c.restore();
}
export function powerIcon(ctx, id, r) {
  using(ctx); c.save(); c.scale(r / 8, r / 8); const w = '#fff';
  if (id === 'shield') poly([[0, -8], [7, -5], [6, 3], [0, 8], [-6, 3], [-7, -5]], w, 0);
  if (id === 'power') poly([[1, -9], [6, -1], [2, -1], [4, 8], [-6, 0], [-1, 0], [-3, -8]], w, 0);
  if (id === 'tank') { rr(-5, -7, 8, 15, 2); c.fillStyle = w; c.fill(); c.strokeStyle = w; c.lineWidth = 2; c.beginPath(); c.moveTo(3, -4); c.lineTo(7, -2); c.lineTo(7, 5); c.stroke(); }
  if (id === 'ghost') { c.beginPath(); c.arc(0, -1, 6.5, Math.PI, 0); c.lineTo(6.5, 8); c.lineTo(3, 5); c.lineTo(0, 8); c.lineTo(-3, 5); c.lineTo(-6.5, 8); c.closePath(); c.fillStyle = w; c.fill(); disc(-2.4, -1, 1.4, INK, 0); disc(2.8, -1, 1.4, INK, 0); }
  c.restore();
}
export function drawFlag(ctx, x, y, col, t, held) {
  using(ctx); c.save(); c.translate(x, y); if (held) c.translate(-9 * held, -6); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -58); c.stroke(); c.strokeStyle = '#e8dfc8'; c.lineWidth = 2.6; c.stroke();
  c.beginPath(); c.moveTo(0, -56); const n = 8, dir = held ? -held : 1; for (let i = 1; i <= n; i++) c.lineTo(dir * i * 4.6, -56 + Math.sin(t * 6 - i * 0.7) * i * 0.45); for (let i = n; i >= 0; i--) c.lineTo(dir * i * 4.6, -34 + Math.sin(t * 6 - i * 0.7) * i * 0.45); c.closePath(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(dir * 17, -45 + Math.sin(t * 6 - 2.5) * 1.6, 5, 0, TAU); c.fill(); c.restore();
}
