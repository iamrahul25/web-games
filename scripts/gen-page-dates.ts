/**
 * Keeps the date on which each page in sitemap.xml last changed, in src/app/page-dates.json. Next to the date is a
 * fingerprint of the page's content: when the content no longer matches it, the page gets today's date. So nobody has to
 * remember a date, and a page that did not change keeps its old one (Google ignores dates that are not reliable).
 *
 *   npm run gen:page-dates             after a change to a page's texts, guide or drawings, or a game that goes live
 *   npm run gen:page-dates -- --keep   the same without new dates: for a typo, or code that changes nothing on the page
 *   npm run check:page-dates           fails when a page changed and its date did not (part of the build)
 *
 * It is not done during the build: that would need the last dates, and the host only has a part of the git history.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import sitemap from "../src/app/sitemap";
import { CATEGORY_PAGES, categoryPath } from "../src/games/category-pages";
import { GAME_GUIDES } from "../src/games/generated/guides";
import { GAME_SEO } from "../src/games/generated/seo";
import { gamePath } from "../src/games/links";
import { GAME_PAGES } from "../src/games/pages";
import { LIVE_GAMES } from "../src/games/registry";
import { RICH_GUIDES } from "../src/games/rich-guides";
import { FAQ, SITE } from "../src/lib/site";

process.chdir(resolve(__dirname, ".."));
const FILE = "src/app/page-dates.json";
const read = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const list = LIVE_GAMES.map((g) => [gamePath(g.slug), g.title, g.tagline]);

/** What a visitor or search engine sees on each page. Not what is the same on all pages, like the header and footer. */
const content: Record<string, unknown> = {
  "/": [SITE.title, SITE.description, SITE.summary, FAQ, list],
  "/games": [list, read("src/app/games/page.tsx")],
  ...Object.fromEntries(CATEGORY_PAGES.map((page) => [categoryPath(page.slug), [page, page.groups.flatMap((g) => g.games.map(([slug]) => gamePath(slug)))]])),
  ...Object.fromEntries(
    LIVE_GAMES.map(({ slug }) => {
      // Left out: the play page's heading, and keywords, which no one sees and Google ignores.
      const page = { ...GAME_PAGES[slug], heading: undefined, keywords: undefined };
      const rich = RICH_GUIDES[slug];
      return [gamePath(slug), [page, GAME_SEO[slug], GAME_GUIDES[slug], rich, rich?.art && read(`public${rich.art}`)]];
    }),
  ),
  ...Object.fromEntries(["leaderboard", "feedback", "privacy", "terms"].map((name) => [`/${name}`, read(`src/app/${name}/page.tsx`)])),
};

type Dates = Record<string, { date: string; content: string }>;
const old: Dates = existsSync(FILE) ? JSON.parse(read(FILE)) : {};
const today = new Date().toISOString().slice(0, 10);
const keep = process.argv.includes("--keep");

// Every page of the sitemap needs a fingerprint here, and the other way round.
const listed = sitemap().map((page) => new URL(page.url).pathname);
const apart = [...listed.filter((path) => !(path in content)), ...Object.keys(content).filter((path) => !listed.includes(path))];
if (apart.length) stop(`Only in one of src/app/sitemap.ts and scripts/gen-page-dates.ts: ${apart.join(", ")}`);

const next: Dates = {};
const changed: string[] = [];
for (const path of listed) {
  const print = createHash("sha256").update(JSON.stringify(content[path])).digest("hex").slice(0, 12);
  const same = old[path]?.content === print;
  if (!same) changed.push(path);
  next[path] = { date: old[path] && (same || keep) ? old[path].date : today, content: print };
}
const gone = Object.keys(old).filter((path) => !(path in next));

if (process.argv.includes("--check")) {
  if (changed.length || gone.length) stop(`${[...changed, ...gone.map((path) => `${path} (gone)`)].join("\n")}\n\nChanged since their date in the sitemap. Run: npm run gen:page-dates`);
  console.log(`PASS  the sitemap has the right date for all ${listed.length} pages`);
} else if (!changed.length && !gone.length) {
  console.log("Nothing to change.");
} else {
  writeFileSync(FILE, `{\n${listed.map((path) => `  ${JSON.stringify(path)}: ${JSON.stringify(next[path])}`).join(",\n")}\n}\n`);
  console.log(`${keep ? "Date kept" : today}:\n  ${[...changed, ...gone.map((path) => `${path} (gone)`)].join("\n  ")}`);
}

function stop(why: string): never {
  console.log(why);
  process.exit(1);
}
