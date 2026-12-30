import { addressOf, slugOf } from "@/games/addresses";
import { GAME_PAGES } from "@/games/pages";
import { LIVE_GAMES } from "@/games/registry";
import { ogImage } from "@/lib/og";

/** The share card of a game. A route rather than the opengraph-image file convention, so each game keeps its own alt text. */
export function generateStaticParams() {
  return LIVE_GAMES.map((g) => ({ slug: addressOf(g.slug) }));
}

export async function GET(_request: Request, { params }: RouteContext<"/game/[slug]/opengraph-image">) {
  const slug = slugOf((await params).slug);
  if (!Object.hasOwn(GAME_PAGES, slug)) return new Response("Not found", { status: 404 });
  const { title, subtitle, badge } = GAME_PAGES[slug].share;
  return ogImage(title, subtitle, badge);
}
