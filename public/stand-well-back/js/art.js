// Everything printed: the playfield, the raised plates, labels, and the town on the far shore.
// Drawn like an old firework box: few flat inks, heavy outlines, big slab letters.
import * as T from './table.js';
import { STARS } from './shells.js';

export const PALETTES = {
  harbour: { ink: '#16214d', paper: '#fbe6b4', ray: '#f7c65f', body: '#d9402c', deep: '#1f3a86', accent: '#59b7b3', wood: '#c93a28', sky: ['#0a1030', '#1b2a66', '#c9685a'], water: '#0b1a3e', glow: '#ff9d5c', window: '#ffc873' },
  winter: { ink: '#15325a', paper: '#eef4ee', ray: '#a9d6e6', body: '#cf3b46', deep: '#235d92', accent: '#7fc4d8', wood: '#2f6f8f', sky: ['#081a33', '#1a4468', '#8fb9c9'], water: '#0d2a44', glow: '#a6e0f0', window: '#ffd28a' },
  carnival: { ink: '#371247', paper: '#ffe2a6', ray: '#ff9f45', body: '#e0325f', deep: '#6a2491', accent: '#22b7a5', wood: '#7a2a9c', sky: ['#170a2e', '#4a1c63', '#ef6a5b'], water: '#1c0f3a', glow: '#ff6f8f', window: '#ffd45f' },
  palace: { ink: '#0f3436', paper: '#f7ecc9', ray: '#dcc06a', body: '#b3322f', deep: '#15605c', accent: '#d9a441', wood: '#1d6a5a', sky: ['#04181e', '#0f3f48', '#c79a5a'], water: '#07272d', glow: '#ffd98a', window: '#ffe6a3' },
};

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const SLAB = '"Alfa Slab One", Georgia, serif', SANS = 'Archivo, Arial, sans-serif';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// Playfield canvases cover x -0.4..22, y -1..40.6, in table inches.
export const SHEET = { x: -0.4, y: -1, w: 22.4, h: 41.6 };
function sheet(ppi) {
  const c = canvas(Math.round(SHEET.w * ppi), Math.round(SHEET.h * ppi)), g = c.getContext('2d');
  g.setTransform(ppi, 0, 0, -ppi, -SHEET.x * ppi, (SHEET.y + SHEET.h) * ppi);
  g.lineJoin = g.lineCap = 'round';
  return { c, g };
}
const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
const disc = (g, x, y, r, fill, stroke, lw = 0.1) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
function starPath(g, x, y, r, n = 5, inner = 0.45, rot = Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, q = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function text(g, s, x, y, size, fill, { font = SLAB, rot = 0, outline, lw = 0.16, space = 0, weight = 400, align = 'center' } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(0.02, -0.02);
  g.font = `${weight} ${size * 50}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.letterSpacing = `${space * 50}px`;
  if (outline) { g.strokeStyle = outline; g.lineWidth = lw * 100; g.lineJoin = 'round'; g.strokeText(s, 0, 0); }
  g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
}
// Letters along a circle. Angles in degrees, reading left to right over the top.
function arcText(g, s, cx, cy, r, mid, size, fill, opt = {}) {
  g.save(); g.font = `400 ${size * 50}px ${opt.font || SLAB}`;
  const w = [...s].map((ch) => g.measureText(ch).width / 50 + (opt.space || 0)), total = w.reduce((a, b) => a + b, 0); g.restore();
  let a = mid * DEG + total / 2 / r;
  [...s].forEach((ch, i) => { const m = a - w[i] / 2 / r; text(g, ch, cx + Math.cos(m) * r, cy + Math.sin(m) * r, size, fill, { ...opt, rot: m - Math.PI / 2 }); a -= w[i] / r; });
}

export function playfield(P, ppi) {
  const { c, g } = sheet(ppi), rand = seeded(77);
  g.fillStyle = P.paper; g.fillRect(-1, -2, 24, 44);
  // One huge burst with the mortar at its heart
  const N = 34, cx = 10, cy = 23.4;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU, b = ((i + 1) / N) * TAU; g.fillStyle = i % 2 ? P.ray : P.paper; poly(g, [[cx, cy], [cx + 50 * Math.cos(a), cy + 50 * Math.sin(a)], [cx + 50 * Math.cos(b), cy + 50 * Math.sin(b)]]); g.fill(); }
  // Drips of stars along the rays
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * TAU; for (let r = 5.4; r < 12; r += 1.5) { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (y < 21 && y > 11) disc(g, x, y, 0.09 + r * 0.008, i % 2 ? P.paper : P.body); } }

  // Upper deck: night over the bumpers
  g.save(); g.beginPath(); g.arc(T.ARCH.x, T.ARCH.y, 11.2, 0, Math.PI); g.lineTo(-0.4, 28.7); g.lineTo(2.2, 28.7); g.lineTo(7.35, 25.8); g.lineTo(12.65, 25.8); g.lineTo(17.8, 28.7); g.lineTo(22, 28.7); g.closePath(); g.clip();
  g.fillStyle = P.deep; g.fillRect(-1, 24, 24, 18);
  for (const b of T.bumpers) { const col = [P.body, P.accent, P.ray][b.id]; for (let k = 0; k < 28; k++) { const a = (k / 28) * TAU, r1 = k % 2 ? 3.1 : 2.55; g.strokeStyle = col; g.lineWidth = 0.17; g.beginPath(); g.moveTo(b.x + Math.cos(a) * 1.5, b.y + Math.sin(a) * 1.5); g.lineTo(b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1); g.stroke(); disc(g, b.x + Math.cos(a) * (r1 + 0.28), b.y + Math.sin(a) * (r1 + 0.28), 0.12, k % 2 ? P.paper : col); } }
  for (let i = 0; i < 90; i++) { const x = rand() * 21, y = 26 + rand() * 13; if (T.bumpers.some((b) => Math.hypot(b.x - x, b.y - y) < 3.6)) continue; g.fillStyle = P.paper; g.globalAlpha = 0.8; starPath(g, x, y, 0.07 + rand() * 0.14, 4, 0.3); g.fill(); g.globalAlpha = 1; }
  g.restore();
  // Top lanes
  for (let i = 0; i < 3; i++) { const x = 8.4 + i * 2.4; g.fillStyle = P.ink; g.beginPath(); g.roundRect(x - 0.85, 33.3, 1.7, 2.5, 0.35); g.fill(); }

  // Lanes in the colour they pack
  const lane = (x0, x1, y0, y1, col, name, dir) => {
    g.fillStyle = col; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = 'rgba(255,255,255,.38)'; const m = (x0 + x1) / 2, h = (x1 - x0) / 2;
    for (let y = y0 + 0.4; y < y1 - 1; y += 1.5) { poly(g, [[m - h, y], [m, y + 0.8], [m + h, y], [m + h, y + 0.6], [m, y + 1.4], [m - h, y + 0.6]]); g.fill(); }
    text(g, name, m, (y0 + y1) / 2 + 0.6, 0.72, P.ink, { rot: dir, space: 0.08, outline: P.paper, lw: 0.2 });
  };
  lane(0, 2.2, 22.4, 31.5, STARS.gold.hex, 'IRON GOLD', Math.PI / 2);
  lane(17.8, 20, 22.4, 31.5, STARS.green.hex, 'BARIUM GREEN', -Math.PI / 2);

  // Splashes under the two banks
  const splash = (x, y, r, col, seed) => { const q = seeded(seed); g.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, k = i % 2 ? r * (0.62 + q() * 0.1) : r * (0.92 + q() * 0.25); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = P.ink; g.lineWidth = 0.14; g.stroke(); };
  g.save(); g.beginPath(); g.rect(0, 14, 20, 10.6); g.clip();
  splash(3.95, 22.6, 2.75, STARS.red.hex, 5); splash(16.05, 22.6, 2.75, STARS.blue.hex, 9); g.restore();
  text(g, 'Sr', 3.55, 21.5, 1.3, P.paper, { outline: P.ink, lw: 0.24, rot: 0.42 }); text(g, 'Cu', 16.45, 21.5, 1.3, P.paper, { outline: P.ink, lw: 0.24, rot: -0.42 });

  // Ramp mouths and mortar mouth
  for (const x of [6.3, 13.7]) { g.fillStyle = P.accent; g.fillRect(x - 0.95, 21.2, 1.9, 4.6); g.strokeStyle = P.ink; g.lineWidth = 0.1; g.strokeRect(x - 0.95, 21.2, 1.9, 4.6); }
  text(g, 'WILLOW', 6.3, 18.05, 0.62, P.ink, { space: 0.03 }); text(g, 'RING', 13.7, 18.05, 0.62, P.ink, { space: 0.03 });
  disc(g, 10, 23.3, 1.35, P.ink); g.fillStyle = P.ink; g.fillRect(9, 21.4, 2, 2);
  text(g, 'LAUNCH', 10, 17.35, 0.8, P.body, { outline: P.paper, lw: 0.22, space: 0.05 });

  // Smoke rolling in at the bottom, then the crowd with their backs to us
  const puff = (list, col, line) => { for (const [x, y, r] of list) disc(g, x, y, r + 0.12, line); for (const [x, y, r] of list) disc(g, x, y, r, col); };
  const smoke = []; for (let i = 0; i <= 15; i++) smoke.push([i * 1.42 - 0.4, 9.4 + Math.sin(i * 1.7) * 0.7 + Math.abs(i - 7) * 0.32, 1.7 + (i % 3) * 0.3]);
  const smokeCol = mixHex(P.deep, P.accent, 0.22); puff(smoke, smokeCol, P.ink); g.fillStyle = smokeCol; g.fillRect(-1, -2, 24, 12.4);
  const row = (y, s, col, seed) => { const q = seeded(seed); for (let x = -0.6; x < 21; x += s * 1.15) { const h = y + (q() - 0.5) * 0.5 + Math.abs(x - 10) * 0.05, k = s * (0.85 + q() * 0.3), hat = q(); g.fillStyle = col; disc(g, x, h, k * 0.36, col); g.beginPath(); g.ellipse(x, h - k * 0.98, k * 0.62, k * 0.7, 0, 0, TAU); g.fill(); g.fillRect(x - k * 0.62, h - 4, k * 1.24, 4 - k * 0.9); if (hat < 0.22) { g.fillRect(x - k * 0.5, h + k * 0.12, k, k * 0.12); g.fillRect(x - k * 0.3, h + k * 0.15, k * 0.6, k * 0.42); } else if (hat < 0.36) disc(g, x, h + k * 0.4, k * 0.16, col); else if (hat > 0.86) { g.lineWidth = k * 0.17; g.strokeStyle = col; g.beginPath(); g.moveTo(x + k * 0.4, h - k * 0.7); g.lineTo(x + k * 0.72, h + k * 0.75); g.stroke(); } } };
  row(8.9, 1.35, mixHex(P.deep, P.ink, 0.35), 31); row(7.4, 1.75, P.ink, 12);
  g.fillStyle = P.ink; g.fillRect(-1, -2, 24, 7.2);

  // The shell in the middle: five sockets that light as it fills
  disc(g, 10, 13.6, 3.05, P.ink); disc(g, 10, 13.6, 2.85, P.body); disc(g, 10, 13.6, 2.6, P.paper, P.ink, 0.1); disc(g, 10, 13.6, 0.98, P.body, P.ink, 0.1);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; disc(g, 10 + Math.cos(a) * 2.725, 13.6 + Math.sin(a) * 2.725, 0.06, P.ray); }
  g.fillStyle = P.ray; starPath(g, 10, 13.6, 0.75); g.fill();
  g.fillStyle = P.ink; g.beginPath(); g.moveTo(9.75, 16.5); g.quadraticCurveTo(10.1, 17, 9.8, 16.95); g.stroke();

  // Sockets for every lamp, so an unlit one still looks like part of the print
  for (const l of LAMPS) { if (l.arrow) { arrow(g, l, l.r + 0.13); g.fillStyle = P.ink; g.fill(); } else disc(g, l.x, l.y, l.r + 0.1, P.ink); }

  // Outlanes and inlanes
  for (const s of [0, 1]) { const f = s ? (x) => 20 - x : (x) => x; text(g, s ? 'BANG' : 'GONE', f(0.75), 13.4, 0.5, P.paper, { rot: s ? -Math.PI / 2 : Math.PI / 2, outline: P.ink, lw: 0.18 }); }
  // Plunger lane: three bands, one for each top lane
  g.fillStyle = P.ink; g.fillRect(20, -2, 2.4, 33);
  // Border lines
  g.strokeStyle = P.ink; g.lineWidth = 0.18; g.strokeRect(0.02, -3, 20, 50);
  // Paper grain
  g.save(); for (let i = 0; i < 2600; i++) { g.fillStyle = rand() < 0.5 ? 'rgba(80,40,0,.05)' : 'rgba(255,255,255,.06)'; g.fillRect(rand() * 22, rand() * 41 - 1, 0.03 + rand() * 0.14, 0.03 + rand() * 0.1); } g.restore();
  return c;
}

// Lamps set into the table. `c` is a star colour or a hex; the renderer lights them by id.
const mirror = (l, id, c) => ({ ...l, id, c, x: 20 - l.x, a: Math.PI - l.a });
const redArrow = { id: 'red', x: 4.1, y: 18.7, r: 0.6, arrow: true, a: 1.75, c: 'red' }, goldArrow = { id: 'gold', x: 1.25, y: 21.55, r: 0.45, arrow: true, a: 1.65, c: 'gold' }, rampArrow = { id: 'rampL', x: 6.3, y: 19.6, r: 0.62, arrow: true, a: Math.PI / 2, c: '#ffd9a0' };
export const LAMPS = [
  ...[0, 1, 2, 3, 4].map((i) => ({ id: 'slot' + i, x: 10 + Math.cos((90 - i * 72) * DEG) * 1.78, y: 13.6 + Math.sin((90 - i * 72) * DEG) * 1.78, r: 0.56, c: 'white' })),
  redArrow, mirror(redArrow, 'blue', 'blue'), goldArrow, mirror(goldArrow, 'green', 'green'), rampArrow, mirror(rampArrow, 'rampR', '#ffd9a0'),
  { id: 'mortar', x: 10, y: 19.4, r: 0.85, arrow: true, a: Math.PI / 2, c: '#ff7a3c' },
  ...[0, 1, 2].map((i) => ({ id: 'top' + i, x: 8.4 + i * 2.4, y: 34.5, r: 0.5, c: 'white' })),
  { id: 'inL', x: 2.45, y: 11.4, r: 0.42, c: 'gold' }, { id: 'inR', x: 17.55, y: 11.4, r: 0.42, c: 'green' },
  { id: 'save', x: 10, y: 7.3, r: 0.6, c: '#59d0ff' },
];
export function arrowPoints(r) { return [[r * 1.25, 0], [r * 0.1, r * 1.0], [r * 0.1, r * 0.45], [-r * 1.15, r * 0.45], [-r * 1.15, -r * 0.45], [r * 0.1, -r * 0.45], [r * 0.1, -r * 1.0]]; }
function arrow(g, l, r) { const c = Math.cos(l.a), s = Math.sin(l.a); poly(g, arrowPoints(r).map(([x, y]) => [l.x + x * c - y * s, l.y + x * s + y * c])); }

// The raised plates (slingshot tops, blocks, corners, apron) share one sheet in the same coordinates.
export function plates(P, ppi) {
  const { c, g } = sheet(ppi);
  g.fillStyle = P.body; g.fillRect(-1, -2, 24, 44);
  // Corners outside the arch
  g.fillStyle = P.body; g.fillRect(-1, 29, 24, 13);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; g.fillStyle = i % 2 ? P.body : mixHex(P.body, P.ink, 0.22); poly(g, [[T.ARCH.x, 29.2], [T.ARCH.x + 40 * Math.cos(a), 29.2 + 40 * Math.sin(a)], [T.ARCH.x + 40 * Math.cos(a + TAU / 60), 29.2 + 40 * Math.sin(a + TAU / 60)]]); g.fill(); }
  g.strokeStyle = P.ray; g.lineWidth = 0.16; g.beginPath(); g.arc(T.ARCH.x, T.ARCH.y, 11.15, 0, Math.PI); g.stroke();
  for (const s of [-1, 1]) { const x = T.ARCH.x + s * 9.35; g.fillStyle = P.ray; starPath(g, x, 38.75, 1.05, 8, 0.55); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 0.1; g.stroke(); disc(g, x, 38.75, 0.42, P.ink); }
  // Blocks behind the banks: a rocket on each
  for (const s of [0, 1]) {
    const f = s ? (x) => 20 - x : (x) => x, col = s ? STARS.blue.hex : STARS.red.hex;
    g.fillStyle = P.ink; g.fillRect(f(s ? 7.4 : 2), 21, 5.4, 8); g.save(); g.translate(f(3.75), 26); g.rotate(s ? 0.35 : -0.35);
    g.fillStyle = P.ray; g.fillRect(-0.06, -2.4, 0.12, 2); g.fillStyle = col; g.fillRect(-0.42, -0.8, 0.84, 1.7); g.fillStyle = P.paper; g.fillRect(-0.42, -0.25, 0.84, 0.5); g.fillStyle = P.ray; poly(g, [[-0.6, 0.9], [0, 1.9], [0.6, 0.9]]); g.fill(); g.restore();
    for (const [x, y] of [[2.7, 24.4], [4.8, 25.6], [2.8, 27.6]]) { g.fillStyle = P.paper; starPath(g, f(x), y, 0.2, 4, 0.3); g.fill(); }
  }
  // Slingshot tops
  for (const s of [0, 1]) {
    const f = s ? (x) => 20 - x : (x) => x;
    g.fillStyle = P.ink; g.fillRect(f(s ? 6.7 : 3), 8, 3.7, 6); g.fillStyle = P.ray; starPath(g, f(4.15), 10.9, 0.78, 12, 0.5); g.fill(); g.fillStyle = P.body; starPath(g, f(4.15), 10.9, 0.42); g.fill();
    for (const [x, y, r] of [[3.65, 12.4, 0.16], [5.1, 9.65, 0.18], [3.75, 9.9, 0.12]]) disc(g, f(x), y, r, P.paper);
  }
  // Apron: the label on the box
  g.fillStyle = P.paper; g.fillRect(-1, -2, 21.1, 6); g.strokeStyle = P.body; g.lineWidth = 0.22; g.strokeRect(2.6, -0.55, 14.8, 2.55);
  text(g, 'STAND WELL BACK', 10, 1.02, 1.24, P.body, { outline: P.paper, lw: 0.1, space: 0.02 });
  text(g, 'LIGHT THE BLUE TOUCHPAPER AND KEEP YOUR EYE ON THE BALL', 10, -0.05, 0.37, P.ink, { font: SANS, weight: 700, space: 0.04 });
  return c;
}

// Wrap-around paper for tubes: diagonal stripes with a name on it.
export function tubeLabel(P, name, a, b) {
  const c = canvas(512, 128), g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 512, 128); g.fillStyle = b;
  for (let x = -128; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 32, 128); g.lineTo(x + 160, 0); g.lineTo(x + 128, 0); g.fill(); }
  g.fillStyle = P.ink; g.fillRect(0, 0, 512, 9); g.fillRect(0, 119, 512, 9);
  if (name) for (const x of [0, 256, 512]) { g.fillStyle = P.paper; g.beginPath(); g.ellipse(x, 64, 84, 40, 0, 0, TAU); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 6; g.stroke(); g.fillStyle = P.ink; g.font = `400 42px ${SLAB}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x, 67); }
  return c;
}
export function capLabel(P, name, col) {
  const c = canvas(256, 256), g = c.getContext('2d'); g.translate(128, 128);
  disc(g, 0, 0, 128, P.ink); disc(g, 0, 0, 120, col);
  for (let i = 0; i < 24; i++) { g.rotate(TAU / 24); g.fillStyle = P.paper; if (i % 2) { g.beginPath(); g.moveTo(-9, 118); g.lineTo(0, 62); g.lineTo(9, 118); g.fill(); } }
  disc(g, 0, 0, 74, P.paper, P.ink, 7); g.fillStyle = P.ink; g.font = `400 ${name.length > 4 ? 40 : 50}px ${SLAB}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 0, 4);
  return c;
}
export function targetLabel(P, sym, col) {
  const c = canvas(128, 128), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 128, 128); g.strokeStyle = P.paper; g.lineWidth = 9; g.strokeRect(9, 9, 110, 110);
  g.fillStyle = P.paper; g.strokeStyle = P.ink; g.lineWidth = 12; g.lineJoin = 'round'; g.font = `400 64px ${SLAB}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(sym, 64, 68); g.fillText(sym, 64, 68); return c;
}
export function wheelFace(P) {
  const c = canvas(256, 256), g = c.getContext('2d'); g.translate(128, 128);
  for (let i = 0; i < 6; i++) { g.save(); g.rotate((i / 6) * TAU); g.strokeStyle = P.ink; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.arc(54, 0, 54, Math.PI, Math.PI * 1.75); g.stroke(); g.strokeStyle = i % 2 ? P.body : STARS.gold.hex; g.lineWidth = 22; g.stroke(); g.restore(); }
  disc(g, 0, 0, 30, P.paper, P.ink, 8); return c;
}

