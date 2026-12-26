// Canvas drawing: the board, its obstacles, thumbnails and one-shot effects.
let T = THEMES.summer; // current theme
let colorblind = true;
const inkOf = (i) => (colorblind ? [T.colorblindDots[i % 12], T.colorblindDots[i % 12]] : T.dots[i % 12]); // [dot, line]
const dark = (color, percent) => `color-mix(in srgb, ${color}, #000 ${percent}%)`;
const light = (color, percent) => `color-mix(in srgb, ${color}, #fff ${percent}%)`;

// ---- Shapes ----
const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const arc = (x, y, r, from = 0, sweep = 360) => {
  const p = new Path2D();
  p.arc(x, y, r, (from * Math.PI) / 180, ((from + sweep) * Math.PI) / 180);
  return p;
};
const line = (...points) => { const p = new Path2D(); points.forEach(([x, y]) => p.lineTo(x, y)); return p; };
function fill(g, path, color, alpha = 1) {
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.fill(path);
}
function stroke(g, path, color, width, { alpha = 1, cap = 'round', dash = [] } = {}) {
  g.globalAlpha = alpha;
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = cap;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.stroke(path);
}

/** Colorblind symbol of a palette color, as an SVG path about 1 unit in radius. */
function symbol(i) {
  const poly = (n, turn, r = 1, r2 = r) => 'M' + Array.from({ length: n }, (_, k) => {
    const a = (turn + k / n) * Math.PI * 2;
    const d = k % 2 ? r2 : r;
    return `${Math.cos(a) * d},${Math.sin(a) * d}`;
  }).join('L') + 'Z';
  const bar = (w, h) => `M${-w},${-h}H${w}V${h}H${-w}Z`;
  return [
    () => poly(40, 0, 0.8), () => poly(3, -0.25), () => poly(4, 0.125, 0.95), () => poly(4, 0),
    () => poly(10, -0.25, 1.05, 0.45), () => bar(0.34, 1) + bar(1, 0.34), () => poly(5, -0.25), () => poly(6, 0),
    () => poly(3, 0.25), () => bar(1, 0.3), () => bar(0.3, 1), () => poly(8, 1 / 16, 0.85),
  ][i % 12]();
}

function drawDot(g, x, y, r, color, alpha = 1, grow = 1) {
  fill(g, arc(x, y, r * grow), inkOf(color)[0], alpha);
  if (!colorblind) return;
  g.save();
  g.translate(x, y);
  g.scale(r * 0.45, r * 0.45);
  fill(g, new Path2D(symbol(color)), T.board.colorblindSymbol, alpha);
  g.restore();
}

// ---- Obstacles, each centered on (x, y) in a cell of size c ----
function drawWall(g, x, y, s, r) {
  const tile = box(x - s / 2, y - s / 2, s, s, r);
  fill(g, tile, T.board.cellWall);
  g.save();
  g.clip(tile);
  for (let d = -s + s / 6; d < s; d += s / 3) {
    stroke(g, line([x - s / 2 + d, y + s / 2], [x + s / 2 + d, y - s / 2]), T.board.wallStripe, s * 0.4 / 3, { cap: 'butt' });
  }
  g.restore();
}

const DECK = 0.76; // size of bridges, tunnels and rotators, in cells
function drawBridge(g, x, y, c) {
  const d = c * DECK;
  const tile = (dy) => box(x - d / 2, y - d / 2 + dy, d, d, c * 0.18);
  fill(g, tile(c * 0.07), T.board.bridgeShadow);
  fill(g, tile(0), T.board.bridgeBox);
  for (const k of [-0.3, 0.3]) stroke(g, line([x + d * k, y - d * 0.34], [x + d * k, y + d * 0.34]), T.board.bridgeRail, Math.max(1.5, c * 0.05));
  stroke(g, tile(0), T.board.bridgeBorder, Math.max(2, c * 0.07));
}

