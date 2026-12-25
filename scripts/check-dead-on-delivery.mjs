/**
 * Checks Dead on Delivery (games-src/dead-on-delivery) without a browser: its own tests (balance, waves, collisions, models, icons), that
 * public/dead-on-delivery was built from this source, and the save on two devices, a broken one and the server's limits.
 * A bot that plays whole routes runs in the browser: see README.md.
 *
 *   npm run check:dead-on-delivery
 */
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { isPart, runParts } from "./parts.mjs";

const SRC = "games-src/dead-on-delivery";
let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };

function tests() {
  const r = spawnSync(process.execPath, ["--test", ...readdirSync(`${SRC}/tests`).map((f) => `${SRC}/tests/${f}`)], { encoding: "utf8" });
  check("its own tests", r.status === 0, r.status === 0 ? r.stdout.match(/pass \d+/)?.[0] : r.stdout);
}
async function bundle() {
  const { isBuilt } = await import("./build-game.mjs");
  check("public/dead-on-delivery is up to date", await isBuilt("dead-on-delivery"), "(npm run build:dead-on-delivery)");
  const D = await import(`../${SRC}/src/data.js`), { OUTFITS } = await import(`../${SRC}/src/courier.js`);
  check("the save knows every uniform", OUTFITS.map((o) => o.id).join() === D.OUTFIT_IDS.join());
}
async function saves() {
  const { checkSave, openDevice } = await import("./save-check.mjs"), file = `../${SRC}/src/save.js`, D = await import(`../${SRC}/src/data.js`);
  await checkSave({
    file, slug: "dead-on-delivery", check, levels: 10,
    play: (d, i) => {
      d.cash += 900 + i; d.cash -= 250; d.rank = 3 + i; d.rxp = 7; d.cleared = 1 + i; d.best[i] = 8; d.over[0] = 3 + i; d.daily = { day: 20812 + i, streak: 2 };
      const g = i ? "receipt" : "knocker"; d.guns[g] = { dmg: 1 + i }; d.slots = [g, "pocket"]; d.upgrades.hp = 2 + i; d.outfits.push(i ? "mina" : "slice"); d.outfit = i ? "mina" : "slice"; d.stats.kills = 40 + i; d.claimed.kills = i;
    },
    all: (d) => {
      Object.assign(d, { cash: 9e8, rank: 60, rxp: 5, cleared: 10, best: D.ROUTES.map((r) => r.waves), over: D.ROUTES.map(() => 90), outfits: [...D.OUTFIT_IDS], outfit: "gold", daily: { day: 20900, streak: 40 } });
      for (const w of D.WEAPONS) d.guns[w.id] = Object.fromEntries(D.TRACKS.map((t) => [t.id, t.max])); d.slots = ["friday", "signature"];
      for (const u of D.UPGRADES) d.upgrades[u.id] = u.max; for (const g of D.GOALS) { d.stats[g.id] = g.steps[4] * 3; d.claimed[g.id] = 5; }
    },
    same: (d) => [d.cash, d.rank, d.rxp, d.cleared, d.best, d.over, d.guns, d.slots, d.upgrades, [...d.outfits].sort(), d.outfit, d.stats, d.claimed, d.daily],
  }).catch((e) => check("save", false, e.stack));
  const a = await openDevice(file, new Map([["dead-on-delivery-v1", '{"stars":{"1":3,"3":1},"slots":["friday","pocket"],"outfit":"gold"}']]));
  check("save: routes with stars from the account are cleared, and nothing is worn that isn't owned", a.d.cleared === 3 && a.d.slots[0] === "pocket" && a.d.outfit === "dex");
}

await runParts(import.meta.url, [tests, bundle, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  dead-on-delivery");