// ---- the far shore ---------------------------------------------------------------------------
export function town(id, P) {
  const W = 2048, H = 512, c = canvas(W, H), g = c.getContext('2d'), r = seeded(id.length * 977 + 3), base = H - 6;
  const hill = (col, h, k, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, base - h * (0.6 + 0.4 * Math.sin(x * k + s) * Math.sin(x * k * 0.43 + s * 2))); g.lineTo(W, H); g.fill(); };
  const far = mixHex(P.sky[1], P.water, 0.35), mid = mixHex(P.sky[0], P.ink, 0.5), near = mixHex(P.ink, '#000000', 0.45);
  hill(far, 150, 0.0042, 1); hill(mid, 92, 0.0067, 4);
  const lit = (x, y, w, h, p = 0.55) => { if (r() < p) { g.fillStyle = r() < 0.8 ? P.window : P.glow; g.globalAlpha = 0.55 + r() * 0.45; g.fillRect(x, y, w, h); g.globalAlpha = 1; } };
  const house = (x, w, h, roof) => { g.fillStyle = near; g.fillRect(x, base - h, w, h + 6); g.beginPath(); if (roof === 1) { g.moveTo(x - 3, base - h); g.lineTo(x + w / 2, base - h - w * 0.55); g.lineTo(x + w + 3, base - h); } else if (roof === 2) { g.arc(x + w / 2, base - h, w / 2, Math.PI, 0); } else if (roof === 3) { for (let i = 0; i < 4; i++) g.rect(x + (i * w) / 4, base - h - 8, w / 6, 9); } g.fill(); if (r() < 0.5) g.fillRect(x + w * 0.7, base - h - w * 0.5, 6, w * 0.5); for (let yy = base - h + 9; yy < base - 12; yy += 17) for (let xx = x + 6; xx < x + w - 7; xx += 13) lit(xx, yy, 6, 9); };
  const roofs = { harbour: [1, 1, 1, 3], winter: [1, 1, 1, 1], carnival: [2, 1, 2, 3], palace: [2, 3, 3, 0] }[id];
  for (let x = 20; x < W - 20;) { const w = 30 + r() * 46, d = Math.abs(x - W / 2) / (W / 2); if (r() < 0.9) house(x, w, 34 + r() * 62 * (1.1 - d * 0.6), roofs[Math.floor(r() * 4)]); x += w + r() * 12; }
  const bulb = (x, y, s = 3) => { g.fillStyle = P.window; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); };
  const garland = (x0, y0, x1, y1, sag, n) => { for (let i = 0; i <= n; i++) { const t = i / n; bulb(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag, 2.6); } };
  g.fillStyle = near;
  if (id === 'harbour') { // lighthouse, church, pier
    g.beginPath(); g.moveTo(1560, base); g.lineTo(1572, base - 210); g.lineTo(1602, base - 210); g.lineTo(1614, base); g.fill(); g.fillRect(1564, base - 222, 46, 12); g.fillRect(1575, base - 246, 24, 26); g.beginPath(); g.arc(1587, base - 246, 13, Math.PI, 0); g.fill(); g.fillStyle = '#fff2c4'; g.fillRect(1578, base - 242, 18, 16);
    g.fillStyle = near; g.fillRect(620, base - 170, 44, 170); g.beginPath(); g.moveTo(614, base - 170); g.lineTo(642, base - 270); g.lineTo(670, base - 170); g.fill(); bulb(642, base - 150, 7);
    g.fillStyle = near; g.fillRect(860, base - 26, 420, 9); for (let x = 866; x < 1280; x += 30) g.fillRect(x, base - 20, 5, 26); for (let i = 0; i < 5; i++) garland(866 + i * 82, base - 62, 948 + i * 82, base - 62, 20, 9); for (let i = 0; i < 6; i++) { g.fillStyle = near; g.fillRect(864 + i * 82, base - 64, 4, 44); }
  } else if (id === 'winter') { // firs and a big wheel
    for (let i = 0; i < 46; i++) { const x = r() * W, h = 50 + r() * 90; g.fillStyle = near; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - h * (0.3 - k * 0.07), base - h * k * 0.27); g.lineTo(x, base - h * (0.5 + k * 0.25)); g.lineTo(x + h * (0.3 - k * 0.07), base - h * k * 0.27); g.fill(); } }
    g.fillStyle = near; g.beginPath(); g.moveTo(980, base); g.lineTo(1024, base - 330); g.lineTo(1068, base); g.fill(); for (let i = 0; i < 40; i++) { const y = base - 20 - r() * 290, k = (base - y) / 330; bulb(1024 + (r() - 0.5) * 80 * (1 - k), y, 3.4); } bulb(1024, base - 336, 9);
  } else if (id === 'carnival') { // ferris wheel and tents
    const cx = 1180, cy = base - 175; g.strokeStyle = near; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, 150, 0, TAU); g.stroke(); g.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); g.stroke(); } g.lineWidth = 12; g.beginPath(); g.moveTo(cx - 70, base); g.lineTo(cx, cy); g.lineTo(cx + 70, base); g.stroke(); for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; bulb(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150, i % 4 ? 3 : 5); }
    for (const [x, w] of [[700, 190], [900, 130], [1400, 170]]) { g.fillStyle = near; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - 60); g.lineTo(x + w / 2, base - 150); g.lineTo(x + w, base - 60); g.lineTo(x + w, base); g.fill(); garland(x, base - 60, x + w / 2, base - 150, 14, 10); garland(x + w / 2, base - 150, x + w, base - 60, 14, 10); }
  } else { // palace
    g.fillRect(760, base - 130, 530, 134); for (const [x, w, h] of [[740, 70, 190], [1240, 70, 190], [960, 130, 210]]) { g.fillStyle = near; g.fillRect(x, base - h, w, h); g.beginPath(); g.arc(x + w / 2, base - h, w / 2, Math.PI, 0); g.fill(); g.fillRect(x + w / 2 - 2, base - h - w / 2 - 34, 4, 36); }
    for (let x = 776; x < 1280; x += 22) for (let y = base - 116; y < base - 14; y += 33) lit(x, y, 9, 19, 0.85); garland(740, base - 134, 1310, base - 134, 0, 42);
  }
  g.fillStyle = near; g.fillRect(0, base, W, 8);
  for (let x = 12; x < W; x += 34 + r() * 40) bulb(x, base - 5, 2.4);
  return c;
}
// Soft round light used for bulbs, lanterns and lamp halos.
export function glow() {
  const c = canvas(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.18, 'rgba(255,255,255,.62)'); q.addColorStop(0.45, 'rgba(255,255,255,.17)'); q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c;
}
