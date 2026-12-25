// Ships, islands and seas, all drawn in code. One unit is one square of the grid.
import { orient } from './boards.js';
import { THEMES } from './themes.js';
import { rng } from './util.js';

const TAU = Math.PI * 2;
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ring = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
const box = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export function shade(hex, k) { // k < 0 darker, > 0 lighter
  const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join('');
}

// Fill the union of some squares as one soft shape: discs joined by thick bars.
function blob(g, pts, r, col, jit = 0, seed = 1) {
  const q = rng(seed), has = new Set(pts.map(String));
  g.fillStyle = g.strokeStyle = col; g.lineCap = g.lineJoin = 'round';
  for (const [x, y] of pts) {
    g.beginPath();
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, R = r * (1 + (q() - .5) * jit); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R); }
    g.closePath(); g.fill(); g.lineWidth = r * .3; g.stroke();
    for (const [dx, dy] of [[1, 0], [0, 1]]) if (has.has([x + dx, y + dy] + '')) { g.lineWidth = r * 1.75; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke(); }
    if (has.has([x + 1, y] + '') && has.has([x, y + 1] + '') && has.has([x + 1, y + 1] + '')) g.fillRect(x, y, 1, 1);
  }
}

/* ---------- ships ---------- */

const isLine = pts => pts.every(p => p[0] === pts[0][0]) || pts.every(p => p[1] === pts[0][1]);

// The hull outline at half-width w. Straight ships get a proper bow; bent ones a rounded body.
function hull(g, pts, w, col, kind) {
  g.fillStyle = g.strokeStyle = col;
  if (isLine(pts)) {
    const n = pts.length - 1, [x0, y0] = pts[0], a = Math.atan2(pts[n][1] - y0, pts[n][0] - x0), e = .43 - (.36 - w);
    g.save(); g.translate(x0, y0); g.rotate(a); g.beginPath();
    if (kind === 'sub') { g.ellipse(-e + w * 1.2, 0, w * 1.2, w, 0, Math.PI / 2, Math.PI * 1.5); g.ellipse(n + e - w * 1.5, 0, w * 1.5, w, 0, -Math.PI / 2, Math.PI / 2); }
    else if (kind === 'star') { g.moveTo(-e, -w * .6); g.lineTo(-e + .16, -w); g.lineTo(n - .1, -w); g.lineTo(n + e, -w * .18); g.lineTo(n + e, w * .18); g.lineTo(n - .1, w); g.lineTo(-e + .16, w); g.lineTo(-e, w * .6); }
    else { g.moveTo(-e + .08, -w * .8); g.quadraticCurveTo(-e + .2, -w, .05, -w); g.lineTo(n - .3, -w); g.quadraticCurveTo(n + .16, -w * .9, n + e + .03, 0); g.quadraticCurveTo(n + .16, w * .9, n - .3, w); g.lineTo(.05, w); g.quadraticCurveTo(-e + .2, w, -e + .08, w * .8); g.quadraticCurveTo(-e - .02, 0, -e + .08, -w * .8); }
    g.closePath(); g.fill(); g.restore();
    return;
  }
  const has = new Set(pts.map(String)), sharp = kind === 'star';
  g.lineWidth = w * 2; g.lineCap = sharp ? 'square' : 'round'; g.lineJoin = sharp ? 'bevel' : 'round';
  for (const [x, y] of pts) for (const [dx, dy] of [[1, 0], [0, 1]]) if (has.has([x + dx, y + dy] + '')) {
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke();
    if (dx && has.has([x, y + 1] + '') && has.has([x + 1, y + 1] + '')) g.fillRect(x, y, 1, 1);
  }
}

