// Corner Pocket: elite bot vs elite bot, 8-ball, from the break. ?debug exposes window.__pool, which lets us turn the
// human seat into a bot before the first turn. Env: FAST=1 for the game's "fast bots" switch, SKIP ms before recording.
import { launch, record, sleep } from "../rec.mjs";
const SECONDS = +(process.env.SECS ?? 15), FAST = (process.env.FAST ?? "1") === "1";
const saveData = { n: 2, game: "eight", people: 1, level: "elite", guide: "long", cloth: "green", sound: true, fast: FAST, played: 0, next: 0, match: null };
const b = await launch();
await record(b, {
  name: process.env.NAME ?? "corner-pocket", url: "/corner-pocket/index.html?debug", mobile: process.env.MOBILE !== "0", seconds: SECONDS,
  initScript: `localStorage.setItem("corner-pocket-v1", ${JSON.stringify(JSON.stringify(saveData))});`,
  setup: async (p) => {
    await p.click("#bPlay");
    await p.evaluate(() => { const G = window.__pool.G; G.seats.forEach((s, k) => { s.human = false; if (k === 0) s.face = "miles"; }); });
    await sleep(+(process.env.SKIP ?? (FAST ? 1500 : 2600)));
  },
  play: async (p, ms) => { await sleep(ms); },
});
await b.close();
