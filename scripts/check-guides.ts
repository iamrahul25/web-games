/**
 * Checks the visual guide pages (src/games/rich-guides/): an icon for every step, feature and tip, icons and drawings that
 * exist, and links to categories that exist. Lists the games that still have the plain guide.
 *
 *   npm run check:guides
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CATEGORY_PAGES, categoryPath } from "../src/games/category-pages";
import { GAME_SEO } from "../src/games/generated/seo";
import { GAME_PAGES } from "../src/games/pages";
import { LIVE_GAMES } from "../src/games/registry";
import { RICH_GUIDES } from "../src/games/rich-guides";

process.chdir(resolve(import.meta.dirname, ".."));
const read = (file: string) => readFileSync(file, "utf8");
const names = (file: string, list: string) => [...read(file).split(`const ${list}:`)[1].split(/^};/m)[0].matchAll(/^ {2}(\w+): </gm)].map((m) => m[1]);
const ICONS = new Set(["play", ...names("src/components/game/guide/icons.tsx", "LINES"), ...names("src/components/home/CategoryIcon.tsx", "SYMBOLS")]);
const PAGES = new Set(CATEGORY_PAGES.map((c) => categoryPath(c.slug)));
const ROWS = new Set([...read("src/games/home-saved.json").matchAll(/"id": ?"([^"]+)"/g)].map((m) => `/?category=${m[1]}#games`));
const problems: string[] = [];

for (const [slug, g] of Object.entries(RICH_GUIDES)) {
  const bad = (what: string) => problems.push(`${slug}: ${what}`);
  if (!LIVE_GAMES.some((l) => l.slug === slug)) { bad("no live game has this name"); continue; }
  const file = `public${g.art}`;
  const svg = g.art && existsSync(file) ? read(file) : "";
  if (g.art && !svg) bad(`no file ${file}`);
  const drawings = new Set([...svg.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  // Chrome does not find a gradient or filter inside a drawing that comes from another file.
  if (/url\(#/.test(svg)) bad(`${file} uses url(#…), which does not show in <use>`);
  const icon = (name: string) => { if (name.startsWith("art:") ? !drawings.has(name.slice(4)) : !ICONS.has(name)) bad(`no icon "${name}"`); };
  const list = (what: string, icons: string[], n: number) => { if (icons.length !== n) bad(`${icons.length} ${what} icons for ${n} texts`); icons.forEach(icon); };
  list("step", g.stepIcons, GAME_PAGES[slug].howTo.length);
  list("feature", g.featureIcons, GAME_SEO[slug]?.features.length ?? 0);
  list("tip", g.tipIcons, GAME_SEO[slug]?.tips.length ?? 0);
  g.modes.forEach((m) => icon(m.icon));
  g.players.faces?.forEach((f) => icon(`art:${f}`));
  g.world?.groups.forEach((w) => w.items.forEach((i) => icon(`art:${i.art}`)));
  for (const t of g.types) if (!PAGES.has(t.href) && !ROWS.has(t.href)) bad(`no category at ${t.href}`);
  if (g.players.min > g.players.max) bad("players: min is larger than max");
}

if (problems.length) { console.log(problems.join("\n")); process.exit(1); }
const plain = LIVE_GAMES.filter((l) => !Object.hasOwn(RICH_GUIDES, l.slug)).map((l) => l.slug);
console.log(`PASS  ${Object.keys(RICH_GUIDES).length} visual guide pages${plain.length ? `. ${plain.length} games still have the plain one: ${plain.join(", ")}` : ""}`);