// What stands on each square: guns at the ends, the bridge where the hull turns, works between.
function fittings(pts) {
  const has = new Set(pts.map(String)), line = isLine(pts), n = pts.length;
  return pts.map(([x, y], i) => {
    const near = [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(([a, b]) => has.has([x + a, y + b] + ''));
    let a = near.length ? Math.atan2(-near[0][1], -near[0][0]) : 0;
    if (line) {
      const f = Math.atan2(pts[n - 1][1] - pts[0][1], pts[n - 1][0] - pts[0][0]);
      const plan = { 2: 'bg', 3: 'gbg', 4: 'gfbg', 5: 'gfbgg', 6: 'ggfbgg' }[n][i];
      return { x, y, what: plan, a: i < n / 2 - .5 && plan === 'g' ? f + Math.PI : f };
    }
    if (near.length === 1) return { x, y, what: 'g', a };
    const straight = near.length === 2 && near[0][0] === -near[1][0] && near[0][1] === -near[1][1];
    return { x, y, what: straight ? 'f' : 'b', a: straight ? a : 0 };
  });
}

function gun(g, f, S) {
  g.save(); g.translate(f.x, f.y); g.rotate(f.a);
  g.fillStyle = S.line; box(g, .04, -.095, .34, .06, .02); box(g, .04, .035, .34, .06, .02);
  g.fillStyle = S.line; disc(g, 0, 0, .185); g.fillStyle = S.trim; disc(g, 0, 0, .15); g.fillStyle = shade(S.trim, .25); disc(g, -.03, -.03, .07);
  g.restore();
}

const KIND = {
  steel(g, pts, S, def) {
    hull(g, pts, .36, S.line); hull(g, pts, .315, S.hull); hull(g, pts, .22, S.deck);
    const flat = /Carrier|Flagship/.test(def.name) && isLine(pts);
    if (flat) {
      const n = pts.length - 1, a = Math.atan2(pts[n][1] - pts[0][1], pts[n][0] - pts[0][0]);
      g.save(); g.translate(...pts[0]); g.rotate(a);
      g.fillStyle = shade(S.hull, -.28); box(g, -.28, -.25, n + .4, .5, .06);
      g.strokeStyle = S.deck; g.lineWidth = .035; g.setLineDash([.18, .12]); g.beginPath(); g.moveTo(-.2, .04); g.lineTo(n + .06, .04); g.stroke(); g.setLineDash([]);
      g.fillStyle = S.line; box(g, n * .52, -.36, .5, .2, .04); g.fillStyle = S.hull; box(g, n * .52 + .04, -.33, .42, .13, .03); g.fillStyle = S.pop; disc(g, n * .52 + .13, -.265, .045);
      for (let k = 0; k < n; k++) { const x = k * .9 + .1, y = k % 2 ? .13 : -.1; g.fillStyle = S.deck; g.beginPath(); g.moveTo(x + .17, y); g.lineTo(x - .02, y + .13); g.lineTo(x, y + .03); g.lineTo(x - .12, y + .06); g.lineTo(x - .12, y - .06); g.lineTo(x, y - .03); g.lineTo(x - .02, y - .13); g.fill(); }
      g.restore(); return lights(g, pts, S);
    }
    if (/Submarine/.test(def.name)) { hull(g, pts, .27, S.line, 'sub'); hull(g, pts, .23, S.trim, 'sub'); hull(g, pts, .1, shade(S.trim, .3), 'sub'); const m = pts[1]; g.fillStyle = S.line; disc(g, ...m, .2); g.fillStyle = S.hull; disc(g, ...m, .14); g.fillStyle = S.pop; disc(g, ...m, .05); return; }
    for (const f of fittings(pts)) {
      if (f.what === 'g') { gun(g, f, S); continue; }
      g.save(); g.translate(f.x, f.y); g.rotate(f.a);
      if (f.what === 'b') {
        g.fillStyle = S.line; box(g, -.27, -.215, .5, .43, .07); g.fillStyle = shade(S.deck, .35); box(g, -.235, -.18, .43, .36, .05);
        g.fillStyle = S.trim; box(g, -.05, -.14, .17, .28, .04); g.fillStyle = S.pop; box(g, -.19, -.1, .07, .2, .02);
      } else {
        for (const x of [-.15, .15]) { g.fillStyle = S.line; disc(g, x, 0, .125); g.fillStyle = S.pop; disc(g, x, 0, .095); g.fillStyle = S.line; disc(g, x, 0, .055); }
      }
      g.restore();
    }
    lights(g, pts, S);
  },
  sub(g, pts, S) {
    hull(g, pts, .37, S.line, 'sub'); hull(g, pts, .325, shade(S.hull, -.22), 'sub'); hull(g, pts, .25, S.hull, 'sub');
    g.save(); g.translate(-.03, -.06); hull(g, pts, .1, S.deck, 'sub'); g.restore();
    for (const f of fittings(pts)) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.a);
      if (f.what === 'b') { g.fillStyle = S.line; disc(g, 0, 0, .24); g.fillStyle = S.trim; disc(g, 0, 0, .2); g.fillStyle = S.lit; disc(g, 0, 0, .1); g.fillStyle = '#fff'; disc(g, -.03, -.03, .035); }
      else if (f.what === 'g') { g.fillStyle = S.line; box(g, .1, -.045, .24, .09, .03); g.fillStyle = S.lit; disc(g, -.04, 0, .075); }
      else { g.strokeStyle = S.trim; g.lineWidth = .04; for (const x of [-.14, 0, .14]) { g.beginPath(); g.moveTo(x, -.2); g.lineTo(x, .2); g.stroke(); } }
      g.restore();
    }
  },
  star(g, pts, S) {
    hull(g, pts, .37, S.line, 'star'); hull(g, pts, .32, S.hull, 'star'); hull(g, pts, .2, S.deck, 'star'); hull(g, pts, .06, S.trim, 'star');
    for (const f of fittings(pts)) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.a);
      if (f.what === 'b') { g.fillStyle = S.line; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(Math.cos(k * TAU / 6) * .28, Math.sin(k * TAU / 6) * .28); g.fill(); g.fillStyle = S.trim; disc(g, 0, 0, .19); g.fillStyle = S.lit; disc(g, 0, 0, .11); g.fillStyle = '#fff'; disc(g, 0, 0, .05); }
      else if (f.what === 'g') { g.fillStyle = S.line; box(g, -.12, -.2, .34, .4, .03); g.fillStyle = S.trim; box(g, -.09, -.17, .24, .34, .02); g.fillStyle = S.lit; for (const y of [-.1, .04]) box(g, .15, y, .1, .06, .02); }
      else { g.fillStyle = S.trim; for (const y of [-.27, .15]) box(g, -.3, y, .6, .12, .02); g.fillStyle = S.line; for (const x of [-.2, 0, .2]) box(g, x - .015, -.27, .03, .54); }
      g.restore();
    }
  },
  toy(g, pts, S, def, k) {
    if (def.decoy) {
      const [[a, b], [c, d]] = pts;
      g.save(); g.translate((a + c) / 2, (b + d) / 2); g.rotate(Math.atan2(d - b, c - a));
      g.fillStyle = S.line; g.beginPath(); g.ellipse(-.2, 0, .68, .4, 0, 0, TAU); g.fill(); g.fillStyle = '#ffce2e'; g.beginPath(); g.ellipse(-.2, 0, .63, .35, 0, 0, TAU); g.fill();
      g.fillStyle = '#f2b012'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-.32, s * .2, .3, .11, s * -.15, 0, TAU); g.fill(); }
      g.fillStyle = S.line; g.beginPath(); g.ellipse(.72, 0, .17, .15, 0, 0, TAU); g.fill(); g.fillStyle = '#ff7a2a'; g.beginPath(); g.ellipse(.71, 0, .13, .11, 0, 0, TAU); g.fill();
      g.fillStyle = S.line; disc(g, .4, 0, .31); g.fillStyle = '#ffdc55'; disc(g, .4, 0, .265); g.fillStyle = S.line; for (const s of [-1, 1]) disc(g, .5, s * .14, .045);
      g.restore(); return;
    }
    const c = S.set[k % S.set.length];
    hull(g, pts, .4, S.line); hull(g, pts, .355, c); hull(g, pts, .23, S.deck);
    for (const f of fittings(pts)) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.a);
      if (f.what === 'b') { g.fillStyle = S.line; box(g, -.26, -.24, .5, .48, .12); g.fillStyle = c; box(g, -.22, -.2, .42, .4, .09); g.fillStyle = '#fff'; disc(g, 0, 0, .11); g.fillStyle = shade(c, -.3); disc(g, 0, 0, .06); }
      else if (f.what === 'f') { g.fillStyle = S.line; disc(g, 0, 0, .2); g.fillStyle = S.trim; disc(g, 0, 0, .16); g.fillStyle = S.line; disc(g, 0, 0, .08); }
      else { g.fillStyle = S.line; disc(g, 0, 0, .13); g.fillStyle = shade(c, .25); disc(g, 0, 0, .095); }
      g.restore();
    }
  },
  ink(g, pts, S, def, k) {
    // Biro on paper: two loose outlines that do not quite agree, and some hatching.
    hull(g, pts, .37, S.line); hull(g, pts, .345, S.deck);
    g.save(); g.translate(.03, -.025); g.globalAlpha = .55; hull(g, pts, .355, S.line); hull(g, pts, .335, S.deck); g.restore();
    hull(g, pts, .325, S.hull);
    const q = rng(k * 31 + 7); g.strokeStyle = S.line; g.lineWidth = .032; g.lineCap = 'round';
    for (const [x, y] of pts) for (let j = 0; j < 4; j++) { const o = -.24 + j * .13 + q() * .04; g.globalAlpha = .4; g.beginPath(); g.moveTo(x + o, y + .2); g.lineTo(x + o + .14, y + .02 + q() * .06); g.stroke(); }
    g.globalAlpha = 1; g.lineWidth = .05;
    for (const f of fittings(pts)) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.fillStyle = S.deck;
      if (f.what === 'g') { g.beginPath(); g.moveTo(.1, 0); g.lineTo(.36, .02); g.stroke(); disc(g, 0, 0, .13); ring(g, 0, 0, .13); }
      else if (f.what === 'b') { box(g, -.2, -.17, .38, .34); g.strokeRect(-.2, -.17, .38, .34); g.beginPath(); g.moveTo(-.2, -.17); g.lineTo(.18, .17); g.moveTo(.18, -.17); g.lineTo(-.2, .17); g.stroke(); }
      else for (const x of [-.13, .13]) { disc(g, x, 0, .09); ring(g, x, 0, .09); }
      g.restore();
    }
  },
};
function lights(g, pts, S) {
  if (!S.lit) return;
  g.fillStyle = S.lit;
  for (const [x, y] of pts) for (const [a, b] of [[-.2, -.24], [.22, .24]]) { g.globalAlpha = .25; disc(g, x + a, y + b, .09); g.globalAlpha = 1; disc(g, x + a, y + b, .035); }
}

