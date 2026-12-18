// Rink Rush: bot vs bot (our mallet driven by the game's own bot via ?rrdebug) in a quick match vs the Legend tier.
// Setup sits through the VS intro + countdown so the clip opens on live play.
import { launch, record, sleep } from "../rec.mjs";
const SECS = +(process.env.SECS ?? 20), YOU = +(process.env.YOU ?? 0.99), D = +(process.env.D ?? 3), NAME = process.env.NAME ?? "rink-rush";
const b = await launch();
const r = await record(b, {
  name: NAME, url: "/rink-rush/index.html?rrdebug", mobile: false, seconds: SECS,
  initScript: `try { localStorage.setItem('rink-rush-v1', JSON.stringify({ unlocked: 25, stars: {}, last: 1, sound: true, shot: 0, wins: 3, played: 5, quick: { d: ${D}, t: ${+(process.env.T ?? 1)} }, upright: true })); } catch {}`,
  setup: async (p) => {
    await p.click("#bQuick"); await sleep(400);
    await p.click("#bQuickGo");
    await p.evaluate(([s, n]) => { for (let i = 0; i < n; i++) window.__rr.autoplay(s); }, [YOU, +(process.env.BOOST ?? 2)]);
    await sleep(+(process.env.WAIT ?? 4300));
  },
  play: async (p, ms) => {
    // log goal times (clip seconds) so the best take / window can be picked
    const t0 = Date.now(); let last = "0-0";
    while (Date.now() - t0 < ms) {
      const s = await p.evaluate(() => document.getElementById('sYou').textContent + '-' + document.getElementById('sOpp').textContent).catch(() => last);
      if (s !== last) { console.log(`[${NAME}] ${((Date.now() - t0) / 1000).toFixed(1)}s score ${s}`); last = s; }
      await sleep(100);
    }
  },
});
console.log(JSON.stringify(r));
await b.close();
