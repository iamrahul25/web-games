import { inside, pick, rnd, sleep } from "../kit.mjs";

/** The autopilot: one decision per call, now in seconds. late: how many seconds before a wall it turns away. */
const BOT = `(late) => {
  const K = { bale: "jump", hurdle: "jump", goose: "jump", bar: "slide", cart: "wall", roll: "wall", tractor: "wall", ramp: "ramp" };
  const D = { bale: 1.25, hurdle: .22, bar: .3, cart: 3.9, roll: 1.64, ramp: 3.4, goose: .6, tractor: 3.2 };
  let lastSlide = -9, lastMove = -9;
  return (now, wait = late) => {
    const HR = window.HR, s = HR.s;
    if (s.state !== "play") return;
    const v = Math.max(6, s.speed), lane = s.lane, onTop = s.py >= 1.9;
    const obs = s.obs.map(([k, l, z]) => ({ k, l, z, t: K[k], d: D[k], cv: v + (k === "roll" || k === "tractor" ? 8 : 0) }));
    // a cart reached by a ramp in the same lane is a ride, not a wall
    const rideable = (o) => obs.some((r) => r.k === "ramp" && r.l === o.l && r.z < o.z && o.z - r.z < 13 && r.z > -4);
    const isWall = (o, l) => o.t === "wall" && o.l === l && !(o.k === "cart" && ((l === lane && onTop) || rideable(o)));
    const wallT = (l) => { let m = Infinity; for (const o of obs) if (isWall(o, l) && o.z + o.d > -0.6) m = Math.min(m, Math.max(0, o.z - .4) / o.cv); return m; };
    const blocked = (l) => obs.some((o) => isWall(o, l) && o.z < 1.6 && o.z + o.d > -0.8);
    const score = (l) => { let sc = Math.min(wallT(l), 3); if (obs.some((o) => o.k === "ramp" && o.l === l && o.z > 2 && o.z < 25)) sc += .6; if (l === lane) sc += .15; if (l === 0) sc += .05; return sc; };
    const here = wallT(lane);
    if (here < wait && now - lastMove > .12) {
      let best = null;
      for (const l of [lane - 1, lane + 1]) if (l >= -1 && l <= 1 && !blocked(l) && score(l) > here + .2 && (best === null || score(l) > score(best))) best = l;
      if (best !== null) { HR.act(best < lane ? "left" : "right"); lastMove = now; if (here < .5) window.__mark("Last-second dodge", 2); return; }
    } else if (here > 1.6 && now - lastMove > .5) {
      for (const l of [lane - 1, lane + 1]) if (l >= -1 && l <= 1 && !blocked(l) && obs.some((o) => o.k === "ramp" && o.l === l && o.z > 6 && o.z < 22) && wallT(l) > 1.4) { HR.act(l < lane ? "left" : "right"); lastMove = now; return; }
    }
    const grounded = s.py <= s.groundY + .02;
    for (const o of obs) {
      const near = (o.z - .35) / o.cv;
      if (near < -0.05 || near > .5) continue;
      if (o.t === "jump" && (o.l === lane || o.k === "goose") && grounded && near < .13 && !onTop) { HR.act("up"); return; }
      if (o.t === "slide" && o.l === lane && near < .22 && now - lastSlide > .5) { HR.act("down"); lastSlide = now; return; }
    }
  };
}`;

const save = () => ({
  best: 48210, far: 3120, set: 9, done: [false, false, false], prog: { total: 0, runs: 0, best: [0, 0, 0] },
  runner: "fox", scarf: "rainbow", runners: ["hare", "fox", "badger", "hedgehog"], scarves: ["red", "sky", "leaf", "sun", "plum", "candy", "rainbow"],
  up: { magnet: 3, boots: 3, double: 3, luck: 3 }, music: true, at: 0, purse: { me: "reel", l: { reel: { c: 9000, cs: 0, runs: 40 } } },
});

const pilot = {
  url: "/hedgerow-run/index.html?debug", mobile: false, seconds: 18, inside: ["game.js"],
  script: () => `localStorage.setItem("oolo.sound.muted", "0"); localStorage.setItem("hedgerow-run-gfx", '{"q":2,"m":true}'); localStorage.setItem("hedgerow-run-v1", ${JSON.stringify(JSON.stringify(save()))});`,
  async setup(p, run) {
    await p.waitForFunction(() => !document.getElementById("stage").classList.contains("loading"), null, { timeout: 20000 });
    for (let i = 0; i < 10 && !(await p.evaluate(() => window.HR?.s.state === "play")); i++) { await p.click("#playBtn", { force: true }); await sleep(300); }
    const to = run.moment === "night" ? rnd(1235, 1300) : pick([300, 480, 760, 900]);
    const ok = await inside(p, `(() => {
      const bot = (${BOT})(${run.moment === "late" ? 0.46 : 0.9});
      HR.set({ runT: ${run.moment === "late" ? 80 : 60} });
      let t = 0;
      for (let n = 0; n < 12000 && HR.s.dist < ${to}; n++) {
        HR.set({ shieldOn: true }); // a safety net for the part nobody sees
        bot(t, 1.1); HR.tick(1 / 60); t += 1 / 60;
        if (HR.s.state !== "play") return false;
      }
      HR.set({ shieldOn: ${run.moment === "night"} }); // the night run keeps the shield: one hit is forgiven
      document.getElementById("pops").replaceChildren();
      const was = popUp, pill = zonePill;
      popUp = (html, cls) => { was(html, cls); if (cls === "warn") window.__mark("Stumble", 2); else if (cls === "near") window.__mark("Close call", 1); };
      zonePill = (Z) => { pill(Z); window.__mark(Z.name, 6); };
      window.__marks.length = 0;
      const t0 = performance.now();
      setInterval(() => bot((performance.now() - t0) / 1000 + 100), 8);
      // never a dull stretch: something solid in the runner's lane every second and a half, with a way past it
      if (${run.moment === "late"}) setInterval(() => {
        const s = HR.s, wide = (l, a, b) => s.obs.some(([k, ol, z]) => ol === l && ["cart", "roll", "tractor", "ramp"].includes(k) && z + 4 > a && z < b);
        if (s.state !== "play" || wide(s.lane, 4, 70) || ![s.lane - 1, s.lane + 1].some((l) => Math.abs(l) < 2 && !wide(l, 30, 75))) return;
        HR.spawn(Math.random() < 0.5 ? "cart" : "roll", s.lane, 52);
      }, 1500);
      return true;
    })()`);
    if (!ok) run.bad("it crashed before the take");
    await sleep(300);
  },
  async play(p, run) {
    if (run.why) return;
    const t0 = Date.now();
    while (run.left() > 0) {
      if (await p.evaluate(() => window.HR.s.state !== "play")) { if (Date.now() - t0 < 10500) run.bad("the runner crashed"); else { await run.mark("Crash", 1); await sleep(700); } break; }
      await sleep(80);
    }
    if (run.moment === "night" && !(await p.evaluate(() => window.__marks.some((m) => m.weight === 6)))) run.bad("the night did not come");
  },
};

export default pilot;
