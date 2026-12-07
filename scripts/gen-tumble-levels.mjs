// Generates public/tumble-brick/levels.js. Each level is solved by BFS; the hardest valid candidate wins.
// Usage: node scripts/gen-tumble-levels.mjs
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
const require = createRequire(import.meta.url);
const E = require('../public/tumble-brick/engine.js');

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// is: islands, links: connection kinds, sw: switch kinds, need: features the solution must use
const CFG = [
  { name: 'First roll', is: 2, par: [5, 9] },
  { name: 'Stand tall', is: 2, par: [7, 13], holes: 0.12 },
  { name: 'Narrow way', is: 3, par: [10, 18], holes: 0.15, narrow: 1 },
  { name: 'Thin ice', is: 2, par: [8, 16], fragile: 0.3, need: ['f'] },
  { name: 'Tiptoe', is: 3, par: [12, 22], fragile: 0.35, holes: 0.1, need: ['f'] },
  { name: 'Hot floor', is: 3, par: [10, 20], lava: 0.18, need: ['L'] },
  { name: 'Ember steps', is: 3, par: [14, 26], lava: 0.18, fragile: 0.2, need: ['L', 'f'] },
  { name: 'Light touch', is: 3, par: [12, 24], links: ['bridge'], sw: 'o', need: ['switch'] },
  { name: 'Heavy press', is: 3, par: [14, 26], links: ['bridge'], sw: 'x', need: ['switch'] },
  { name: 'Two keys', is: 4, par: [18, 32], links: ['bridge', 'path'], sw: 'ox', fragile: 0.15, need: ['switch'] },
  { name: 'Crumble road', is: 3, par: [12, 24], crumble: 0.7, need: ['crumble'] },
  { name: 'No way back', is: 4, par: [16, 30], crumble: 0.6, lava: 0.12, need: ['crumble'] },
  { name: 'One way', is: 3, par: [12, 26], arrows: 0.5, need: ['arrow'] },
  { name: 'Traffic', is: 4, par: [18, 32], arrows: 0.45, fragile: 0.2, need: ['arrow'] },
  { name: 'Blink', is: 4, par: [14, 28], links: ['tele', 'path'], holes: 0.1, need: ['teleport'] },
  { name: 'Hot jump', is: 4, par: [18, 32], links: ['tele', 'path'], lava: 0.15, need: ['teleport'] },
  { name: 'Shifting bridges', is: 4, par: [20, 36], links: ['bridge', 'path'], sw: 'o', Bbridge: 1, crumble: 0.4, need: ['switch'] },
  { name: 'Gatekeeper', is: 4, par: [20, 36], links: ['bridge', 'path'], sw: 'x', arrows: 0.4, need: ['switch', 'arrow'] },
  { name: 'Minefield', is: 5, par: [22, 40], fragile: 0.25, lava: 0.15, crumble: 0.4, holes: 0.1, need: ['f'] },
  { name: 'Far shore', is: 5, par: [24, 42], links: ['tele', 'bridge', 'path'], sw: 'o', arrows: 0.35, need: ['teleport', 'switch'] },
  { name: 'Furnace', is: 5, par: [24, 44], links: ['bridge', 'path'], sw: 'x', lava: 0.2, fragile: 0.2, need: ['switch'] },
  { name: 'Last bridge', is: 5, par: [26, 46], links: ['bridge', 'path'], sw: 'ox', Bbridge: 1, crumble: 0.4, need: ['switch', 'crumble'] },
  { name: 'Labyrinth', is: 5, par: [26, 48], arrows: 0.45, holes: 0.15, fragile: 0.2, need: ['arrow'] },
  { name: 'Wormhole', is: 5, par: [26, 50], links: ['tele', 'bridge', 'path'], sw: 'ox', lava: 0.15, crumble: 0.35, need: ['teleport', 'switch'] },
  { name: 'Grand tumble', is: 5, par: [26, 60], links: ['bridge', 'tele', 'path'], sw: 'ox', lava: 0.1, fragile: 0.15, arrows: 0.25, crumble: 0.25, need: ['switch', 'teleport'] },
];

