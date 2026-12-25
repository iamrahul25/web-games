/**
 * Makes a new game's file, src/games/entries/<slug>.ts, from its texts, and puts the game into what is kept elsewhere:
 * categories.json, package.json and README.md. Then it makes the lists again (gen-games.ts). How to add a game:
 * docs/adding-a-game.md.
 *
 *   npm run new:game -- path/to/my-game.mjs     the file with the game's texts (its shape is in the doc)
 *
 * The new game is a draft: it shows in `npm run dev`, not on the live site. scripts/publish-game.mjs makes it live.
 * Nothing is written when something is missing.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { categoriesText, readCategories } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
const input = process.argv[2];
if (!input) throw new Error("Give the file with the game's texts (docs/adding-a-game.md)");
const g = (await import(pathToFileURL(resolve(process.env.INIT_CWD ?? ".", input)))).default;
const q = JSON.stringify;

const missing = ["slug", "title", "tagline", "description", "tags", "categories", "accent", "page", "howTo", "faq", "share", "seo", "guide", "search", "readme"].filter((k) => !g[k]);
if (missing.length) throw new Error(`missing: ${missing.join(", ")}`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug)) throw new Error(`"${g.slug}" can't be an address: use small letters, digits and hyphens`);
if (!g.levels && !g.best) throw new Error("an endless game needs `best`: where its save keeps the best score, like \"best\"");

const files = new Map();
const text = (file) => files.get(file) ?? readFileSync(file, "utf8").replaceAll("\r\n", "\n");
/** Puts `add` in front of the only place that matches `find`. */
function before(file, find, add) {
  const s = text(file), at = s.indexOf(find);
  if (at < 0 || s.indexOf(find, at + 1) >= 0) throw new Error(`${file}: expected exactly one ${q(find)}`);
  files.set(file, s.slice(0, at) + add + s.slice(at));
}
function swap(file, find, make) {
  const s = text(file);
  if (!find.test(s)) throw new Error(`${file}: nothing matches ${find}`);
  files.set(file, s.replace(find, make));
}

const DIR = "src/games/entries", file = `${DIR}/${g.slug}.ts`;
if (existsSync(file)) throw new Error(`${file} exists already`);
const entries = readdirSync(DIR).map((f) => readFileSync(`${DIR}/${f}`, "utf8")).map((s) => ({ added: Number(s.match(/^export const added = (\d+);/m)[1]), title: s.match(/^ {2}title: "([^"]+)"/m)[1] }));
const newest = entries.reduce((a, b) => (b.added > a.added ? b : a));

const object = (o) => JSON.stringify(o, null, 2).replace(/^(\s*)"([A-Za-z]+)":/gm, "$1$2:");
const part = (name, type, value) => `export const ${name}: ${type} = ${object(value)};\n`;
files.set(file, [
  'import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";\n',
  `/** Its place in the list of games: the highest is the newest and comes first. */\nexport const added = ${newest.added + 1};\n`,
  part("game", "GameEntry", { slug: g.slug, title: g.title, tagline: g.tagline, description: g.description, tags: g.tags, status: "draft", accent: g.accent, levels: g.levels, best: g.best, sideways: g.sideways }),
  part("page", "GamePage", { ...g.page, howTo: g.howTo, faq: g.faq, share: g.share }),
  part("seo", "GameSeo", { ...g.seo, faq: g.seo.faq.map(([question, a]) => ({ q: question, a })) }),
  part("guide", "GameGuide", { heading: g.guide[0], paragraphs: g.guide.slice(1) }),
  `/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */\nexport const search = ${q(g.search)};\n`,
  ...(g.best ? [`/** The highest score the server takes: far above any real run, or the exact top where the game has one. */\nexport const bestMax = ${g.bestMax ?? 1_000_000};\n`] : []),
].join("\n"));

swap("package.json", /("check:[^\n]*")\n {2}\},/, (_, last) => `${last},\n    "check:${g.slug}": ${q(g.check ?? `node scripts/check-${g.slug}.mjs`)}\n  },`);
const home = readCategories(), known = home.categories.map((c) => c.id);
for (const id of g.categories) if (!known.includes(id)) throw new Error(`no category "${id}" in src/games/categories.json. There are: ${known.join(", ")}`);
for (const c of home.categories) {
  // In front of "New", where the oldest one makes room when the draft goes live. Elsewhere two proven games stay in front.
  if (c.id === "new") c.games.unshift(g.slug);
  else if (g.categories.includes(c.id)) c.games.splice(2, 0, g.slug);
}
files.set("src/games/categories.json", categoriesText(home));
before("README.md", `- **${newest.title}** (`, `${g.readme.trim()}\n`);

for (const [f, s] of files) writeFileSync(f, existsSync(f) && readFileSync(f, "utf8").includes("\r\n") ? s.replaceAll("\n", "\r\n") : s);
if (spawnSync("npm run -s gen:games", { shell: true, stdio: "inherit" }).status) process.exit(1);
const card = `${/^\d/.test(g.slug) ? "Game" : ""}${g.slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("")}Preview`;
console.log(`${g.title} is in ${file}, as a draft: npm run dev shows it, the live site does not. Still to make by hand:
  public/icons/${g.slug}.svg
  src/components/${card}.tsx, then: npm run gen:games
  scripts/check-${g.slug}.mjs
  its clip in scripts/gameplay-clips.mjs, then: npm run gen:gameplay-videos -- ${g.slug}
Then: npm run check:wiring -- ${g.slug}
When it is ready to go live: npm run publish:game -- ${g.slug}`);
