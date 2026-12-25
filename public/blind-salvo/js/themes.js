// The look of each board: colors for the page and controls, the sea, the ships, and the backdrop.
import { rng } from './util.js';

// css: page controls. sea: the board. ship: palette for art.js. air: what drifts across the screen.
export const THEMES = {
  open: {
    mode: 'light',
    css: { bg: '#cfe6ea', ink: '#0f2a3f', soft: '#46647a', panel: '#ffffff', line: '#b9d3da', accent: '#d8342b', on: '#ffffff', tint: '#e6f1f3' },
    sea: { page: ['#e4f1f1', '#a7d0da'], board: ['#3d93b4', '#2b7596'], grid: 'rgba(255,255,255,.34)', frame: '#ffffff', label: '#0f2a3f', web: '#c8f1fa', webA: .3 },
    ship: { kind: 'steel', hull: '#8d9ba6', deck: '#c3ccd2', line: '#28343e', trim: '#5f6e7a', pop: '#d8342b' },
    marks: { hit: 'fire', plate: '#c22a22', miss: '#ffffff', aim: '#ffe14d' }, air: { kind: 'gull', n: 3, col: '#ffffff' },
  },
  page: {
    mode: 'light', font: '"Gochi Hand"',
    css: { bg: '#fbf8ec', ink: '#20308c', soft: '#5a66a8', panel: '#fffdf5', line: '#b9c4ea', accent: '#d42a3c', on: '#ffffff', tint: '#eef0fb' },
    sea: { page: ['#fcf9ee', '#f7f2e0'], board: ['#fffdf6', '#fffdf6'], grid: '#a9b8ea', frame: '#2f41a8', label: '#20308c', web: null },
    ship: { kind: 'ink', hull: '#dfe4fa', deck: '#ffffff', line: '#2436a0', trim: '#2436a0', pop: '#d42a3c' },
    marks: { hit: 'ink', plate: '#d42a3c', miss: '#2436a0', aim: '#d42a3c' },
  },
  bath: {
    mode: 'light', font: '"Baloo 2"',
    css: { bg: '#f9dfd8', ink: '#4a2340', soft: '#875a78', panel: '#fffaf7', line: '#eebfb6', accent: '#e8486a', on: '#ffffff', tint: '#fdeae5' },
    sea: { page: ['#fbe5de', '#f3cbc2'], board: ['#8fe0e6', '#5fc8d6'], grid: 'rgba(255,255,255,.55)', frame: '#ffffff', label: '#4a2340', web: '#ffffff', webA: .32 },
    ship: { kind: 'toy', hull: '#ff6b57', deck: '#fff6e8', line: '#4a2340', trim: '#ffc93c', pop: '#ffffff', set: ['#ff6b57', '#4c7df0', '#35b56a', '#a862e0', '#ff9d2e'] },
    marks: { hit: 'pop', plate: '#e8486a', miss: '#ffffff', aim: '#4a2340' }, air: { kind: 'bubble', n: 16, col: '#ffffff' },
  },
  keys: {
    mode: 'light',
    css: { bg: '#f8e7c5', ink: '#12464a', soft: '#5d7a6c', panel: '#fffaf0', line: '#e4cd9f', accent: '#e8552f', on: '#ffffff', tint: '#f9eed6' },
    sea: { page: ['#fbeed2', '#f0d6a0'], board: ['#2fc4bd', '#149aa4'], grid: 'rgba(255,255,255,.4)', frame: '#fff6df', label: '#12464a', web: '#eafff6', webA: .42 },
    ship: { kind: 'steel', hull: '#fdf6e6', deck: '#d9a35f', line: '#4b2c1a', trim: '#e8552f', pop: '#12464a' },
    marks: { hit: 'fire', plate: '#cf3d1c', miss: '#ffffff', aim: '#fff04f' }, air: { kind: 'gull', n: 4, col: '#ffffff' },
  },
  ice: {
    mode: 'light',
    css: { bg: '#e6f0f6', ink: '#14304d', soft: '#54718c', panel: '#ffffff', line: '#c3d7e5', accent: '#0b6fb8', on: '#ffffff', tint: '#edf5fa' },
    sea: { page: ['#f6fbfd', '#cfe2ee'], board: ['#2f6d92', '#1c4d70'], grid: 'rgba(214,238,250,.28)', frame: '#ffffff', label: '#14304d', web: '#a9dcf2', webA: .2 },
    ship: { kind: 'steel', hull: '#c8382e', deck: '#f3e7d6', line: '#3a1613', trim: '#f0a72e', pop: '#ffffff' },
    marks: { hit: 'fire', plate: '#b32318', miss: '#ffffff', aim: '#ffd93b' }, air: { kind: 'snow', n: 60, col: '#ffffff' },
  },
  blackout: {
    mode: 'dark',
    css: { bg: '#0b1020', ink: '#eef0f6', soft: '#97a1ba', panel: '#171e33', line: '#2d3752', accent: '#ffb52e', on: '#1b1405', tint: '#1f2842' },
    sea: { page: ['#141b31', '#070a14'], board: ['#14203c', '#0c1428'], grid: 'rgba(150,175,225,.2)', frame: '#35415f', label: '#aeb8d0', web: '#7f9ad6', webA: .13 },
    ship: { kind: 'steel', hull: '#66738f', deck: '#8b98b4', line: '#05070d', trim: '#454f69', pop: '#ffb52e', lit: '#ffcf6b' },
    marks: { hit: 'fire', plate: '#a5301d', miss: '#a9b6d6', aim: '#ffb52e' }, air: { kind: 'beam', n: 2, col: '#ffe9b0' },
  },
  abyss: {
    mode: 'dark',
    css: { bg: '#041519', ink: '#e2f7f2', soft: '#7fa9a7', panel: '#0a262c', line: '#1b444b', accent: '#ffd23f', on: '#241b00', tint: '#0f3239' },
    sea: { page: ['#0c4450', '#020a0d'], board: ['#07303a', '#041a21'], grid: 'rgba(120,230,215,.17)', frame: '#1d5a62', label: '#8fc4bf', web: '#5ff0d8', webA: .12 },
    ship: { kind: 'sub', hull: '#e9b92c', deck: '#ffde6b', line: '#1a1302', trim: '#8a6a10', pop: '#7ffbe6', lit: '#7ffbe6' },
    marks: { hit: 'fire', plate: '#b0321f', miss: '#8fd9d0', aim: '#ffd23f' }, air: { kind: 'bubble', n: 26, col: '#8ff5e4' },
  },
  cinder: {
    mode: 'dark',
    css: { bg: '#170d0b', ink: '#fbeee6', soft: '#b99a8c', panel: '#271815', line: '#472c25', accent: '#ff6a1f', on: '#210a00', tint: '#33201b' },
    sea: { page: ['#2a1511', '#0e0706'], board: ['#3a2a2c', '#241a1d'], grid: 'rgba(255,190,150,.17)', frame: '#5c3a30', label: '#d2b0a0', web: '#ff9a5a', webA: .1 },
    ship: { kind: 'steel', hull: '#8b8886', deck: '#b8b1aa', line: '#0e0908', trim: '#5e5753', pop: '#ff6a1f', lit: '#ffb27a' },
    marks: { hit: 'fire', plate: '#c43a0c', miss: '#e4cfc4', aim: '#ffe08a' }, air: { kind: 'ember', n: 44, col: '#ff8a3c' },
  },
  orbit: {
    mode: 'dark',
    css: { bg: '#0c0a1c', ink: '#f1effb', soft: '#a29cc6', panel: '#1a1733', line: '#342f5c', accent: '#8ef06a', on: '#0c1f04', tint: '#231f44' },
    sea: { page: ['#14102c', '#07060f'], board: ['#15122e', '#0e0c20'], grid: 'rgba(180,170,255,.2)', frame: '#443d7a', label: '#b8b1e2', web: null },
    ship: { kind: 'star', hull: '#d9d6ea', deck: '#a7a2c8', line: '#17132f', trim: '#6c63a8', pop: '#8ef06a', lit: '#8ef06a' },
    marks: { hit: 'spark', plate: '#d13a6e', miss: '#a59cdc', aim: '#8ef06a' }, air: { kind: 'star', n: 70, col: '#ffffff' },
  },
  grand: {
    mode: 'light',
    css: { bg: '#fbd9bd', ink: '#3a1f3d', soft: '#7c5570', panel: '#fff8ee', line: '#edc3a6', accent: '#b3213f', on: '#ffffff', tint: '#fdeada' },
    sea: { page: ['#ffe9c9', '#f3a78f'], board: ['#5a6f9c', '#3f4f7d'], grid: 'rgba(255,232,210,.26)', frame: '#fff3df', label: '#3a1f3d', web: '#ffd9b0', webA: .26 },
    ship: { kind: 'steel', hull: '#d5d0d6', deck: '#efe6df', line: '#2b1c33', trim: '#7d6b86', pop: '#b3213f' },
    marks: { hit: 'fire', plate: '#b3213f', miss: '#fff3e2', aim: '#ffe65c' }, air: { kind: 'gull', n: 6, col: '#fff8ee' },
  },
};

