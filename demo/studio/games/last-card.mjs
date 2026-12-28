import { inside, saves, sleep } from "../kit.mjs";

const pilot = {
  url: "/last-card/index.html", seconds: 20, inside: ["game.js"],
  script: () => saves({ "last-card-v1": { players: 4, level: "normal", stack: true, swap: false, rotate: false, fast: true, sound: true, wins: 12, best: 340, played: 20, round: null } }),
  async setup(p, run) {
    await p.evaluate((race) => {
      const E = window.LastCardEngine, C = E.CARDS;
      const find = (c, v) => C.findIndex((k) => k.c === c && k.v === v);
      const mine = [find(0, "plus2"), find(E.WILD, "plus4"), find(E.WILD, "wild")], up = find(0, "5"), used = new Set([...mine, up]);
      const rest = C.map((_, i) => i).filter((i) => !used.has(i)).sort(() => Math.random() - 0.5);
      // the rivals get nothing that could spoil the finish; in the race two of them hold a single card that does not fit
      const plain = rest.filter((i) => C[i].c !== E.WILD && !["plus2", "skip", "turn"].includes(C[i].v));
      const take = (n, ok = () => true) => { const out = []; for (let i = 0; i < plain.length && out.length < n; i++) if (ok(C[plain[i]])) out.push(plain.splice(i--, 1)[0]); return out; };
      const single = (k) => k.c !== 0 && !["5"].includes(k.v);
      const bots = race ? [take(1, single), take(5), take(1, single)] : [take(5), take(6), take(7)];
      const held = new Set(bots.flat()), left = rest.filter((i) => !held.has(i));
      const g = { hands: [mine, ...bots], deck: left.slice(30), pile: [...left.slice(0, 30), up], colour: 0, dir: 1, stack: true, swap: false, rotate: false,
        turn: 0, owed: 0, drawn: -1, called: [false, race, false, race], lacks: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), over: -1, level: "normal" };
      const s = JSON.parse(localStorage.getItem("last-card-v1"));
      localStorage.setItem("last-card-v1", JSON.stringify({ ...s, round: g }));
    }, run.moment === "race");
    await p.reload({ waitUntil: "load" });
    await sleep(700);
    await inside(p, `(() => {
      const play = playCard, end = finish;
      playCard = async (id, ...a) => { const me = g.turn === 0, v = E.CARDS[id].v; const was = play(id, ...a); if (me) window.__mark({ plus2: "+2", plus4: "+4", wild: "Wild" }[v] || "Card", { plus2: 3, plus4: 4 }[v] || 1); return was; };
      finish = () => { window.__over = g.over + 1; window.__mark(g.over ? "Beaten" : "You win", 6); return end(); };
    })()`);
    await sleep(300);
  },
  async play(p, run) {
    const order = ["plus2", "plus4", "wild"];
    let slow = run.moment === "race"; // think for a moment: they are about to win
    while (run.left() > 0) {
      if (await p.evaluate(() => window.__over)) break;
      const at = await p.evaluate((order) => {
        const E = window.LastCardEngine, mid = (el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, vis = (id) => { const el = document.getElementById(id); return el && !el.hidden ? el : null; };
        const picker = vis("picker");
        if (picker) { const bs = [...picker.querySelectorAll("button")]; return { to: mid(bs.reduce((a, x) => ((+x.querySelector("small")?.textContent || 0) > (+a.querySelector("small")?.textContent || 0) ? x : a))) }; }
        if (vis("bCall")) return { to: mid(vis("bCall")), quick: true };
        const hand = document.getElementById("hand");
        if (!hand.classList.contains("mine")) return null;
        const can = [...hand.querySelectorAll(".pc.can")], rank = (el) => { const i = order.indexOf(E.CARDS[+el.dataset.id].v); return i < 0 ? 9 : i; };
        if (!can.length) { const d = document.getElementById("deck"); return d.classList.contains("can") ? { to: mid(d) } : vis("bKeepCard") ? { to: mid(vis("bKeepCard")) } : null; }
        const el = can.sort((a, b) => rank(a) - rank(b))[0], r = el.getBoundingClientRect();
        for (let fy = 0.35; fy < 0.95; fy += 0.1) for (let fx = 0.15; fx < 0.95; fx += 0.1) { const x = r.x + r.width * fx, y = r.y + r.height * fy; if (document.elementFromPoint(x, y)?.closest(".pc") === el) return { to: [x, y] }; }
        return { to: mid(el) };
      }, order);
      if (at) {
        if (slow) { await sleep(1000); slow = false; }
        await run.tap(at.to[0], at.to[1], at.quick ? 160 : 330);
        await sleep(330);
      } else await sleep(90);
    }
    const over = await p.evaluate(() => window.__over);
    if (over !== 1) run.bad(over ? "a rival won" : "nobody won in time");
    await sleep(1350); // the end sheet comes after this
  },
};

export default pilot;
