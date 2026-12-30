import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";
import { gamePath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { FAQ, SITE } from "@/lib/site";

// Plain-text site summary for AI assistants and answer engines (https://llmstxt.org).
export function GET() {
  const body = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.summary}`,
    "",
    `${SITE.name} is also known as ${SITE.alternateNames.join(", ")}. It is a games website only: it does not offer video chat, random chat or calls.`,
    "",
    "## Categories",
    "",
    ...CATEGORY_PAGES.map((page) => `- [${page.name}](${SITE.url}${categoryPath(page.slug)}): ${page.description}`),
    "",
    "## Games",
    "",
    ...LIVE_GAMES.map((g) => `- [${g.title}](${SITE.url}${gamePath(g.slug)}): ${g.description}`),
    "",
    "## FAQ",
    "",
    ...FAQ.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Links",
    "",
    `- [Home](${SITE.url}/)`,
    `- [All games](${SITE.url}/games)`,
    `- [Sitemap](${SITE.url}/sitemap.xml)`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