// Fixed parts of the backdrop, drawn once per size. Sizes are in CSS pixels.
export function paintPage(g, id, W, H) {
  const T = THEMES[id], r = rng(id.length * 77 + 5), [a, b] = T.sea.page;
  const f = g.createLinearGradient(0, 0, 0, H);
  f.addColorStop(0, a); f.addColorStop(1, b);
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  const extra = {
    open() { swell(g, W, H, r, 'rgba(255,255,255,.5)', 60); },
    grand() {
      const s = g.createRadialGradient(W * .72, H * .1, 0, W * .72, H * .1, Math.max(W, H) * .7);
      s.addColorStop(0, 'rgba(255,250,225,.95)'); s.addColorStop(.12, 'rgba(255,240,200,.6)'); s.addColorStop(1, 'rgba(255,220,180,0)');
      g.fillStyle = s; g.fillRect(0, 0, W, H); swell(g, W, H, r, 'rgba(255,246,226,.55)', 46);
    },
    page() {
      g.lineWidth = 1; g.strokeStyle = 'rgba(120,150,225,.3)';
      for (let y = 40.5; y < H; y += 30) line(g, 0, y, W, y);
      const m = Math.min(60, W * .06); g.strokeStyle = 'rgba(214,60,80,.5)'; line(g, m, 0, m, H);
      if (W > 900) for (const y of [.16, .5, .84]) { g.fillStyle = '#e6dfc9'; dot(g, m / 2, H * y, 9); g.fillStyle = '#cfc7ad'; g.beginPath(); g.arc(m / 2, H * y, 9, 3.4, 5.6); g.arc(m / 2, H * y + 3, 9, 5.4, 3.6, true); g.fill(); }
    },
    bath() {
      const s = 74; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.75)';
      for (let y = 0; y < H + s; y += s) for (let x = 0; x < W + s; x += s) if (r() < .12) { g.fillStyle = r() < .5 ? 'rgba(232,120,120,.16)' : 'rgba(255,255,255,.35)'; g.fillRect(x, y, s, s); }
      for (let y = 0; y < H + s; y += s) line(g, 0, y, W, y);
      for (let x = 0; x < W + s; x += s) line(g, x, 0, x, H);
    },
    keys() {
      for (let i = 0; i < W * H / 900; i++) { g.fillStyle = r() < .5 ? 'rgba(180,125,60,.22)' : 'rgba(255,255,255,.5)'; dot(g, r() * W, r() * H, .6 + r() * 1.1); }
      for (let i = 0; i < W * H / 60000; i++) shell(g, r() * W, r() * H, 6 + r() * 6, r() * 6.3, r() < .5 ? '#f3a48b' : '#fff6e6');
    },
    ice() {
      g.lineJoin = 'round';
      for (let i = 0; i < W * H / 26000; i++) {
        const x = r() * W, y = r() * H, s = 40 + r() * 110, n = 5 + Math.floor(r() * 3);
        g.beginPath(); for (let k = 0; k < n; k++) { const t = k / n * 6.283 + r() * .5, q = s * (.7 + r() * .4); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * .7); }
        g.closePath(); g.fillStyle = r() < .5 ? 'rgba(255,255,255,.55)' : 'rgba(170,205,226,.25)'; g.fill();
      }
    },
    blackout() {
      const m = g.createRadialGradient(W * .85, -H * .05, 0, W * .85, -H * .05, H * .9);
      m.addColorStop(0, 'rgba(160,185,240,.28)'); m.addColorStop(1, 'rgba(160,185,240,0)');
      g.fillStyle = m; g.fillRect(0, 0, W, H); swell(g, W, H, r, 'rgba(140,165,225,.13)', 46);
    },
    abyss() {
      for (let i = 0; i < 6; i++) {
        const x = W * (.05 + i * .17 + r() * .06), w = 30 + r() * 90, l = g.createLinearGradient(0, 0, 0, H * .8);
        l.addColorStop(0, 'rgba(130,240,225,.13)'); l.addColorStop(1, 'rgba(130,240,225,0)');
        g.fillStyle = l; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 2.2 - 160, H * .8); g.lineTo(x - 200, H * .8); g.fill();
      }
      g.fillStyle = '#010608'; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, H - 14 - r() * 26); g.lineTo(W, H); g.fill();
    },
    cinder() {
      // Cooling crust: a loose net of glowing cracks.
      const s = 150, P = [];
      for (let y = -1; y < H / s + 2; y++) for (let x = -1; x < W / s + 2; x++) (P[y + 1] ||= [])[x + 1] = [(x + r() * .8) * s, (y + r() * .8) * s];
      for (const [w, c] of [[9, 'rgba(255,90,20,.07)'], [2, 'rgba(255,120,40,.32)']]) {
        g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round';
        const q = rng(3);
        P.forEach((row, y) => row.forEach(([x0, y0], x) => { for (const n of [row[x + 1], P[y + 1]?.[x]]) if (n && q() < .72) { g.beginPath(); g.moveTo(x0, y0); g.lineTo((x0 + n[0]) / 2 + q() * 30 - 15, (y0 + n[1]) / 2 + q() * 30 - 15); g.lineTo(...n); g.stroke(); } }));
      }
    },
    orbit() {
      for (let i = 0; i < W * H / 3200; i++) { g.fillStyle = `rgba(255,255,255,${.15 + r() * .5})`; dot(g, r() * W, r() * H, r() * 1.1); }
      const R = Math.max(W, H) * .9, x = W * .8, y = H + R * .74;
      const l = g.createRadialGradient(x, y, R * .9, x, y, R * 1.12);
      l.addColorStop(0, '#3a2f86'); l.addColorStop(.42, '#6d5ce0'); l.addColorStop(.455, '#c9beff'); l.addColorStop(.47, 'rgba(140,120,255,.35)'); l.addColorStop(1, 'rgba(120,100,255,0)');
      g.fillStyle = l; dot(g, x, y, R * 1.12);
    },
  };
  extra[id]?.();
}
const line = (g, a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.284); g.fill(); };
function swell(g, W, H, r, col, gap) {
  g.strokeStyle = col; g.lineWidth = 1.6; g.lineCap = 'round';
  for (let y = 20; y < H; y += gap) for (let x = r() * 160 - 80; x < W; x += 110 + r() * 170) {
    const w = 26 + r() * 40, Y = y + r() * 24;
    g.beginPath(); g.moveTo(x, Y); g.quadraticCurveTo(x + w * .25, Y - 6, x + w * .5, Y); g.quadraticCurveTo(x + w * .75, Y + 6, x + w, Y); g.stroke();
  }
}
function shell(g, x, y, s, a, col) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = 'rgba(120,70,40,.35)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, s * .7); g.arc(0, 0, s, .7, 2.44, true); g.closePath(); g.fill();
  for (const k of [-.7, -.35, 0, .35, .7]) line(g, 0, s * .6, Math.sin(k) * s * .9, -Math.cos(k) * s * .9);
  g.restore();
}
