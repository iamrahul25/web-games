// Local joint coordinates are relative to the hips. The second leg trails by half a stride.
const poses = [
  [22, 16, 21, 42, -0.12],
  [13, 19, 0, 39, 0.1],
  [-3, 21, -24, 40, 0.37],
  [-19, 17, -42, 29, 0.8],
  [-22, 13, -46, 7, 1.08],
  [-11, 15, -34, 2, 1.24],
  [7, 14, -20, 9, 0.85],
  [23, 6, 0, 18, 0.33],
  [28, 2, 15, 26, 0.06],
  [26, 7, 28, 32, -0.27],
];

function frame(t) {
  const n = (t % 1) * poses.length;
  const i = Math.floor(n);
  return poses[i].map((v, k) => v + (poses[(i + 1) % poses.length][k] - v) * (n - i));
}

const ink = '#161317',
  gray = '#403635';
const paths = new Map();
export function runner(c, r, x, floor, trail = false) {
  const silk = r.look.color;
  const t = r.time,
    phase = r.stride / (2 * Math.PI);
  const low = r.slide > 0,
    air = !r.grounded,
    dash = r.dash > 0;
  const drop = r.landing * 43;
  const hip = low ? 15 : air ? 44 : 44 - Math.sin(r.stride * 2) * 3 - drop;
  function shape(d, color = ink) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    c.fillStyle = color;
    c.fill(paths.get(d));
  }
  function bone(x1, y1, x2, y2, width, end, color, wrap = false) {
    const length = Math.hypot(y2 - y1, x2 - x1);
    c.save();
    c.translate(x1, y1);
    c.rotate(Math.atan2(y2 - y1, x2 - x1));
    c.beginPath();
    c.moveTo(-3, -width * 0.39);
    c.lineTo(length * 0.38, -width * 0.55);
    c.lineTo(length + 2, -end * 0.5);
    c.lineTo(length + 3, end * 0.4);
    c.lineTo(length * 0.56, width * 0.56);
    c.lineTo(-4, width * 0.4);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.fillStyle = '#eed9b544';
    for (let i = 0; i < (wrap ? 4 : 2); i++) {
      const a = length * (0.15 + i * 0.18),
        w = (width + ((end - width) * a) / length) * 0.43;
      c.beginPath();
      c.moveTo(a, -w);
      c.lineTo(a + 6, w);
      c.lineTo(a + 2, -w);
      c.fill();
    }
    c.restore();
  }
  function leg(other) {
    let p = frame(phase + (other ? 0.5 : 0));
    if (air) p = other ? [-18, 13, -44, 16, 0.8] : [25, -6, 15, 20, -0.19];
    if (air && r.vy < -200) p = other ? [-6, 16, -32, 21, 1.15] : [23, 8, 27, 33, -0.32];
    if (dash) p = other ? [-24, 11, -50, 25, 0.8] : [24, 5, 8, 32, 0.3];
    if (low) p = other ? [2, -6, -14, 10, 0.1] : [26, 6, 50, 9, -0.72];
    const [kx, ky, fx, fy, a] = p,
      col = other ? '#332a29' : ink;
    bone(kx, ky, fx, fy, 12, 7, col, true);
    bone(-2, -1, kx, ky, 21, 16, col);
    c.save();
    c.translate(fx, fy);
    c.rotate(a);
    shape('M-5 -5H3Q6 0 14 -1L14 3Q4 6 -5 4Z', col);
    c.restore();
  }
  c.save();
  c.translate(x, floor - r.y - hip);
  if (trail) c.globalAlpha *= 0.18;
  if (!trail && r.safe > 0) c.globalAlpha *= 0.6 + 0.28 * Math.sin(t * 42);
  if (!trail && r.shield) {
    c.save();
    c.rotate(t * 1.8);
    c.beginPath();
    c.arc(0, 0, 57, 0, Math.PI * 2);
    c.fillStyle = '#ffc44025';
    c.fill();
    c.strokeStyle = '#f39c1f';
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([27, 12]);
    c.strokeStyle = '#fff7bd';
    c.lineWidth = 3;
    c.stroke();
    c.restore();
  }
  if (r.jumps === 2 && !low && !dash) {
    const f = Math.min(1, (680 - r.vy) / 1120);
    c.rotate(Math.PI * 2 * f * f * (3 - 2 * f));
  }
  leg(true);
  leg(false);
  c.save();
  if (low) c.rotate(1);
  else if (dash) c.rotate(0.52);
  else if (air) c.rotate(-0.12);
  else c.rotate(0.06 * Math.cos(r.stride));
  const reach = air || dash || low ? 1 : Math.sin(r.stride);
  const elbow = 12 + reach * 19,
    hand = elbow + 17;
  bone(14, -24, elbow, -9, 13, 9, gray);
  bone(elbow, -9, hand, -18 - 10 * reach, 9, 7, ink, true);
  shape('M-5 0Q-1 -15 10 -32L24 -28Q27 -19 13 -8L7 5 -8 9 -25 15 -17 6 -31 9 -14 0Z');
  shape('M-4 -3L19 -25 11 -11 18 -16 8 -5Z', gray);
  shape('M-8 -3L10 0 8 4 -9 0Z', '#695749');
  shape('M14 -32Q12 -44 23 -48Q36 -51 37 -39L39 -36 36 -35 34 -28 28 -26 24 -23Z');
  shape('M26 -38L37 -39 35 -36Z', '#ffe5b5');
  if (r.look.name === 'Glacier') shape('M21 -37L37 -35L34 -28 28 -26Z', '#d2feff');
  if (r.look.name === 'Jade spirit') shape('M15 -45L14 -58L22 -47 30 -55 33 -46Z', silk);
  if (r.look.name === 'Sunblade') shape('M-4 -39L23 -58L46 -44Z', '#c78422');
  if (r.look.name === 'Eclipse') shape('M9 -38L-5 -61L19 -48L35 -55L40 -42Z', '#672293');
  if (r.look.name !== 'Crimson') shape('M15 -43L37 -42L36 -39L12 -41Z M-10 -6L10 -2L8 2L-9 -2Z', silk);
  shape('M13 -39Q4 -43 10 -49Q14 -55 20 -46Q15 -38 -7 -48Q2 -39 13 -39M15 -44Q5 -53 -2 -50Q6 -55 15 -47Z');
  shape('M15 -30L28 -24 30 -28 14 -35Z', silk);
  const ax = -5 - reach * 6,
    ay = -14 + 3 * reach;
  const hx = ax - 18,
    hy = ay + (dash ? -9 : 6 * Math.cos(r.stride));
  c.save();
  c.translate(hx, hy);
  c.rotate(low ? -1.03 : dash ? 0.2 : -0.23);
  shape('M-58 -2Q-30 2 -6 -1V2Q-32 5 -58 -2Z');
  shape('M-59 -2Q-33 4 -6 1L-6 2Q-42 6 -59 -2Z', '#c1b9aa');
  shape('M-9 -6H-6V6H-9ZM-6 -2H11V2H-6Z');
  c.restore();
  bone(13, -24, ax, ay, 15, 13, ink);
  bone(ax, ay, hx, hy, 10, 8, ink, true);
  c.restore();
  // Two independently rippling scarf ends anchored at the neck.
  const ox = low ? 35 : dash ? 31 : 17,
    oy = low ? 1 : dash ? -16 : -30;
  for (let k = 0; k < 2; k++) {
    const points = [];
    for (let i = 0; i <= 15; i++) {
      const f = i / 15;
      const wave = Math.sin(f * 7 - t * 13 + k * 1.6) * 8 + Math.cos(t * 8 - f * 4) * 4;
      points.push([ox - f * (k ? 93 : 128), oy + f * (wave * (dash ? 0.24 : 1) - (low ? 24 : 12) + k * 11)]);
    }
    c.beginPath();
    points.forEach(([a, b], i) => c.lineTo(a, b - 4 + i * 0.25));
    for (let i = 15; i >= 0; i--) c.lineTo(points[i][0], points[i][1] + 4 - i * 0.26);
    c.fillStyle = k ? r.look.trim : silk;
    c.fill();
  }
  c.restore();
}