/** A tunnel or rotator turned `angle` degrees from its first lane. */
function drawPiece(g, kind, x, y, c, angle) {
  const { bridgeBox, bridgeBorder, bridgeShadow } = T.board;
  const d = c * DECK;
  const rim = Math.max(2, c * 0.07);
  const reach = (d - rim) / 2;
  const tunnel = kind === 'tunnel';
  const shape = (dy) => (tunnel ? box(x - d / 2, y - d / 2 + dy, d, d, c * 0.18) : arc(x, y + dy, d / 2));
  fill(g, shape(c * 0.07), bridgeShadow);
  fill(g, shape(0), bridgeBox);
  g.save();
  g.translate(x, y);
  g.rotate((angle * Math.PI) / 180);
  // Turn arrow, placed where the groove leaves room
  const [from, sweep] = tunnel ? [60, 60] : [100, 55];
  const r = d * 0.3;
  const h = d * 0.11;
  const a = ((from + sweep) * Math.PI) / 180;
  const [nx, ny] = [Math.cos(a), Math.sin(a)];
  const tip = (back, out) => [nx * (r + h * out) + ny * h * back, ny * (r + h * out) - nx * h * back];
  const arrow = arc(0, 0, r, from, sweep);
  arrow.addPath(line(tip(0.55, 0.7), tip(-0.35, 0), tip(0.55, -0.7)));
  stroke(g, arrow, bridgeBorder, Math.max(1.2, c * 0.045), { alpha: 0.65 });
  stroke(g, tunnel ? line([-reach, 0], [reach, 0]) : line([0, -reach], [0, 0], [reach, 0]), bridgeBorder, c * 0.24, { cap: 'butt' });
  g.restore();
  stroke(g, shape(0), bridgeBorder, rim);
}

const pulse = (t) => 0.7 + 0.3 * Math.sin(t / 450);
function drawTeleporter(g, x, y, c, color, t) {
  fill(g, arc(x, y, c * 0.46), color, 0.22 * pulse(t));
  const glow = g.createRadialGradient(x, y, 0, x, y, c * 0.36);
  glow.addColorStop(0, `color-mix(in srgb, ${dark(color, 20)} 60%, transparent)`);
  glow.addColorStop(1, color + '26');
  fill(g, arc(x, y, c * 0.36), glow);
  stroke(g, arc(x, y, c * 0.35), color, Math.max(2.5, c * 0.08));
  const spin = ((t / 900) * 180) / Math.PI;
  for (const a of [0, 120, 240]) stroke(g, arc(x, y, c * 0.2, a + spin, 70), dark(color, 15), Math.max(1.5, c * 0.055));
  fill(g, arc(x, y, Math.max(1.5, c * 0.07)), color);
}

/** A warp gate `len` long and `thick` wide, its arrow pointing along (dx, dy). */
function drawWarpGate(g, x, y, thick, len, dx, dy, t) {
  const gate = (grow) => {
    const [w, h] = dx ? [thick + grow, len + grow] : [len + grow, thick + grow];
    return box(x - w / 2, y - h / 2, w, h, (thick + grow) / 2);
  };
  fill(g, gate(thick * 0.9), T.board.warpGlow, pulse(t));
  fill(g, gate(0), T.board.warp);
  const a = thick * 0.3;
  const tip = (side) => [x - dx * a / 2 + dy * a * side, y - dy * a / 2 + dx * a * side];
  stroke(g, line(tip(1), [x + dx * a / 2, y + dy * a / 2], tip(-1)), T.board.warpArrow, Math.max(1.2, thick * 0.18));
}

function drawKeyBadge(g, x, y, c, color, alpha = 1) {
  fill(g, arc(x, y, c * 0.42), color + '40', alpha);
  stroke(g, arc(x, y, c * 0.42), color + 'b3', Math.max(1.5, c * 0.045), { alpha });
}

function drawKey(g, x, y, c, color, alpha = 1) {
  const sy = y - c * 0.03;
  const key = arc(x - c * 0.15, sy, c * 0.12);
  key.addPath(line([x - c * 0.03, sy], [x + c * 0.28, sy]));
  key.addPath(line([x + c * 0.14, sy], [x + c * 0.14, sy + c * 0.12]));
  key.addPath(line([x + c * 0.24, sy], [x + c * 0.24, sy + c * 0.1]));
  stroke(g, key, dark(color, 45), Math.max(4, c * 0.16), { alpha });
  stroke(g, key, color, Math.max(2.5, c * 0.09), { alpha });
}

