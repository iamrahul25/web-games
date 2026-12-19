// Farwheel without a screen: worlds are the same every time, start on dry land by a road, have gentle highways and places
// to find, and the car can follow the road for a minute without falling through the land or going mad.
//   node scripts/check-farwheel.mjs [worlds]
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
for (const f of ["core", "world", "car"]) require(`../public/farwheel/${f}.js`);
const FW = globalThis.FW, COUNT = Number(process.argv[2] ?? 8);

let km = 0;
for (let n = 0; n < COUNT; n++) {
  const seed = n ? Math.imul(n, 2654435761) >>> 0 : 1, w = new FW.World(seed, !n), twin = new FW.World(seed, !n), at = `world ${seed}`;
  for (let i = 0; i < 300; i++) {
    const x = Math.sin(i * 12.9) * 20000, z = Math.cos(i * 7.3) * 20000, h = w.height(x, z);
    assert.ok(Number.isFinite(h) && Math.abs(h) < 900, `${at}: height ${h} at ${x}, ${z}`);
    assert.equal(h, twin.height(x, z), `${at}: not the same twice`);
  }
  const home = w.place(0, 0);
  assert.equal(home.kind, "station", `${at}: no waystation at the start`);
  const kinds = new Set(w.places(360, 360, 1600).map((p) => p.kind));
  for (const k of ["ruin", "rings", "ramp", "gate"]) assert.ok(kinds.has(k), `${at}: no ${k} near the start`);

  // the highway: never steep, and never lost
  let p = w.toRoad(360, 360);
  assert.ok(p, `${at}: no road at the start`);
  const start = p;
  for (let i = 0; i < 500; i++) {
    const q = w.toRoad(p[0] + p[2] * 10, p[1] + p[3] * 10);
    assert.ok(q, `${at}: the road stops`);
    const grade = Math.abs(w.height(q[0], q[1]) - w.height(p[0], p[1])) / Math.hypot(q[0] - p[0], q[1] - p[1]);
    assert.ok(grade < 0.6, `${at}: road climbs ${grade}`);
    p = q;
  }

  // the autopilot drives for a minute
  const car = new FW.Car(), normal = (x, z) => FW.V.norm([w.height(x - 0.5, z) - w.height(x + 0.5, z), 1, w.height(x, z - 0.5) - w.height(x, z + 0.5)]), env = { land: { height: (x, z) => w.height(x, z), normal }, world: w, time: 0, lava: false, solid: () => [] };
  car.place(start[0], w.height(start[0], start[1]) + 1.1, start[1], Math.atan2(start[2], start[3]));
  let far = 0, off = 0, was = [...car.p];
  for (let i = 0; i < 60 * 120; i++) {
    car.step(1 / 120, { steer: 0, pitch: 0, boost: false, hop: false, drift: false, hopped: false, ...FW.pilot(car, w, 30) }, env);
    car.ev.length = 0;
    if (i % 60) continue;
    assert.ok(car.p.every(Number.isFinite), `${at}: the car is nowhere`);
    assert.ok(car.p[1] > Math.max(w.height(car.p[0], car.p[2]), -1) - 1.5, `${at}: the car fell through the land`);
    far += Math.hypot(car.p[0] - was[0], car.p[2] - was[2]);
    was = [...car.p];
    const r = w.toRoad(car.p[0], car.p[2]);
    if (!r || Math.hypot(r[0] - car.p[0], r[1] - car.p[2]) > 25) off++;
  }
  assert.ok(far > 700, `${at}: the car only went ${far.toFixed(0)} m`);
  assert.ok(off < 12, `${at}: off the road for ${off / 2} s`);
  km += far / 1000;
}
// flying on a 144 Hz screen: the car as it is drawn moves the same way every frame (its own steps are 120 a second)
{
  const w = new FW.World(1, true), normal = () => [0, 1, 0], env = { land: { height: (x, z) => w.height(x, z), normal }, world: w, time: 0, lava: false, solid: () => [] };
  const car = new FW.Car(), seen = Object.create(car), path = [];
  car.place(360, w.height(360, 360) + 60, 360, 0);
  car.v = [0, 0, 45];
  for (let i = 0, acc = 0; i < 144 * 6; i++) {
    for (acc += 1 / 144; acc >= 1 / 120; acc -= 1 / 120) {
      car.charge = 1;
      car.step(1 / 120, { throttle: 1, steer: 0, pitch: 0, boost: false, hop: true, drift: false, hopped: false }, env);
    }
    car.between(acc * 120, seen);
    path.push([...seen.p]);
  }
  assert.ok(car.flying, "the wings did not open");
  const steps = path.slice(144 * 3).map((p, i, a) => (i ? Math.hypot(...p.map((v, k) => v - a[i - 1][k])) : 0)).slice(1);
  const jump = Math.max(...steps.slice(1).map((v, i) => Math.abs(v / steps[i] - 1)));
  assert.ok(jump < 0.03, `the car shakes in the air: one frame moves it ${(jump * 100).toFixed(0)}% more or less than the one before`);
}
console.log(`ok   ${COUNT} worlds, ${km.toFixed(1)} km driven`);