// Ships are drawn once at each size and kept.
const kept = new Map();
export const forgetSprites = () => kept.clear();
export function shipSprite(id, def, k, rot, flip, px, wreck = false) {
  px = Math.max(8, Math.round(px));
  const key = [id, def.name, k, rot, flip, px, wreck].join();
  let c = kept.get(key);
  if (c) return c;
  const pts = orient(def.shape, rot, flip), T = THEMES[id];
  const w = Math.max(...pts.map(p => p[0])) + 1, h = Math.max(...pts.map(p => p[1])) + 1;
  c = document.createElement('canvas'); c.width = Math.ceil((w + .4) * px); c.height = Math.ceil((h + .4) * px);
  const g = c.getContext('2d'), paint = () => KIND[T.ship.kind](g, pts, T.ship, def, k);
  g.scale(px, px); g.translate(.7, .7); // half a square to the center, plus a margin
  if (!wreck && T.ship.kind !== 'ink') { g.save(); g.translate(.05, .1); g.globalAlpha = .28; hull(g, pts, .37, '#000814', T.ship.kind); g.restore(); }
  paint();
  if (wreck) {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = T.ship.kind === 'ink' ? 'rgba(212,42,60,.22)' : T.mode === 'dark' ? 'rgba(20,6,6,.62)' : 'rgba(40,14,18,.6)';
    g.fillRect(-1, -1, w + 2, h + 2);
    const q = rng(k + 9); g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = .05; g.lineJoin = 'bevel';
    for (const [x, y] of pts) { g.beginPath(); g.moveTo(x - .3 + q() * .2, y - .45); for (let j = 0; j < 4; j++) g.lineTo(x - .25 + q() * .5, y - .25 + j * .2); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  c.pts = pts;
  kept.set(key, c);
  return c;
}
export function putShip(g, id, def, k, x, y, rot, flip, px, wreck) {
  const c = shipSprite(id, def, k, rot, flip, px, wreck);
  g.drawImage(c, x - .2, y - .2, c.width / Math.max(8, Math.round(px)), c.height / Math.max(8, Math.round(px)));
}

/* ---------- land ---------- */

function clusters(terrain) {
  const { w, h, rock } = terrain, seen = new Set(), out = [];
  rock.forEach((v, i) => {
    if (!v || seen.has(i)) return;
    const list = [], todo = [i]; seen.add(i);
    while (todo.length) {
      const j = todo.pop(), x = j % w, y = Math.floor(j / w); list.push([x + .5, y + .5]);
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const n = b * w + a; if (a >= 0 && b >= 0 && a < w && b < h && rock[n] && !seen.has(n)) { seen.add(n); todo.push(n); } }
    }
    out.push(list);
  });
  return out;
}
function palm(g, x, y, q) {
  const n = 7, s = .24 + q() * .08, t = q() * 6;
  for (const [ox, oy, c] of [[.05, .08, 'rgba(60,60,20,.3)'], [0, 0, '#1f8a4c']]) {
    g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = .075;
    for (let k = 0; k < n; k++) { const a = t + k / n * TAU; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * s * .7, y + oy + Math.sin(a) * s * .7 - .05, x + ox + Math.cos(a + .25) * s * 1.25, y + oy + Math.sin(a + .25) * s * 1.25); g.stroke(); }
  }
  g.fillStyle = '#8a5a2b'; disc(g, x, y, .05);
}
const LAND = {
  keys(g, pts, q, seed) {
    blob(g, pts, .56, 'rgba(210,255,235,.45)', .25, seed); blob(g, pts, .45, '#f6dfa6', .3, seed + 1); blob(g, pts, .36, '#fbecc4', .3, seed + 2); blob(g, pts, .26, '#7cc35c', .4, seed + 3);
    for (const [x, y] of pts) palm(g, x + q() * .2 - .1, y + q() * .2 - .1, q);
  },
  ice(g, pts, q, seed) {
    blob(g, pts, .5, 'rgba(160,220,245,.4)', .4, seed); blob(g, pts, .42, '#bfe0f0', .5, seed + 1);
    for (const [x, y] of pts) {
      const P = [...Array(6)].map((_, k) => { const a = k / 6 * TAU + q() * .5, R = .3 + q() * .13; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }), top = [x - .04, y - .07];
      P.forEach((p, k) => { const n = P[(k + 1) % 6]; g.fillStyle = ['#ffffff', '#f1fafe', '#d3ebf6', '#a9d2e6', '#bfe0ef', '#eaf6fb'][k]; g.beginPath(); g.moveTo(...top); g.lineTo(...p); g.lineTo(...n); g.fill(); });
    }
  },
  blackout(g, pts, q, seed) {
    blob(g, pts, .47, 'rgba(160,185,240,.14)', .3, seed); blob(g, pts, .4, '#05080f', .4, seed + 1); blob(g, pts, .31, '#1d2539', .4, seed + 2); blob(g, pts, .19, '#2a3450', .5, seed + 3);
    const [x, y] = pts[0]; g.fillStyle = 'rgba(255,207,107,.2)'; disc(g, x, y, .3); g.fillStyle = '#e8e4da'; disc(g, x, y, .13); g.fillStyle = '#c8382e'; disc(g, x, y, .09); g.fillStyle = '#ffe7a8'; disc(g, x, y, .05);
    for (const [a, b] of pts.slice(1)) { g.fillStyle = '#3b4766'; box(g, a - .15, b - .1, .17, .15); box(g, a + .06, b, .13, .13); }
  },
  abyss(g, pts, q, seed) {
    blob(g, pts, .48, 'rgba(95,240,216,.08)', .3, seed); blob(g, pts, .41, '#021014', .5, seed + 1); blob(g, pts, .31, '#123f44', .5, seed + 2); blob(g, pts, .2, '#1f5c5e', .6, seed + 3);
    for (const [x, y] of pts) for (let k = 0; k < 4; k++) { const a = q() * TAU, d = .1 + q() * .22; g.fillStyle = k % 2 ? '#ff6f91' : '#7ffbe6'; g.globalAlpha = .9; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, .025 + q() * .045); g.globalAlpha = 1; }
  },
  cinder(g, pts, q, seed, crater) {
    if (crater) {
      const [x, y] = [crater[0] + .5, crater[1] + .5];
      for (const [r, R, c] of [[.56, 1.24, 'rgba(255,100,30,.18)'], [.48, 1.14, '#120a09'], [.4, 1.04, '#3d2822'], [.2, .84, '#523730']]) { blob(g, pts, r, c, .3, seed); disc(g, x, y, R); }
      g.strokeStyle = '#ff6a1f'; g.lineCap = 'round'; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + q(); g.lineWidth = .04 + q() * .04; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * .7, y + Math.sin(a) * .7); g.lineTo(x + Math.cos(a + .25) * (.85 + q() * .2), y + Math.sin(a + .25) * (.85 + q() * .2)); g.stroke(); }
      g.fillStyle = '#1d110e'; disc(g, x, y, .66); g.fillStyle = '#c23a08'; disc(g, x, y, .54); g.fillStyle = '#ff7a24'; disc(g, x, y, .42); g.fillStyle = '#ffd07a'; disc(g, x - .05, y + .04, .22);
      return;
    }
    blob(g, pts, .47, 'rgba(255,100,30,.14)', .3, seed); blob(g, pts, .41, '#120a09', .5, seed + 1); blob(g, pts, .31, '#4a322b', .5, seed + 2);
    for (const [x, y] of pts) { g.strokeStyle = '#ff7a2a'; g.lineWidth = .045; g.beginPath(); g.moveTo(x - .22, y - .1 + q() * .1); g.lineTo(x - .03, y + .04); g.lineTo(x + .2, y - .08 + q() * .2); g.stroke(); }
  },
  orbit(g, pts, q, seed) {
    blob(g, pts, .45, '#0a0818', .5, seed); blob(g, pts, .39, '#5b5270', .5, seed); g.save(); g.translate(-.04, -.05); blob(g, pts, .29, '#857a9e', .5, seed + 2); g.restore();
    for (const [x, y] of pts) for (let k = 0; k < 3; k++) { const a = q() * TAU, d = q() * .24, R = .05 + q() * .06; g.fillStyle = '#4a4260'; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R); g.fillStyle = '#a59bbf'; disc(g, x + Math.cos(a) * d + .015, y + Math.sin(a) * d + .02, R * .7); }
  },
  grand(g, pts, q, seed) {
    blob(g, pts, .52, 'rgba(255,226,196,.35)', .3, seed); blob(g, pts, .43, '#5d4a58', .4, seed + 1); blob(g, pts, .34, '#9c7b78', .4, seed + 2); blob(g, pts, .22, '#8a9a62', .5, seed + 3);
    const [x, y] = pts[0]; g.fillStyle = '#3a1f3d'; box(g, x - .17, y - .17, .34, .34, .03); g.fillStyle = '#f1dcc6'; box(g, x - .13, y - .13, .26, .26, .02); g.fillStyle = '#b3213f'; disc(g, x, y, .07);
  },
};

