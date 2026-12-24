// The merge rules for a game's own save live in three places: the site (src/lib/player/game-save.ts), the server
// (backend/src/lib/game-save.js) and the games (public/shared/gshell.js). This checks that they agree, and that a
// merge never depends on order and never changes when repeated. It also checks what a closing page sends of a whole
// profile (changesSince in src/lib/player/profile.ts): little, and still everything the account lacks.
// `npm run check:game-save`
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mergeSave as site, sameSave, type GameSave } from "../src/lib/player/game-save";
import { changesSince, forUpload, type Profile } from "../src/lib/player/profile";
import { LEVELS } from "../backend/src/games.js";
import { mergeSave as server, sanitizeSave } from "../backend/src/lib/game-save.js";
import { merge, sanitize } from "../backend/src/lib/profile.js";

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

// ---------- what a closing page sends ----------
const day = (n: number) => new Date(now - n * 86_400_000).toISOString().slice(0, 10);
const counters = (n: number) => Object.fromEntries(["wins", "fails", "quits", "restarts", "hints", "ms", "runs", "comebacks", "hintFree", "night", "early"].map((c) => [c, n]));
/** Everything there is to play, played: every level of every game, on three devices, for 400 days. */
const full = {
  v: 1, since: now - 86_400_000 * 100, owner: "someone",
  // times with a fraction, as games send them: the server rounds
  games: Object.fromEntries(Object.entries(LEVELS as Record<string, number>).map(([slug, n], i) => [slug, { ...(n ? { l: Object.fromEntries(Array.from({ length: n }, (_, k) => [k + 1, [1, 40_000.37 + k, 12, now - 1e9 + k * 7]])) } : { best: 1000 }), p: now - 1e8, ...(i % 5 ? {} : { s: randomSave() }) }])),
  days: Object.fromEntries(Array.from({ length: 300 }, (_, i) => [day(i + 1), 9])),
  dev: { "dev-aaaa-1111": counters(900), "dev-bbbb-2222": counters(500), "dev-cccc-3333": counters(1) },
  badges: { "first-win": now - 1e9 },
} as unknown as Profile;
const bytes = (x: unknown) => new Blob([JSON.stringify(x)]).size;
const account = sanitize(forUpload(full), now);
const known = JSON.parse(JSON.stringify(account));
const same = (what: string, p: Profile, most: number) => {
  const part = changesSince(known, p);
  assert.deepEqual(merge(account, sanitize(part, now)), merge(account, sanitize(forUpload(p), now)), what);
  assert.ok(bytes(part) < most, `${what}: ${bytes(part)} bytes`);
};
assert.ok(bytes(forUpload(full)) > 64 * 1024, "the whole profile is too large for a closing page");
same("nothing new", full, 200);
const later: Profile = JSON.parse(JSON.stringify(full));
later.games.trail.l!["3"] = [3, 21_000.5, 9, now - 1e9 + 14];
later.games.trail.p = now;
later.games.stardrop.best = 5000;
later.games["hill-hopper"].s = { ...later.games["hill-hopper"].s, has: ["ride:rover"] };
later.days[day(0)] = 2;
later.dev["dev-aaaa-1111"].wins++;
later.badges["ten-wins"] = now;
same("a little of everything", later, 3000);
for (let i = 0; i < 200; i++) {
  const p: Profile = JSON.parse(JSON.stringify(full));
  for (let k = 0; k < 5; k++) {
    const slug = pickOf(Object.keys(p.games)), game = p.games[slug];
    if (rnd() < 0.3) game.s = randomSave();
    else if (game.l) game.l[pickOf(Object.keys(game.l))] = [pickOf([1, 2, 3]), Math.floor(rnd() * 60_000), pickOf([0, 5, 20]), now - Math.floor(rnd() * 2e9)];
    else game.best = Math.floor(rnd() * 3000);
  }
  same(`random play ${i}`, p, 6000);
}
if (!bad) console.log("ok   a closing page sends only what is new, and the account ends up the same");
console.log(bad ? `${bad} failed` : "ok   2000 random pairs of saves merge the same on the site, the server and in the games");
process.exit(bad ? 1 : 0);