const W = 15, H = 11;

function gen(cfg, r) {
  const ri = (n) => Math.floor(r() * n);
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const kind = Array.from({ length: H }, () => Array(W).fill('')); // island | corridor
  const cdir = Array.from({ length: H }, () => Array(W).fill(''));
  const isl = [];
  for (let k = 0; k < cfg.is; k++) {
    let placed = null;
    for (let t = 0; t < 40 && !placed; t++) {
      const iw = 2 + ri(3), ih = 2 + ri(3);
      let x, y;
      if (!k) { x = ri(2); y = ri(H - ih); }
      else {
        const p = isl[k - 1], gap = 2 + ri(3), d = ['E', 'E', 'S', 'N', 'W'][ri(5)];
        if (d === 'E') { x = p.x + p.w + gap; y = p.y + ri(p.h + ih) - ih + 1; }
        if (d === 'W') { x = p.x - gap - iw; y = p.y + ri(p.h + ih) - ih + 1; }
        if (d === 'S') { y = p.y + p.h + gap; x = p.x + ri(p.w + iw) - iw + 1; }
        if (d === 'N') { y = p.y - gap - ih; x = p.x + ri(p.w + iw) - iw + 1; }
      }
      if (x < 0 || y < 0 || x + iw > W || y + ih > H) continue;
      if (isl.some((o) => x < o.x + o.w + 1 && o.x < x + iw + 1 && y < o.y + o.h + 1 && o.y < y + ih + 1)) continue;
      placed = { x, y, w: iw, h: ih };
    }
    if (!placed) return null;
    isl.push(placed);
  }
  for (const o of isl) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) { g[y][x] = '#'; kind[y][x] = 'i'; }

  const links = cfg.links || ['path'];
  const inIsl = (x, y) => kind[y][x] === 'i';
  let teleUsed = false, switches = [];
  for (let k = 1; k < isl.length; k++) {
    const a = isl[k - 1], b = isl[k];
    let lk = links[ri(links.length)];
    if (lk === 'tele' && teleUsed) lk = 'path';
    if (k === 1 && links.includes('bridge') && !links.includes('tele')) lk = 'bridge';
    if (lk === 'tele') {
      teleUsed = true;
      g[a.y + ri(a.h)][a.x + ri(a.w)] = 't';
      g[b.y + ri(b.h)][b.x + ri(b.w)] = 't';
      continue;
    }
    // L-shaped corridor between random cells of the two islands.
    let x = a.x + ri(a.w), y = a.y + ri(a.h);
    const tx = b.x + ri(b.w), ty = b.y + ri(b.h);
    const wide = !cfg.narrow && r() < 0.35;
    const xFirst = r() < 0.5;
    const cells = [];
    const go = (axis) => {
      if (axis === 'x') while (x !== tx) { x += Math.sign(tx - x); cells.push([x, y, tx > x - 1 ? 'E' : 'W']); }
      else while (y !== ty) { y += Math.sign(ty - y); cells.push([x, y, ty > y - 1 ? 'S' : 'N']); }
    };
    if (xFirst) { go('x'); go('y'); } else { go('y'); go('x'); }
    const corridor = cells.filter(([cx, cy]) => !inIsl(cx, cy));
    const bridge = lk === 'bridge';
    corridor.forEach(([cx, cy, d], i) => {
      g[cy][cx] = bridge ? 'b' : '#'; kind[cy][cx] = 'c'; cdir[cy][cx] = d;
      if (wide && !bridge) {
        const [ox, oy] = d === 'E' || d === 'W' ? [cx, cy + 1] : [cx + 1, cy];
        if (oy < H && ox < W && g[oy][ox] === '.') { g[oy][ox] = '#'; kind[oy][ox] = 'c'; cdir[oy][ox] = d; }
      }
    });
    if (bridge) {
      const sws = cfg.sw || 'o';
      const s = sws[ri(sws.length)];
      const src = isl[ri(k)];
      let sx, sy, tries = 0;
      do { sx = src.x + ri(src.w); sy = src.y + ri(src.h); } while (g[sy][sx] !== '#' && ++tries < 20);
      if (g[sy][sx] !== '#') return null;
      g[sy][sx] = s; switches.push([sx, sy]);
    }
  }
  // Bridges that start shown and vanish when a switch is pressed.
  if (cfg.Bbridge && switches.length) {
    const cand = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kind[y][x] === 'c' && g[y][x] === '#') cand.push([x, y]);
    for (const [x, y] of cand) if (r() < 0.5) g[y][x] = 'B';
  }
  const start = [isl[0].x + ri(isl[0].w), isl[0].y + ri(isl[0].h)];
  const last = isl[isl.length - 1];
  const goal = [last.x + ri(last.w), last.y + ri(last.h)];
  if (g[start[1]][start[0]] !== '#' || g[goal[1]][goal[0]] !== '#') return null;
  const reserved = (x, y) => (x === start[0] && y === start[1]) || (x === goal[0] && y === goal[1]);

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== '#' || reserved(x, y)) continue;
    const isI = kind[y][x] === 'i', isC = kind[y][x] === 'c';
    if (isI && cfg.holes && r() < cfg.holes) { g[y][x] = '.'; continue; }
    if (isI && cfg.lava && r() < cfg.lava) { g[y][x] = 'L'; continue; }
    if (isC && cfg.crumble && r() < cfg.crumble) { g[y][x] = 'c'; continue; }
    if (isC && cfg.arrows && r() < cfg.arrows) { g[y][x] = { E: '>', W: '<', N: '^', S: 'v' }[cdir[y][x]]; continue; }
    if (cfg.fragile && r() < cfg.fragile) { g[y][x] = 'f'; continue; }
  }
  g[start[1]][start[0]] = 'S';
  g[goal[1]][goal[0]] = 'G';
  // Crop to content.
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return g.slice(y0, y1 + 1).map((row) => row.slice(x0, x1 + 1).join(''));
}

