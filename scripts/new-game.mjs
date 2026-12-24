/**
 * Puts a new game's texts into every list of the site, so none is forgotten. How to add a game: docs/adding-a-game.md.
 *
 *   npm run new:game -- path/to/my-game.mjs     the file with the game's texts (its shape is in the doc)
 *
 * The new game is a draft: it shows in `npm run dev`, not on the live site. scripts/publish-game.mjs makes it live.
 *
 * It goes in front of the newest one, in: registry.ts, pages.ts, seo.ts, guides.ts, search.ts, developer/games.ts, previews.ts,
 * game-saves.ts (endless games), categories.json, backend/src/games.js, package.json and README.md. Nothing is written when a list can't be changed.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { categoriesText, readCategories } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
const input = process.argv[2];
if (!input) throw new Error("Give the file with the game's texts (docs/adding-a-game.md)");
const g = (await import(pathToFileURL(resolve(process.env.INIT_CWD ?? ".", input)))).default;
const q = JSON.stringify;
const keyOf = (slug) => (/^[a-z][a-z0-9]*$/.test(slug) ? slug : q(slug));

const missing = ["slug", "title", "tagline", "description", "tags", "categories", "accent", "page", "howTo", "faq", "share", "seo", "guide", "search", "readme"].filter((k) => !g[k]);
if (missing.length) throw new Error(`missing: ${missing.join(", ")}`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug)) throw new Error(`"${g.slug}" can't be an address: use small letters, digits and hyphens`);
if (!g.levels && !g.best) throw new Error("an endless game needs `best`: how the site reads its best score");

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

const first = text("src/games/registry.ts").match(/GAMES: GameEntry\[\] = \[\n {2}\{\n {4}slug: "([^"]+)",\n {4}title: "([^"]+)"/);
const next = first[1], nextKey = keyOf(next), key = keyOf(g.slug), component = `${g.title.replace(/[^A-Za-z]/g, "")}Preview`;
if (text("src/games/registry.ts").includes(`slug: ${q(g.slug)}`)) throw new Error(`${g.slug} is already in the registry`);

const lines = (list) => list.map((x) => `      ${q(x)},\n`).join("");
const object = (o) => JSON.stringify(o, null, 2).replace(/^(\s*)"([A-Za-z]+)":/gm, "$1$2:").replaceAll("\n", "\n  ");

before("src/games/registry.ts", `  {\n    slug: "${next}",`, `  {\n    slug: ${q(g.slug)},\n    title: ${q(g.title)},\n    tagline: ${q(g.tagline)},\n    description:\n      ${q(g.description)},\n    tags: [${g.tags.map(q).join(", ")}],\n    status: "draft",\n    accent: ${q(g.accent)},\n${g.levels ? `    levels: ${g.levels},\n` : ""}  },\n`);
before("src/games/pages.ts", `  ${nextKey}: {\n    slug:`, `  ${key}: ${object({ slug: g.slug, name: g.title, ...g.page, src: `/${g.slug}/index.html`, howTo: g.howTo, faq: g.faq, share: g.share })},\n`);
before("src/games/seo.ts", `  ${nextKey}: {\n    kind:`, `  ${key}: {\n    kind: ${q(g.seo.kind)},\n    intro: [\n${lines(g.seo.intro)}    ],\n    features: [\n${lines(g.seo.features)}    ],\n    tips: [\n${lines(g.seo.tips)}    ],\n    faq: [\n${g.seo.faq.map(([a, b]) => `      { q: ${q(a)}, a: ${q(b)} },\n`).join("")}    ],\n  },\n`);
before("src/games/guides.ts", `  ${nextKey}: {\n    heading:`, `  ${key}: {\n    heading: ${q(g.guide[0])},\n    paragraphs: [\n${lines(g.guide.slice(1))}    ],\n  },\n`);
before("src/games/search.ts", `  ${nextKey}: "`, `  ${key}: ${q(g.search)},\n`);
before("src/app/developer/games.ts", `  { slug: "${next}"`, `  { slug: ${q(g.slug)}, title: ${q(g.title)}, key: ${q(`${g.slug}-v1`)} },\n`);
before("src/components/home/previews.ts", `  ${nextKey}: dynamic(`, `  ${key}: dynamic(() => import("@/components/${component}")),\n`);
if (!g.levels) before("src/lib/player/game-saves.ts", "  // the furthest in any scene;", `  if (slug === ${q(g.slug)}) return ${g.best}\n`);
swap("backend/src/games.js", /(LEVELS = \{[\s\S]*?,)\n\};/, (_, list) => `${list} ${key}: ${g.levels || 0},\n};`);
if (!g.levels) swap("backend/src/games.js", /(ENDLESS = new Set\(\[[^\]]*)\]/, (_, list) => `${list}, ${q(g.slug)}]`);
if (!g.levels) swap("backend/src/games.js", /(BEST_MAX = \{[\s\S]*?,)\n\};/, (_, list) => `${list}\n  ${key}: 1_000_000,\n};`);
swap("package.json", /("check:[^\n]*")\n {2}\},/, (_, last) => `${last},\n    "check:${g.slug}": ${q(g.check ?? `node scripts/check-${g.slug}.mjs`)}\n  },`);
const home = readCategories(), known = home.categories.map((c) => c.id);
for (const id of g.categories) if (!known.includes(id)) throw new Error(`no category "${id}" in src/games/categories.json. There are: ${known.join(", ")}`);
for (const c of home.categories) {
  // In front of "New", where the oldest one makes room when the draft goes live. Elsewhere two proven games stay in front.
  if (c.id === "new") c.games.unshift(g.slug);
  else if (g.categories.includes(c.id)) c.games.splice(2, 0, g.slug);
}
files.set("src/games/categories.json", categoriesText(home));
before("README.md", `- **${first[2]}** (`, `${g.readme.trim()}\n`);

for (const [file, s] of files) writeFileSync(file, readFileSync(file, "utf8").includes("\r\n") ? s.replaceAll("\n", "\r\n") : s);
console.log(`${g.title} is in ${files.size} files, as a draft: npm run dev shows it, the live site does not. Still to make by hand:
  public/icons/${g.slug}.svg
  src/components/${component}.tsx
  scripts/check-${g.slug}.mjs
  its clip in scripts/gameplay-clips.mjs, then: npm run gen:gameplay-videos -- ${g.slug}
Then: npm run check:wiring -- ${g.slug}
When it is ready to go live: npm run publish:game -- ${g.slug}`);
