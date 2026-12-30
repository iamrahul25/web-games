/**
 * Checks that every game has what is kept outside its file in src/games/entries/: its folder in public/, icon, card, clip,
 * category, check and README text. What each part is for: docs/adding-a-game.md. The file itself is checked by check:games.
 *
 *   npm run check:wiring                 every game. What a draft still needs is listed but is not a mistake
 *   npm run check:wiring -- dunefall     only the named ones, and strictly: also what some older games do without
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { addressOf } from "../src/games/addresses.ts";
import { GAMES } from "../src/games/registry.ts";
import { SEARCH_WORDS } from "../src/games/generated/search.ts";
import { GAMEPLAY_VIDEOS } from "../src/components/home/gameplay-videos.ts";
import { readCategories } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
const read = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
/** Folders of public/ that are not a game. */
const NOT_GAMES = new Set(["cards", "hero", "home", "icons", "shared", "video-ad"]);
const previews = read("src/components/home/previews.ts"), readme = read("README.md"), { scripts } = JSON.parse(read("package.json"));
const asked = process.argv.slice(2), problems = [], todo = [];
const placed = new Set(readCategories().categories.filter((c) => !["trending", "new", "online"].includes(c.id)).flatMap((c) => c.games));
for (const slug of asked) if (!GAMES.some((g) => g.slug === slug)) problems.push(`${slug}: no file src/games/entries/${slug}.ts`);

// Everything in public/ can be opened by anyone once it is pushed, also a game that no page links to.
for (const { name } of readdirSync("public", { withFileTypes: true }).filter((d) => d.isDirectory())) {
  if (!NOT_GAMES.has(name) && !GAMES.some((g) => g.slug === name)) problems.push(`public/${name}/ would be public, but no game has that name. Add it with npm run new:game (it starts as a draft), or take it out`);
}

for (const { slug, title, status, react } of GAMES.filter((g) => g.status !== "soon" && (!asked.length || asked.includes(g.slug)))) {
  const need = (ok, what) => { if (!ok) (status === "draft" && !asked.length ? todo : problems).push(`${slug}: ${what}`); };
  need(placed.has(slug), "in no category in src/games/categories.json");
  need(existsSync(`public/icons/${slug}.svg`), `no icon public/icons/${slug}.svg`);
  need(new RegExp(`^ {2}"?${slug}"?: dynamic\\(`, "m").test(previews), "no card scene: src/components/<Name>Preview.tsx, then npm run gen:games");
  need(GAMEPLAY_VIDEOS[slug] && existsSync(`public/cards/gameplay/${slug}.webp`), `no clip: npm run gen:gameplay-videos -- ${slug}`);
  if (asked.length) {
    need(SEARCH_WORDS[slug], `no search words in src/games/entries/${slug}.ts`);
    need(readme.includes(`**${title}**`), "not in README.md");
    need(scripts[`check:${slug}`], `no check:${slug} in package.json`);
  }
  if (react) { need(existsSync(`src/app/game/${addressOf(slug)}/play/page.tsx`), "no play page"); continue; }
  const page = `public/${slug}/index.html`;
  need(existsSync(page), `no ${page}`);
  if (!existsSync(page)) continue;
  const html = read(page);
  need(html.includes("/shared/gshell.js"), `${page} doesn't load /shared/gshell.js, so the site hears nothing from it`);
}

if (problems.length) { console.log(problems.join("\n")); console.log(`\n${problems.length} to fix (docs/adding-a-game.md)`); process.exit(1); }
const drafts = GAMES.filter((g) => g.status === "draft").map((g) => g.slug);
if (drafts.length && !asked.length) console.log(`Drafts, not on the live site: ${drafts.join(", ")}${todo.length ? `. Still to do:\n${todo.join("\n")}` : ""}`);
console.log(`PASS  ${asked.length || GAMES.filter((g) => g.status === "live").length} games are wired in everywhere`);