function drawDoor(g, x, y, c, s, r, color, open) {
  const tile = (inset) => box(x - s / 2 + inset, y - s / 2 + inset, s - inset * 2, s - inset * 2, r);
  if (open) {
    fill(g, tile(0), color + '2e');
    stroke(g, tile(0), color, Math.max(2.5, c * 0.09), { cap: 'butt', dash: [c * 0.12, c * 0.08] });
    return;
  }
  fill(g, tile(0), color);
  stroke(g, tile(c * 0.06), light(color, 35), Math.max(1.5, c * 0.04));
  stroke(g, tile(0), dark(color, 30), Math.max(1.5, c * 0.05));
  const top = y - c * 0.06;
  const shackle = arc(x, top - c * 0.01, c * 0.11, 180, 180);
  shackle.lineTo(x + c * 0.11, top + c * 0.02);
  stroke(g, shackle, '#fff', Math.max(2, c * 0.065));
  fill(g, box(x - c * 0.18, top, c * 0.36, c * 0.27, c * 0.06), '#fff');
  fill(g, arc(x, top + c * 0.11, c * 0.045), dark(color, 25));
  fill(g, box(x - c * 0.018, top + c * 0.11, c * 0.036, c * 0.09, 0), dark(color, 25));
}

// ---- The board ----
const FRAME = 5; // space between the tiles and the frame
const gapOf = (cell) => Math.max(1.5, cell * T.board.cellGap);

/** Largest board that fits. Levels with warps keep a margin for the gates. */
function fitBoard({ w, h, warps }, maxW, maxH) {
  const guess = Math.min(maxW / w, maxH / h);
  const pad = warps?.length ? Math.max(10, guess * Math.max(w, h) * 0.04) : Math.max(0, T.board.borderWidth + FRAME - gapOf(guess));
  const cell = Math.max(0, Math.min((maxW - pad * 2) / w, (maxH - pad * 2) / h));
  return { w, h, pad, cell, width: w * cell + pad * 2, height: h * cell + pad * 2 };
}
const centerOf = ({ w, pad, cell }, i) => [pad + ((i % w) + 0.5) * cell, pad + (Math.floor(i / w) + 0.5) * cell];

/** Straight pieces of a path; warps leave by one edge and come back by the other, teleports leave a gap. */
function segmentsOf(game, geom, path) {
  return path.slice(1).flatMap((node, i) => {
    const [a, b] = [cellOf(path[i]), cellOf(node)];
    const side = game.sideTo(a, b);
    const [p, q] = [centerOf(geom, a), centerOf(geom, b)];
    if (!side) return [];
    if (!game.isWarp(a, b)) return [[p, q]];
    const dx = ((side === 2) - (side === 8)) * geom.cell / 2;
    const dy = ((side === 4) - (side === 1)) * geom.cell / 2;
    return [[p, [p[0] + dx, p[1] + dy]], [[q[0] - dx, q[1] - dy], q]];
  });
}
function joined(segments) {
  const p = new Path2D();
  segments.forEach(([a, b], i) => {
    const prev = segments[i - 1]?.[1];
    if (!prev || prev[0] !== a[0] || prev[1] !== a[1]) p.moveTo(...a);
    p.lineTo(...b);
  });
  return p;
}

/**
 * Draws a game. Options: `angles` of tunnels and rotators, `intro` 0..1, `head` {x, y, color} of the drag,
 * `lead` per pair (extra segments being drawn) and `plain` for the small how-to-play boards.
 */
