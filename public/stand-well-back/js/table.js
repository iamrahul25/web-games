// The table, in inches. x runs left to right, y runs up the table, (0, 0) is the bottom left corner.
// The main field is 0..20 wide, the plunger lane sits to the right of it, 20.2..21.6.
// Pure data: the physics, the renderer and the tests all read the same shapes.

export const BALL_R = 0.54;
export const W = 21.6, H = 40, MID = 10;
export const LANE_X = 20.9;               // middle of the plunger lane
export const ARCH = { x: 10.8, y: 29.2, r: 10.8, inner: 8.6 };
export const MORTAR = { x: 10, y: 23.3, r: 0.95 };

const mx = (x) => 20 - x;                 // mirror across the middle of the main field
const seg = (ax, ay, bx, by, kind = 'wood', extra) => ({ ax, ay, bx, by, kind, r: 0.12, ...extra });
const both = (ax, ay, bx, by, kind, extra) => [seg(ax, ay, bx, by, kind, extra), seg(mx(ax), ay, mx(bx), by, kind, extra)];

// How bouncy each material is, and how much sideways speed a touch costs.
export const MATERIAL = {
  wood: { e: 0.42, f: 0.03 },
  wire: { e: 0.4, f: 0.015 },
  rubber: { e: 0.72, f: 0.05 },
  target: { e: 0.5, f: 0.04 },
  flipper: { e: 0.5, f: 0.03 },
  gate: { e: 0.32, f: 0.05 },
};

const deg = Math.PI / 180;
const on = (r, a) => [ARCH.x + r * Math.cos(a * deg), ARCH.y + r * Math.sin(a * deg)];
const [lx, ly] = on(ARCH.inner, 114.7), [ox, oy] = on(ARCH.r, 114.7);

export const segments = [
  // Outside walls
  seg(-0.12, -4, -0.12, ARCH.y, 'wood', { edge: true }),
  seg(21.72, -4, 21.72, ARCH.y, 'wood', { edge: true }),
  seg(20.1, -4, 20.1, 28.7, 'wood', { r: 0.1, lane: true }),
  seg(20.1, 2.3, 21.7, 2.3, 'gate', { r: 0.1, hidden: true }),            // the plunger tip
  // Bulges that throw a ball coming down the side back towards the flippers
  ...both(0, 21, 1.45, 18.3, 'wood', { bulge: true }), ...both(1.45, 18.3, 0, 15.7, 'wood', { bulge: true }),
  // Orbit guides
  seg(2.2, ARCH.y, 2.2, 22.5, 'wood'), seg(17.84, 34.1, 17.8, 22.5, 'wood'),
  // The two blocks between the orbits and the ramps: sloped roofs so nothing can sit on them
  ...both(2.2, 28.6, 7.35, 25.75, 'wood'),
  // Ramp mouths
  ...both(7.35, 25.75, 7.35, 21.3, 'wood', { mouth: true }), ...both(5.25, 24.6, 5.25, 21.3, 'wood', { mouth: true }),
  // Behind the target banks
  ...both(2.3, 23.35, 5.2, 24.7, 'wood', { back: true }),
  // Mortar mouth (its round top is an arc below)
  seg(9, 21.9, 9, 24, 'wood', { mortar: true }), seg(11, 21.9, 11, 24, 'wood', { mortar: true }),
  // Top lanes
  seg(lx, ly, lx, 33.5, 'wood', { top: true }), seg(9.6, 35.5, 9.6, 33.5, 'wood', { top: true }), seg(12, 35.5, 12, 33.5, 'wood', { top: true }), seg(21.6 - lx, ly, 21.6 - lx, 33.5, 'wood', { top: true }),
  // Inlane guides and the dividers above them
  ...both(1.6, 13.3, 1.6, 8.88, 'wire'), ...both(1.6, 8.88, 6, 6.605, 'wire'),
  // Slingshot sides (their kicking faces are in `slings`)
  ...both(3.3, 13.3, 3.3, 10.1, 'rubber', { sling: true }), ...both(3.3, 10.1, 6.05, 8.55, 'rubber', { sling: true }),
  // One-way gates: `n` is the side that stops the ball
  seg(20.1, 28.7, 21.46, 31.2, 'gate', { r: 0.06, n: [-0.88, 0.475], id: 'laneGate' }),
  seg(lx, ly, ox, oy, 'gate', { r: 0.06, n: [0.908, 0.418], id: 'topGate' }),
];

export const arcs = [
  { x: ARCH.x, y: ARCH.y, r: ARCH.r, a0: 0, a1: 180, kind: 'wood', inside: true },
  { x: ARCH.x, y: ARCH.y, r: ARCH.inner, a0: 114.7, a1: 180, kind: 'wood', w: 0.12 },
  { x: ARCH.x, y: ARCH.y, r: ARCH.inner, a0: 35, a1: 65.3, kind: 'wood', w: 0.12 },
  { x: 10, y: 24, r: 1, a0: 0, a1: 180, kind: 'wood', w: 0.12, mortar: true },
];

export const posts = [
  { x: 1.6, y: 13.4, r: 0.24 }, { x: mx(1.6), y: 13.4, r: 0.24 },
  { x: 5.25, y: 21.2, r: 0.2 }, { x: mx(5.25), y: 21.2, r: 0.2 },
  { x: 7.35, y: 21.2, r: 0.2 }, { x: mx(7.35), y: 21.2, r: 0.2 },
  { x: 2.2, y: 22.4, r: 0.2 }, { x: 17.8, y: 22.4, r: 0.2 },
];

