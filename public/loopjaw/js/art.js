// Pixel art: sprites, floors, frames, bitmap text. Everything is drawn here, no image files.
import { W, H } from './data.js';
export const C = 34, PAD = 7, BW = W * C, BH = H * C;
export const INK = '#170f19', CREAM = '#eadbb8';

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }); return c; } // CPU canvases: far cheaper for many tiny draws
export function noise(seed) { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
const cache = new Map();
const memo = (k, make) => { let v = cache.get(k); if (!v) cache.set(k, v = make()); return v; };

// Hard-edged disc, no smoothing.
export function disc(ctx, x, y, r, color) {
  const c = memo(`d${r}|${color}`, () => {
    const n = Math.ceil(r) * 2, cv = canvas(n, n), g = cv.getContext('2d');
    g.fillStyle = color;
    for (let j = 0; j < n; j++) { const dy = j + 0.5 - n / 2, w = Math.sqrt(Math.max(0, r * r - dy * dy)); const a = Math.round(n / 2 - w), b = Math.round(n / 2 + w); if (b > a) g.fillRect(a, j, b - a, 1); }
    return cv;
  });
  ctx.drawImage(c, Math.round(x) - c.width / 2, Math.round(y) - c.height / 2);
}

// Sprite from rows of characters, with an automatic dark outline.
const PAL = {
  k: INK, w: '#ffffff', c: CREAM, y: '#f6c12f', o: '#d18a1c', Y: '#ffe88a', r: '#e2473c', R: '#a3262e', p: '#fb82a6',
  g: '#1f9d72', G: '#5fdca4', d: '#0f6b4e', b: '#3f95e0', B: '#9ad4ff', D: '#1f5ea8', l: '#8fc241', L: '#c7ea78', m: '#4d8a2a',
  v: '#9a62e0', V: '#c9a4f5', n: '#8a5530', N: '#5e371f', s: '#aeb8c6', S: '#e4eaf2', x: '#66717f', t: '#4ff0d2', q: '#f58b26', e: '#efe2c4', E: '#cdb88c',
};
export function sprite(name, scale = 2) {
  return memo(`s${name}|${scale}`, () => {
    const rows = SPR[name], h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const cv = canvas((w + 2) * scale, (h + 2) * scale), g = cv.getContext('2d');
    const at = (x, y) => { const ch = rows[y]?.[x]; return ch && ch !== '.' ? ch : null; };
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const ch = at(x, y);
      const col = ch ? PAL[ch] : (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) ? INK : null;
      if (col) { g.fillStyle = col; g.fillRect((x + 1) * scale, (y + 1) * scale, scale, scale); }
    }
    return cv;
  });
}
export function stamp(ctx, name, x, y, scale = 2) {
  const s = sprite(name, scale);
  ctx.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2));
}

