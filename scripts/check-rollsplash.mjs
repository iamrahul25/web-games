/**
 * Checks Rollsplash (public/rollsplash) without a browser: the levels 1 to 400 can be finished, never trap the ball and come up quickly,
 * a reload goes on with the same board, studs catch the ball as the texts say, the numbers in the texts, and the save on two devices, a
 * broken one and the server's limits.
 *
 *   npm run check:rollsplash
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";

const JS = "../public/rollsplash/js";
let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };

async function levels(from, to) {
  const { analyse, getLevel, solve } = await import(`${JS}/levels.js`);
  let slow = 0, most = 0; const bad = [];
  for (let n = from; n <= to; n++) {
    const t = performance.now(), L = getLevel(n), A = analyse(L); slow = Math.max(slow, performance.now() - t); most = Math.max(most, L.moves);
    if (!A.safe) bad.push(`${n} can trap the ball`);
    if (L.wall.some((v, i) => !v && !A.painted[i])) bad.push(`${n} has a tile nobody can paint`);
    if (!solve(L)) bad.push(`${n} has no solution`);
    if (n > 5 && L.w === 6 && L.h === 7 && L.moves === getLevel(4).moves) bad.push(`${n} is only the spare board`);
  }
  check(`levels ${from} to ${to} can be finished and never trap the ball`, !bad.length, bad.slice(0, 5).join(", ") || `at most ${most} pushes`);
  check(`levels ${from} to ${to} come up in time`, slow < 1500, `${Math.round(slow)} ms`);
}
const early = () => levels(1, 200), late = () => levels(201, 400);
async function rules() {
  const { getLevel, slide } = await import(`${JS}/levels.js`), D = await import(`${JS}/data.js`), { IDS } = await import(`${JS}/save.js`);
  const L = getLevel(10), at = (x, y) => y * L.w + x, end = (p, d) => slide(L, p, d).at(-1);
  check("studs catch a ball with a run-up and let it through from the next tile", end(at(8, 10), "left") === at(2, 10) && end(at(4, 8), "down") === at(4, 11) && end(at(4, 11), "up") === at(4, 9));
  const got = [D.BALLS, D.LIQUIDS, D.COLORS, D.THEMES, D.TRAILS, D.FIGURES, Object.values(IDS).flat()].map((l) => l.length).join();
  check("the numbers in the texts are right", got === "28,19,12,12,12,7,83", got);
  assert.equal(new Set(IDS.liquid).size, 31);
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = `${JS}/save.js`, { IDS } = await import(file);
  await checkSave({
    file, slug: "rollsplash", check,
    play: (d, i) => { d.best += 6 + i; d.level = d.best + 1; d.cells += 6 + i; d.coins += 300; d.coins -= 150; d.guns += i; d.owned[i ? "theme" : "ball"].push(i ? "beach" : "basket"); d.eq[i ? "theme" : "ball"] = i ? "beach" : "basket"; d.week = { id: 20261221, wins: 6 + i, claimed: 1 }; },
    all: (d) => { for (const s in IDS) d.owned[s] = [...IDS[s]]; Object.assign(d, { best: 9998, level: 9999, coins: 1e6, cells: 9998, guns: 900, hints: 900, eq: { ball: "hole", liquid: "galaxy", theme: "neon", trail: "magic" }, week: { id: 20261221, wins: 999, claimed: 15 } }); },
    same: (d) => [d.best, d.level, d.coins, d.cells, d.guns, d.hints, d.eq, d.week, Object.keys(IDS).map((s) => [...d.owned[s]].sort())],
  });
  const a = await openDevice(file), b = await openDevice(file);
  a.d.week = { id: 20261214, wins: 40, claimed: 7 }; b.d.week = { id: 20261221, wins: 2, claimed: 0 }; a.absorb(b.form()); b.absorb(a.form());
  check("save: a new week starts the cup again on every device", [a, b].every((x) => x.d.week.id === 20261221 && x.d.week.wins === 2 && !x.d.week.claimed), JSON.stringify(a.d.week));
  const c = await openDevice(file, new Map([["rollsplash-v1", '{"best":4,"level":77,"run":{"level":5,"painted":"x"},"owned":{"ball":["nope"]},"eq":{"ball":"gold"}}']]));
  check("save: a level, a board or a ball that can't be is put right", c.d.level === 5 && c.d.run === null && c.d.owned.ball.join() === "soccer" && c.d.eq.ball === "soccer");
}

await runParts(import.meta.url, [early, late, rules, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  rollsplash");
