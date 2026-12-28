import { inside, saves, sleep } from "../kit.mjs";
const KEY = "business-tycoon-v1";

const pilot = {
  url: "/business-tycoon/index.html", seconds: 24, inside: ["game.js"],
  // the dice are known: setup() looks for a game and a seed where the moment comes a few turns in, and then lets it happen
  script: () => saves({ [KEY]: { stars: {}, level: "hard", people: 1, bots: 3, length: "normal", piece: 0, fast: true, sound: true, skill: 1, wins: 0, played: 0, streak: 0, next: 0, game: null } }) + `
    window.__seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    { let E; const seed = +sessionStorage.getItem("seed"); Object.defineProperty(window, "TycoonEngine", { configurable: true, get: () => E, set(v) { E = v; if (seed) E.setRandom(window.__seeded(seed)); } }); }
    { const parse = JSON.parse; let done = false; JSON.parse = function (...a) { const o = parse.apply(this, a); if (!done && o && o.game && o.game.g) { done = true; let n = 0; Object.defineProperty(o.game.g.players[0], "human", { get: () => n++ < 1, set() {}, enumerable: true, configurable: true }); } return o; }; }`,
  async setup(p, run) {
    const found = await p.evaluate(({ KEY, broke }) => {
      const E = window.TycoonEngine, copy = (g) => JSON.parse(JSON.stringify(g)), t0 = performance.now();
      let best = null;
      while (performance.now() - t0 < 14000 && !(best && best.score > (broke ? 90 : 9000))) {
        E.setRandom(Math.random);
        const g = E.fresh({ humans: [true, false, false, false], limit: 30, first: 0 }), past = [];
        for (let i = 0; i < 3000 && g.phase !== "over"; i++) {
          if (g.phase === "roll" && g.round > 6) { past.push(copy(g)); if (past.length > 6) past.shift(); }
          const ev = E.act(g, E.bot(g, 2)), out = ev.find((e) => e.t === "bankrupt"), pay = ev.find((e) => e.t === "pay" && e.to >= 0 && e.amount >= 2500);
          if (!(broke ? out : pay) || past.length < 4) continue;
          // the same kind of moment from a little earlier: try dice until it comes again in the time of a take
          const from = past[past.length - 4];
          for (let k = 0; k < 14; k++) {
            const seed = 1 + Math.floor(Math.random() * 1e9), w = copy(from);
            E.setRandom(window.__seeded(seed));
            let time = 0, score = 0, at = 0;
            for (let n = 0; n < 40 && w.phase !== "over" && time < 17; n++) {
              for (const e of E.act(w, E.bot(w, 2))) {
                time += { dice: 0.9, move: 1, buy: 0.9, card: 1.6, auction: 1.2, bid: 0.35, build: 0.5, pay: 0.9, deal: 2, bankrupt: 2 }[e.t] || 0.2;
                if (broke ? e.t === "bankrupt" : e.t === "pay" && e.to >= 0 && e.amount >= 2500) { if (!at) at = time; score += broke ? 60 : e.amount; }
              }
              if (at && time > at + 2) break;
            }
            if (at > 8 && at < 14) { score += broke ? 40 : 0; if (!best || score > best.score) best = { g: from, seed, score, at }; }
            if (performance.now() - t0 > 14000) break;
          }
          break;
        }
      }
      if (!best) return null;
      const s = JSON.parse(localStorage.getItem(KEY));
      localStorage.setItem(KEY, JSON.stringify({ ...s, game: { g: best.g, colours: [0, 1, 2, 3], level: "hard", log: [] } }));
      sessionStorage.setItem("seed", String(best.seed));
      return best.at;
    }, { KEY, broke: run.moment === "broke" });
    if (!found) return run.bad("no game led to the moment");
    await p.reload({ waitUntil: "load" });
    await inside(p, `(() => {
      const was = show;
      show = async (ev) => {
        const out = ev.find((e) => e.t === "bankrupt"), pay = ev.find((e) => e.t === "pay" && e.to >= 0);
        if (ev.some((e) => e.t === "build")) window.__mark("Built", 1);
        for (const [t, f] of Object.entries(SHOW)) if (!f.studio) { SHOW[t] = (e, s, all) => { if (e.t === "bankrupt") window.__mark("Bankrupt", 6); else if (e.t === "short") window.__mark("Can't pay", 3); else if (e.t === "pay" && e.to >= 0 && e.amount >= 1000) window.__mark("Rent " + e.amount, e.amount >= 2500 ? 5 : 2); return f(e, s, all); }; SHOW[t].studio = true; }
        return was(ev);
      };
    })()`);
    await p.mouse.click(5, 5); // wakes the sound
    await sleep(700);
  },
  async play(p, run) {
    if (run.why) return;
    const need = run.moment === "broke" ? 6 : 5;
    const got = await run.until((n) => window.__marks.some((m) => m.weight === n), 80, need);
    if (!got) return run.bad("the moment did not come");
    await sleep(2600);
  },
};

export default pilot;