const SPR = {
  dango: ['...ppp...', '..pwppp..', '..ppppp..', '...www...', '..wwwww..', '..wwwwe..', '...lll...', '..lLlll..', '..lllll..', '....n....', '....n....'],
  cheese: ['......yyy.', '....yyyyyy', '..yyyYYyyy', 'yyyyyyyyyy', 'oooooooooo', 'yyyooyyyyy', 'yyyooyyooy', 'yyyyyyyooy', 'yyyyyyyyyy'],
  cookie: ['..EEEEE..', '.EeEENEE.', 'EeENEEEEE', 'EEEEEENEE', 'ENEEEEEEE', 'EEEENEEEE', 'EEEEEEENE', '.EENEEEE.', '..EEEEE..'],
  donut: ['..ppppp..', '.pwppypp.', 'ppbppppwp', 'ppp...ppp', 'pyp...pbp', 'ppp...ppp', 'pppwpyppp', '.EpppppE.', '..EEEEE..'],
  battery: ['..SSS..', 'yyyyyyy', 'yYyyyyo', 'yYywyyo', 'yYwwwyo', 'yYywyyo', 'xxxxxxx', 'xsxxxxx', 'xsxxxxx', 'xxxxxxx'],
  apple: ['.....N....', '....Nmmm..', '.rrrNrrm..', 'rppprrrrr.', 'rpprrrrrr.', 'rprrrrrrR.', 'rrrrrrrrR.', 'rrrrrrrRR.', '.rrrrrRR..', '..RR.RR...'],
  cactus: ['...pp.....', '...lp.....', '..lLll..p.', '..lLlm.ll.', 'l.lLlm.lm.', 'll.Llmllm.', '.llLllmm..', '..lLlm....', '..lLlm....', '.nnnnnn...', '..nNNn....'],
  shell: ['...pppp...', '.ppwppwpp.', 'ppwppppwpp', 'pwppwppwpp', 'pwppwppwpp', '.pwpwpwpp.', '.pwpwpwpp.', '..pppppp..', '...prrp...', '..rrrrrr..'],
  chili: ['.......mm', '......mm.', '....rrrr.', '...rrprrr', '...rprrrR', '..rrprrR.', '..rrrrR..', '.rrrRR...', 'rrRR.....', 'R........'],
  cherry: ['......mm..', '....mm.m..', '...m...m..', '..m....m..', '.rrr..rrr.', 'rprrrrprrr', 'rprrRrprrR', 'rrrRRrrrRR', '.RRR..RRR.'],
  coin: ['..yyyyy..', '.yYYYYyy.', 'yYYyyyyyo', 'yYyyooyyo', 'yYyyooyyo', 'yYyyooyyo', 'yyyyyyyoo', '.yyyyyoo.', '..ooooo..'],
  gold: ['....yy....', '....YY....', '...yYYy...', 'yyyYYYYyyy', '.yYYYYYyo.', '..yYYYyo..', '..yYYyyo..', '.yYyooyyo.', '.yyo..oyo.', '.oo....oo.'],
  magnet: ['rrr...rrr', 'SSS...SSS', 'rrr...rrR', 'rrr...rrR', 'rrr...rrR', 'rrrr.rrrR', '.rrrrrrR.', '..rrRRR..'],
  slow: ['.BBBBBBB.', '..wSSSw..', '..wBBBw..', '...wBw...', '....w....', '...w.w...', '..w.B.w..', '..wBBBw..', '.BBBBBBB.'],
  double: ['v...v.VVV.', 'vv.vv.V.VV', '.vvv....VV', '..v....VV.', '.vvv..VV..', 'vv.vv.V...', 'v...v.VVVV'],
  shield: ['....t....', '.ttttttt.', 'ttwwtttgg', 'ttwttttgg', 'ttwttttgg', '.tttttgg.', '.ttttggg.', '..ttggg..', '....g....'],
  scissors: ['S.......S', 'SS.....SS', '.SS...SS.', '..SS.SS..', '...SsS...', '..rr.rr..', '.r.r.r.r.', '.r.r.r.r.', '.rrr.rrr.'],
  lock: ['..sss..', '.s...s.', '.s...s.', 'yyyyyyy', 'yyykyyo', 'yyykyyo', 'ooooooo'],
};
export const foodSprite = (theme) => theme.food;