/* ---------- the sea itself ---------- */

export const PAD = .72, PAD2 = .38; // room for labels, in squares
export function paintSea(g, board, terrain, labels = true) {
  const id = board.id, T = THEMES[id], S = T.sea, { w, h } = terrain;
  const f = g.createLinearGradient(0, 0, w * .3, h); f.addColorStop(0, S.board[0]); f.addColorStop(1, S.board[1]);
  if (id === 'bath') {
    g.fillStyle = 'rgba(120,50,50,.16)'; box(g, -.3, -.12, w + .6, h + .6, 2.7);
    g.fillStyle = '#e9d9d3'; box(g, -.36, -.36, w + .72, h + .72, 2.7); g.fillStyle = '#ffffff'; box(g, -.32, -.34, w + .6, h + .6, 2.65);
    g.fillStyle = f; box(g, -.06, -.06, w + .12, h + .12, 2.4);
  } else {
    g.fillStyle = 'rgba(0,10,20,.14)'; box(g, -.06, .02, w + .18, h + .16, .2);
    g.fillStyle = S.frame; box(g, -.09, -.09, w + .18, h + .18, .16);
    g.fillStyle = f; box(g, 0, 0, w, h, .06);
  }
  g.strokeStyle = S.grid; g.lineWidth = .035;
  if (id === 'page') {
    const q = rng(11); g.lineWidth = .03; // ruled by hand
    for (let k = 1; k < w; k++) { g.beginPath(); g.moveTo(k + q() * .05, -.04); g.lineTo(k + q() * .06 - .03, h + .05); g.stroke(); }
    for (let k = 1; k < h; k++) { g.beginPath(); g.moveTo(-.05, k + q() * .05); g.lineTo(w + .04, k + q() * .06 - .03); g.stroke(); }
  } else {
    g.beginPath();
    const wet = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !terrain.void[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // Edges of the sea are drawn too where it stops short of the frame.
      if (x < w - 1 && (wet(x, y) || wet(x + 1, y))) { g.moveTo(x + 1, y); g.lineTo(x + 1, y + 1); }
      if (y < h - 1 && (wet(x, y) || wet(x, y + 1))) { g.moveTo(x, y + 1); g.lineTo(x + 1, y + 1); }
    }
    g.stroke();
  }
  const q = rng(w * 7 + h);
  clusters(terrain).forEach((pts, n) => {
    const c = terrain.crater, hot = c && pts.some(([x, y]) => x === c[0] + .5 && y === c[1] + .5);
    (LAND[id] || LAND.grand)(g, pts, q, n * 13 + 3, hot ? c : null);
  });
  if (!labels) return;
  g.fillStyle = S.label; g.textAlign = 'center'; g.textBaseline = 'middle';
  const off = id === 'bath' ? -.56 : -.38;
  g.font = `600 .36px ${T.font ? T.font + ',' : ''}"Hanken Grotesk",sans-serif`;
  // Tiny font sizes round badly in some browsers, so scale up and draw big.
  g.save(); g.scale(.02, .02); g.font = g.font.replace(/[\d.]+px/, '18px');
  for (let x = 0; x < w; x++) g.fillText(String.fromCharCode(65 + x), (x + .5) * 50, off * 50);
  for (let y = 0; y < h; y++) g.fillText(y + 1, off * 50, (y + .5) * 50);
  g.restore();
}

