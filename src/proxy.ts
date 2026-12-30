import { NextResponse, type NextRequest } from "next/server";
import { addressOf } from "@/games/addresses";
import { CATEGORY_PAGES } from "@/games/category-pages";
import { LIVE_GAMES } from "@/games/registry";

const SLUGS = new Set(LIVE_GAMES.map((g) => addressOf(g.slug)));
const CATEGORY_SLUGS = new Set(CATEGORY_PAGES.map((page) => page.slug));

export const config = { matcher: ["/game/:slug/:path*", "/category/:slug/:path*", "/api/:path*"] };

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/api/")) return apiRequest(request);
  // A real 404 for games and categories that don't exist. The page itself can only call notFound() after the response has started
  // (cacheComponents), which search engines see as a "soft 404" with status 200.
  const [, kind, slug] = pathname.split("/");
  if (!(kind === "category" ? CATEGORY_SLUGS : SLUGS).has(slug)) return NextResponse.rewrite(new URL("/game-not-found", request.url));
}

/**
 * /api/* goes on to the backend (rewrites in next.config.ts). The secret tells it that the request really came through
 * this site, so it can believe the visitor's address that Vercel adds (backend/src/lib/client-key.js).
 */
function apiRequest(request: NextRequest) {
  const secret = process.env.PROXY_SECRET;
  if (!secret) return;
  const headers = new Headers(request.headers);
  headers.set("x-oolo-proxy", secret);
  return NextResponse.next({ request: { headers } });
}
