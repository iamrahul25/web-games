// shared in-page flip pilot: window.__flipPilot(w) sets w.gas / w.brake. On the ground the game's own autopilot drives;
// in the air a bang-bang controller steers the (unwrapped) body angle to the landing slope, plus one full turn when the
// predicted airtime leaves room for a backflip.
window.__flipPilot = function (w) {
  const P = window.__pp || { minT: 2.0, look: 0.42 };
  const c = w.car, T = w.track, [r, f] = w.wheels, TAU = 2 * Math.PI;
  const k = Math.round(c.a / TAU); c.a -= k * TAU; Hill.autopilot(w); c.a += k * TAU;
  if (!r.ground && !f.ground) {
    const hgt = c.y - T.h(c.x), g = w.scene.gravity;
    const tLeft = (c.vy + Math.sqrt(Math.max(0, c.vy * c.vy + 2 * g * Math.max(0, hgt)))) / g;
    if (w.__k0 == null) w.__k0 = Math.round(c.a / TAU);
    if (!w.__flip && w.air > .08 && w.air < .5 && tLeft > P.minT) { w.__flip = 1; w.__flips = (w.__flips || 0) + 1; }
    const want = T.slope(c.x + c.vx * Math.min(tLeft, .35), 1.5) + TAU * (w.__k0 + (w.__flip ? 1 : 0));
    const e = c.a + c.w * P.look - want;
    w.gas = e < -.14 ? 1 : 0; w.brake = e > .14 ? 1 : 0;
  } else { w.__flip = 0; w.__k0 = null; }
};
