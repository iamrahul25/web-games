/**
 * Checks Stirred (games-src/stirred) without a browser: its own tests (the paint mixes like paint, all 50 colors can be mixed from their
 * tubes, the hints lead there, the tin keeps its volume), that public/stirred was built from this source, and the save on two devices,
 * a broken one and the server's limits.
 *
 *   npm run check:stirred
 */
import { spawnSync } from "node:child_process";
import { isPart, runParts } from "./parts.mjs";

const SRC = "games-src/stirred";
let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };

function tests() {
  const r = spawnSync(process.execPath, [`${SRC}/tests/run.mjs`], { encoding: "utf8" });
  check("its own tests", r.status === 0, r.status === 0 ? r.stdout.match(/\d+ passed/)?.[0] : r.stdout + r.stderr);
}
async function bundle() {
  const { isBuilt } = await import("./build-game.mjs"), { levels } = await import(`../${SRC}/src/levels.js`);
  check("public/stirred is up to date", await isBuilt("stirred"), "(npm run build:stirred)");
  const n = (k) => levels.filter((l) => l[k]).length;
  check("the texts are right: 4 levels from memory, 4 with paint already in the tin, 4 with few pours, 2 small tins", n("memory") === 4 && n("hasBase") === 4 && n("pours") === 4 && levels.filter((l) => l.cap < 100).length === 2, [n("memory"), n("hasBase"), n("pours"), levels.filter((l) => l.cap < 100).length]);
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = `../${SRC}/src/store.js`, mix = (score) => ({ score, hex: "#ff9090", vol: [3, 0, 0, 21, 0, 0, 0] });
  await checkSave({
    file, slug: "stirred", check, levels: 50, counters: false,
    play: (d, i) => { d.levels[0] = { best: 80 + i * 15, tries: 2, log: [], top: mix(80 + i * 15) }; d.levels[1 + i] = { best: 64, tries: 3, log: [mix(64)], top: mix(64) }; d.unlocked = 3 + i; },
    all: (d) => { for (let i = 0; i < 50; i++) d.levels[i] = { best: 100, tries: 9, log: [], top: mix(100) }; d.unlocked = 50; },
    same: (d) => [d.unlocked, Array.from({ length: 50 }, (_, i) => d.levels[i]?.best || 0)],
  });
  const a = await openDevice(file, new Map([["stirred-v1", '{"last":99,"levels":{"0":{"best":999,"top":{"hex":"red"}},"7":null,"80":{"best":3}}}']]));
  check("save: a damaged score is put right", a.d.last === 49 && a.d.levels[0].best === 100 && !a.d.levels[0].top && Object.keys(a.d.levels).join() === "0");
  await openDevice(file); // an empty storage
  const { store } = await import(`${file}?play`);
  for (let i = 0; i < 3; i++) store.record(0, mix(20));
  check("three tries open the next level without a drop", store.open(1) && !store.open(2) && store.drops(0) === 0);
  store.record(1, mix(80)); check("a pass opens the next level and keeps its drops", store.open(2) && store.drops(1) === 2 && store.data.stars[2] === 2);
}

await runParts(import.meta.url, [tests, bundle, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  stirred");
