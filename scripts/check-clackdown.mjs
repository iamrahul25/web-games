/**
 * Checks Clackdown (games-src/clackdown) without a browser: its own tests (the rules of a run, coins and the shop, the daily, letters break
 * into closed pieces), that every level can be won with three stars, that public/clackdown was built from this source, the numbers in the
 * texts, and the save on two devices, a broken one and the server's limits.
 *
 *   npm run check:clackdown
 */
import { spawnSync } from "node:child_process";
import { isPart, runParts } from "./parts.mjs";

const SRC = "games-src/clackdown", FILE = `../${SRC}/src/save.js`;
let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };

function tests() {
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", `${SRC}/tests/rules.test.js`], { encoding: "utf8" });
  check("its own tests", r.status === 0, r.status === 0 ? r.stdout.match(/# pass \d+/)?.[0] : r.stdout + r.stderr);
}
async function levels() {
  const { LEVELS, CHAPTERS, deck, mulberry } = await import(`../${SRC}/src/content.js`), { Run, starsFor } = await import(`../${SRC}/src/game.js`);
  const { ITEMS, SETS, CATEGORIES, TOTAL_ITEMS } = await import(`../${SRC}/src/catalog.js`), { MISSIONS, TROPHIES, PACES } = await import(FILE);
  // someone who types exactly at the speed for three stars, with one slip in 30 letters
  const play = (l, pace, speed) => {
    const run = new Run({ next: deck(l.pool, mulberry(l.id)), total: l.count, press: l.boss ? { wpm: l.boss * pace } : null, rng: mulberry(l.id + 99) }), gap = 60 / (l.wpm * pace * speed * 5);
    for (let n = 1; !run.over && n < 5000; n++) { if (n % 30 === 0) run.type(run.word.text[run.i] === "Q" ? "W" : "Q"); run.type(run.word.text[run.i]); for (let i = 0; i < 4 && !run.over; i++) run.tick(gap / 4); }
    return starsFor(l, run.summary(), pace);
  };
  const lost = LEVELS.flatMap((l) => Object.entries(PACES).filter(([, p]) => play(l, p, 1.02) !== 3).map(([name]) => `${l.id} ${name}`));
  check("three stars in all 30 levels at the speed they ask for, at every pace", LEVELS.length === 30 && !lost.length, lost.join(", "));
  const slow = LEVELS.filter((l) => !play(l, PACES.chill, 0.75)).map((l) => l.id);
  check("a slow typist can clear every level at the Chill pace", !slow.length, slow.join(", "));
  const got = [CHAPTERS.length, LEVELS.filter((l) => l.boss).length, LEVELS[0].wpm, LEVELS.at(-1).wpm, TOTAL_ITEMS, SETS.length, TROPHIES.length, Object.keys(MISSIONS).length, ...CATEGORIES.map((c) => ITEMS[c.id].length)];
  check("the numbers in the texts are right", got.join() === "5,5,24,50,57,11,22,8,13,11,10,8,9,6", got.join());
}
async function bundle() {
  const { isBuilt } = await import("./build-game.mjs");
  check("public/clackdown is up to date", await isBuilt("clackdown"), "(npm run build:clackdown)");
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), S = await import(FILE), { LEVELS } = await import(`../${SRC}/src/content.js`), { CATEGORIES, ITEMS } = await import(`../${SRC}/src/catalog.js`);
  const sum = (words) => ({ over: "clear", score: words * 90, coins: words * 2, words, clean: words, golden: 1, hits: words * 5, misses: 1, combo: words * 5, wpm: 60, acc: 0.98, keys: { A: [9, 1] }, time: words * 5 });
  await checkSave({
    file: FILE, slug: "clackdown", check, levels: 30,
    play: (d, i) => {
      S.applyRun(d, sum(20 + i), { mode: "level", level: LEVELS[i] }); S.applyRun(d, sum(30 + i * 4), { mode: "rush" }); S.applyRun(d, sum(25), { mode: "daily" }, new Date(2026, 0, 4 + i, 12));
      d.coins += 900; S.buy(d, i ? "world" : "board", i ? "press" : "soda");
    },
    all: (d) => {
      for (const l of LEVELS) { d.stars[l.id] = 3; d.levels[l.id] = { score: 99999, wpm: 99 }; }
      for (const c of CATEGORIES) d.owned[c.id] = ITEMS[c.id].map((x) => x.id);
      for (const t of S.TROPHIES) d.trophies[t.id] = 1;
      S.equip(d, "set", "money"); d.coins = 1e6; d.xp = 1e8; Object.assign(d.best, { rush: 150, crush: 900 }); d.daily = { last: "2026-12-25", streak: 400 };
      for (const k in d.stats) d.stats[k] = 1e6;
    },
    same: (d) => [d.coins, d.xp, ["words", "hits", "misses", "clean", "golden", "runs", "bosses", "bestWpm", "bestCombo"].map((k) => d.stats[k]), d.best.rush, d.best.crush, d.daily, d.equip, Object.keys(d.trophies).sort(), CATEGORIES.map((c) => [...d.owned[c.id]].sort()), LEVELS.map((l) => d.levels[l.id]?.score || 0)],
  });
  const a = await openDevice(FILE), b = await openDevice(FILE);
  a.d.daily = { last: "2026-12-24", streak: 9 }; a.d.best.daily = 700; b.d.daily = { last: "2026-12-25", streak: 2 };
  a.absorb(b.form()); b.absorb(a.form());
  check("save: the later day's streak counts, and its score starts at nothing", [a, b].every((x) => x.d.daily.last === "2026-12-25" && x.d.daily.streak === 2) && a.d.best.daily === 0, JSON.stringify([a.d.daily, b.d.daily]));
}

await runParts(import.meta.url, [tests, levels, bundle, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  clackdown");
