/**
 * Checks src/games/categories.json, the rows of the home page: a wrong slug, a game twice in one list, a game in no category.
 * Also checks src/games/category-pages.ts, the pages at /category/<slug>: wrong slugs, long titles, text that is on two pages.
 *
 *   npm run check:categories                 every category, and what is wrong
 *   npm run check:categories -- pen-fight    the categories one game is in, and its place in each
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CATEGORY_PAGES } from "../src/games/category-pages.ts";
import { GAMES, ONLINE_GAMES } from "../src/games/registry.ts";
import { readCategories } from "./categories-file.mjs";

process.chdir(resolve(import.meta.dirname, ".."));
/** Parts of the home page that already use these names in its links. */
const TAKEN = new Set(["games", "categories", "recent", "about"]);
/** Rows that repeat games: a game still needs a category that says what it is. */
const PASSING = new Set(["trending", "new", "online"]);
const ROW = 5;

let categories;
try {
  ({ categories } = readCategories());
} catch (e) {
  console.log(`src/games/categories.json can't be read. A comma or a quote is probably missing, or there is one too many.\n${e.message}`);
  process.exit(1);
}
const live = new Map(GAMES.filter((g) => g.status !== "soon").map((g) => [g.slug, g.title]));
const symbols = new Set([...readFileSync("src/components/home/CategoryIcon.tsx", "utf8").matchAll(/^ {2}(\w+): <path/gm)].map((m) => m[1]));
const nameOf = (c) => c.label ?? c.title;
const twice = (list) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];

const asked = process.argv.slice(2);
for (const slug of asked) {
  const places = categories.filter((c) => c.games.includes(slug)).map((c) => `${nameOf(c)} (${c.games.indexOf(slug) + 1} of ${c.games.length})`);
  console.log(`${live.get(slug) ?? slug}: ${places.join(", ") || "in no category"}`);
}

const problems = twice(categories.map((c) => c.id)).map((id) => `two categories have the id "${id}"`);
if (!categories.some((c) => c.id === "trending")) problems.push('no category "trending": the menu\'s Trending link goes to it');
for (const c of categories) {
  if (!/^[a-z0-9-]+$/.test(c.id) || TAKEN.has(c.id)) problems.push(`${c.title}: the id "${c.id}" can't be used`);
  if (c.icon && !symbols.has(c.icon) && !live.has(c.icon)) problems.push(`${c.title}: no icon "${c.icon}". There are: ${[...symbols].join(", ")}, or the slug of a game`);
  if (c.color && !/^#[0-9a-f]{6}$/i.test(c.color)) problems.push(`${c.title}: the color "${c.color}" has to look like #DC2626`);
  for (const slug of c.games) if (!live.has(slug)) problems.push(`${c.title}: no game "${slug}" on the site`);
  for (const slug of twice(c.games)) problems.push(`${c.title}: ${slug} is in it twice`);
  if (c.games.length < ROW) problems.push(`${c.title}: ${c.games.length} games don't fill a row of ${ROW}`);
}
const online = categories.find((c) => c.id === "online")?.games;
if (!online) problems.push('no category "online": the site fills it with the games that have rooms');
for (const slug of online ?? []) if (live.has(slug) && !ONLINE_GAMES.has(slug)) problems.push(`Online: ${slug} has no rooms (\`online\` in its entry)`);
for (const slug of ONLINE_GAMES) if (online && live.has(slug) && !online.includes(slug)) problems.push(`Online: ${slug} has rooms and is missing`);
const lasting = categories.filter((c) => !PASSING.has(c.id));
const placed = new Set(lasting.flatMap((c) => c.games));
for (const [slug, title] of live) if (!placed.has(slug)) problems.push(`${title} (${slug}) is in no category besides Trending, New and Online`);

// The category pages. Search engines take pages with the same text for copies of each other.
const pageProblems = twice(CATEGORY_PAGES.flatMap((p) => [p.slug])).map((slug) => `two pages have the address "${slug}"`);
for (const id of twice(CATEGORY_PAGES.flatMap((p) => p.rows))) pageProblems.push(`the home page's row "${id}" leads to two pages`);
for (const p of CATEGORY_PAGES) {
  const slugs = p.groups.flatMap((g) => g.games.map(([slug]) => slug));
  if (!/^[a-z0-9-]+$/.test(p.slug)) pageProblems.push(`${p.name}: the address "${p.slug}" can't be used`);
  if (p.title.length > 60) pageProblems.push(`${p.name}: the title has ${p.title.length} characters, 60 fit in a search result`);
  if (p.description.length > 160) pageProblems.push(`${p.name}: the description has ${p.description.length} characters, 160 fit in a search result`);
  for (const slug of slugs) if (GAMES.find((g) => g.slug === slug)?.status !== "live") pageProblems.push(`${p.name}: no live game "${slug}"`);
  for (const slug of twice(slugs)) pageProblems.push(`${p.name}: ${slug} is on it twice`);
}
const sentences = CATEGORY_PAGES.flatMap((p) => [p.title, p.heading, p.description, ...p.intro, ...p.groups.flatMap((g) => g.games.map(([, line]) => line)), ...p.faq.flatMap((f) => [f.q, f.a])]).flatMap((text) => text.split(/(?<=[.!?]) /));
for (const s of twice(sentences.filter((x) => x.length > 25))) pageProblems.push(`the same sentence is there twice: "${s}"`);

if (problems.length || pageProblems.length) {
  if (problems.length) console.log(`${problems.join("\n")}\n\n${problems.length} to fix in src/games/categories.json`);
  if (pageProblems.length) console.log(`${pageProblems.join("\n")}\n\n${pageProblems.length} to fix in src/games/category-pages.ts`);
  process.exit(1);
}
// Allowed, but the page looks repetitive when it happens a lot.
for (const slug of twice(lasting.flatMap((c) => c.games))) console.log(`Note: ${live.get(slug)} is in ${lasting.filter((c) => c.games.includes(slug)).map(nameOf).join(" and ")}`);
if (!asked.length) console.log(categories.map((c) => `${nameOf(c)}: ${c.games.length}`).join("\n"));
console.log(`PASS  ${live.size} games in ${categories.length} categories, ${CATEGORY_PAGES.length} category pages`);