function drawBoard(g, game, geom, { t = 0, angles = {}, intro = 1, head, lead, plain } = {}) {
  const { w, h, pad, cell } = geom;
  const B = T.board;
  const L = game.level;
  const gap = plain ? 1.5 : gapOf(cell);
  const size = cell - gap * 2;
  const radius = cell * B.cellRadius;
  const lineW = cell * 0.32;
  const at = (i) => centerOf(geom, i);
  const tile = ([x, y], s = size) => box(x - s / 2, y - s / 2, s, s, radius);
  const out = FRAME + B.borderWidth / 2 - gap; // from the grid's edge to the middle of the frame
  const paths = game.view;
  const open = game.doors();
  const line_ = (i) => inkOf(L.colors[i])[1];

  if (!plain) {
    if (B.background !== 'transparent') fill(g, box(0, 0, geom.width, geom.height, 24), B.background);
    stroke(g, box(pad - out, pad - out, w * cell + out * 2, h * cell + out * 2, radius), B.border, B.borderWidth);
  }
  const reach = Math.hypot(w, h) / 2;
  game.kind.forEach((kind, i) => {
    const far = Math.hypot(Math.floor(i / w) - (h - 1) / 2, (i % w) - (w - 1) / 2) / reach;
    const appear = Math.min(1, Math.max(0, intro * 1.8 - far * 0.8)); // tiles pop in from the middle
    const s = size - (1 - appear) * cell * 0.6;
    if (s <= 0) return;
    if (kind === 'wall') drawWall(g, ...at(i), s, radius);
    else fill(g, tile(at(i), s), B.cellEmpty, appear);
  });
  if (!plain) paths.forEach((p, i) => p.forEach((n) => {
    const spot = tile(at(cellOf(n)));
    fill(g, spot, T.background.color);
    fill(g, spot, inkOf(L.colors[i])[0] + '21', game.kind[cellOf(n)] === 'bridge' ? 0.5 : 1);
  }));

  const gate = plain ? 8 : Math.max(6, pad * 0.55);
  for (const warp of L.warps) {
    const k = (+warp.slice(1) + 0.5) * cell + pad;
    if (warp[0] === 'r') {
      fill(g, box(pad + gap, k - size / 2, w * cell - gap * 2, size, radius), B.warpTint);
      drawWarpGate(g, pad - out, k, gate, cell * 0.8, -1, 0, t);
      drawWarpGate(g, pad + w * cell + out, k, gate, cell * 0.8, 1, 0, t);
    } else {
      fill(g, box(k - size / 2, pad + gap, size, h * cell - gap * 2, radius), B.warpTint);
      drawWarpGate(g, k, pad - out, gate, cell * 0.8, 0, -1, t);
      drawWarpGate(g, k, pad + h * cell + out, gate, cell * 0.8, 0, 1, t);
    }
  }
  L.teleporters.forEach((pair, i) => pair.forEach((c) => drawTeleporter(g, ...at(c), cell, TELEPORTER_COLORS[i % 4], t)));
  for (const c in game.turned) drawPiece(g, game.kind[c], ...at(c), cell, angles[c] ?? game.turned[c] * 90);
  L.locks.forEach(([key, door], i) => {
    drawKeyBadge(g, ...at(key), cell, LOCK_COLORS[i % 3], open[i] ? 0.5 : 1);
    if (open[i]) drawDoor(g, ...at(door), cell, size, radius, LOCK_COLORS[i % 3], true);
  });

  // Cut paths stay as ghosts until the drag ends
  if (game.drag) game.paths.forEach((p, i) => {
    if (i === game.drag.pair || p.length === paths[i].length) return;
    const rest = p.slice(Math.max(0, paths[i].length - 1));
    stroke(g, joined(segmentsOf(game, geom, rest)), line_(i), lineW * 0.7, { alpha: 0.3, dash: [lineW * 0.5, lineW * 0.6] });
  });
  paths.forEach((p, i) => stroke(g, joined([...segmentsOf(game, geom, p), ...(lead?.[i] ?? [])]), line_(i), lineW, { alpha: B.lineOpacity }));

  L.bridges.forEach((c) => {
    const [x, y] = at(c);
    drawBridge(g, x, y, cell);
    const i = paths.findIndex((p) => p.includes(c * 4 + 1)); // the path going over
    if (i < 0) return;
    const k = paths[i].indexOf(c * 4 + 1);
    for (const n of [paths[i][k - 1], paths[i][k + 1]]) {
      if (n === undefined) continue;
      const dy = game.sideTo(c, cellOf(n)) === 1 ? -cell / 2 : cell / 2;
      stroke(g, line([x, y], [x, y + dy]), line_(i), lineW, { alpha: B.lineOpacity });
    }
  });
  L.locks.forEach(([key, door], i) => {
    if (!open[i]) drawDoor(g, ...at(door), cell, size, radius, LOCK_COLORS[i % 3], false);
    drawKey(g, ...at(key), cell, LOCK_COLORS[i % 3], open[i] ? 0.5 : 1);
  });
  const dotsIn = Math.min(1, Math.max(0, intro * 2 - 0.8));
  L.paths.forEach((p, i) => {
    const grow = game.complete(i) || plain ? 1 : 1 + 0.05 * Math.sin(t / 380); // open dots breathe
    for (const c of [p[0], p.at(-1)]) drawDot(g, ...at(c), cell * 0.34, L.colors[i], dotsIn, grow);
  });
  for (const { x, y, color } of head ? [head].flat() : []) {
    fill(g, arc(x, y, lineW * 1.05), color, 0.3);
    fill(g, arc(x, y, lineW * 0.42), color);
  }
}

