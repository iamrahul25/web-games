/**
 * Checks Slackwater (games-src/slackwater) without a browser: its own tests (the rules of all 20 mechanics, and all 120 boards solved in
 * exactly the moves they claim), that public/slackwater was built from this source, the numbers in the texts, and the save.
 *
 *   npm run check:slackwater
 */
import { spawnSync } from "node:child_process";
import { isPart, runParts } from "./parts.mjs";

const SRC = "games-src/slackwater";
let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };

const own = (file) => () => {
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", `${SRC}/tests/${file}.test.mjs`], { encoding: "utf8" });
  check(`its own tests: ${file}`, r.status === 0, r.status === 0 ? `${r.stdout.match(/# pass (\d+)/)?.[1]} passed` : r.stdout.split("\n").filter((l) => /not ok|error:/.test(l)).join("\n"));
};
async function bundle() {
  const { isBuilt } = await import("./build-game.mjs");
  check("public/slackwater is up to date", await isBuilt("slackwater"), "(npm run build:slackwater)");
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = `../${SRC}/src/ui/save.js`, KEY = "slackwater-v1";
  const { LEVELS, WORLDS } = await import(file), { TIPS } = await import(`../${SRC}/src/ui/story.js`), { OUTFITS } = await import(`../${SRC}/src/ui/outfits.js`), bottles = LEVELS.filter((b) => b.find !== undefined);
  check("the texts are right: 120 boards in 6 worlds, 60 bottles, 5 coats to earn", LEVELS.length === 120 && WORLDS.length === 6 && bottles.length === 60 && OUTFITS.filter((o) => o.need).length === 5 && Math.max(...OUTFITS.map((o) => o.need)) <= 60, `${Object.keys(TIPS).length} things are explained`);
  await checkSave({
    file, slug: "slackwater", check, levels: 120,
    play: (d, i) => { d.time += 300 + i; d.finds.push(bottles[i].id); d.outfit = i ? "oilskin" : "reader"; },
    all: (d) => { d.time = 9e7; d.finds = bottles.map((b) => b.id); d.outfit = "chain"; for (const b of LEVELS) d.best[b.id] = 99; },
    same: (d) => [d.time, [...d.finds].sort()],
  });
  const bad = (await openDevice(file, new Map([[KEY, JSON.stringify({ best: { "1-1": 2, "1-2": 9, "9-9": 4 }, finds: ["1-3", "1-3", "1-1", 7], last: "x", outfit: "crown", time: -5, set: { gfx: 8, sound: 3 }, stars: { 1: 2 } })]]))).d;
  check("save: values that can't be are put right", JSON.stringify([bad.best, bad.finds, bad.last, bad.outfit, bad.time, bad.set.gfx, bad.set.sound]) === '[{"1-2":9},["1-3"],null,"reader",0,null,1]' && bad.stars[1] === 2);
  await openDevice(file); // an empty storage
  const { data, finished, isOpen, starsOf } = await import(`${file}?play`), { par } = LEVELS[0];
  check("only the first board is open at first", isOpen("1-1") && !isOpen("1-2"));
  check("shown the way: one star, and the next board opens", finished("1-1", par, true) === 1 && isOpen("1-2") && data.best["1-1"] === undefined);
  check("finished yourself: two stars, the shortest way: three", finished("1-1", par + 3, false) === 2 && starsOf("1-1") === 2 && finished("1-1", par, false) === 3 && data.best["1-1"] === par);
  check("a worse try takes nothing away", finished("1-1", par + 9, false) === 2 && starsOf("1-1") === 3 && data.best["1-1"] === par);
  check("the last board of a world opens the next world", (finished("1-20", 99, false), isOpen("2-1")) && !isOpen("2-2"));
}

await runParts(import.meta.url, [own("rules"), own("levels"), bundle, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  slackwater");
