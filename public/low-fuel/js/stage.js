// Paints an arena: parallax sky, terrain in cached tiles, plants and lamps, liquids and light.
import { TAU, clamp, lerp, mulberry, rand } from './util.js';
import { G } from './terrain.js';
import { glow } from './fx.js';
import { shade, mix } from './art.js';

const TILE = 512, BW = 1600, BH = 900;

export const THEMES = {
  moss: { sky: ['#6fbfc4', '#bfe3cb', '#fbeec2'], sun: [0.72, 0.3, 70, '#fff3cf'], rock: ['#53634a', '#36433f', '#7f9a5c'], line: '#1b2826', cave: ['#2c3d42', '#1c2a30'], top: ['#b5de5c', '#74b243', '#3e7a3a'], tuft: 'grass', metal: ['#9b8e72', '#c4b797', '#6b614f'], sky3: [255, 253, 246], caveL: [104, 124, 146], dust: '#8f9a78', motes: ['#fff7c9', 10, -6], lamp: '#ffd98a', far: ['#a9d3bf', '#7fb5a4', '#558f82'] },
  desert: { sky: ['#3a2a63', '#c3567a', '#ffbe78'], sun: [0.5, 0.56, 120, '#ffe2a6'], rock: ['#a35f47', '#673a3e', '#dd9560'], line: '#33192a', cave: ['#4a2a40', '#321c30'], top: ['#ffd08a', '#eda35c', '#b9683f'], tuft: 'sand', metal: ['#64788a', '#94a9b8', '#414f61'], sky3: [255, 226, 214], caveL: [122, 104, 146], dust: '#d9a273', motes: ['#ffdfae', 46, 6], lamp: '#ffb45e', far: ['#a4527a', '#7b3d6b', '#54305a'] },
  ice: { sky: ['#0d1740', '#235480', '#8ad5d3'], sun: [0.24, 0.2, 34, '#f1fbff'], rock: ['#7199bd', '#3a5a82', '#b5dcf0'], line: '#142340', cave: ['#1f3a60', '#152a49'], top: ['#ffffff', '#dff3fb', '#a4cbe3'], tuft: 'snow', metal: ['#c25c48', '#e88a6a', '#83392f'], sky3: [198, 214, 246], caveL: [104, 132, 190], dust: '#e8f6fd', motes: ['#ffffff', 22, 46], lamp: '#8ff0ff', far: ['#34618f', '#264a78', '#1b3562'], aurora: true },
  glow: { sky: ['#0b1230', '#152c50', '#1f5a68'], rock: ['#3d3f6d', '#22244a', '#5aa7a8'], line: '#0c0f26', cave: null, top: ['#7df5cf', '#3fc9ae', '#23786f'], tuft: 'glow', metal: ['#6a6f98', '#969cc4', '#444872'], sky3: [150, 164, 206], caveL: [150, 164, 206], dust: '#8f95c4', motes: ['#a9ffe4', 6, -12], lamp: '#6fffd8', far: ['#1c3f60', '#17324f', '#12263f'] },
  sky: { sky: ['#4a9fe3', '#a8dcf6', '#fff0d2'], sun: [0.3, 0.24, 80, '#fffbe6'], rock: ['#a98871', '#745a5a', '#d5b48f'], line: '#3b2c3c', cave: ['#5b4a58', '#463845'], top: ['#c3ea6a', '#83c452', '#4f8f46'], tuft: 'grass', metal: ['#e8e2d2', '#ffffff', '#b0a792'], sky3: [255, 255, 255], caveL: [170, 168, 190], dust: '#d8c6ac', motes: ['#ffffff', 60, 4], lamp: '#ffd98a', far: ['#dff3fb', '#eefaff', '#ffffff'], clouds: true },
  kiln: { sky: ['#1a1018', '#4d1f22', '#c14d22'], rock: ['#5a4a4c', '#352b33', '#8f6a58'], line: '#160e14', cave: ['#2a1f27', '#1c141b'], top: ['#8c7a74', '#6b5b5a', '#43383d'], tuft: 'ash', metal: ['#7d5a48', '#ad8262', '#4e372f'], sky3: [208, 184, 186], caveL: [150, 130, 140], dust: '#9a857c', motes: ['#ffb15a', 14, -46], lamp: '#ffb45e', far: ['#612826', '#451e22', '#2f171c'] },
};
const can = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Repeats seamlessly every BW pixels.
function ridge(r, parts, amp) { const w = parts.map((k) => [k, r() * TAU, (0.5 + r() * 0.5) * amp * 1.6 / Math.sqrt(k)]); return (x) => w.reduce((s, [k, p, a]) => s + Math.sin((x / BW) * TAU * k + p) * a, 0); }

