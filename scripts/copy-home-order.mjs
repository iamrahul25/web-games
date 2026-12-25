/**
 * Copies the home page's rows as they are saved on /developer#order into src/games/home-saved.json. The site shows that
 * copy when it can't reach the API (src/games/home-layout.ts).
 *
 *   npm run copy:home-order          now
 *   node scripts/copy-home-order.mjs --deploy     before a build on Vercel or GitHub: every deployment has a fresh copy.
 *                                                 Does nothing on your computer, and never stops the build.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { categoriesText } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
const FILE = "src/games/home-saved.json", deploy = process.argv.includes("--deploy");
if (deploy && !process.env.VERCEL && !process.env.CI) process.exit();
const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || process.env.API_ORIGIN || "https://oolo.cloud";

const areSlugs = (v) => Array.isArray(v) && v.every((g) => typeof g === "string");
try {
  const res = await fetch(`${API}/api/home-layout`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { layout } = await res.json();
  if (layout && !(Array.isArray(layout.categories) && layout.categories.length && layout.categories.every((c) => c.id && c.title && c.icon && c.color && areSlugs(c.games)) && areSlugs(layout.unplaced) && areSlugs(layout.hidden ?? []))) throw new Error("the answer is not a list of rows");
  const text = layout ? categoriesText({ categories: layout.categories, unplaced: layout.unplaced, hidden: layout.hidden ?? [] }) : "null\n";
  const now = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";
  if (now.replaceAll("\r\n", "\n") === text) console.log(`${FILE} is up to date`);
  else {
    writeFileSync(FILE, now.includes("\r\n") ? text.replaceAll("\n", "\r\n") : text);
    console.log(layout ? `Copied ${layout.categories.length} rows into ${FILE}` : `No order is saved on /developer#order: ${FILE} is empty now`);
  }
} catch (e) {
  console.log(`The saved order could not be read (${e.message}). ${FILE} stays as it is.`);
  if (!deploy) process.exitCode = 1;
}