// Wall block. Each theme brings its own material and colors.
export function brick(ctx, x, y, theme) {
  const [kind, base, hi, lo] = theme.wall;
  ctx.drawImage(memo('w' + theme.id, () => {
    const cv = canvas(C, C), g = cv.getContext('2d'), R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    if (kind === 'stone') { // rounded boulder
      disc(g, 17, 17, 17, INK); R(INK, 1, 9, 32, 20); R(INK, 5, 3, 24, 30);
      R(base, 3, 10, 28, 18); R(base, 7, 5, 20, 26); R(hi, 7, 5, 18, 4); R(hi, 3, 10, 4, 9); R(lo, 7, 27, 20, 4); R(lo, 27, 14, 4, 13);
      R(lo, 13, 12, 2, 6); R(lo, 15, 16, 6, 2); R(lo, 20, 18, 2, 5); R(hi, 10, 10, 4, 2);
    } else if (kind === 'crate') {
      R(INK, 0, 0, C, C); R(hi, 2, 2, C - 4, C - 4); R(base, 7, 7, 20, 20);
      for (let i = 0; i < 20; i++) { R(hi, 7 + i, 7 + i, 3, 2); R(hi, 25 - i, 7 + i, 3, 2); }
      for (const k of [6, 27]) { R(INK, k, 6, 1, 22); R(INK, 6, k, 22, 1); }
      for (const a of [3, 29]) for (const b of [3, 29]) R(lo, a, b, 2, 2);
    } else if (kind === 'scribble') { // pencil hatching
      for (let i = 4; i < 60; i += 4) for (let k = 0; k < i; k++) { const a = 3 + k, b = i - k; if (a < 31 && b > 2 && b < 31) R(i % 8 ? hi : base, a, b, 1, 1); }
      for (const k of [1, 31]) { R(lo, 1, k, 32, 2); R(lo, k, 1, 2, 32); } R(lo, 0, 4, 1, 26); R(lo, 5, 0, 24, 1);
    } else if (kind === 'choc') {
      R(INK, 0, 0, C, C); R(base, 2, 2, 30, 30);
      for (const a of [3, 18]) for (const b of [3, 18]) { R(lo, a, b, 13, 13); R(hi, a, b, 12, 2); R(hi, a, b, 2, 12); R(base, a + 2, b + 2, 9, 9); }
    } else { // riveted plate
      R(INK, 0, 0, C, C); R(base, 2, 2, 30, 30); R(hi, 2, 2, 30, 2); R(hi, 2, 2, 2, 30); R(lo, 2, 30, 30, 2); R(lo, 30, 2, 2, 30);
      R(lo, 9, 9, 16, 16); R(base, 11, 11, 14, 14); R(hi, 11, 23, 14, 2);
      for (const a of [5, 27]) for (const b of [5, 27]) R(hi, a, b, 2, 2);
    }
    return cv;
  }), x, y);
}

// --- bitmap text ----------------------------------------------------------
const GL = { 0: '14,27,27,27,14', 1: '12,28,12,12,30', 2: '30,3,14,24,31', 3: '30,3,14,3,30', 4: '27,27,31,3,3', 5: '31,24,30,3,30', 6: '14,24,30,27,14', 7: '31,3,6,12,12', 8: '14,27,14,27,14', 9: '14,27,15,3,14', '+': '4,4,31,4,4', '!': '12,12,12,0,12', '-': '0,0,14,0,0',
  A: '14,27,31,27,27', B: '30,27,30,27,30', C: '15,24,24,24,15', D: '30,27,27,27,30', E: '31,24,30,24,31', F: '31,24,30,24,24', G: '15,24,27,27,15', H: '27,27,31,27,27', I: '30,12,12,12,30', J: '7,3,3,27,14', K: '27,30,28,30,27', L: '24,24,24,24,31', M: '17,27,31,27,27', N: '25,29,31,23,19', O: '14,27,27,27,14', P: '30,27,30,24,24', Q: '14,27,27,30,15', R: '30,27,30,27,27', S: '15,24,14,3,30', T: '30,12,12,12,12', U: '27,27,27,27,14', V: '27,27,27,14,4', W: '17,17,21,31,27', X: '27,14,4,14,27', Y: '27,27,14,4,4', Z: '31,6,12,24,31', ' ': '0,0,0,0,0' };
export function text(ctx, str, x, y, color = CREAM, scale = 2) {
  str = String(str).toUpperCase();
  const cv = memo(`t${str}|${color}|${scale}`, () => {
    const c = canvas((str.length * 6 + 2) * scale, 8 * scale), g = c.getContext('2d');
    const draw = (dx, dy, col) => {
      g.fillStyle = col;
      [...str].forEach((ch, i) => (GL[ch] || GL[' ']).split(',').forEach((row, j) => {
        for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) g.fillRect((1 + i * 6 + b + dx) * scale, (1 + j + dy) * scale, scale, scale);
      }));
    };
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [0, 2], [1, 2], [-1, 1]]) draw(a, b, INK);
    draw(0, 0, color);
    return c;
  });
  ctx.drawImage(cv, Math.round(x - cv.width / 2), Math.round(y - cv.height / 2));
}

// --- floors ---------------------------------------------------------------
const mix = (a, b, k) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const px = (g, c, x, y, w = 2, h = 2) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const plus = (g, c, x, y) => { px(g, c, x - 4, y, 4, 2); px(g, c, x + 2, y, 4, 2); px(g, c, x, y - 4, 2, 4); px(g, c, x, y + 2, 2, 4); };

