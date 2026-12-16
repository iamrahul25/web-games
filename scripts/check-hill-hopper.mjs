// Hill Hopper: checks the car physics and that the track can be driven. `npm run check:hill-hopper`
import "../public/hill-hopper/engine.js";

const { World, Track, SCENES, VEHICLES, PARTS, LEVELS, cost, tune, autopilot, DS } = globalThis.Hill;
let bad = 0;
const check = (ok, what) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) bad++; };
const drive = (w, seconds, pilot) => { for (let i = 0; i < seconds * 60 && !w.over; i++) { pilot?.(w); w.step(1 / 60); if (!Number.isFinite(w.car.x + w.car.y + w.car.a)) throw new Error("the car has a bad number"); } return w; };
const pedals = (gas, brake) => (w) => { w.gas = gas; w.brake = brake; };

// ---------- the car ----------
{
  const c = drive(new World(), 4).car;
  check(Math.abs(c.x) < .02 && Math.abs(c.a) < .01 && Math.abs(c.vy) < .01, "a parked car stands still and level");
}
{
  const w = drive(new World(), 2, pedals(1, 0)), v = w.speed; check(v > 8 && v < 16, `full gas reaches ${(v * 3.6).toFixed(0)} km/h in two seconds`);
  const x = w.car.x; while (w.speed > .5 && w.time < 12) drive(w, 1 / 60, pedals(0, 1)); check(w.car.x - x < 22, `it brakes to a stop in ${(w.car.x - x).toFixed(0)} m`);
}
check(drive(new World(), 2, pedals(0, 1)).speed < -2, "holding the brake from a standstill backs up");
{
  // Dropped from high up: gas must lift the nose, brake must drop it, and either can turn the car right over.
  const fall = (gas, brake) => { const w = new World(); for (const b of [w.car, ...w.wheels]) b.y += 60; drive(w, 2, pedals(gas, brake)); return w; };
  const up = fall(1, 0), down = fall(0, 1), none = fall(0, 0);
  check(up.car.a > 5 && down.car.a < -5 && Math.abs(none.car.a) < .2, `two seconds in the air turn the car ${(up.car.a * 57.3).toFixed(0)}° on gas and ${(down.car.a * 57.3).toFixed(0)}° on the brake`);
  drive(up, .4, pedals(1, 0)); drive(down, .4, pedals(0, 1)); check(up.stats.flips === 1 && down.stats.flips === 1, "a full turn counts as a flip");
}
{
  const at = (fps) => { const w = new World(); for (let i = 0; i < 8 * fps; i++) { w.gas = w.time < 2 || w.time > 4 ? .6 : 0; w.step(1 / fps); } return w.car.x; };
  check(Math.abs(at(60) - at(144)) < .5, "the car drives the same at 60 and 144 frames a second");
}

// ---------- the track ----------
{
  const a = new Track(SCENES.meadow), b = new Track(SCENES.meadow); a.ensure(3000); for (let x = 0; x < 3000; x += 7) b.ensure(x); b.ensure(3000);
  check(a.ys.slice(0, 5000).join() === b.ys.slice(0, 5000).join() && a.items.filter((o) => o.x < 2900).every((o, i) => o.x === b.items[i].x), "the track is the same every time");
  let steep = 0; for (let x = 20; x < 3000; x += DS) steep = Math.max(steep, Math.abs(a.slope(x))); check(steep < .95, `the steepest hill is ${(steep * 57.3).toFixed(0)}°`);
  check(a.items.every((o) => o.y > a.h(o.x) + .3), "no coin or can is under the ground");
}

// ---------- a run ----------
{
  const w = drive(new World(), 600, autopilot); check(w.dist > 1500, `a careful driver gets ${w.dist.toFixed(0)} m before the run ends (${w.over || "still going"})`);
  const f = drive(new World(), 600, pedals(1, 0)); check(f.over === "crash" && f.dist > 60 && f.dist < 900, `holding the gas down ends in a crash at ${f.dist.toFixed(0)} m`);
  const t0 = performance.now(), s = new World(); drive(s, 30, autopilot); const ms = (performance.now() - t0) / 1800; check(ms < 1, `one frame of physics takes ${ms.toFixed(3)} ms`);
}
{
  const w = new World(); w.fuel = .5; drive(w, 30, (q) => { q.gas = q.car.x < 60 ? 1 : 0; }); check(w.over === "fuel", "an empty tank ends the run once the car has rolled to a stop");
}