export const bumpers = [
  { id: 0, x: 6.6, y: 31, r: 1.3 }, { id: 1, x: 13.7, y: 31.2, r: 1.3 }, { id: 2, x: 10.2, y: 28.5, r: 1.3 },
];

export const slings = [
  { id: 'L', ax: 3.42, ay: 13.35, bx: 6.15, by: 8.65, n: [0.8647, 0.5023] },
  { id: 'R', ax: mx(3.42), ay: 13.35, bx: mx(6.15), by: 8.65, n: [-0.8647, 0.5023] },
];

// Left bank: strontium red, drops when hit. Right bank: copper blue, stands up.
const bank = (side, i) => {
  const t0 = i / 3 + 0.025, t1 = (i + 1) / 3 - 0.025, x = (t) => 2.5 + 2.6 * t, y = (t) => 22.55 + 1.2 * t;
  const f = side ? mx : (v) => v;
  return { ax: f(x(t0)), ay: y(t0), bx: f(x(t1)), by: y(t1), r: 0.14, kind: 'target' };
};
export const targets = [0, 1, 2].map((i) => ({ id: 'sr' + i, star: 'red', drop: true, ...bank(0, i) }))
  .concat([0, 1, 2].map((i) => ({ id: 'cu' + i, star: 'blue', drop: false, ...bank(1, i) })))
  // One more of each on the lower face of the side bulges, where stray balls find them.
  .concat([0, 1].map((side) => { const f = side ? mx : (v) => v; return { id: side ? 'cu3' : 'sr3', star: side ? 'blue' : 'red', drop: false, wall: true, ax: f(1.32), ay: 17.75, bx: f(0.46), by: 16.2, r: 0.16, kind: 'target' }; }));

// Things the ball rolls over. `up` counts only a ball travelling up the table.
export const rollovers = [
  { id: 'orbitL', ax: 0, ay: 26.8, bx: 2.2, by: 26.8, up: true },
  { id: 'orbitR', ax: 17.8, ay: 26.8, bx: 20, by: 26.8, up: true },
  { id: 'top0', ax: 7.2, ay: 34.4, bx: 9.6, by: 34.4 }, { id: 'top1', ax: 9.6, ay: 34.4, bx: 12, by: 34.4 }, { id: 'top2', ax: 12, ay: 34.4, bx: 14.4, by: 34.4 },
  { id: 'inL', ax: 1.6, ay: 11, bx: 3.3, by: 11 }, { id: 'inR', ax: 16.7, ay: 11, bx: 18.4, by: 11 },
  { id: 'outL', ax: 0, ay: 10.5, bx: 1.6, by: 10.5 }, { id: 'outR', ax: 18.4, ay: 10.5, bx: 20, by: 10.5 },
];
export const spinner = { ax: 0, ay: 25.2, bx: 2.2, by: 25.2 };

// Ramps are rails: above the mouth the ball follows this line in x, y and height, and can roll back.
const railL = [[6.3, 22.4, 0], [6.3, 25, 1.35], [6.05, 27.4, 2.4], [5, 29.1, 2.85], [3.3, 29.6, 2.95], [1.75, 28.6, 2.9], [1.15, 26.4, 2.75], [1.2, 23, 2.5], [1.55, 19.5, 2.15], [2.15, 16.4, 1.65], [2.45, 14.3, 1.1], [2.45, 13, 0.6]];
export const rails = [
  { id: 'L', entry: { ax: 5.3, bx: 7.3, y: 22.4 }, pts: railL },
  { id: 'R', entry: { ax: 12.7, bx: 14.7, y: 22.4 }, pts: railL.map(([x, y, z]) => [mx(x), y, z]) },
];

export const flippers = [
  { id: 'L', x: 6.4, y: 6.05, len: 2.85, r0: 0.45, r1: 0.29, rest: -27, up: 29, dir: 1 },
  { id: 'R', x: mx(6.4), y: 6.05, len: 2.85, r0: 0.45, r1: 0.29, rest: -27, up: 29, dir: -1 },
  // Only there with the "Third flipper" kit
  { id: 'U', x: 18.25, y: 18.6, len: 2.1, r0: 0.38, r1: 0.26, rest: -50, up: 8, dir: -1, extra: true },
];

export const centrePost = { x: 10, y: 3.35, r: 0.28 };

// Where a good shot is heading, for the light aim help: [x, y] of the middle of each opening.
export const AIMS = [[1.15, 23], [3.8, 22.6], [6.3, 21.5], [10, 21.8], [13.7, 21.5], [16.2, 22.6], [18.85, 23]];

// Plunger: how far it is pulled (0..1) to launch speed. Each third of the pull reaches one top lane.
const PULL = [[0, 61.2], [0.333, 64.2], [0.667, 74.3], [1, 88]];
export const plungeSpeed = (p) => { p = Math.max(0, Math.min(1, p)); for (let i = 1; i < PULL.length; i++) { const [a, b] = PULL[i - 1], [c, d] = PULL[i]; if (p <= c) return b + (d - b) * (p - a) / (c - a); } return 88; };