const DECOR = {
  eve(g, x, y, i, j, r) { // cobbles with a few stars reflected in them
    px(g, '#3d3169', x + 2, y + 2, 30, 1); px(g, '#241b45', x, y, 1, C); px(g, '#241b45', x, y, C, 1);
    if (r() < 0.16) { const a = x + 10 + r() * 12, b = y + 10 + r() * 12; px(g, '#7a68b8', a, b - 2, 2, 6); px(g, '#7a68b8', a - 2, b, 6, 2); }
    if (i % 6 === 3 && j % 6 === 3) { disc(g, x + 17, y + 17, 9, '#5a4a92'); disc(g, x + 21, y + 14, 8, (i + j) % 2 ? '#33285c' : '#2c2252'); }
  },
  snow(g, x, y, i, j, r) { // squared paper with doodles
    px(g, '#c3d6ea', x, y, C, 1); px(g, '#c3d6ea', x, y, 1, C); px(g, '#e2eaf1', x + 17, y, 1, C); px(g, '#e2eaf1', x, y + 17, C, 1);
    if (r() > 0.07) return;
    const c = ['#9db0d8', '#e3a0a0', '#a5c99a'][Math.floor(r() * 3)], k = r();
    if (k < 0.4) for (let q = 0; q < 6.3; q += 0.12) px(g, c, x + 17 + Math.cos(q) * 9, y + 17 + Math.sin(q) * 9, 1, 1);
    else if (k < 0.7) for (let q = 0; q < 16; q++) { px(g, c, x + 9 + q, y + 9 + q, 1, 1); px(g, c, x + 25 - q, y + 9 + q, 1, 1); }
    else for (let q = 0; q < 24; q++) px(g, c, x + 5 + q, y + 17 + Math.sin(q / 2.2) * 5, 1, 2);
  },
  rink(g, x, y, i, j, r) { // sprinkles
    for (let k = 0; k < 2; k++) { const c = ['#ff8fb0', '#8fd3f0', '#ffd15c', '#b79af0', '#93d9a4'][Math.floor(r() * 5)], h = r() < 0.5; px(g, c, x + 5 + r() * 22, y + 5 + r() * 22, h ? 6 : 2, h ? 2 : 6); }
  },
  freeze(g, x, y, i, j, r) { // printed tracks and pads
    const c = '#1f7a5c', k = Math.floor(r() * 5);
    if (k === 0) { px(g, c, x, y + 16, C, 2); } else if (k === 1) { px(g, c, x + 16, y, 2, C); }
    else if (k === 2) { px(g, c, x, y + 16, 17, 2); px(g, c, x + 16, y + 16, 2, 18); disc(g, x + 17, y + 17, 4, '#c79a3a'); disc(g, x + 17, y + 17, 2, '#0b3a2d'); }
    else if (k === 3 && r() < 0.4) { px(g, '#0a2e25', x + 9, y + 11, 16, 12); for (let q = 0; q < 4; q++) { px(g, '#9fb0ac', x + 10 + q * 4, y + 8, 2, 3); px(g, '#9fb0ac', x + 10 + q * 4, y + 23, 2, 3); } }
  },
  garden(g, x, y, i, j, r) {
    for (let k = 0; k < 3; k++) { const a = x + 4 + r() * 24, b = y + 6 + r() * 22; px(g, '#6da536', a, b, 2, 4); px(g, '#6da536', a + 4, b + 1, 2, 3); }
    if (r() < 0.13) { const a = x + 14, b = y + 14, c = r() < 0.5 ? '#ffffff' : '#ffd6e6'; px(g, c, a - 2, b, 6, 2); px(g, c, a, b - 2, 2, 6); px(g, '#f6c12f', a, b); }
  },
  dunes(g, x, y, i, j, r) {
    const o = r() * 12;
    if (r() < 0.6) { px(g, '#d3a452', x + 4 + o, y + 12, 8, 2); px(g, '#d3a452', x + 10 + o, y + 14, 8, 2); px(g, '#f7dca0', x + 4 + o, y + 14, 6, 2); }
    if (r() < 0.12) { px(g, '#b98a43', x + 20, y + 22, 6, 4); px(g, '#e9cd92', x + 20, y + 22, 4, 2); }
  },
  reef(g, x, y, i, j, r) {
    if (r() < 0.55) { const a = x + 4 + r() * 14, b = y + 6 + r() * 20; px(g, '#1f98a6', a, b, 6, 2); px(g, '#1f98a6', a + 6, b + 2, 6, 2); px(g, '#1f98a6', a + 12, b, 4, 2); }
    if (r() < 0.08) { const c = r() < 0.5 ? '#e8788c' : '#f0b45e'; px(g, c, x + 12, y + 14, 2, 8); px(g, c, x + 16, y + 10, 2, 12); px(g, c, x + 20, y + 15, 2, 7); px(g, c, x + 12, y + 20, 10, 2); }
  },
  magma(g, x, y, i, j, r) {
    let a = x + r() * 30, b = y + r() * 30;
    const hot = r() < 0.22;
    for (let k = 0; k < 7; k++) { px(g, hot ? '#e0541e' : '#46303a', a, b, 4, 2); if (hot && k % 2) px(g, '#ffb03a', a, b); a += r() < 0.5 ? 2 : 4; b += (r() - 0.4) * 6; }
  },
  arcade(g, x, y) { px(g, '#3a2470', x, y, C, 1); px(g, '#3a2470', x, y, 1, C); px(g, '#7a3bd0', x - 1, y - 1, 3, 3); },
};

