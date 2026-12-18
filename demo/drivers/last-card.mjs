// Last Card: a rigged late-round table (you hold +2 / +4 / wild, bots hold full hands), you play it out
// with taps, call "Last card!" and win.
import { launch, record, sleep } from "../rec.mjs";
const KEY = "last-card-v1";
const SECONDS = +(process.env.SECONDS ?? 15);
const b = await launch();
await record(b, {
  name: "last-card", url: "/last-card/index.html", mobile: !!+(process.env.MOBILE ?? 1), seconds: SECONDS, settle: 1000,
  setup: async (p) => {
    await p.evaluate((KEY) => {
      const E = window.LastCardEngine, C = E.CARDS;
      const find = (c, v, skip = []) => C.findIndex((k, i) => k.c === c && k.v === v && !skip.includes(i));
      const mine = [find(0, "plus2"), find(E.WILD, "plus4"), find(E.WILD, "wild")];
      const up = find(0, "5");
      const used = new Set([...mine, up]);
      const rest = C.map((_, i) => i).filter((i) => !used.has(i));
      for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
      // bots: no wilds / +4 so they can't wreck the finish, but plenty of colour
      const bots = [[], [], []];
      const pool = rest.filter((i) => C[i].c !== E.WILD && C[i].v !== "plus2" && C[i].v !== "skip");
      for (let s = 0; s < 3; s++) for (let k = 0; k < 5 + s; k++) bots[s].push(pool.splice(0, 1)[0]);
      const inHands = new Set(bots.flat());
      const discards = rest.filter((i) => !inHands.has(i)).slice(0, 30);
      const dset = new Set(discards);
      const deck = rest.filter((i) => !inHands.has(i) && !dset.has(i));
      const g = { hands: [mine, ...bots], deck, pile: [...discards, up], colour: 0, dir: 1, stack: true, swap: false, rotate: false,
        turn: 0, owed: 0, drawn: -1, called: [false, false, false, false], lacks: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), over: -1, level: "normal" };
      localStorage.setItem(KEY, JSON.stringify({ players: 4, level: "normal", stack: true, swap: false, rotate: false, fast: true, sound: true, wins: 12, best: 340, played: 20, round: g }));
    }, KEY);
    await p.reload({ waitUntil: "load" });
    await sleep(900);
  },
  play: async (p, ms) => {
    const t0 = Date.now();
    const order = ["skip", "plus2", "plus4", "wild"];
    while (Date.now() - t0 < ms) {
      await sleep(120);
      const st = await p.evaluate((order) => {
        const E = window.LastCardEngine;
        const vis = (id) => { const el = document.getElementById(id); return el && !el.hidden; };
        if (vis("overSheet")) return { over: true };
        const picker = document.getElementById("picker");
        if (!picker.hidden) {
          const bs = [...picker.querySelectorAll("button")];
          const b = bs.reduce((a, x) => (+x.querySelector("small")?.textContent || 0) > (+a.querySelector("small")?.textContent || 0) ? x : a, bs[0]);
          const r = b.getBoundingClientRect(); return { click: [r.x + r.width / 2, r.y + r.height / 2] };
        }
        if (vis("bCall")) { const r = document.getElementById("bCall").getBoundingClientRect(); return { click: [r.x + r.width / 2, r.y + r.height / 2], call: true }; }
        const hand = document.getElementById("hand");
        if (!hand.classList.contains("mine")) return {};
        const can = [...hand.querySelectorAll(".pc.can")];
        if (!can.length) {
          const d = document.getElementById("deck");
          if (d.classList.contains("can")) { const r = d.getBoundingClientRect(); return { click: [r.x + r.width / 2, r.y + r.height / 2] }; }
          if (vis("bKeepCard")) { const r = document.getElementById("bKeepCard").getBoundingClientRect(); return { click: [r.x + r.width / 2, r.y + r.height / 2] }; }
          return {};
        }
        can.sort((a, b) => order.indexOf(E.CARDS[+a.dataset.id].v) - order.indexOf(E.CARDS[+b.dataset.id].v));
        const el = can[0], r = el.getBoundingClientRect();
        for (let fy = 0.25; fy < 0.95; fy += 0.1) for (let fx = 0.1; fx < 0.95; fx += 0.1) {
          const x = r.x + r.width * fx, y = r.y + r.height * fy;
          if (document.elementFromPoint(x, y)?.closest(".pc") === el) return { click: [x, y] };
        }
        return { click: [r.x + r.width / 2, r.y + r.height / 2] };
      }, order);
      if (st.over) { await sleep(ms - (Date.now() - t0)); break; }
      if (st.click) {
        await sleep(st.call ? 150 : 250);
        await p.mouse.click(st.click[0], st.click[1]);
        await sleep(350);
      }
    }
  },
});
await b.close();
