// Hill Hopper: unlocks every scene/vehicle via the save (moon + Grasshopper bike, upgraded), fast-forwards a few seconds,
// then drives with an in-page flip pilot hooked into the physics tick (deterministic: same run every time).
// Run (sim time from start): backflips ~7.5s, ~11.5s, ~20s, ~23s, crash ~27.5s.
import { launch, record, sleep } from "../rec.mjs";
import { readFileSync } from "node:fs";
const SCENE = process.env.SCENE ?? "moon", RIDE = process.env.RIDE ?? "bike", SECS = +(process.env.SECS ?? 24), SKIP = +(process.env.SKIP ?? 5);
const MINT = +(process.env.MINT ?? 1.4), LOOK = +(process.env.LOOK ?? .35), NAME = process.env.NAME ?? "hill-hopper";
const pilot = readFileSync(new URL("./hh-pilot.js", import.meta.url), "utf8");
const b = await launch();
const r = await record(b, {
  name: NAME, url: "/hill-hopper/index.html?debug", mobile: false, seconds: SECS, settle: 2500,
  initScript: `try {
    localStorage.setItem('hill-hopper-v1', JSON.stringify({ best: { ${SCENE}: 400 }, coins: 5000, gems: 3, runs: 12, scene: '${SCENE}', ride: '${RIDE}',
      scenes: ['meadow','desert','snow','moon'], rides: ['jeep','bike','truck','racer'], up: { ${RIDE}: { engine: 6, susp: 6, tyres: 6, tank: 8 } }, set: {}, paint: {}, paints: {}, gfx: 'high', at: Date.now() }));
    localStorage.setItem('oolo.sound.muted', '0');
  } catch {}
  ${pilot}`,
  setup: async (p) => {
    await p.waitForFunction(() => window.__hill && !document.getElementById('stage').classList.contains('loading'), null, { timeout: 30000 });
    await p.click("#playBtn"); await sleep(300);
    await p.evaluate(([skip, minT, look]) => {
      window.__pp = { minT, look };
      if (skip) window.__hill.run(skip, window.__flipPilot);
      const proto = Object.getPrototypeOf(window.__hill.world), tick = proto.tick;
      proto.tick = function () { if (this === window.__hill.world && !this.over && !this.parked) window.__flipPilot(this); return tick.call(this); };
    }, [SKIP, MINT, LOOK]);
  },
  play: async (p, ms) => { await sleep(ms); },
});
console.log(JSON.stringify(r));
await b.close();
