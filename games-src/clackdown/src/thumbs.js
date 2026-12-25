// Little looping drawings for shop rows, so an effect can be read before it is picked. 44 x 34 units.
const A = '#ff5a2e', C = '#fff8ee', D = '#8a8092', Y = '#ffcf4a', B = '#8fdcff';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, noise = (i) => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); };
const box = (x, X, Y0, w, h, a = 0) => { x.save(); x.translate(X, Y0); x.rotate(a); x.fillRect(-w / 2, -h / 2, w, h); x.restore(); };
const dot = (x, X, Y0, r) => { x.beginPath(); x.arc(X, Y0, Math.max(0, r), 0, 7); x.fill(); };
const line = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); };
function burst(x, X, Y0, r) { x.fillStyle = A; x.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, q = i % 2 ? r * 0.45 : r; x.lineTo(X + Math.cos(a) * q, Y0 + Math.sin(a) * q); } x.fill(); x.fillStyle = C; dot(x, X, Y0, r * 0.35); }

const FROM = [8, 28], TO = [32, 14];
function strike(x, id, t) {
  const u = (t % 1.3) / 1.3, k = cl(u / 0.4), hit = u > 0.4, a = cl((u - 0.4) / 0.6), at = (p) => [mix(FROM[0], TO[0], p), mix(FROM[1], TO[1], p)];
  x.fillStyle = D; x.globalAlpha = a > 0.8 ? (1 - a) * 5 : 1;
  if (!hit) box(x, TO[0], TO[1], 11, 14); else for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1; x.fillStyle = i % 3 ? D : A; box(x, TO[0] + sx * (2.8 + a * 9), TO[1] + sy * 3.5 - a * 5 + a * a * 18, 5, 6.5, a * sx * 3); }
  x.globalAlpha = 1; x.fillStyle = '#5a5260'; box(x, FROM[0], FROM[1] + (u < 0.1 ? 1.5 : 0), 9, 5); const [px, py] = at(k);
  if (id === 'hammer') { x.save(); x.translate(TO[0] + 2, 31); x.rotate(mix(1.3, -0.12, k * k)); x.fillStyle = '#c98a4b'; x.fillRect(-1, -16, 2.4, 16); x.fillStyle = A; x.fillRect(-6, -21, 12, 7); x.restore(); }
  else if (id === 'laser') { if (u < 0.55) { line(x, [FROM, [TO[0], TO[1] + mix(-6, 6, k)]], 3.4, A); line(x, [FROM, [TO[0], TO[1] + mix(-6, 6, k)]], 1.3, C); } }
  else if (id === 'bolt') { if (u > 0.22 && u < 0.52) { const n = Math.floor(t * 24); line(x, Array.from({ length: 6 }, (_, i) => { const [a1, b1] = at(i / 5); return [a1 + (i % 5 ? (noise(n + i) - 0.5) * 9 : 0), b1 + (i % 5 ? (noise(n * 3 + i) - 0.5) * 9 : 0)]; }), 2, Y); } }
  else if (!hit) {
    if (id === 'comet') { x.fillStyle = A; x.beginPath(); x.moveTo(mix(FROM[0], px, 0.35), mix(FROM[1], py, 0.35)); x.lineTo(px - 3, py - 4); x.lineTo(px + 3, py + 4); x.fill(); box(x, px, py, 7, 7, t * 9); x.fillStyle = C; box(x, px, py, 3, 3, t * 9); }
    if (id === 'paint') { x.fillStyle = '#ff2e88'; dot(x, px, py - Math.sin(k * 3.1) * 9, 4); }
    if (id === 'saw') { const cy = py - Math.sin(k * 3.1) * 11; x.fillStyle = C; for (let i = 0; i < 4; i++) box(x, px, cy, 9, 9, t * 20 + i * 0.39); x.fillStyle = A; dot(x, px, cy, 2); }
    if (id === 'rocket') { const f = (p) => [mix(FROM[0], TO[0], p), (1 - p) ** 2 * 28 + 2 * p * (1 - p) * -16 + p * p * 10], [ax, ay] = f(k), [bx, by] = f(cl(k + 0.04)); x.fillStyle = C; for (let i = 1; i < 5; i++) { const [sx, sy] = f(cl(k - i * 0.07)); x.globalAlpha = 0.7 - i * 0.14; dot(x, sx, sy, 1.4 + i * 0.4); } x.globalAlpha = 1; x.fillStyle = A; box(x, ax, ay, 9, 4, Math.atan2(by - ay, bx - ax)); }
    if (id === 'pixel') for (let i = 0; i < 9; i++) { const [a1, b1] = at(cl(k * 1.5 - i * 0.055)), s = Math.sin(cl(k * 1.5 - i * 0.055) * 3.1) * 9; x.fillStyle = i % 3 ? A : C; x.fillRect(Math.round((a1 + (noise(i) - 0.5) * s) / 2) * 2, Math.round((b1 + (noise(i + 9) - 0.5) * s) / 2) * 2, 3, 3); }
  }
  if (hit && a < 0.35) burst(x, TO[0], TO[1], 11 * Math.sin(cl(a / 0.35) * 3.1));
  if (id === 'paint' && hit) { x.fillStyle = '#ff2e88'; x.globalAlpha = 1 - a; for (let i = 0; i < 7; i++) dot(x, TO[0] + (noise(i) - 0.5) * 18, TO[1] + (noise(i + 5) - 0.5) * 14 + a * 6, 1 + noise(i + 2) * 2.4); x.globalAlpha = 1; }
}
function finish(x, id, t) {
  const u = (t % 1.7) / 1.7, k = cl((u - 0.25) / 0.6), live = u > 0.25; let n = 0;
  if (id === 'hole' && live && k < 0.9) { x.fillStyle = '#000'; x.strokeStyle = A; x.lineWidth = 1.6; x.beginPath(); x.ellipse(22, 16, 8 * Math.sin(k * 3.4), 6 * Math.sin(k * 3.4), t * 3, 0, 7); x.fill(); x.stroke(); }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const i = n++, dx = c - 2, hx = 22 + dx * 6, hy = 10 + r * 6, R = noise(i + 1), Q = noise(i + 40); let X = hx, Y0 = hy, a = 0, s = 5.4, col = i % 4 === 1 ? A : D, al = 1;
    if (live) switch (id) {
      case 'blast': X = hx + dx * k * 13 + (R - 0.5) * k * 12; Y0 = hy + (r - 1.6) * k * 14; a = k * 6 * (R - 0.5); s += k * 4 * Q; break;
      case 'float': Y0 = hy - k * k * (14 + R * 16); X = hx + Math.sin(k * 5 + i) * 2; a = k * (R - 0.5) * 3; al = 1 - k * 0.8; break;
      case 'party': X = hx + dx * k * 5 + (R - 0.5) * 16 * k; Y0 = hy - Math.sin(k * 2.6) * 15 * (0.4 + Q) + k * k * 16; a = k * 12 * (R - 0.5); s = 3.4; col = ['#ff4d6d', Y, '#2ec4b6', C, '#9b5de5'][i % 5]; break;
      case 'freeze': col = B; if (k > 0.35) { const j = (k - 0.35) / 0.65; X = hx + dx * j * 7; Y0 = hy + j * j * 26 - j * 8 * Q; a = j * 5 * (R - 0.5); } break;
      case 'overload': { const j = cl((k - 0.35) / 0.65); if (!j) { X += (noise(i + Math.floor(t * 30)) - 0.5) * 2; Y0 += (noise(i * 3 + Math.floor(t * 30)) - 0.5) * 2; } else { X = hx + dx * j * 12 + (R - 0.5) * j * 10; Y0 = hy + (r - 1.7) * j * 13; a = j * 7 * (R - 0.5); } if (Q > 0.6) col = Y; break; }
      case 'twister': { const g = k * 9 + i * 1.3, w = 3 + k * 13; X = mix(hx, 22 + Math.cos(g) * w, cl(k * 4)); Y0 = mix(hy, 30 - k * 34 + r * 4, cl(k * 4)); a = g; break; }
      case 'hole': { const g = k * 5 + i, w = Math.hypot(hx - 22, hy - 16) * (1 - k) + 6 * Math.sin(k * 3); X = 22 + Math.cos(g) * w; Y0 = 16 + Math.sin(g) * w * 0.8; a = g; s *= 1 - k; break; }
      case 'fireworks': { const f = cl(k / (0.4 + R * 0.35)); if (f < 1) { Y0 = hy - f * (hy - 4 - Q * 9); X = hx + (R - 0.5) * 9 * f; s = 3; } else { const j = cl((k - 0.4 - R * 0.35) * 4); x.globalAlpha = 1 - j; for (let q = 0; q < 6; q++) { x.fillStyle = [A, Y, C][i % 3]; dot(x, hx + (R - 0.5) * 9 + Math.cos(q * 1.05) * j * 8, 4 + Q * 9 + Math.sin(q * 1.05) * j * 8, 1); } x.globalAlpha = 1; continue; } break; }
      default: { const j = k * k; X = hx + dx * k * 3; Y0 = Math.min(30 - Q * 2, hy + j * 46); a = (R - 0.5) * k * 3; }
    }
    x.globalAlpha = al * (u > 0.92 ? (1 - u) / 0.08 : 1); x.fillStyle = col; box(x, X, Y0, s, s, a);
  }
  if (id === 'overload' && live && k < 0.42) for (let b = 0; b < 2; b++) line(x, Array.from({ length: 7 }, (_, i) => [5 + i * 5.7, 8 + b * 13 + (noise(Math.floor(t * 26) * 7 + i + b * 9) - 0.5) * 14]), 1.7, b ? C : Y);
  x.globalAlpha = 1; if (live && k < 0.3 && ['slam', 'blast', 'party'].includes(id)) burst(x, 22, id === 'slam' ? 24 : 16, (id === 'blast' ? 17 : 10) * Math.sin(k / 0.3 * 3.1));
}
const env = (p, d) => (p < 0 ? 0 : Math.exp(-p * d));
const WAVES = {
  tesla: (p) => (noise(Math.floor(p * 90)) - 0.5) * 2 * (env(p, 7) + env(p - 0.35, 12) * 0.8 + env(p - 0.6, 14) * 0.6) + Math.sin(p * 60) * 0.12,
  thock: (p) => Math.sin(p * 34) * env(p, 5), clicky: (p) => Math.sin(p * 130) * (env(p, 26) + 0.9 * env(p - 0.4, 22) + 0.3 * env(p - 0.75, 26)), typewriter: (p) => Math.sin(p * 110) * env(p, 14) + 0.55 * Math.sin(p * 60) * env(p - 0.4, 3),
  bubble: (p) => Math.sin(p * p * 70) * Math.sin(p * 3.14), kalimba: (p) => Math.sin(p * 80) * (env(p, 9) * 0.7 + env(p - 0.33, 9) + env(p - 0.66, 9) * 0.8), drums: (p) => Math.sin(p * 26) * env(p, 8) + (noise(Math.floor(p * 60)) - 0.5) * 2 * (env(p - 0.4, 9) + 0.5 * env(p - 0.75, 24)),
  arcade: (p) => (Math.sin(p * (p < 0.5 ? 38 : 60)) > 0 ? 0.75 : -0.75) * (p < 0.92 ? 1 : 0), marble: (p) => Math.sin(p * 150) * (env(p, 18) + env(p - 0.3, 18) * 0.8 + env(p - 0.52, 18) * 0.6 + env(p - 0.68, 18) * 0.45 + env(p - 0.8, 18) * 0.3), choir: (p) => (Math.sin(p * 40) + Math.sin(p * 43)) * 0.45 * Math.sin(p * 3.14),
};
function sound(x, id, t) {
  const f = WAVES[id] || WAVES.thock, head = (t % 1.4) / 1.1, all = [], N = 60;
  for (let i = 0; i <= N; i++) all.push([3 + (i / N) * 38, 17 - f(i / N) * 12]);
  line(x, all, 1.3, '#6b6272'); const n = Math.floor(cl(head) * N); if (n > 1) line(x, all.slice(0, n + 1), 2, A); if (head < 1) { x.fillStyle = C; dot(x, ...all[n], 2.2); }
}
const PAINT = { strike, finish, sound };
export function paintThumbs(root, t, only) { // only: animate just the active row when effects are calm
  for (const c of root.querySelectorAll('canvas.th')) {
    const act = c.parentElement.matches('[aria-selected=true], .hot'); if (only && !act && c.dataset.done) continue; c.dataset.done = 1;
    const x = c.getContext('2d'); x.setTransform(c.width / 44, 0, 0, c.height / 34, 0, 0); x.clearRect(0, 0, 44, 34); PAINT[c.dataset.cat](x, c.dataset.id, only && !act ? 0.95 : t + (c.dataset.n || 0) * 0.13);
  }
}
