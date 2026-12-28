import { inside, pick, rnd, saves, sleep } from "../kit.mjs";

const pilot = {
  url: "/tiltwood/index.html", seconds: 22, inside: ["game.js"],
  script: () => saves({ "tiltwood-v1": { unlocked: 30, last: 27, stars: {}, best: {}, sound: true, music: true, skin: pick(["gold", "steel"]), mode: "stick", seenStick: true } }),
  async setup(p, run) {
    await p.click("#bGo");
    await inside(p, `(() => {
      const T = window.__tw, near = () => Math.min(9, ...L.holes.map((h) => Math.hypot(h.x - px, h.y - py) - HR));
      T.loadLevel(${pick(run.moment === "holes" ? [26, 23, 21, 28] : [26, 24, 22])}); T.start(); T.autoplay(true, 3.5);
      // roll on without drawing: a few seconds in, or until the cup is near
      const left = () => { let b = 0, bd = 1e9; L.route.forEach((q, k) => { const d = Math.hypot(q.x - px, q.y - py); if (d < bd) { bd = d; b = k; } }); return L.route.length - b; };
      if (${run.moment === "holes"}) T.sim(${rnd(4, 12)}); else for (let i = 0; i < 400 && left() > ${Math.round(rnd(95, 120))}; i++) T.sim(0.2);
      let was = 9, told = 0;
      setInterval(() => {
        const d = near(), t = performance.now();
        if (phase === "play" && was < 0.3 && d > was && t - told > 900) { told = t; window.__mark("Edge of a hole", 2); }
        was = d;
      }, 30);
      window.__falls0 = falls;
      lastT = performance.now(); // sim() ran the clock ahead
      camIntro = 0; // no swing in: the board is already there
    })()`);
    await sleep(1300);
    await p.evaluate(() => { window.__marks.length = 0; });
  },
  async play(p, run) {
    let phase = "";
    while (run.left() > 0) {
      const s = await inside(p, "({ phase, falls: falls - window.__falls0 })");
      if (s.falls) { run.bad("the marble fell"); break; }
      if (s.phase === "goal" && phase !== "goal") await run.mark("In the cup", 6);
      phase = s.phase;
      if (phase === "goal" || phase === "done") { await sleep(1100); break; }
      await sleep(40);
    }
    if (run.moment === "finish" && !["goal", "done"].includes(phase)) run.bad("it did not reach the cup");
  },
};

export default pilot;