// ---------- every scene ----------
for (const [id, s] of Object.entries(SCENES)) {
  const t = new Track(s); t.ensure(4000); let steep = 0; for (let x = 20; x < 4000; x += DS) steep = Math.max(steep, Math.abs(t.slope(x)));
  const cans = t.items.filter((o) => o.k === "fuel"), gap = Math.max(...cans.slice(1).map((o, i) => o.x - cans[i].x));
  check(steep < .95 && t.items.every((o) => o.y > t.h(o.x) + .3) && gap <= s.fuelGap[2] + 1, `${s.name}: hills up to ${(steep * 57.3).toFixed(0)}°, fuel at most ${gap.toFixed(0)} m apart, nothing under the ground`);
  for (const ride in VEHICLES) {
    const far = [0, LEVELS].map((n) => drive(new World({ scene: id, vehicle: tune(ride, { engine: n, susp: n, tyres: n, tank: n }) }), 150, (w) => { autopilot(w, .7); w.events.length = 0; }));
    check(far[0].dist > 500 && far[1].dist > 500, `  ${VEHICLES[ride].name} gets ${far[0].dist.toFixed(0)} m as bought and ${far[1].dist.toFixed(0)} m with every upgrade, in up to 150 s`);
  }
}
// Full gas must never turn a car over on the start line, whatever is bolted on.
let flipped = 0;
for (const id in SCENES) for (const ride in VEHICLES) for (let n = 0; n <= LEVELS; n++) {
  const w = drive(new World({ scene: id, vehicle: tune(ride, { engine: n, tyres: n }) }), 600, (q) => { q.gas = 1; q.events.length = 0; if (q.dist > 25) q.over = "far enough"; });
  if (w.over === "crash") { flipped++; console.log(`     ${ride} at level ${n} flips after ${w.dist.toFixed(0)} m in ${id}`); }
}
check(!flipped, "full gas from the start never flips a vehicle in the first 25 m, at any engine level");

// ---------- the garage ----------
{
  let ok = true; for (const ride in VEHICLES) for (const stiff of [-2, 0, 2]) for (const height of [-2, 0, 2]) for (const scene of ["meadow", "moon"]) {
    const w = drive(new World({ scene, vehicle: tune(ride, {}, { stiff, height }) }), 4), hull = w.veh.hull.every(([x, y]) => w.point(x, y)[1] > .03);
    if (!hull || Math.abs(w.car.a) > .03 || Math.abs(w.car.vy) > .02) { ok = false; console.log(`     ${ride} stiff ${stiff} height ${height} in ${scene}: angle ${w.car.a.toFixed(3)}, speed ${w.car.vy.toFixed(3)}, clear of the ground ${hull}`); }
  }
  check(ok, "every vehicle parks level and clear of the ground on every suspension set-up");
  const rise = (p, get) => Object.keys(VEHICLES).every((v) => get(tune(v, { [p]: LEVELS })) > get(tune(v)));
  check(rise("engine", (v) => v.engine.torque) && rise("susp", (v) => v.susp.bump) && rise("tyres", (v) => v.tyre.mu) && rise("tank", (v) => v.tank), "every upgrade improves its part");
  const before = JSON.stringify(VEHICLES); tune("jeep", { engine: 8 }, { height: 2 }); check(JSON.stringify(VEHICLES) === before, "tuning leaves the original vehicle alone");
  const all = Object.keys(PARTS).reduce((t, p) => t + Array.from({ length: LEVELS }, (_, n) => cost("jeep", p, n)).reduce((a, b) => a + b), 0); check(all > 20000 && all < 90000, `every upgrade for the jeep costs ${all} coins`);
}
{
  // How long the next things take to earn, for someone who drives carefully but always loses at 600 m.
  const coins = {}; for (const id in SCENES) coins[id] = drive(new World({ scene: id }), 200, (w) => { autopilot(w, .7); w.events.length = 0; if (w.dist > 600) w.over = "stop"; }).coins;
  check(coins.meadow > 700 && coins.desert > coins.meadow && coins.moon > coins.meadow, `600 m earns ${Object.entries(coins).map(([k, v]) => `${v} in ${k}`).join(", ")}`);
}
console.log(bad ? `\n${bad} failed` : "\nAll good");
process.exit(bad ? 1 : 0);
