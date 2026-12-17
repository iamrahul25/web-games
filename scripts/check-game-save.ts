// The merge rules for a game's own save live in three places: the site (src/lib/player/game-save.ts), the server
// (backend/src/lib/game-save.js) and the games (public/shared/gshell.js). This checks that they agree, and that a
// merge never depends on order and never changes when repeated. `npm run check:game-save`
import { readFileSync } from "node:fs";
import { mergeSave as site, sameSave, type GameSave } from "../src/lib/player/game-save";
import { mergeSave as server, sanitizeSave } from "../backend/src/lib/game-save.js";

// gshell.js is a browser script: run it with just enough of a window to get its merge out
const g = globalThis as Record<string, unknown>;
Object.assign(g, { window: g, addEventListener() {}, location: { pathname: "/x/", origin: "http://x" }, localStorage: { getItem: () => null, setItem() {} } });
new Function(readFileSync(new URL("../public/shared/gshell.js", import.meta.url), "utf8"))();
const shell = (g.GS as { sync(slug: string): { merge(a: GameSave | null, b: GameSave | null): GameSave | null } }).sync("x").merge;

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const pickOf = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)];
const now = Date.now();
function randomSave(): GameSave {
  const s: GameSave = {};
  if (rnd() < 0.8) s.max = Object.fromEntries(["best.meadow", "best.snow", "up.jeep.engine", "up.bike.tyres"].filter(() => rnd() < 0.6).map((k) => [k, Math.floor(rnd() * 2000)]));
  if (rnd() < 0.8) s.has = ["ride:bike", "ride:truck", "scene:desert", "paint:jeep:2"].filter(() => rnd() < 0.5);
  if (rnd() < 0.8) s.cnt = Object.fromEntries(["copyaaaa", "copybbbb", "copycccc"].filter(() => rnd() < 0.6).map((c) => [c, { c: Math.floor(rnd() * 5000), cs: Math.floor(rnd() * 3000), runs: Math.floor(rnd() * 40) }]));
  if (rnd() < 0.7) s.pick = { at: now - Math.floor(rnd() * 3) * 1000, v: { ride: pickOf(["jeep", "bike", "truck"]), scene: pickOf(["meadow", "snow"]) } };
  return (sanitizeSave(s, now) as GameSave | null) ?? {};
}

let bad = 0;
const check = (ok: boolean, what: string) => { if (!ok) { bad++; console.log("FAIL " + what); } };
for (let i = 0; i < 2000; i++) {
  const a = randomSave(), b = randomSave(), c = randomSave();
  const m = site(a, b);
  check(sameSave(m, server(a, b)) && sameSave(m, shell(a, b)), `site, server and games agree (${i})`);
  check(sameSave(m, site(b, a)), `order does not matter (${i})`);
  check(sameSave(site(m, b), m) && sameSave(site(m, a), m), `merging again changes nothing (${i})`);
  check(sameSave(site(site(a, b), c), site(a, site(b, c))), `devices can sync in any grouping (${i})`);
}
console.log(bad ? `${bad} failed` : "ok   2000 random pairs of saves merge the same on the site, the server and in the games");
process.exit(bad ? 1 : 0);