export class Stage {
  constructor(ter, quality) {
    this.ter = ter; this.map = ter.map; this.th = THEMES[this.map.theme]; this.quality = quality; this.tiles = new Map(); this.lights = []; this.r = mulberry(this.map.seed * 97);
    this.res = quality === 0 ? 1 : quality === 1 ? 1.25 : 1.5;
    const mk = (loops) => loops.map((pts) => { const p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(([x, y], i) => { i ? p.lineTo(x, y) : p.moveTo(x, y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); p.closePath(); return { p, pts, x0, y0, x1, y1 }; });
    this.rock = mk(ter.rockLoops); this.mass = mk(ter.massLoops); this.motes = [];
    for (let i = 0; i < (quality ? 46 : 22); i++) this.motes.push({ x: Math.random(), y: Math.random(), d: rand(0.4, 1.3), s: rand(1, 2.8), p: rand(TAU) });
    this.plants();
  }
  // Generator so the page can show progress while it paints.
  *build() {
    this.makeSky(); yield 0.1; this.makeLight(); yield 0.15;
    const nx = Math.ceil(this.map.w / TILE), ny = Math.ceil(this.map.h / TILE); let n = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const t = this.paintTile(i, j); if (t) this.tiles.set(j * 100 + i, t); yield 0.15 + (0.85 * ++n) / (nx * ny); }
  }

  // ---------- plants, lamps, props ----------
  plants() {
    const { ter, map, r } = this, th = map.theme, out = (this.decor = []);
    const set = { moss: ['tree', 'bush', 'bush', 'fern', 'fern', 'stone'], desert: ['cactus', 'dry', 'dry', 'stone', 'ribs'], ice: ['pine', 'pine', 'stone', 'crystal'], glow: ['shroom', 'shroom', 'reed', 'reed', 'crystal'], sky: ['round', 'bush', 'bush', 'fern', 'mill'], kiln: ['pipe', 'crate', 'crate', 'valve', 'stone'] }[th];
    const under = { moss: ['shroom', 'fern', 'lamp'], desert: ['lamp', 'crystal', 'stone'], ice: ['crystal', 'crystal', 'lamp'], glow: set, sky: ['lamp'], kiln: ['lamp'] }[th];
    let last = -999;
    for (const g of ter.grounds) {
      if (r() < 0.42) continue;
      const cave = ter.isCave(g.x, g.y - 30), x = g.x + (r() - 0.5) * 34, y = ter.floorBelow(x, g.y - 30, 90); if (y == null) continue;
      let k = (cave ? under : set)[(r() * (cave ? under : set).length) | 0]; const s = 0.75 + r() * 0.6;
      const built = (map.struct || []).some((b) => Math.abs(b.y - y) < 8 && x > b.x - 8 && x < b.x + b.w + 8);
      if (built) k = r() < 0.4 ? 'lamp' : r() < 0.5 ? 'crate' : null; if (!k) continue;
      const tall = ter.cast(x, y - 12, 0, -190 * s) * 190 * s; if (['tree', 'pine', 'round', 'mill'].includes(k) && (tall < 170 * s || Math.abs(x - last) < 130)) k = 'bush'; else if (['tree', 'round', 'pine', 'mill'].includes(k)) last = x;
      out.push({ k, x, y: y + 5, s, q: r() });
      if (k === 'lamp') this.lights.push({ x, y: y - 40, r: 230, col: this.th.lamp, f: r() * 9 });
      if (k === 'shroom') this.lights.push({ x, y: y - 34 * s, r: 170 * s, col: r() < 0.5 && th === 'glow' ? '#c58bff' : '#6fffd8', f: 0 }), (out[out.length - 1].col = this.lights[this.lights.length - 1].col);
      if (k === 'crystal') this.lights.push({ x, y: y - 20, r: 130, col: th === 'desert' ? '#ff9a6a' : '#8ff0ff', f: 0 });
    }
    // Things hanging from ceilings.
    for (const l of this.rock) for (let i = 0; i < l.pts.length; i += 3) {
      const [x, y] = l.pts[i], n = ter.normal(x, y); if (n.y < 0.75 || r() > 0.3 || y < 20) continue;
      const room = ter.cast(x, y + 6, 0, 120) * 120; if (room > 60) out.push({ k: { moss: 'vine', desert: 'spike', ice: 'icicle', glow: r() < 0.5 ? 'strand' : 'spike', sky: 'root', kiln: 'chain' }[th], x, y: y - 4, s: 0.5 + r() * 0.8, q: r(), hang: true });
    }
  }
  plant(c, d) {
    const T = this.th, r = mulberry((d.q * 1e6) | 0), st = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; }, L = T.line;
    c.save(); c.translate(d.x, d.y); c.scale(d.s, d.s); const blob = (x, y, q, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); };
    const canopy = (pts, cols) => { for (const [x, y, q] of pts) blob(x, y, q + 3, L); for (const [x, y, q] of pts) blob(x, y, q, cols[2]); for (const [x, y, q] of pts) blob(x - 3, y - 4, q * 0.8, cols[1]); for (const [x, y, q] of pts) blob(x - 6, y - 8, q * 0.42, cols[0]); };
    switch (d.k) {
      case 'tree': { const h = 92 + r() * 40, b = (r() - 0.5) * 26; for (const [col, w] of [[L, 17], ['#7a5a42', 11]]) { st(col, w); c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(b * 0.2, -h * 0.5, b, -h); c.moveTo(b * 0.4, -h * 0.55); c.lineTo(b + 30, -h * 0.86); c.stroke(); } canopy([[b, -h - 14, 36], [b - 34, -h + 2, 26], [b + 34, -h + 2, 29], [b + 4, -h + 14, 28]], T.top); break; }
      case 'round': { const h = 60 + r() * 30; for (const [col, w] of [[L, 13], ['#9a7358', 8]]) { st(col, w); c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -h); c.stroke(); } canopy([[0, -h - 24, 34]], ['#ffe9a0', '#ffb066', '#e27d52']); break; }
      case 'pine': for (let i = 0; i < 4; i++) { const w = 44 - i * 9, y = -14 - i * 27; c.beginPath(); c.moveTo(-w, y); c.lineTo(0, y - 42); c.lineTo(w, y); c.closePath(); c.fillStyle = '#2f6470'; st(L, 5); c.stroke(); c.fill(); c.beginPath(); c.moveTo(-w * 0.52, y - 20); c.lineTo(0, y - 42); c.lineTo(w * 0.52, y - 20); c.quadraticCurveTo(w * 0.2, y - 13, 0, y - 20); c.quadraticCurveTo(-w * 0.2, y - 13, -w * 0.52, y - 20); c.fillStyle = '#f4fcff'; c.fill(); } break;
      case 'bush': canopy([[-14, -9, 14], [13, -8, 13], [0, -16, 16]], T.top); break;
      case 'fern': for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36, l = 24 + r() * 14; st(i % 2 ? T.top[1] : T.top[2], 3.4); c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(Math.cos(a) * l * 0.6, Math.sin(a) * l, Math.cos(a) * l * 1.25, Math.sin(a) * l * 0.72); c.stroke(); } break;
      case 'stone': c.beginPath(); c.moveTo(-18, 4); c.lineTo(-13, -12); c.lineTo(2, -18); c.lineTo(15, -8); c.lineTo(19, 4); c.closePath(); st(L, 5); c.stroke(); c.fillStyle = T.rock[0]; c.fill(); c.beginPath(); c.moveTo(-13, -12); c.lineTo(2, -18); c.lineTo(5, -9); c.lineTo(-6, -4); c.closePath(); c.fillStyle = T.rock[2]; c.fill(); break;
      case 'cactus': for (const [col, w] of [[L, 19], ['#5d9466', 13], ['#83bd7c', 4]]) { st(col, w); const o = w === 4 ? -3 : 0; c.beginPath(); c.moveTo(o, 0); c.lineTo(o, -68); c.moveTo(o, -28); c.lineTo(22 + o, -30); c.lineTo(22 + o, -52); c.moveTo(o, -18); c.lineTo(-20 + o, -22); c.lineTo(-20 + o, -40); c.stroke(); } blob(0, -76, 5, '#ff7aa2'); break;
      case 'dry': for (let i = 0; i < 9; i++) { const a = -0.25 - r() * 2.6, l = 14 + r() * 16; st(i % 2 ? '#7a4b3d' : '#a86c49', 2.4); c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.stroke(); } break;
      case 'ribs': for (const [col, w] of [[L, 9], ['#f2dfc2', 5]]) { st(col, w); c.beginPath(); for (let i = 0; i < 4; i++) { const x = -32 + i * 21, h = 34 + Math.sin(i + 0.6) * 18; c.moveTo(x, 6); c.quadraticCurveTo(x - 12, -h, x + 15, -h - 5); } c.stroke(); } break;
      case 'crystal': { const col = this.map.theme === 'desert' ? ['#ffb48a', '#e8683f'] : ['#d8fbff', '#5cc8ea']; for (const [x, h, a] of [[-9, 24, -0.35], [9, 28, 0.3], [0, 42, 0]]) { c.save(); c.translate(x, 4); c.rotate(a); c.beginPath(); c.moveTo(-7, 0); c.lineTo(-7, -h + 9); c.lineTo(0, -h); c.lineTo(7, -h + 9); c.lineTo(7, 0); c.closePath(); st(L, 4); c.stroke(); c.fillStyle = col[1]; c.fill(); c.fillStyle = col[0]; c.fillRect(-6.4, -h + 9, 5.4, h - 10); c.restore(); } break; }
      case 'shroom': { const h = 26 + d.q * 26, col = d.col || '#6fffd8'; for (const [k, w] of [[L, 12], ['#e9e3ff', 7]]) { st(k, w); c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(4, -h * 0.5, 0, -h); c.stroke(); } c.beginPath(); c.moveTo(-25, -h + 3); c.quadraticCurveTo(-21, -h - 23, 0, -h - 24); c.quadraticCurveTo(21, -h - 23, 25, -h + 3); c.quadraticCurveTo(0, -h - 5, -25, -h + 3); st(L, 5); c.stroke(); c.fillStyle = col; c.fill(); blob(-9, -h - 11, 4, '#ffffffcc'); blob(6, -h - 15, 3, '#ffffffcc'); blob(12, -h - 7, 2.4, '#ffffffcc'); break; }
      case 'reed': for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 6, h = 16 + r() * 26, k = (r() - 0.5) * 16; st('#2b8f86', 2.6); c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x, -h * 0.6, x + k, -h); c.stroke(); blob(x + k, -h, 2.8, '#b4ffe9'); } break;
      case 'lamp': st(L, 8); c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -34); c.stroke(); st('#6e7688', 3.6); c.stroke(); c.beginPath(); c.roundRect(-8, -52, 16, 20, 4); st(L, 5); c.stroke(); c.fillStyle = T.lamp; c.fill(); blob(-2, -44, 3, '#fff'); break;
      case 'mill': { for (const [col, w] of [[L, 9], ['#f3efe4', 5]]) { st(col, w); c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -120); for (let i = 0; i < 3; i++) { const a = d.q * 6 + i * 2.094; c.moveTo(0, -120); c.lineTo(Math.cos(a) * 48, -120 + Math.sin(a) * 48); } c.stroke(); } blob(0, -120, 6, '#ff6b35'); break; }
      case 'pipe': for (const [col, w] of [[L, 21], ['#a0644a', 15], ['#d18c62', 4]]) { st(col, w); c.beginPath(); c.moveTo(-22, 6); c.lineTo(-22, -34); c.lineTo(22, -34); c.lineTo(22, 6); c.stroke(); } break;
      case 'valve': for (const [col, w] of [[L, 15], ['#8a94a3', 9]]) { st(col, w); c.beginPath(); c.moveTo(0, 5); c.lineTo(0, -24); c.stroke(); } st(L, 8); c.beginPath(); c.arc(0, -34, 11, 0, TAU); c.stroke(); st('#e0432f', 4); c.stroke(); break;
      case 'crate': c.beginPath(); c.roundRect(-16, -27, 32, 30, 2); st(L, 5); c.stroke(); c.fillStyle = this.map.theme === 'kiln' ? '#8a6a4a' : '#b98a55'; c.fill(); st('rgba(0,0,0,.3)', 2.6); c.strokeRect(-12, -23, 24, 22); c.beginPath(); c.moveTo(-12, -23); c.lineTo(12, -1); c.stroke(); break;
      case 'vine': case 'root': case 'strand': for (let i = 0; i < 3; i++) { const x = (i - 1) * 9, h = 26 + r() * 62; st(d.k === 'root' ? '#6b4c42' : d.k === 'strand' ? '#2b8f86' : T.top[2], 3); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 9 * (r() - 0.5), h * 0.5, x + 7 * (r() - 0.5), h); c.stroke(); if (d.k === 'strand') blob(x, h, 3, '#b4ffe9'); if (d.k === 'vine') for (let j = 12; j < h; j += 11) blob(x + (j % 2 ? 4 : -4), j, 3.6, T.top[1]); } break;
      case 'icicle': case 'spike': for (let i = 0; i < 3; i++) { const x = (i - 1) * 11, h = 18 + r() * 34; c.beginPath(); c.moveTo(x - 6, -2); c.lineTo(x, h); c.lineTo(x + 6, -2); c.closePath(); st(L, 4); c.stroke(); c.fillStyle = d.k === 'icicle' ? '#cdeffb' : T.rock[0]; c.fill(); } break;
      case 'chain': { const h = 34 + r() * 70; for (let y = 0; y < h; y += 9) { st(L, 5); c.beginPath(); c.ellipse(0, y + 4, y % 18 ? 1.5 : 3.5, 5, 0, 0, TAU); c.stroke(); st('#8a94a3', 2.2); c.stroke(); } break; }
    }
    c.restore();
  }

  // ---------- terrain tiles ----------
  paintTile(i, j) {
    const x0 = i * TILE, y0 = j * TILE, S = this.res, T = this.th, pad = 6, hit = (o, m = 60) => o.x1 > x0 - m && o.x0 < x0 + TILE + m && o.y1 > y0 - m && o.y0 < y0 + TILE + m;
    const rock = this.rock.filter((o) => hit(o, 110)), mass = this.mass.filter((o) => hit(o, 110)), st = (this.map.struct || []).filter((b) => hit({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h })), dec = this.decor.filter((d) => hit({ x0: d.x - 90, x1: d.x + 90, y0: d.y - 260, y1: d.y + 130 }, 0));
    if (!rock.length && !st.length && !dec.length) return null;
    const cv = can(TILE * S + pad, TILE * S + pad), c = cv.getContext('2d');
    c.scale(S, S); c.translate(-x0, -y0); c.lineJoin = 'round';
    const R = new Path2D(), M = new Path2D(); rock.forEach((o) => R.addPath(o.p)); mass.forEach((o) => M.addPath(o.p));
    if (T.cave && mass.length) {
      c.save(); c.clip(M, 'evenodd'); c.fillStyle = T.cave[0]; c.fillRect(x0 - 9, y0 - 9, TILE + 18, TILE + 18);
      this.scatter(x0, y0, 76, 80, (x, y, r) => { const w = 22 + r() * 54, h = 12 + r() * 24; c.fillStyle = r() < 0.6 ? T.cave[1] : shade(T.cave[0], 0.09); c.globalAlpha = 0.5; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill(); }); c.globalAlpha = 1;
      for (const [w, a] of [[74, 0.2], [44, 0.24], [20, 0.3]]) { c.strokeStyle = `rgba(0,0,0,${a})`; c.lineWidth = w; c.stroke(R); } c.restore();
    } else if (rock.length && !T.cave) for (const [w, a] of [[60, 0.16], [30, 0.24]]) { c.strokeStyle = `rgba(4,8,26,${a})`; c.lineWidth = w; c.stroke(R); }
    for (const d of dec) if (!d.hang) this.plant(c, d);
    for (const d of dec) if (d.hang) this.plant(c, d);
    if (rock.length) {
      c.strokeStyle = T.line; c.lineWidth = 9; c.stroke(R);
      c.save(); c.clip(R, 'evenodd'); c.fillStyle = T.rock[1]; c.fillRect(x0 - 9, y0 - 9, TILE + 18, TILE + 18);
      const m = mix(T.rock[1], T.rock[0], 0.5); c.strokeStyle = m; c.lineWidth = 170; c.stroke(R);
      // Layered stones read as strata deep in the ground.
      this.scatter(x0, y0, 62, 80, (x, y, r) => { const w = 14 + r() * 56, h = 6 + r() * 15; c.globalAlpha = 0.35; c.fillStyle = r() < 0.5 ? shade(T.rock[1], -0.22) : T.rock[0]; c.beginPath(); c.ellipse(x, y, w, h, Math.sin(x / 300) * 0.24, 0, TAU); c.fill(); }); c.globalAlpha = 1;
      c.strokeStyle = T.rock[0]; c.lineWidth = 58; c.globalAlpha = 0.72; c.stroke(R); c.globalAlpha = 1; c.lineWidth = 32; c.stroke(R);
      this.scatter(x0, y0, 52, 10, (x, y, r) => { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.09)'; c.beginPath(); c.ellipse(x, y, 2 + r() * 5, 1.4 + r() * 3, 0, 0, TAU); c.fill(); });
      c.strokeStyle = T.rock[2]; c.globalAlpha = 0.55; c.lineWidth = 9; c.stroke(R); c.globalAlpha = 1; c.restore();
      this.edges(c, rock, x0, y0);
    }
    for (const b of st) this.metal(c, b);
    return cv;
  }
  // Random marks placed by world position, so they line up across tile borders.
  scatter(x0, y0, step, pad, fn) {
    for (let j = Math.floor((y0 - pad) / step); j <= (y0 + TILE + pad) / step; j++) for (let i = Math.floor((x0 - pad) / step); i <= (x0 + TILE + pad) / step; i++) { const r = mulberry(i * 7919 + j * 104729 + step + this.map.seed * 31); r(); fn((i + r()) * step, (j + r()) * step, r); }
  }
  edges(c, rock, x0, y0) {
    const T = this.th, hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
    for (const o of rock) {
      const n = o.pts.length; let run = null; const runs = [];
      for (let i = 0; i <= n; i++) {
        const p = o.pts[i % n], q = o.pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
        const ny = dx / l; const near = p[0] > x0 - 60 && p[0] < x0 + TILE + 60 && p[1] > y0 - 70 && p[1] < y0 + TILE + 60;
        if (ny < -0.42 && near) { (run = run || []).push(p); } else { if (run && run.length > 1) runs.push(run); run = null; }
      }
      if (run && run.length > 1) runs.push(run);
      for (const s of runs) {
        const line = (off, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); s.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + off) : c.moveTo(p[0], p[1] + off))); c.stroke(); };
        const spots = (step, fn) => { for (let i = 1; i < s.length; i++) { const [ax, ay] = s[i - 1], [bx, by] = s[i], l = Math.hypot(bx - ax, by - ay); for (let t = 0; t < l; t += step) { const u = t / l, x = lerp(ax, bx, u), y = lerp(ay, by, u); fn(x, y, hash(x * 0.37 + y * 0.11)); } } };
        if (T.tuft === 'snow') { line(1, 19, T.line); line(1, 14, T.top[2]); line(-1, 11, T.top[1]); line(-3, 6, T.top[0]); spots(15, (x, y, h) => { c.fillStyle = T.top[2]; c.beginPath(); c.arc(x, y + 6, 4 + h * 5, 0, TAU); c.fill(); }); line(-1, 9, T.top[1]); line(-3, 5, T.top[0]); }
        else if (T.tuft === 'sand' || T.tuft === 'ash') { line(1, 14, T.line); line(1, 9, T.top[2]); line(-1, 6, T.top[1]); line(-2.6, 2.6, T.top[0]); }
        else {
          line(2, 17, T.line); spots(7, (x, y, h) => { c.strokeStyle = T.line; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (h - 0.5) * 9, y - 6 - h * 9); c.stroke(); });
          line(2, 12, T.top[2]); spots(9, (x, y, h) => { c.fillStyle = T.top[2]; c.beginPath(); c.moveTo(x - 4, y + 5); c.lineTo(x, y + 11 + h * 8); c.lineTo(x + 4, y + 5); c.fill(); });
          line(0, 8, T.top[1]); spots(7, (x, y, h) => { c.strokeStyle = h > 0.55 ? T.top[0] : T.top[1]; c.lineWidth = 2.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (h - 0.5) * 9, y - 5 - h * 9); c.stroke(); }); line(-2, 3, T.top[0]);
          if (T.tuft === 'glow') spots(26, (x, y, h) => { if (h > 0.5) { c.fillStyle = '#d6fff2'; c.beginPath(); c.arc(x, y - 9 - h * 6, 2, 0, TAU); c.fill(); } });
        }
      }
    }
  }
  metal(c, b) {
    const [m, hi, lo] = this.th.metal, { x, y, w, h } = b, L = this.th.line;
    c.fillStyle = L; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, 5); c.fill(); c.fillStyle = m; c.beginPath(); c.roundRect(x, y, w, h, 3); c.fill(); c.save(); c.clip();
    c.fillStyle = lo; if (w > h) c.fillRect(x, y + h * 0.62, w, h); else c.fillRect(x + w * 0.62, y, w, h); c.fillStyle = hi; if (w > h) c.fillRect(x, y, w, 4); else c.fillRect(x, y, 4, h);
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; const step = 46; c.beginPath(); if (w > h) for (let q = x + step; q < x + w - 12; q += step) { c.moveTo(q, y); c.lineTo(q, y + h); } else for (let q = y + step; q < y + h - 12; q += step) { c.moveTo(x, q); c.lineTo(x + w, q); } c.stroke();
    c.fillStyle = 'rgba(0,0,0,.35)'; if (w > h) for (let q = x + 8; q < x + w - 4; q += 23) { c.beginPath(); c.arc(q, y + h * 0.5, 1.8, 0, TAU); c.fill(); } else for (let q = y + 8; q < y + h - 4; q += 23) { c.beginPath(); c.arc(x + w * 0.5, q, 1.8, 0, TAU); c.fill(); }
    if (w > h && w > 100) { for (const e of [x, x + w - 26]) for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#1c2130' : '#ffc53d'; c.beginPath(); c.moveTo(e + k * 9 - 6, y + h); c.lineTo(e + k * 9 + 3, y + h); c.lineTo(e + k * 9 + 9, y + h * 0.62); c.lineTo(e + k * 9, y + h * 0.62); c.fill(); } } c.restore();
  }
  decal(x, y, r, a) {
    // Burn a mark into the cached terrain, only where something is already painted.
    const S = this.res;
    for (let j = Math.floor((y - r) / TILE); j <= Math.floor((y + r) / TILE); j++) for (let i = Math.floor((x - r) / TILE); i <= Math.floor((x + r) / TILE); i++) {
      const t = this.tiles.get(j * 100 + i); if (!t || i < 0 || j < 0) continue; const c = t.getContext('2d'), X = (x - i * TILE) * S, Y = (y - j * TILE) * S, R = r * S;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.55 * a;
      if (r < 10) { c.fillStyle = '#0c0d14'; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); }
      else { const g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, '#0c0a10'); g.addColorStop(0.5, 'rgba(14,11,16,.62)'); g.addColorStop(1, 'rgba(14,11,16,0)'); c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
  }

  // ---------- sky ----------
  makeSky() {
    const T = this.th, r = mulberry(this.map.seed * 13 + 1), k = this.quality ? 0.75 : 0.5; this.layers = [];
    const layer = (p, y, draw) => { const cv = can(BW * k, BH * k), c = cv.getContext('2d'); c.scale(k, k); draw(c); this.layers.push({ cv, p, y }); };
    const hills = (c, base, f, col, top) => { const g = c.createLinearGradient(0, base - 160, 0, BH); g.addColorStop(0, col); g.addColorStop(1, top); c.fillStyle = g; c.beginPath(); c.moveTo(0, BH); for (let x = 0; x <= BW; x += 8) c.lineTo(x, base + f(x)); c.lineTo(BW, BH); c.fill(); };
    const wrap = (c, x, fn) => { for (const o of [-BW, 0, BW]) { c.save(); c.translate(x + o, 0); fn(); c.restore(); } };
    const th = this.map.theme, F = T.far, haze = mix(F[0], T.sky[2], 0.55);
    if (th === 'moss') {
      let f = ridge(r, [1, 2, 3, 5], 46); layer(0.08, 0, (c) => hills(c, 430, f, F[0], haze));
      f = ridge(r, [1, 3, 4, 7], 40); const g = f; layer(0.17, 20, (c) => { hills(c, 500, g, F[1], F[0]); c.fillStyle = F[1]; for (let i = 0; i < 5; i++) { const x = 160 + i * 310, y = 500 + g(x); wrap(c, x, () => { c.fillRect(-46, y - 128, 22, 190); c.fillRect(24, y - 104, 22, 170); if (i % 2) { c.fillRect(-52, y - 140, 104, 20); } else { c.fillRect(-52, y - 140, 40, 16); } }); } });
      f = ridge(r, [2, 3, 6, 9], 34); const h = f; layer(0.3, 40, (c) => { hills(c, 600, h, F[2], F[1]); c.fillStyle = F[2]; for (let i = 0; i < 46; i++) { const x = (i / 46) * BW + r() * 20, y = 604 + h(x), s = 20 + r() * 34; wrap(c, x, () => { c.beginPath(); c.arc(0, y - s * 0.8, s, 0, TAU); c.arc(s * 0.8, y - s * 0.3, s * 0.7, 0, TAU); c.fill(); }); } });
    } else if (th === 'desert') {
      const mesa = (p, base, n, col, h0) => layer(p, 0, (c) => { hills(c, base, ridge(r, [1, 2, 5], 14), col, mix(col, T.sky[2], 0.3)); c.fillStyle = col; for (let i = 0; i < n; i++) { const x = (i + r() * 0.6) * (BW / n), w = 60 + r() * 130, h = h0 * (0.5 + r() * 0.7); wrap(c, x, () => { c.beginPath(); c.moveTo(-w * 0.72, base + 40); c.lineTo(-w * 0.52, base - h * 0.5); c.lineTo(-w * 0.44, base - h); c.lineTo(w * 0.4, base - h + 7); c.lineTo(w * 0.5, base - h * 0.44); c.lineTo(w * 0.74, base + 40); c.fill(); }); } });
      mesa(0.07, 520, 6, F[0], 180); mesa(0.16, 580, 5, F[1], 240); mesa(0.28, 660, 5, F[2], 210);
    } else if (th === 'ice') {
      const peaks = (p, base, n, col, h0) => layer(p, 0, (c) => { c.fillStyle = col; c.fillRect(0, base, BW, BH); for (let i = 0; i < n; i++) { const x = (i + r() * 0.5) * (BW / n), w = BW / n * (0.7 + r() * 0.4), h = h0 * (0.6 + r() * 0.6); wrap(c, x, () => { c.fillStyle = col; c.beginPath(); c.moveTo(-w, base + 2); c.lineTo(-w * 0.35, base - h * 0.62); c.lineTo(0, base - h); c.lineTo(w * 0.42, base - h * 0.52); c.lineTo(w, base + 2); c.fill(); c.fillStyle = mix(col, '#e8f8ff', 0.26); c.beginPath(); c.moveTo(0, base - h); c.lineTo(-w * 0.18, base - h * 0.8); c.lineTo(-w * 0.05, base - h * 0.74); c.lineTo(w * 0.05, base - h * 0.8); c.lineTo(w * 0.17, base - h * 0.76); c.fill(); }); } });
      peaks(0.07, 520, 7, F[0], 260); peaks(0.16, 600, 6, F[1], 240); peaks(0.28, 690, 7, F[2], 190);
    } else if (th === 'glow') {
      const teeth = (p, col, top, bot, a) => layer(p, 0, (c) => { const f = ridge(r, [2, 3, 5], a), g = ridge(r, [2, 4, 7], a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= BW; x += 10) c.lineTo(x, top + f(x) + (x % 90 < 10 ? 60 * Math.abs(Math.sin(x)) : 0)); c.lineTo(BW, 0); c.fill(); c.beginPath(); c.moveTo(0, BH); for (let x = 0; x <= BW; x += 10) c.lineTo(x, bot + g(x) - (x % 110 < 10 ? 70 * Math.abs(Math.sin(x * 1.3)) : 0)); c.lineTo(BW, BH); c.fill(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = 40 + r() * (BW - 80), y = r() < 0.4 ? top + f(x) - 20 : bot + g(x) + 14, s = 14 + r() * 26; c.globalAlpha = 0.5; c.drawImage(glow(r() < 0.6 ? '#4be0c0' : '#a77bff'), x - s, y - s, s * 2, s * 2); } });
      teeth(0.08, F[0], 210, 640, 60); teeth(0.18, F[1], 150, 700, 56); teeth(0.3, F[2], 90, 770, 50);
    } else if (th === 'sky') {
      const bank = (p, base, col, a, n) => layer(p, 0, (c) => { c.globalAlpha = a; for (let i = 0; i < n; i++) { const x = r() * BW, y = base + (r() - 0.5) * 120, s = 40 + r() * 80; wrap(c, x, () => { c.fillStyle = col; c.beginPath(); c.arc(0, y, s, 0, TAU); c.arc(s * 0.9, y + s * 0.25, s * 0.75, 0, TAU); c.arc(-s * 0.9, y + s * 0.3, s * 0.7, 0, TAU); c.rect(-s * 1.6, y + s * 0.2, s * 3.2, s * 0.75); c.fill(); }); } c.fillStyle = col; c.fillRect(0, base + 80, BW, BH); });
      bank(0.06, 560, '#cfeaf8', 1, 16); bank(0.14, 660, '#e6f6fd', 1, 16); bank(0.28, 780, '#ffffff', 1, 18);
    } else {
      const works = (p, base, col, n, lit) => layer(p, 0, (c) => { for (let i = 0; i < n; i++) { const x = (i + r() * 0.5) * (BW / n), w = 60 + r() * 120, h = 120 + r() * 300; wrap(c, x, () => { c.fillStyle = col; c.fillRect(-w / 2, base - h, w, h + 500); if (r() < 0.6) c.fillRect(-w * 0.3, base - h - 90, 22, 100); c.fillRect(-w / 2 - 8, base - h, w + 16, 12); }); c.fillStyle = lit; for (let k = 0; k < 7; k++) { c.globalAlpha = 0.25 + r() * 0.6; const px = x - w / 2 + 12 + r() * (w - 30); if (px > 0 && px < BW - 14) c.fillRect(px, base - h + 30 + r() * (h - 30), 10, 15); } c.globalAlpha = 1; } c.strokeStyle = col; c.lineWidth = 16; c.beginPath(); c.moveTo(0, base - 120); c.lineTo(BW, base - 120); c.moveTo(0, base - 260); c.lineTo(BW, base - 260); c.stroke(); });
      works(0.08, 640, F[0], 8, '#ff9a4d'); works(0.17, 720, F[1], 7, '#ffb45e'); works(0.3, 820, F[2], 6, '#ffd08a');
    }
  }
  drawSky(c, cam, vw, vh, t) {
    // vw, vh: visible world size. The context is already scaled so that 1 unit = 1 world unit, origin at the top left.
    const T = this.th, g = c.createLinearGradient(0, 0, 0, vh); g.addColorStop(0, T.sky[0]); g.addColorStop(0.55, T.sky[1]); g.addColorStop(1, T.sky[2]); c.fillStyle = g; c.fillRect(0, 0, vw, vh);
    if (T.sun) { const [sx, sy, r, col] = T.sun, x = vw * sx - (cam.x - this.map.w / 2) * 0.02, y = vh * sy - (cam.y - this.map.h / 2) * 0.03; c.globalAlpha = 0.6; c.drawImage(glow(col), x - r * 4.5, y - r * 4.5, r * 9, r * 9); c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 0.62, 0, TAU); c.fill(); }
    if (T.aurora) { c.globalCompositeOperation = 'lighter'; for (let b = 0; b < 3; b++) { c.beginPath(); const n = 26, h = vh * (0.24 + b * 0.05), base = vh * (0.2 + b * 0.09), f = (i) => base + Math.sin(i * 0.42 + t * 0.16 + b * 2 - cam.x * 0.0006) * vh * 0.07 + Math.sin(i * 0.9 - t * 0.1 + b) * vh * 0.03; for (let i = 0; i <= n; i++) c.lineTo((i / n) * vw, f(i)); for (let i = n; i >= 0; i--) c.lineTo((i / n) * vw, f(i) - h); const q = c.createLinearGradient(0, base - h, 0, base + vh * 0.09); q.addColorStop(0, 'rgba(120,90,255,0)'); q.addColorStop(0.6, ['rgba(70,220,190,.13)', 'rgba(90,150,255,.12)', 'rgba(150,255,190,.13)'][b]); q.addColorStop(1, 'rgba(140,255,210,.3)'); c.fillStyle = q; c.fill(); } c.globalCompositeOperation = 'source-over'; }
    const s = Math.max(1, vh / 720);
    for (const l of this.layers) {
      const w = BW * s, h = BH * s, x = -((((cam.x * l.p + (T.clouds ? t * 26 * l.p * 2 : 0)) % w) + w) % w), y = vh * 0.5 - h * 0.5 + (l.y - (cam.y - this.map.h * 0.5) * l.p) ;
      for (let q = x; q < vw; q += w - 0.5) c.drawImage(l.cv, q, y, w, h);
      if (y + h < vh) { c.fillStyle = T.far[2]; if (l === this.layers[this.layers.length - 1]) c.fillRect(0, y + h - 1, vw, vh); }
    }
  }
  drawTiles(c, v) {
    const S = this.res, a = Math.max(0, Math.floor(v.l / TILE)), b = Math.floor(v.r / TILE), p = Math.max(0, Math.floor(v.t / TILE)), q = Math.floor(v.b / TILE);
    for (let j = p; j <= q; j++) for (let i = a; i <= b; i++) { const t = this.tiles.get(j * 100 + i); if (t) c.drawImage(t, i * TILE, j * TILE, t.width / S, t.height / S); }
  }
  drawLiquid(c, v, fx, t) {
    for (const p of fx.pools) {
      const q = p.q; if (q.y > v.b + 40) continue; const lava = q.type === 'lava', i0 = clamp(((v.l - q.x0) / 14 | 0) - 1, 0, p.n - 1), i1 = clamp(((v.r - q.x0) / 14 | 0) + 2, 0, p.n - 1), Y = (i) => q.y + p.h[i] + Math.sin(i * 0.5 + t * (lava ? 0.9 : 1.9)) * (lava ? 2.4 : 1.8);
      c.beginPath(); c.moveTo(q.x0 + i0 * 14, v.b + 20); for (let i = i0; i <= i1; i++) c.lineTo(q.x0 + i * 14, Y(i)); c.lineTo(q.x0 + i1 * 14, v.b + 20); c.closePath();
      const g = c.createLinearGradient(0, q.y, 0, q.y + 210);
      // The terrain is drawn over the pool edges by drawing liquid only where the ground is open: it sits behind the tiles.
      if (lava) { g.addColorStop(0, '#ffcf5a'); g.addColorStop(0.12, '#ff8a24'); g.addColorStop(0.6, '#d63a12'); g.addColorStop(1, '#7d1810'); } else { g.addColorStop(0, 'rgba(110,235,225,.62)'); g.addColorStop(0.2, 'rgba(40,140,175,.6)'); g.addColorStop(1, 'rgba(14,40,92,.78)'); }
      c.fillStyle = g; c.fill(); c.strokeStyle = lava ? '#fff0b0' : '#d9fff6'; c.lineWidth = lava ? 4 : 2.6; c.beginPath(); for (let i = i0; i <= i1; i++) c.lineTo(q.x0 + i * 14, Y(i)); c.stroke();
      if (lava) { c.fillStyle = 'rgba(110,22,12,.5)'; for (let i = Math.floor(v.l / 120); i < v.r / 120 + 1; i++) { const x = i * 120 + Math.sin(t * 0.22 + i * 2) * 26, y = q.y + 24 + ((i * 37) % 50); c.beginPath(); c.ellipse(x, y, 34, 6, 0, 0, TAU); c.fill(); } }
    }
  }

  // ---------- light ----------
  makeLight() {
    const { ter, th: T } = this, { nx, ny } = ter, a = new Float32Array(nx * ny), b = new Float32Array(nx * ny);
    for (let k = 0; k < a.length; k++) a[k] = ter.cave[k] ? 0 : ter.sdf[k] < -30 ? 0.55 : 1;
    let s = a, d = b; for (let it = 0; it < 7; it++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let q = 0, n = 0; for (const [u, v] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const x = clamp(i + u, 0, nx - 1), y = clamp(j + v, 0, ny - 1); q += s[y * nx + x]; n++; } d[j * nx + i] = q / n; } [s, d] = [d, s]; }
    const cv = (this.lightMap = can(nx, ny)), c = cv.getContext('2d'), im = c.createImageData(nx, ny);
    for (let k = 0; k < s.length; k++) { const u = clamp(s[k] * 1.25, 0, 1); for (let q = 0; q < 3; q++) im.data[k * 4 + q] = lerp(T.caveL[q], T.sky3[q], u); im.data[k * 4 + 3] = 255; }
    c.putImageData(im, 0, 0);
    this.needsLight = T.sky3[0] < 250 || ter.cave.some((v) => v); this.lc = can(4, 4);
  }
  applyLight(c, v, w, fx, pw, ph, t) {
    if (!this.needsLight || this.quality === 0) return;
    const L = this.lc, W = Math.ceil(pw / 6), Hh = Math.ceil(ph / 6); if (L.width !== W || L.height !== Hh) { L.width = W; L.height = Hh; }
    const l = L.getContext('2d'), z = W / (v.r - v.l); l.globalCompositeOperation = 'source-over'; l.setTransform(z, 0, 0, z, -v.l * z, -v.t * z); l.imageSmoothingEnabled = true;
    const T = this.th; l.fillStyle = `rgb(${T.sky3})`; l.fillRect(v.l, v.t, v.r - v.l, v.b - v.t); l.drawImage(this.lightMap, -G / 2, -G / 2, this.lightMap.width * G, this.lightMap.height * G);
    l.globalCompositeOperation = 'lighter';
    const spot = (x, y, r, col, a) => { if (x + r < v.l || x - r > v.r || y + r < v.t || y - r > v.b) return; l.globalAlpha = a; l.drawImage(glow(col), x - r, y - r, r * 2, r * 2); };
    for (const q of this.lights) spot(q.x, q.y, q.r, q.col, 0.62 + (q.f ? Math.sin(t * 9 + q.f) * 0.05 : Math.sin(t * 1.4 + q.x) * 0.08));
    for (const q of fx.lights) spot(q.x, q.y, q.r, q.col, clamp((q.life / q.max) * 1.2, 0, 1));
    for (const q of w.fires) spot(q.x, q.y - 14, 150, '#ff8a24', 0.6 * Math.min(1, q.life));
    for (const q of w.shots) if (q.kind === 'rocket' || q.kind === 'orb') spot(q.x, q.y, 150, q.kind === 'orb' ? '#9a7bff' : '#ffae4d', 0.8); else if (q.kind === 'flame' && q.id % 4 === 0) spot(q.x, q.y, 130, '#ff8a24', 0.5);
    for (const f of w.fighters) if (f.alive && f.hidden < 0.5) { spot(f.x, f.y, f === w.me ? 250 : 120, '#cfe0ff', f === w.me ? 0.34 : 0.22); if (f.jetting) spot(f.x - f.face * 14, f.y + 34, 120, '#ffb347', 0.5); }
    for (const p of fx.pools) if (p.q.type === 'lava') for (let x = Math.floor(v.l / 160) * 160; x < v.r + 160; x += 160) if (x > p.q.x0 && x < p.q.x1) spot(x, p.q.y + 20, 330, '#ff7a24', 0.5);
    l.globalAlpha = 1; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true; c.drawImage(L, 0, 0, pw, ph); c.restore();
  }
  drawMotes(c, cam, vw, vh, t) {
    const [col, dx, dy] = this.th.motes; c.fillStyle = col;
    for (const m of this.motes) { const x = ((((m.x * vw * 1.2 + t * dx * m.d - cam.x * m.d * 0.9 + Math.sin(t * 0.7 + m.p) * 16) % (vw + 40)) + vw + 40) % (vw + 40)) - 20, y = ((((m.y * vh * 1.2 + t * dy * m.d - cam.y * m.d * 0.9 + Math.cos(t * 0.5 + m.p) * 10) % (vh + 40)) + vh + 40) % (vh + 40)) - 20; c.globalAlpha = 0.28 + 0.3 * Math.abs(Math.sin(t * 0.8 + m.p)); c.beginPath(); c.arc(x, y, m.s * m.d, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
}