function usage(M, path) {
  let s = E.initial(M);
  const used = new Set();
  for (const d of path) {
    const r = E.step(M, s, d);
    for (const [x, y] of E.cells(r.st.b)) {
      const t = E.tileAt(M, x, y);
      if (t === 'f') used.add('f');
      if (E.ARROW[t]) used.add('arrow');
    }
    for (const e of r.ev) used.add(e[0]);
    s = r.st;
  }
  return used;
}

const out = [];
CFG.forEach((cfg, i) => {
  let best = null;
  for (let a = 0; a < 6000 && !(best && a > 2500); a++) {
    const rows = gen(cfg, rng(1000003 * (i + 1) + a * 7919));
    if (!rows) continue;
    const M = E.parse(rows);
    if (!M.start || !M.goal) continue;
    const sol = E.solve(M, 60000);
    if (!sol.path) continue;
    const par = sol.path.length;
    if (par < cfg.par[0] || par > cfg.par[1]) continue;
    const used = usage(M, sol.path);
    const flat = rows.join('');
    if ((cfg.need || []).some((n) => (n === 'L' ? (flat.match(/L/g) || []).length < 3 : !used.has(n)))) continue;
    const score = par + sol.explored * 0.004;
    if (!best || score > best.score) best = { rows, par, score, explored: sol.explored, sol: sol.path.join('') };
  }
  if (!best) throw new Error('No level for ' + (i + 1) + ' ' + cfg.name);
  console.log(String(i + 1).padStart(2), cfg.name.padEnd(17), 'par', best.par, 'states', best.explored);
  out.push({ name: cfg.name, par: best.par, map: best.rows, sol: best.sol });
});

writeFileSync(new URL('../public/tumble-brick/levels.js', import.meta.url),
  '/* Generated by scripts/gen-tumble-levels.mjs. Each level was solved by BFS; par is the shortest solution. */\n' +
  'window.TUMBLE_LEVELS = ' + JSON.stringify(out, null, 1) + ';\n');
