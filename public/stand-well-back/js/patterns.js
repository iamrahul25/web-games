// How each firework looks: a list of stars, each with a direction, colour and habits. The 3D bursts and the
// little pictures in the album are both drawn from this.
import { STARS, tally, classify } from './shells.js';

const TAU = Math.PI * 2;
const rgb = Object.fromEntries(Object.entries(STARS).map(([k, v]) => [k, [1, 3, 5].map((i) => parseInt(v.hex.slice(i, i + 2), 16) / 255)]));
const PURE = { red: [1, 0.16, 0.1], gold: [1, 0.62, 0.14], green: [0.18, 1, 0.42], blue: [0.22, 0.48, 1], white: [1, 0.95, 0.85] };
export const inks = PURE; void rgb;

const sphere = (i, n, j, r) => { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + j, q = Math.sqrt(Math.max(0, 1 - y * y)); void r; return [Math.cos(a) * q, y, Math.sin(a) * q]; };

// d: where the star ends up (1 = the edge of the burst), c: colour, tail: 0..1 length of its trail, life in seconds
export function starsFor(shell, rand, dense = 1) {
  const type = shell.type ? { id: shell.type } : classify(shell.stars, shell.fx), t = tally(shell.stars), fx = shell.fx || [], out = [];
  const main = PURE[t[0]?.[0] || 'white'], second = PURE[t[1]?.[0] || t[0]?.[0] || 'white'], all = shell.stars.length ? shell.stars.map((s) => PURE[s]) : [PURE.white];
  const put = (d, c, o) => out.push({ d, c, tail: 0, life: 1.9, size: 1, delay: 0, twinkle: 0, ...o });
  const ball = (n, r, pick, o = {}, at = [0, 0, 0]) => { const j = rand() * TAU; n = Math.round(n * dense); for (let i = 0; i < n; i++) { const p = sphere(i, n, j), k = r * (0.94 + rand() * 0.1); put([p[0] * k + at[0], p[1] * k + at[1], p[2] * k + at[2]], pick(i, p), { ...o, life: (o.life || 1.9) * (0.85 + rand() * 0.3) }); } };
  const flat = (pts, o) => { for (const [x, y, c] of pts) put([x + (rand() - 0.5) * 0.02, y + (rand() - 0.5) * 0.02, (rand() - 0.5) * 0.12], c, { life: 2.3, size: 1.15, ...o }); };
  const fill = (n, f) => { const p = []; n = Math.round(n * dense); for (let i = 0; i < n; i++) p.push(f(i / n, i)); return p; };

  switch (type.id) {
    case 'maroon': ball(46, 0.42, () => PURE.white, { life: 0.5, size: 1.6 }); break;
    case 'squib': ball(70, 0.62, () => main, { life: 1.4 }); break;
    case 'posy': ball(170, 0.82, (i, p) => (p[0] + p[1] * 0.4 > 0 ? main : second)); break;
    case 'comet': for (const s of [-1, 1]) for (let i = 0; i < 46 * dense; i++) { const k = 0.35 + rand() * 0.65; put([s * k * 0.95 + (rand() - 0.5) * 0.24, k * 0.75 + (rand() - 0.5) * 0.24, (rand() - 0.5) * 0.24], main, { tail: 0.9, life: 1.7 }); } ball(50, 0.4, () => PURE.white, { life: 0.8 }); break;
    case 'bouquet': all.slice(0, 3).forEach((c, i) => { const a = Math.PI / 2 + (i / 3) * TAU; ball(75, 0.5, () => c, { delay: i * 0.16 }, [Math.cos(a) * 0.56, Math.sin(a) * 0.5, 0]); }); break;
    case 'peony': ball(210, 1, () => main); ball(60, 0.5, () => second, { size: 1.15 }); break;
    case 'chrys': ball(120, 1, () => main, { tail: 0.8, life: 2.2 }); break;
    case 'jewel': ball(240, 0.95, (i, p) => all[(p[0] > 0 ? 1 : 0) + (p[1] > 0 ? 2 : 0)] || main, { twinkle: 0.7, size: 1.2, life: 2.3 }); break;
    case 'dahlia': ball(44, 1, () => main, { tail: 0.55, size: 2, life: 2.3 }); ball(70, 0.55, (i) => PURE[t[1 + (i % 2)]?.[0]] || second); break;
    case 'twin': ball(190, 1, () => main); ball(130, 0.58, () => second, { delay: 0.12, size: 1.15 }); break;
    case 'anemone': ball(90, 1, () => main, { tail: 0.9, life: 2.3 }); ball(90, 0.34, () => second, { size: 1.3, twinkle: 0.4 }); break;
    case 'carnival': shell.stars.forEach((s, i) => { const a = (i / 5) * TAU + 0.6; ball(58, 0.42, () => PURE[s], { delay: 0.1 + i * 0.15 }, [Math.cos(a) * 0.68, Math.sin(a) * 0.62, 0]); }); ball(50, 0.4, () => PURE.gold, { tail: 0.5 }); break;
    case 'harlequin': ball(300, 1, (i, p) => { const u = Math.floor((Math.atan2(p[2], p[0]) / TAU + 0.5) * 8), v = Math.floor((p[1] + 1) * 2.5); return (u + v) % 2 ? main : second; }, { size: 1.1 }); ball(40, 0.4, () => PURE[t[2]?.[0]] || PURE.white, { size: 1.4 }); break;
    case 'palm': for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + rand() * 0.2, up = 0.35 + rand() * 0.5; for (let k = 0; k < 7 * dense; k++) { const r = 0.94 + rand() * 0.12; put([Math.cos(a) * r + (rand() - 0.5) * 0.08, up + (rand() - 0.5) * 0.08, Math.sin(a) * r * 0.6], main, { tail: 1, life: 2.6, size: 1.3, heavy: 1.7 }); } } break;
    case 'sunflower': flat(fill(130, (u, i) => { const a = u * TAU, r = 0.72 + 0.28 * Math.abs(Math.cos(a * 8)); void i; return [Math.cos(a) * r, Math.sin(a) * r, main]; }), { tail: 0.7 }); ball(110, 0.36, (i) => PURE[t[1 + (i % 2)]?.[0]] || second, { twinkle: 0.5 }); break;
    case 'royal': ball(110, 1, () => main, { tail: 0.85, life: 2.4 }); ball(120, 0.6, () => second, { size: 1.2 }); ball(30, 0.22, () => PURE.white, { size: 1.6, twinkle: 0.8 }); break;
    case 'tiger': ball(230, 1, () => main, { size: 1.05 }); flat(fill(90, () => { const a = rand() * TAU, r = Math.sqrt(rand()); return [Math.cos(a) * r * 0.15, Math.sin(a) * r * 0.5, second]; }), { size: 1.4 }); break;
    case 'rainbow': ['red', 'gold', 'white', 'green', 'blue'].forEach((c, i) => ball(70 + (4 - i) * 14, 1.08 - i * 0.18, () => PURE[c], { delay: i * 0.05 })); break;
    case 'heart': flat(fill(170, (u) => { const a = u * TAU; return [(16 * Math.sin(a) ** 3) / 17, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + 0.12, main]; }), {}); flat(fill(60, (u) => { const a = u * TAU; return [(16 * Math.sin(a) ** 3) / 34, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 34 + 0.08, PURE.white]; }), { twinkle: 0.6 }); break;
    case 'crown': ball(130, 1, () => main, { tail: 1, life: 3.3, heavy: 1.5 }); flat(fill(100, (u) => { const x = u * 2 - 1, z = Math.abs(((u * 5) % 1) - 0.5) * 2; return [x * 0.62, -0.3 + (1 - z) * 0.55, PURE.white]; }), { size: 1.3 }); break;
    case 'clover': flat(fill(210, (u) => { const a = u * TAU, r = 0.35 + 0.65 * Math.abs(Math.sin(2 * a)) ** 0.7; return [Math.cos(a) * r, Math.sin(a) * r, main]; }), {}); flat(fill(34, (u) => [0.05 + u * u * 0.3, -u * 1.05, main]), {}); ball(40, 0.2, () => PURE.white, { twinkle: 0.7 }); break;
    case 'moon': flat(fill(190, (u) => { const k = u < 0.58, a = k ? 0.9 + (u / 0.58) * (TAU - 1.8) : 0; if (k) return [Math.cos(a) * 0.95, Math.sin(a) * 0.95, main]; const b = 1.12 + ((u - 0.58) / 0.42) * (TAU - 2.24); return [0.33 + Math.cos(b) * 0.64, Math.sin(b) * 0.83, main]; }), {}); flat(fill(26, () => [0.5 + rand() * 0.5, (rand() - 0.5) * 1.3, PURE.white]), { twinkle: 1, size: 1.6 }); break;
    case 'snow': flat(fill(260, (u, i) => { const arm = (i % 6) / 6 * TAU + Math.PI / 6, k = rand(), b = i % 3; const r = b ? [0.45, 0.72][i % 2] + k * 0.24 : k, o = b ? (i % 4 < 2 ? 1 : -1) * k * 0.24 : 0; return [Math.cos(arm) * r - Math.sin(arm) * o, Math.sin(arm) * r + Math.cos(arm) * o, main]; }), { twinkle: 0.35, life: 2.6 }); break;
    case 'works': ['red', 'gold', 'white', 'green', 'blue'].forEach((c, i) => ball(60, 1.05 - i * 0.17, () => PURE[c], { delay: i * 0.07, tail: i === 1 ? 0.8 : 0 })); break;
    default: ball(150, 1, () => main);
  }
  put([0, 0, 0], [1, 0.95, 0.85], { size: 15, life: 0.34 });
  if (fx.includes('split')) for (const s of out.slice()) { if (s.size < 9 && rand() < 0.42) for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + rand(); out.push({ ...s, split: [Math.cos(a) * 0.2, Math.sin(a) * 0.2, (rand() - 0.5) * 0.2], tail: 0.35, life: s.life + 0.35, size: s.size * 0.8 }); } }
  if (fx.includes('ring')) { const n = Math.round(110 * dense), c = PURE[t[1]?.[0] || 'white'] || PURE.white; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = Math.cos(a) * 1.42, z = Math.sin(a) * 1.42; put([x * 0.96, x * 0.26 + z * 0.22, z], c, { size: 1.2, life: 2.2 }); } }
  if (fx.includes('willow')) ball(90, 1.02, () => [1, 0.66, 0.24], { tail: 1, life: 3.8, heavy: 1.9, size: 0.85 });
  if (fx.includes('crackle')) { const n = Math.round(150 * dense); for (let i = 0; i < n; i++) { const p = sphere(i, n, 1.3), k = 0.55 + rand() * 0.6; put([p[0] * k, p[1] * k - 0.12, p[2] * k], [1, 0.9, 0.62], { delay: 1.15 + rand() * 1.3, life: 0.16 + rand() * 0.12, size: 2, still: 1 }); } }
  return out;
}