export function floor(theme) {
  return memo('f' + theme.id, () => {
    const cv = canvas(BW, BH), g = cv.getContext('2d'), r = noise(theme.id.length * 977 + theme.id.charCodeAt(0));
    if (theme.id === 'hearth') {
      // Long floorboards with grain, knots and nails.
      for (let j = 0; j < H; j++) {
        let x = -Math.floor(r() * 120);
        while (x < BW) {
          const w = 110 + Math.floor(r() * 90), y = j * C, c = mix('#a87140', '#c08a52', r());
          px(g, c, x, y, w, C); px(g, mix(c, '#ffe0b0', 0.22), x, y, w, 2); px(g, '#7d4f2a', x, y + C - 2, w, 2); px(g, '#7d4f2a', x + w - 2, y, 2, C);
          for (let k = 0; k < 4; k++) px(g, mix(c, '#6a4020', 0.28), x + r() * w * 0.6, y + 6 + r() * 22, w * 0.3, 1);
          if (r() < 0.3) { const a = x + 30 + r() * 50, b = y + 17; px(g, '#8a5a30', a - 5, b - 3, 12, 7); px(g, '#6a4020', a - 2, b - 1, 6, 3); }
          px(g, '#5e3a1e', x + 5, y + 7); px(g, '#5e3a1e', x + 5, y + 24); px(g, '#5e3a1e', x + w - 9, y + 7); px(g, '#5e3a1e', x + w - 9, y + 24);
          x += w;
        }
      }
    } else {
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        px(g, (i + j) % 2 ? theme.a : theme.b, i * C, j * C, C, C);
        px(g, theme.light ? 'rgba(90,60,40,.06)' : 'rgba(255,255,255,.035)', i * C, j * C + C - 1, C, 1);
      }
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) DECOR[theme.id]?.(g, i * C, j * C, i, j, r);
    }
    const v = g.createRadialGradient(BW / 2, BH / 2, BW * 0.55, BW / 2, BH / 2, BH * 0.68);
    v.addColorStop(0, 'rgba(10,4,16,0)'); v.addColorStop(1, `rgba(10,4,16,${theme.light ? 0.16 : 0.34})`);
    g.fillStyle = v; g.fillRect(0, 0, BW, BH);
    return cv;
  });
}

