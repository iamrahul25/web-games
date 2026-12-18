// Hedgerow Run: graphics High, fox runner + rainbow scarf unlocked, an autopilot (reads the ?debug handle window.HR)
// fast-forwards a run to just before a new field, then keeps dodging, jumping, rolling and riding cart tops live.
import { launch, record, sleep } from "../rec.mjs";
const SECONDS = +(process.env.SECONDS ?? 13);
const TO = +(process.env.TO ?? 640); // metres to fast-forward to (Golden Fields starts at 700, Firefly Hollow at 1400)
const RUNT = +(process.env.RUNT ?? 70); // run time used for the speed curve
const RUNNER = process.env.RUNNER ?? "fox";

const init = ({ RUNNER }) => {
  localStorage.setItem("oolo.sound.muted", "0");
  localStorage.setItem("hedgerow-run-gfx", JSON.stringify({ q: 2, m: true }));
  if (!localStorage.getItem("hedgerow-run-v1")) localStorage.setItem("hedgerow-run-v1", JSON.stringify({
    best: 48210, far: 3120, set: 9, done: [false, false, false], prog: { total: 0, runs: 0, best: [0, 0, 0] },
    runner: RUNNER, scarf: "rainbow", runners: ["hare", "fox", "badger", "hedgehog"], scarves: ["red", "sky", "leaf", "sun", "plum", "candy", "rainbow"],
    up: { magnet: 3, boots: 3, double: 3, luck: 3 }, music: true, at: 0, purse: { me: "reel", l: { reel: { c: 9000, cs: 0, runs: 40 } } },
  }));
  // the autopilot: one decision per call, `now` in seconds
  const K = { bale: "jump", hurdle: "jump", goose: "jump", bar: "slide", cart: "wall", roll: "wall", tractor: "wall", ramp: "ramp" };
  const D = { bale: 1.25, hurdle: .22, bar: .3, cart: 3.9, roll: 1.64, ramp: 3.4, goose: .6, tractor: 3.2 };
  let lastSlide = -9, lastMove = -9;
  window.__bot = (now) => {
    const HR = window.HR; if (!HR) return;
    const s = HR.s; if (s.state !== "play") return;
    const v = Math.max(6, s.speed), lane = s.lane, onTop = s.py >= 1.9;
    const obs = s.obs.map(([k, l, z]) => ({ k, l, z, t: K[k], d: D[k], cv: v + (k === "roll" || k === "tractor" ? 8 : 0) }));
    // a cart reached by a ramp in the same lane is a ride, not a wall
    const rideable = (o) => obs.some((r) => r.k === "ramp" && r.l === o.l && r.z < o.z && o.z - r.z < 13 && r.z > -4);
    const isWall = (o, l) => o.t === "wall" && o.l === l && !(o.k === "cart" && ((l === lane && onTop) || rideable(o)));
    // seconds until the first wall in lane l (Infinity if none in sight)
    const wallT = (l) => { let m = Infinity; for (const o of obs) if (isWall(o, l) && o.z + o.d > -0.6) m = Math.min(m, Math.max(0, o.z - .4) / o.cv); return m; };
    const blockedNow = (l) => obs.some((o) => isWall(o, l) && o.z < 1.6 && o.z + o.d > -0.8);
    const score = (l) => { let sc = Math.min(wallT(l), 3); if (obs.some((o) => o.k === "ramp" && o.l === l && o.z > 2 && o.z < 25)) sc += .6; if (l === lane) sc += .15; if (l === 0) sc += .05; return sc; };
    // lanes
    const here = wallT(lane);
    if (here < 1.1 && now - lastMove > .12) {
      const cands = [lane - 1, lane + 1].filter((l) => l >= -1 && l <= 1 && !blockedNow(l));
      let best = null;
      for (const l of cands) if (score(l) > here + .2 && (!best || score(l) > score(best))) best = l;
      if (best !== null) { HR.act(best < lane ? "left" : "right"); lastMove = now; return; }
    } else if (here > 1.6 && now - lastMove > .5) {
      // drift towards a ramp worth riding
      for (const l of [lane - 1, lane + 1]) if (l >= -1 && l <= 1 && !blockedNow(l) && obs.some((o) => o.k === "ramp" && o.l === l && o.z > 6 && o.z < 22) && wallT(l) > 1.4) { HR.act(l < lane ? "left" : "right"); lastMove = now; return; }
    }
    // jumps and rolls
    const grounded = s.py <= s.groundY + .02;
    for (const o of obs) {
      const near = (o.z - .35) / o.cv;
      if (near < -0.05 || near > .5) continue;
      if (o.t === "jump" && (o.l === lane || o.k === "goose") && grounded && near < .13 && !(onTop)) { HR.act("up"); return; }
      if (o.t === "slide" && o.l === lane && near < .22 && now - lastSlide > .5) { HR.act("down"); lastSlide = now; return; }
    }
  };
};

const b = await launch();
let ok = false;
for (let attempt = 0; attempt < 4 && !ok; attempt++) {
  let died = false;
  await record(b, {
    name: "hedgerow-run", url: "/hedgerow-run/index.html?debug", mobile: !!+(process.env.MOBILE ?? 0), seconds: SECONDS, settle: 3500,
    initScript: { content: `(${init})(${JSON.stringify({ RUNNER })})` },
    setup: async (p) => {
      await p.waitForFunction(() => !document.getElementById("stage").classList.contains("loading"), null, { timeout: 20000 });
      for (let i = 0; i < 10; i++) {
        await p.click("#playBtn", { force: true });
        await sleep(300);
        if (await p.evaluate(() => window.HR?.s.state === "play")) break;
      }
      const r = await p.evaluate(({ TO, RUNT }) => {
        const HR = window.HR; HR.set({ runT: RUNT });
        let n = 0, t = 0, pops = 0;
        while (HR.s.dist < TO && n < 60 * 200) {
          HR.set({ shieldOn: true }); // safety net while fast-forwarding only
          window.__bot(t); HR.tick(1 / 60); t += 1 / 60; n++;
          if (HR.s.state !== "play") return { dead: true, dist: HR.s.dist };
        }
        HR.set({ shieldOn: false });
        return { dist: HR.s.dist, speed: HR.s.speed, score: HR.s.score, coins: HR.s.coins, n };
      }, { TO, RUNT });
      console.log("fast-forward", r);
      await p.evaluate(() => { document.getElementById("pops").replaceChildren(); window.__t0 = performance.now(); window.__iv = setInterval(() => window.__bot((performance.now() - window.__t0) / 1000 + 100), 8); });
      await sleep(400);
    },
    play: async (p, ms) => {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) { await sleep(250); const st = await p.evaluate(() => window.HR.s.state); if (st !== "play") { died = true; } }
    },
  });
  if (died) console.log("runner crashed during recording, retrying"); else ok = true;
}
await b.close();
