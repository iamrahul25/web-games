import { NextResponse, type NextRequest } from "next/server";
import { LIVE_GAMES } from "@/games/registry";

const SLUGS = new Set(LIVE_GAMES.map((g) => g.slug));

export const config = { matcher: "/game/:slug/:path*" };

/**
 * A real 404 for games that don't exist. The page itself can only call notFound() after the response has started
 * (cacheComponents), which search engines see as a "soft 404" with status 200.
 */
export function proxy(request: NextRequest) {
  if (!SLUGS.has(request.nextUrl.pathname.split("/")[2])) return NextResponse.rewrite(new URL("/game-not-found", request.url));
}
