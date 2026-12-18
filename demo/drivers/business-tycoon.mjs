// Business Tycoon: a 4-bot game fast-forwarded to mid-game (houses/hotels on the board), then recorded live.
import { launch, record, sleep } from "../rec.mjs";
const KEY = "business-tycoon-v1";
const ROUND = +(process.env.ROUND ?? 11);
const SECONDS = +(process.env.SECONDS ?? 13);
const b = await launch();
await record(b, {
  name: "business-tycoon", url: "/business-tycoon/index.html", mobile: !!+(process.env.MOBILE ?? 1), seconds: SECONDS, settle: 1200,
  // seat 0 is "human" only for the save-game check; after that every seat is a bot
  initScript: () => {
    const P = JSON.parse;
    JSON.parse = function (s, ...r) {
      const o = P.call(this, s, ...r);
      try {
        if (o && o.game && o.game.g && o.game.g.players && !window.__patched) {
          window.__patched = 1;
          let n = 0;
          Object.defineProperty(o.game.g.players[0], "human", { get() { return n++ < 1; }, set() {}, enumerable: true, configurable: true });
        }
      } catch {}
      return o;
    };
  },
  setup: async (p) => {
    await p.evaluate(({ KEY, ROUND }) => {
      const E = window.TycoonEngine;
      let best = null;
      for (let tries = 0; tries < 200 && !best; tries++) {
        const g = E.fresh({ humans: [true, false, false, false], limit: 30, first: 0 });
        let ok = true;
        for (let i = 0; i < 6000; i++) {
          if (g.phase === "over") { ok = false; break; }
          if (g.round >= ROUND && g.phase === "roll") break;
          try { E.act(g, E.bot(g, 2)); } catch { ok = false; break; }
        }
        const builds = g.lv.reduce((a, b) => a + b, 0);
        if (ok && g.phase === "roll" && g.players.every((q) => !q.out) && builds >= 8 && g.players.every((q) => q.cash > 1500)) best = g;
      }
      const save = { stars: {}, level: "hard", people: 1, bots: 3, length: "normal", piece: 0, fast: true, sound: true, skill: 1, wins: 0, played: 0, streak: 0, next: 0,
        game: { g: best, colours: [0, 1, 2, 3], level: "hard", log: [] } };
      localStorage.setItem(KEY, JSON.stringify(save));
    }, { KEY, ROUND });
    await p.reload({ waitUntil: "load" });
    await sleep(600);
    await p.mouse.click(5, 5); // wake audio
    await sleep(400);
  },
  play: async (p, ms) => { await sleep(ms); },
});
await b.close();
