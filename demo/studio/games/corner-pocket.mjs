import { inside, pick, rnd, saves, sleep } from "../kit.mjs";

/** A table near its end: these balls, scattered. */
function table(ids) {
  const at = [];
  for (const id of ids) {
    let x, y;
    do { x = rnd(-84, 84); y = rnd(-38, 38); } while (at.some(([, a, b]) => Math.hypot(a - x, b - y) < 12));
    at.push([id, x, y, 0]);
  }
  return at;
}
const stats = () => ({ shots: 9, pots: 5, balls: 6, fouls: 0, run: 0, best: 3 });

const pilot = {
  url: "/corner-pocket/index.html?debug", seconds: (m) => (m === "clear" ? 26 : 26), inside: ["game.js"],
  script: (m) => {
    const solids = m === "clear" ? [1, 3, 4, 6] : [pick([2, 3, 5])], stripes = m === "clear" ? [10, 13] : [pick([9, 12, 14])];
    const on = [0, 8, ...solids, ...stripes], tray = [];
    for (let i = 1; i < 16; i++) if (!on.includes(i)) tray.push(i);
    const match = { s: { game: "eight", n: 2, turn: 0, hand: "", broken: true, groups: ["solid", "stripe"], out: [false, false], over: null, shots: 18 }, balls: table(on), seats: [{ face: "miles", human: false }, { face: "rosa", human: false }], level: "elite", stats: [stats(), stats()], tray };
    return saves({ "corner-pocket-v1": { n: 2, game: "eight", people: 1, level: "elite", guide: "long", cloth: m === "clear" ? "blue" : "green", sound: true, fast: true, played: 3, next: 0, match } });
  },
  async setup(p) {
    await inside(p, `(() => {
      const was = settle, end = finish;
      settle = () => { const n = P.onTable(G.w).length, before = G.before.length; const r = was(); if (!G.s.over) { if (n < before) window.__mark("Potted", 2); else window.__mark("Missed", 1); } return r; };
      finish = async () => { window.__won = G.s.over.why; window.__mark("The 8 ball", 6); on = false; S.play("win"); confetti(); };
    })()`);
    await p.mouse.click(5, 5); // wakes the sound
    await sleep(300);
  },
  async play(p, run) {
    const t0 = Date.now(), won = await run.until(() => window.__won);
    if (won) await sleep(1900);
    if (run.moment === "decider") {
      if (won !== "eight") run.bad(won ? "the 8 ball went in the wrong way" : "nobody finished in time");
      else if (Date.now() - t0 < 8500) run.bad("it was over too soon");
    } else if ((await p.evaluate(() => window.__marks.filter((m) => m.weight >= 2).length)) < 3) run.bad("too few pots");
  },
};

export default pilot;