/** Level thumbnail: dots and obstacles only, never the solution. */
function drawMini(g, level, size) {
  const { w, h, colors, paths } = level;
  const game = new Game(level);
  const L = game.level;
  const B = T.board;
  const pad = Math.max(3, Math.round(size * 0.05));
  const c = Math.floor((size - pad * 2) / Math.max(w, h) * 2) / 2;
  const [ox, oy] = [(size - w * c) / 2, (size - h * c) / 2];
  const r = c * B.cellRadius;
  const thin = Math.max(0.5, Math.min(1, c * 0.05));
  const xy = (i) => [ox + (i % w) * c, oy + Math.floor(i / w) * c];
  const bordered = ([x, y], s, color, border, width) => {
    fill(g, box(x, y, s, s, r), color);
    stroke(g, box(x + width / 2, y + width / 2, s - width, s - width, r), border, width);
  };
  fill(g, box(ox, oy, w * c, h * c, r), T.box.surface);
  stroke(g, box(ox, oy, w * c, h * c, r), B.border, thin);
  game.kind.forEach((kind, i) => {
    const [x, y] = xy(i).map((v) => v + 0.5);
    const s = c - 1;
    if (i in game.dotAt) fill(g, box(x, y, s, s, r), inkOf(colors[game.dotAt[i]])[0]);
    else if (kind === 'wall') drawWall(g, x + s / 2, y + s / 2, s, r);
    else if (kind === 'cell') bordered([x, y], s, B.cellEmpty, B.border, thin);
    else bordered([x, y], s, B.bridgeBox, B.bridgeBorder, Math.max(1, c * 0.12));
  });
  const mid = (i) => xy(i).map((v) => v + c / 2);
  L.teleporters.forEach((pair, i) => pair.forEach((k) => stroke(g, arc(...mid(k), c * 0.29), TELEPORTER_COLORS[i % 4], Math.max(1, c * 0.14))));
  L.locks.forEach(([key, door], i) => {
    fill(g, arc(...mid(key), c * 0.22), LOCK_COLORS[i % 3]);
    fill(g, box(...xy(door).map((v) => v + 0.5), c - 1, c - 1, r), LOCK_COLORS[i % 3]);
  });
  const bar = Math.max(2, pad * 0.6);
  for (const warp of L.warps) {
    const k = +warp.slice(1) * c;
    const row = warp[0] === 'r';
    fill(g, row ? box(ox, oy + k, w * c, c, 0) : box(ox + k, oy, c, h * c, 0), B.warpTint);
    for (const end of [-bar - 0.5, (row ? w : h) * c + 0.5]) {
      fill(g, row ? box(ox + end, oy + k + c * 0.1, bar, c * 0.8, bar) : box(ox + k + c * 0.1, oy + end, c * 0.8, bar, bar), B.warp);
    }
  }
}

