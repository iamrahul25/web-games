// Coil Clash: the player's snake is driven by the game's own Apex bot brain. game.js is patched in flight (repo file
// untouched): steerPlayer() hands control to think(), and the player starts at a healthy size. Classic arena.
import { launch, record, sleep } from "../rec.mjs";
import { readFileSync } from "node:fs";
const SECS = +(process.env.SECS ?? 14), START = +(process.env.START ?? 2600), THEME = +(process.env.THEME ?? 0), NAME = process.env.NAME ?? "coil-clash";
let src = readFileSync(new URL("../../public/coil-clash/game.js", import.meta.url), "utf8");
const n0 = src.length;
src = src.replace(/function steerPlayer\(\) \{\s*const p = player;/, `function steerPlayer() {
    const p = player;
    if (window.__auto) {
      if (!p.ai) { p.tier = TIERS[5]; p.ai = { next: 0, want: p.ang, food: null, foodVal: 0, foodD: 0, target: null, huntT: 0, mode: 'feed', boostT: 0, wander: p.ang, wanderT: 0, csign: 1 }; }
      if (time >= p.ai.next) think(p);
      p.want = p.ai.want;
      const b = time < p.ai.boostT && p.score > MIN_BOOST + 4;
      if (b !== p.boost) AU.boost(b);
      p.boost = b;
      return;
    }`);
src = src.replace("score: START, name: prog.name || 'You'", "score: window.__startScore || START, name: prog.name || 'You'");
if (src.length === n0) throw new Error("patch failed");
const b = await launch();
const r = await record(b, {
  name: NAME, url: "/coil-clash/index.html", mobile: true, seconds: SECS, settle: 2000,
  initScript: `localStorage.setItem('coil-clash-v1', JSON.stringify({ name: 'Rahul', skin: 0, mode: ${+(process.env.MODE ?? 1)}, best: 9000, bestKills: 30, topLevel: 6, games: 20, totalKills: 120, sound: true, music: true, names: true, played: true, theme: ${THEME} }));
    localStorage.setItem('oolo.sound.muted','0'); window.__auto = true; window.__startScore = ${START};`,
  setup: async (p) => {
    await p.route("**/coil-clash/game.js*", (rt) => rt.fulfill({ contentType: "application/javascript", body: src }));
    await p.reload({ waitUntil: "load" }); await sleep(1500);
    await p.click("#bPlay", { force: true }); await sleep(+(process.env.SKIP ?? 3500));
  },
  play: async (p, ms) => {
    const t0 = Date.now(); let k = "";
    while (Date.now() - t0 < ms) {
      const s = await p.evaluate(() => [document.getElementById('lenN')?.textContent, document.getElementById('killN')?.textContent, document.getElementById('overSheet').hidden ? '' : 'DEAD'].join(' ')).catch(() => k);
      if (s !== k) { console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`); k = s; }
      await sleep(250);
    }
  },
});
console.log(JSON.stringify(r));
await b.close();