// A still picture of a shell for the album, the HUD and the orders. Drawn with light trails, like a photograph.
export function picture(canvas, shell, { seed = 5, bg = null, scale = 0.45 } = {}) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, R = Math.min(W, H) * scale;
  let s = seed; const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  g.clearRect(0, 0, W, H); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const p of starsFor(shell, rand, 0.55)) {
    if (p.size > 9) continue;
    const [x, y, z] = p.d, sag = (p.heavy || 1) * 0.1 * (1 + p.tail), c = p.c.map((v) => Math.round(v * 255)).join(), px = W / 2 + x * R, py = H / 2 - (y - sag * 0.4) * R, near = 0.72 + z * 0.28, w = Math.max(1, R * 0.021 * p.size * near);
    if (p.tail || p.split) { const f = p.tail > 0.6 ? 0.15 : 0.5; const gr = g.createLinearGradient(W / 2 + x * R * f, H / 2 - y * R * f, px, py); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(1, `rgba(${c},${0.75 * near})`); g.strokeStyle = gr; g.lineWidth = w * 0.8; g.beginPath(); g.moveTo(W / 2 + x * R * f, H / 2 - y * R * f); g.quadraticCurveTo(W / 2 + x * R * 0.8, H / 2 - y * R * 0.86, px, py); g.stroke(); }
    g.fillStyle = `rgba(${c},${0.9 * near})`; g.beginPath(); g.arc(px, py, w, 0, TAU); g.fill();
    g.fillStyle = `rgba(${c},${0.13 * near})`; g.beginPath(); g.arc(px, py, w * 3.2, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}
