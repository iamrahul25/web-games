// A person's finger, not a plotter: it speeds up and slows down along each stroke, wanders a little, trembles, sometimes
// goes too far and comes back. Everything comes from the stroke's seed, so Node and the browser get the same hand.
export function hand(stroke) {
  let r = stroke.seed * 7919 + 13; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
  const raw = stroke.pts, P = []; // round the corners (Catmull-Rom), then walk it at even steps
  for (let i = 0; i + 1 < raw.length; i++) { const a = raw[Math.max(0, i - 1)], b = raw[i], c = raw[i + 1], d = raw[Math.min(raw.length - 1, i + 2)]; for (let k = 0; k < 14; k++) { const t = k / 14, q = (n) => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3); P.push([q(0), q(1)]); } }
  P.push(raw.at(-1)); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L.at(-1);
  const at = (s) => { s = Math.max(0, Math.min(len, s)); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[1] - a[1]) / (L[i] - L[i - 1] || 1), -(b[0] - a[0]) / (L[i] - L[i - 1] || 1)]; };
  // two or three pushes of different strength, the way a finger really moves along a long line
  const n = len > 260 ? 3 : len > 110 ? 2 : 1, cuts = [0]; for (let i = 1; i < n; i++) cuts.push((i + (rnd() - .5) * .45) / n); cuts.push(1);
  const ease = (t) => t * t * t * (10 - 15 * t + 6 * t * t), pushes = cuts.slice(1).map((c, i) => ({ s0: cuts[i], s1: c })); const w = pushes.map((p) => (p.s1 - p.s0) * (.8 + rnd() * .5)), W = w.reduce((a, b) => a + b); let t = 0; pushes.forEach((p, i) => { p.t0 = t; t += w[i] / W; p.t1 = t; });
  const go = (u) => { let s = 0; for (const p of pushes) { const o = .22 * (p.t1 - p.t0), k = Math.max(0, Math.min(1, (u - p.t0 + (p.t0 ? o : 0)) / (p.t1 - p.t0 + (p.t0 ? o : 0)))); s += (p.s1 - p.s0) * (.35 * k + .65 * ease(k)); } return s; };
  const f1 = 1.3 + rnd(), f2 = 3 + rnd() * 2, a1 = rnd() * 6, a2 = rnd() * 6, amp = stroke.wander ?? 4;
  return (time) => { // [x, y] at this moment, or null when the finger is up
    const u = (time - stroke.at) / stroke.dur; if (u < 0 || u > 1) return null; const s = go(u), [x, y, nx, ny] = at(s * len), edge = Math.min(1, u * 6, (1 - u) * 6);
    const off = edge * amp * (.7 * Math.sin(s * f1 * 6.28 + a1) + .35 * Math.sin(s * f2 * 6.28 + a2)) + .5 * Math.sin(time * 58 + a1) * edge;
    return [x + nx * off, y + ny * off];
  };
}
/** How fast the game runs at t seconds of the finished shot: keys are [t, speed], with soft changes between them. */
export function speedAt(keys, t) { let a = keys[0]; for (const b of keys) { if (b[0] > t) { const k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } a = b; } return a[1]; }
export const FPS = 60;
/** Every picture of a shot: { dt, time, finger, on } with time = seconds of game. Pictures before `from` are played but not kept. */
export function* frames(shot) {
  const hands = shot.strokes.map(hand); let time = 0; const pre = Math.round((shot.from ?? 0) * FPS), n = Math.round(shot.out * FPS), tap = shot.taps ?? [];
  for (let i = -pre; i < n; i++) { const speed = i < 0 ? 1 : speedAt(shot.speed ?? [[0, 1]], i / FPS), dt = speed / FPS; time += dt; const k = hands.findIndex((h) => h(time)); yield { i, dt, time, stroke: k, finger: k < 0 ? null : hands[k](time) }; }
}