// --- frames ---------------------------------------------------------------
// Drawn over the board so snow caps and icicles can hang into it.
export function frame(theme) {
  return memo('F' + theme.id, () => {
    const FW = BW + PAD * 2, FH = BH + PAD * 2, cv = canvas(FW, FH), g = cv.getContext('2d'), r = noise(41);
    const ring = (fn) => { for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { if (y >= PAD && y < FH - PAD && x === PAD) x = FW - PAD; const c = fn(x, y, Math.min(x, y, FW - 1 - x, FH - 1 - y)); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } } };
    const speck = (cols) => { const t = {}; return (x, y) => t[`${x >> 1},${y >> 1}`] ??= cols[Math.floor(r() * cols.length)]; };
    const inner = (x, y, d, c) => (d === PAD - 1 ? INK : c);
    const id = theme.id;
    if (id === 'eve') { // dark wood with a string of paper lanterns
      ring((x, y, d) => inner(x, y, d, d === 2 ? '#8a4a4e' : '#5c2c3a'));
      for (let x = 0; x < FW; x++) px(g, '#1c1230', x, 8 + Math.abs(Math.sin(x / 57 * Math.PI)) * 5, 1, 1);
      for (let i = 0; i < 8; i++) { const x = 28 + i * 57, c = [['#f2643d', '#ffb35c'], ['#f6c12f', '#fff0ad'], ['#e2486f', '#ffa3b8']][i % 3]; px(g, INK, x - 6, 11, 13, 13); px(g, c[0], x - 5, 13, 11, 9); px(g, c[1], x - 2, 13, 5, 9); px(g, '#f6c12f', x - 2, 23, 5, 2); }
    }
    if (id === 'hearth') { ring((x, y, d) => inner(x, y, d, (x + y) % 9 < 2 ? '#8a6a3a' : d < 2 ? '#e6cd96' : '#c9a768')); for (const x of [7, FW - 8]) for (const y of [7, FH - 8]) { disc(g, x, y, 8, INK); disc(g, x, y, 6, '#d9bb80'); disc(g, x, y, 2, '#8a6a3a'); } }
    if (id === 'snow') { // spiral binding on top, pencil-drawn border
      ring((x, y, d) => inner(x, y, d, d < 2 ? '#3f5a9a' : '#5876c2'));
      for (let x = 14; x < FW - 8; x += 18) { px(g, INK, x - 1, 0, 6, 15); px(g, '#d5dce6', x, 0, 4, 13); px(g, '#8f9bb0', x + 3, 0, 1, 13); }
    }
    if (id === 'rink') { // pink icing over a wafer edge
      ring((x, y, d) => inner(x, y, d, (x + y) % 8 < 1 || (x - y + 800) % 8 < 1 ? '#c98a4c' : '#e8b676'));
      for (let x = 0; x < FW; x++) { const h = 8 + Math.round(Math.max(0, Math.sin(x / 11) + Math.sin(x / 29)) * 5); px(g, '#ff7fa8', x, 0, 1, h); px(g, '#ffb3cb', x, 0, 1, 3); px(g, '#c44a78', x, h, 1, 2); }
    }
    if (id === 'freeze') ring((x, y, d) => inner(x, y, d, (y < PAD || y >= FH - PAD ? x : y) % 12 < 7 ? (d < 2 ? '#ffe08a' : '#d9a83c') : '#0a2e25'));
    if (id === 'garden') {
      const s = speck(['#4d8a2a', '#5c9c33', '#3f7622', '#6cad3c']); ring((x, y, d) => inner(x, y, d, s(x, y)));
      for (let k = 0; k < 40; k++) { const side = k % 4, a = r(); const [x, y] = [[a * FW, 3], [a * FW, FH - 4], [3, a * FH], [FW - 4, a * FH]][side]; disc(g, x, y, 2, ['#ffffff', '#fb82a6', '#f6c12f'][k % 3]); }
    }
    if (id === 'dunes') ring((x, y, d) => inner(x, y, d, (y < PAD || y >= FH - PAD ? x : y) % 28 < 2 ? '#8f6a33' : d < 2 ? '#e3bd76' : '#bf9049'));
    if (id === 'reef') {
      const s = speck(['#e8788c', '#d95f78', '#f49aa6', '#c94a68']); ring((x, y, d) => inner(x, y, d, s(x, y)));
      for (let k = 0; k < 26; k++) disc(g, r() * FW, k % 2 ? 3 : FH - 4, 3, k % 3 ? '#f0b45e' : '#fbe3c0');
    }
    if (id === 'magma') { const s = speck(['#2a1a20', '#3a252c', '#4a2c30', '#e0541e', '#2a1a20', '#3a252c', '#332026']); ring((x, y, d) => inner(x, y, d, s(x, y))); }
    if (id === 'arcade') ring((x, y, d) => ['#160f30', '#5a2bb0', '#ff4fa3', '#ffb7dc', '#ff4fa3', '#5a2bb0', '#160f30'][d]);
    return cv;
  });
}