// A slab of ice covering one square; neighbors close up into a floe.
export function iceCell(g, x, y, i, ice, w) {
  const q = rng(i * 17 + 3), n = (dx, dy) => x + dx >= 0 && x + dx < w && ice[(y + dy) * w + x + dx];
  const L = n(-1, 0) ? 0 : .07, R = n(1, 0) ? 1 : .93, U = n(0, -1) ? 0 : .07, D = n(0, 1) ? 1 : .93, j = () => q() * .07;
  g.fillStyle = '#e9f5fb'; g.beginPath();
  g.moveTo(x + L + (L && U ? .12 : 0), y + U); g.lineTo(x + .5, y + U + (U ? j() - .03 : 0)); g.lineTo(x + R - (L && U ? .05 : 0), y + U);
  g.lineTo(x + R, y + .5); g.lineTo(x + R, y + D - (R < 1 && D < 1 ? .13 : 0)); g.lineTo(x + R - (R < 1 && D < 1 ? .1 : 0), y + D);
  g.lineTo(x + .5, y + D); g.lineTo(x + L, y + D - (L ? j() : 0)); g.lineTo(x + L, y + .5); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,150,185,.4)'; g.lineWidth = .025; g.beginPath(); g.moveTo(x + .2 + q() * .2, y + .2); g.lineTo(x + .45 + q() * .1, y + .5); g.lineTo(x + .3 + q() * .4, y + .8); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x + .16 + q() * .3, y + .16 + q() * .3, .22, .05);
}

