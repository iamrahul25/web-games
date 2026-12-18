import { launch, record, sleep } from "../rec.mjs";
const LV = +(process.env.LV ?? 27);     // 1-based level
const SKIP = +(process.env.SKIP ?? 15);  // seconds of autoplay to fast-forward before recording
const LEFT = +(process.env.LEFT ?? 92);   // route points left when recording starts
const SECS = +(process.env.SECS ?? 12.5);
const NAME = process.env.NAME ?? "tiltwood";
const b = await launch();
await record(b, {
  name: NAME, url: "/tiltwood/index.html", mobile: true, seconds: SECS, settle: 2500,
  initScript: `localStorage.setItem('tiltwood-v1', JSON.stringify({unlocked:30,last:${LV},stars:{},best:{},sound:true,music:true,skin:'${process.env.SKIN ?? "gold"}',mode:'stick',seenStick:true}));localStorage.setItem('oolo.sound.muted','0');`,
  setup: async (p) => {
    await p.click("#bGo");
    await p.evaluate(([lv, skip]) => {
      const t = window.__tw; t.loadLevel(lv - 1); t.start();
      t.autoplay(true, 3.5); // the bot rolls in real time; recording starts SKIP seconds in
    }, [LV, SKIP]);
    await sleep(SKIP * 1000 + 100);
    // the bot's pace varies with machine load: start recording once it is LEFT route points from the cup (~10s)
    const t0 = Date.now();
    while (Date.now() - t0 < 15000) {
      const left = await p.evaluate(() => { const t = window.__tw, R = t.L.route, q = t.pos; let b = 0, bd = 1e9; R.forEach((p, k) => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; b = k; } }); return R.length - b; });
      if (left <= LEFT) break;
      await sleep(50);
    }
  },
  play: async (p, ms) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const ph = await p.evaluate(() => window.__tw.phase); if (ph === "done") { console.log("win at", Date.now() - t0); break; } await sleep(100); }
  },
});
await b.close();
