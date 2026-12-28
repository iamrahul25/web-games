import { readFileSync } from "node:fs";
import { pick, rnd, saves, sleep } from "../kit.mjs";
const PILOT = readFileSync(new URL("../../drivers/hh-pilot.js", import.meta.url), "utf8");
const PLACE = { flips: ["moon", "bike"], fumes: ["desert", "jeep"], crash: ["moon", "bike"] };

const pilot = {
  url: "/hill-hopper/index.html?debug", mobile: false,
  seconds: (m) => (m === "fumes" ? 17 : 24),
  script: (m) => {
    const [scene, ride] = PLACE[m];
    return saves({ "hill-hopper-v1": { best: { [scene]: 4000 }, coins: 5000, gems: 3, runs: 12, scene, ride, scenes: ["meadow", "desert", "snow", "moon"], rides: ["jeep", "bike", "truck", "racer"], up: { [ride]: { engine: 6, susp: 6, tyres: 6, tank: 8 } }, set: {}, paint: {}, paints: {}, gfx: "high", at: 1 } }) + PILOT;
  },
  async setup(p, run) {
    await p.waitForFunction(() => window.__hill && !document.getElementById("stage").classList.contains("loading"), null, { timeout: 30000 });
    await p.click("#playBtn");
    await sleep(300);
    await p.evaluate(({ m, skip, minT, look }) => {
      window.__pp = { minT, look };
      const H = window.__hill;
      if (m === "fumes") {
        // drive until the next fuel can is a few seconds away
        const can = () => { const w = H.world, o = w.track.items.filter((i) => i.k === "fuel" && !i.got && i.x > w.car.x).sort((a, b) => a.x - b.x)[0]; return o ? o.x - w.car.x : 1e9; };
        for (let i = 0; i < 90 && !(H.world.car.x > 150 && can() < 95 && can() > 70); i++) H.run(0.25);
        window.__can = can;
      } else H.run(skip, window.__flipPilot);
      const w = H.world, proto = Object.getPrototypeOf(w), tick = proto.tick, emit = proto.emit;
      let flips = 0, saved = false, from = 0;
      proto.emit = function (t, o) {
        if (this === H.world) {
          if (t === "bonus" && o.kind === "flip") { flips++; window.__mark(o.name, 3); } else if (t === "bonus" && o.kind === "air") window.__mark("Big air", 1);
          else if (t === "crash") window.__mark("Crash", m === "crash" ? 6 : 0.5); else if (t === "fuel" && !saved && m === "fumes") { saved = true; window.__mark("Saved by the can", 6); }
        }
        return emit.call(this, t, o);
      };
      proto.tick = function () {
        if (this === H.world && !this.over && !this.parked) {
          if (m === "fumes") {
            Hill.autopilot(this);
            const d = window.__can();
            if (!saved && d < 1e9) { from ||= d; this.fuel = d < 7 ? 0 : Math.min(this.fuel, this.veh.tank * (0.015 + 0.2 * (d / from))); }
          } else window.__flipPilot(this);
          // one flip done: from the next jump on, never let go of the gas
          const [r, f] = this.wheels;
          if (m === "crash" && flips >= 1 && !r.ground && !f.ground && this.air > 0.1) { this.gas = 1; this.brake = 0; }
        }
        return tick.call(this);
      };
    }, { m: run.moment, skip: rnd(3, 7), minT: pick([1.25, 1.4, 1.5]), look: rnd(0.33, 0.39) });
  },
  async play(p, run) {
    const over = await run.until(() => window.__hill.world.over);
    if (over) await sleep(over === "crash" ? 1400 : 500);
    if (run.moment === "crash" && over !== "crash") run.bad("it never crashed");
    if (run.moment === "fumes" && !(await p.evaluate(() => window.__marks.some((k) => k.weight === 6)))) run.bad("it did not reach the fuel can");
  },
};

export default pilot;