/** One square showing an obstacle, for pack cards. */
function drawGlyph(g, kind, size) {
  const r = size * T.board.cellRadius;
  if (kind === 'walls') return drawWall(g, size / 2, size / 2, size, r);
  fill(g, box(0, 0, size, size, r), kind === 'warps' ? T.board.warpTint : T.board.cellEmpty);
  g.scale(size / 48, size / 48); // drawn at board size so line widths keep their proportions
  ({
    bridges: () => drawBridge(g, 24, 24, 48),
    warps: () => drawWarpGate(g, 24, 24, 13.4, 38.4, 1, 0, 0),
    teleporters: () => drawTeleporter(g, 24, 24, 48, TELEPORTER_COLORS[0], 0),
    tunnels: () => drawPiece(g, 'tunnel', 24, 24, 48, 0),
    rotators: () => drawPiece(g, 'rotator', 24, 24, 48, 0),
    locks: () => { drawKeyBadge(g, 24, 24, 48, LOCK_COLORS[0]); drawKey(g, 24, 24, 48, LOCK_COLORS[0]); },
  })[kind]();
}

// ---- One-shot effects: each draws itself for k = 0..1 ----
const easeOut = (k) => 1 - (1 - k) ** 3;
const random = (seed, i) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
const EFFECTS = {
  ring(g, k, { x, y, color, r0, r1, width = 3 }) {
    stroke(g, arc(x, y, r0 + (r1 - r0) * easeOut(k)), color, width * (1 - k * 0.7), { alpha: (1 - k) * 0.9 });
  },
  burst(g, k, { x, y, color, radius, seed }) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + random(seed, i) * 0.6;
      const d = easeOut(k) * radius * (0.55 + random(seed, i + 50) * 0.6);
      const r = (1 - k) * (2 + random(seed, i + 99) * 3.5);
      const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d];
      fill(g, arc(px, py, r * 2.2), color, (1 - k) * 0.35);
      fill(g, arc(px, py, r), color, 1 - k);
    }
  },
  wave(g, k, { points, color, size }) { // a spark running along a finished path
    const pos = easeOut(k) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(pos));
    const [x, y] = [0, 1].map((d) => points[i][d] + (points[i + 1][d] - points[i][d]) * (pos - i));
    const alpha = Math.min(1, (1 - k) / 0.15);
    g.save();
    g.shadowColor = color;
    g.shadowBlur = size;
    fill(g, arc(x, y, size), color, alpha * 0.9);
    g.restore();
    fill(g, arc(x, y, size * 0.45), '#fff', alpha);
  },
  flash(g, k, { x, y, w, h, r }) {
    fill(g, box(x, y, w, h, r), T.accent.color, Math.sin(k * Math.PI) * 0.22);
  },
  sweep(g, k, { geom }) { // a shine crossing the solved board
    const { w, h, pad, cell } = geom;
    for (let i = 0; i < w * h; i++) {
      const d = k * (w + h + 6) - (i % w) - Math.floor(i / w);
      if (d > 0 && d < 6) fill(g, box(pad + (i % w) * cell + 1.5, pad + Math.floor(i / w) * cell + 1.5, cell - 3, cell - 3, cell * 0.2), '#fff', Math.sin((d / 6) * Math.PI) * 0.4);
    }
  },
  confetti(g, k, { colors, w, h, seed }) {
    for (let i = 0; i < 70; i++) {
      const delay = random(seed, i + 13) * 0.25;
      const p = (k - delay) / (1 - delay);
      if (p <= 0) continue;
      const s = 5 + random(seed, i + 3) * 5;
      const tall = s * (0.4 + 0.6 * Math.abs(Math.cos(p * 10 + i)));
      g.save();
      g.translate(random(seed, i) * w + Math.sin(p * 8 + i) * 18, -20 + p * (h + 40) * (0.35 + random(seed, i + 7) * 0.65) + p * p * h * 0.4);
      g.rotate(p * 10 + i);
      fill(g, box(-s / 2, -tall / 2, s, tall, 0), colors[i % colors.length], Math.min(1, (1 - p) / 0.2));
      g.restore();
    }
  },
};
