/**
 * Turns a draft into a live game, once nothing is missing (docs/adding-a-game.md).
 *
 *   npm run publish:game -- my-game
 *
 * It changes the code on this computer only: the game goes live with the next push to main.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { GAMES } from "../src/games/registry.ts";
import { readCategories, writeCategories } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
const slug = process.argv[2], FILE = `src/games/entries/${slug}.ts`;
const stop = (why) => { console.log(why); process.exit(1); };
if (!slug) stop("Which game? npm run publish:game -- my-game");

const statuses = new Map(GAMES.map((g) => [g.slug, g.status]));
if (statuses.get(slug) !== "draft") stop(statuses.has(slug) ? `${slug} is ${statuses.get(slug)}, not a draft` : `There is no ${FILE}`);
const run = (command) => spawnSync(command, { shell: true, stdio: "inherit" }).status === 0;
if (!run("npm run -s check:games") || !run(`npm run -s check:wiring -- ${slug}`)) stop(`\n${slug} stays a draft until this is fixed`);

writeFileSync(FILE, readFileSync(FILE, "utf8").replace('  status: "draft"', '  status: "live"'));
// "New" keeps its length: the oldest live game makes room.
const data = readCategories(), fresh = data.categories.find((c) => c.id === "new");
if (fresh?.games.includes(slug)) {
  const oldest = fresh.games.findLastIndex((g) => g !== slug && statuses.get(g) === "live");
  if (oldest >= 0) fresh.games.splice(oldest, 1);
  writeCategories(data);
}
if (!run("npm run -s gen:sitemap")) stop("The page counts could not be updated: npm run gen:sitemap");
if (!run("npm run -s gen:page-dates")) stop("The dates in sitemap.xml could not be updated: npm run gen:page-dates");
console.log(`${slug} is live in the code. Run npm run check and commit: the next push to main puts it on the site.`);
