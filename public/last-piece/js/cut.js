// The cutting die: turns a grid into interlocking pieces. Pure geometry, no drawing.
// Everything is in board units. Both picture shapes cover the same area, so pieces feel the same size.
export const SHAPES = { wide: { w: 1600, h: 900 }, classic: { w: 1386, h: 1039.5 } };

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sides are numbered clockwise: 0 top, 1 right, 2 bottom, 3 left.
export const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export function cut(cols, rows, seed, B = SHAPES.wide) {
  const r = rng(seed);
  const cw = B.w / cols, ch = B.h / rows, unit = Math.min(cw, ch);
  const u = (j) => (r() * 2 - 1) * j;
  // Corners of the grid wander a little, as they do with a real steel-rule die.
  const at = [];
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
    at.push([
      x * cw + (x > 0 && x < cols ? u(0.035) * unit : 0),
      y * ch + (y > 0 && y < rows ? u(0.035) * unit : 0),
    ]);
  }
  const corner = (x, y) => at[y * (cols + 1) + x];

  // One shared line between two pieces: ten points, three Bezier curves.
  const line = (A, B) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const t = 0.098 + r() * 0.016, dir = r() < 0.5 ? 1 : -1;
    const [a, b, c, d, e] = [u(0.04), u(0.055), u(0.022), u(0.03), u(0.04)];
    const k = unit / len; // keeps knobs round when cells are not square
    const P = (l, w) => [A[0] + dx * l + nx * w * unit * dir, A[1] + dy * l + ny * w * unit * dir];
    const m = 0.5 + b;
    const pts = [
      P(0, 0), P(0.2, a), P(m + d * k, -t + c), P(m - t * k, t + c),
      P(m - (2 * t + d) * k, 3 * t + c), P(m + (2 * t - d) * k, 3 * t + c), P(m + t * k, t + c),
      P(m + d * k, -t + c), P(0.8, e), P(1, 0),
    ];
    return { pts, dir, shape: [m, t, c] };
  };

  const hor = [], ver = [];
  for (let y = 1; y < rows; y++) for (let x = 0; x < cols; x++) hor[y * cols + x] = line(corner(x, y), corner(x + 1, y));
  for (let y = 0; y < rows; y++) for (let x = 1; x < cols; x++) ver[y * (cols + 1) + x] = line(corner(x, y), corner(x, y + 1));

  const pieces = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const tl = corner(x, y), tr = corner(x + 1, y), br = corner(x + 1, y + 1), bl = corner(x, y + 1);
    const top = y > 0 ? hor[y * cols + x] : null, bottom = y < rows - 1 ? hor[(y + 1) * cols + x] : null;
    const left = x > 0 ? ver[y * (cols + 1) + x] : null, right = x < cols - 1 ? ver[y * (cols + 1) + x + 1] : null;
    const flip = (l) => l && [...l.pts].reverse();
    const outline = [
      top ? top.pts : [tl, tr],
      right ? right.pts : [tr, br],
      bottom ? flip(bottom) : [br, bl],
      left ? flip(left) : [bl, tl],
    ];
    // +1 is a knob, -1 a socket, 0 a straight edge. Seen from this piece.
    const sides = [top ? -top.dir : 0, right ? -right.dir : 0, bottom ? bottom.dir : 0, left ? left.dir : 0];
    const shape = [top, right, bottom, left].map((l) => l && l.shape);
    pieces.push({ id: pieces.length, c: x, r: y, hx: (x + 0.5) * cw, hy: (y + 0.5) * ch, outline, sides, shape });
  }
  return { cols, rows, cw, ch, unit, pieces };
}

// Feeds an outline to anything with moveTo/lineTo/bezierCurveTo, relative to the piece's centre.
export function trace(ctx, piece) {
  const X = piece.hx, Y = piece.hy, o = piece.outline;
  ctx.moveTo(o[0][0][0] - X, o[0][0][1] - Y);
  for (const e of o) {
    if (e.length === 2) ctx.lineTo(e[1][0] - X, e[1][1] - Y);
    else for (let i = 1; i < 10; i += 3) {
      ctx.bezierCurveTo(e[i][0] - X, e[i][1] - Y, e[i + 1][0] - X, e[i + 1][1] - Y, e[i + 2][0] - X, e[i + 2][1] - Y);
    }
  }
  ctx.closePath();
}

// Every shared line once, for the preview on the box.
export function seams(ctx, die) {
  for (const p of die.pieces) for (const s of [1, 2]) {
    const e = p.outline[s];
    if (e.length === 2) continue;
    ctx.moveTo(e[0][0], e[0][1]);
    for (let i = 1; i < 10; i += 3) ctx.bezierCurveTo(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], e[i + 2][0], e[i + 2][1]);
  }
}