// Small picture of a board for the chooser.
export function thumb(canvas, board, dpr) {
  const W = canvas.clientWidth || 120, H = canvas.clientHeight || 84;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const g = canvas.getContext('2d'), rows = 4, u = H / rows, w = Math.ceil(W / u) + 1, n = w * (rows + 1);
  const t = { w, h: rows + 1, void: Array(n).fill(false), rock: Array(n).fill(false), ice: Array(n).fill(false) };
  if (board.rocks) for (const [x, y] of board.rocks.crater ? [[4, 1], [3, 1], [5, 1], [4, 0], [4, 2]] : [[4, 0], [4, 1], [1, 3]]) t.rock[y * w + x] = true;
  if (board.rocks?.crater) t.crater = [4, 1];
  if (board.ice) for (const [x, y] of [[0, 2], [0, 3], [1, 2], [3, 3], [4, 3], [5, 3], [5, 2]]) t.ice[y * w + x] = true;
  g.scale(dpr * u, dpr * u);
  g.save(); if (board.id === 'bath') g.translate(.2, .2); paintSea(g, board, t, false);
  t.ice.forEach((v, i) => v && iceCell(g, i % w, Math.floor(i / w), i, t.ice, w));
  const def = board.fleet[1], big = orient(def.shape, 0);
  putShip(g, board.id, def, 1, 0, big.some(p => p[1]) ? 0 : 1, 0, false, u * dpr);
  const small = board.fleet.length - 1; putShip(g, board.id, board.fleet[small], small, 2, board.id === 'bath' ? 2 : 3, 0, false, u * dpr);
  g.restore();
}
