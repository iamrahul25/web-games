/**
 * Checks that every game in the registry is wired in everywhere: page copy, guide, search words, icon, card, clip, saves,
 * backend, tests and README. What each part is for: docs/adding-a-game.md.
 *
 *   npm run check:wiring                 every game. What a draft still needs is listed but is not a mistake
 *   npm run check:wiring -- dunefall     only the named ones, and strictly: also what some older games do without
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ENDLESS, LEVELS } from "../backend/src/games.js";
import { readCategories } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
const read = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
/** Games with neither levels nor a score to send: Guesswork keeps a streak. */
const NO_SCORE = new Set(["guesswork"]);
/** Folders of public/ that are not a game. */
const NOT_GAMES = new Set(["cards", "hero", "home", "icons", "shared", "video-ad"]);
const REACT = new Set(["dig-drop", "trail", "twofold", "wordwind", "parcel", "stardrop"]);
const text = Object.fromEntries(Object.entries({
  pages: "src/games/pages.ts", seo: "src/games/seo.ts", guides: "src/games/guides.ts", search: "src/games/search.ts", developer: "src/app/developer/games.ts",
  previews: "src/components/home/previews.ts", videos: "src/components/home/gameplay-videos.ts", saves: "src/lib/player/game-saves.ts", readme: "README.md", scripts: "package.json",
}).map(([k, file]) => [k, read(file)]));

const games = [...read("src/games/registry.ts").matchAll(/slug: "([^"]+)",\n {4}title: "([^"]+)"[\s\S]*?status: "(\w+)"([\s\S]*?)\n {2}\}/g)].map(([, slug, title, status, rest]) => ({ slug, title, status, levels: Number(rest.match(/levels: (\d+)/)?.[1] ?? 0) }));
const asked = process.argv.slice(2), problems = [], todo = [];
const placed = new Set(readCategories().categories.filter((c) => c.id !== "trending" && c.id !== "new").flatMap((c) => c.games));
for (const slug of asked) if (!games.some((g) => g.slug === slug)) problems.push(`${slug}: not in src/games/registry.ts`);

// Everything in public/ can be opened by anyone once it is pushed, also a game that no page links to.
for (const { name } of readdirSync("public", { withFileTypes: true }).filter((d) => d.isDirectory())) {
  if (!NOT_GAMES.has(name) && !games.some((g) => g.slug === name)) problems.push(`public/${name}/ would be public, but no game has that name. Add it with npm run new:game (it starts as a draft), or take it out`);
}

for (const { slug, title, status, levels } of games.filter((g) => g.status !== "soon" && (!asked.length || asked.includes(g.slug)))) {
  const need = (ok, what) => { if (!ok) (status === "draft" && !asked.length ? todo : problems).push(`${slug}: ${what}`); };
  const entry = (file) => new RegExp(`^ {2}"?${slug}"?:`, "m").test(text[file]);
  need(entry("pages"), "no entry in src/games/pages.ts");
  need(entry("seo"), "no entry in src/games/seo.ts");
  need(entry("guides"), "no entry in src/games/guides.ts");
  need(placed.has(slug), "in no category in src/games/categories.json");
  need(text.developer.includes(`slug: "${slug}"`), "not in src/app/developer/games.ts");
  need(existsSync(`public/icons/${slug}.svg`), `no icon public/icons/${slug}.svg`);
  const card = text.previews.match(new RegExp(`^ {2}"?${slug}"?: dynamic\\(\\(\\) => import\\("@/([^"]+)"`, "m"))?.[1];
  need(card && existsSync(`src/${card}.tsx`), "no card scene in src/components/home/previews.ts");
  need(new RegExp(`"?${slug}"?: "`).test(text.videos) && existsSync(`public/cards/gameplay/${slug}.webp`), `no clip: npm run gen:gameplay-videos -- ${slug}`);
  need(LEVELS[slug] === levels, `backend/src/games.js says ${LEVELS[slug]} levels, the registry ${levels}`);
  const endless = !levels && !NO_SCORE.has(slug);
  need(ENDLESS.has(slug) === endless, `ENDLESS in backend/src/games.js should ${endless ? "" : "not "}have it`);
  if (endless) need(text.saves.includes(`slug === "${slug}"`), "readEndlessBest in src/lib/player/game-saves.ts doesn't read its best");
  if (asked.length) {
    need(entry("search"), "no search words in src/games/search.ts");
    need(text.readme.includes(`**${title}**`), "not in README.md");
    need(text.scripts.includes(`"check:${slug}"`), `no check:${slug} in package.json`);
  }
  if (REACT.has(slug)) { need(existsSync(`src/app/game/${slug}/play/page.tsx`), "no play page"); continue; }
  const page = `public/${slug}/index.html`;
  need(existsSync(page), `no ${page}`);
  if (!existsSync(page)) continue;
  const html = read(page);
  need(html.includes("/shared/gshell.js"), `${page} doesn't load /shared/gshell.js, so the site hears nothing from it`);
}

if (problems.length) { console.log(problems.join("\n")); console.log(`\n${problems.length} to fix (docs/adding-a-game.md)`); process.exit(1); }
const drafts = games.filter((g) => g.status === "draft").map((g) => g.slug);
if (drafts.length && !asked.length) console.log(`Drafts, not on the live site: ${drafts.join(", ")}${todo.length ? `. Still to do:\n${todo.join("\n")}` : ""}`);
console.log(`PASS  ${asked.length || games.filter((g) => g.status === "live").length} games are wired in everywhere`);
