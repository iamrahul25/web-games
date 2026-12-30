import { cacheLife } from "next/cache";
import { Figtree } from "next/font/google";
import Link from "next/link";
import GameIcon from "@/components/GameIcon";
import SocialLinks, { ProductHuntLink } from "@/components/SocialLinks";
import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";
import { gamePath, popularGames } from "@/games/links";
import { SITE } from "@/lib/site";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const SITE_LINKS = [
  ["/", "Home"],
  ["/games", "All games"],
  ["/leaderboard", "Leaderboard"],
  ["/feedback", "Feedback"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
];

/** The year of the copyright line, looked up again every day. */
async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const HEAD = "text-[15px] font-bold text-(--h-text)";
const LINK = "inline-flex items-center gap-2 py-1 hover:text-(--h-link-hover) hover:underline";

/**
 * The one footer of the site, on every page except the games themselves and /developer. It goes last inside the page's
 * `.home` element, which has its colours. On a page shorter than the window it stays at the bottom (the sticky top).
 */
export default function SiteFooter() {
  return (
    <footer className={`${figtree.className} home-line home-sub sticky top-[100vh] border-t bg-[color-mix(in_srgb,var(--h-chip)_55%,var(--h-bg))] px-4 pt-9 pb-6 text-sm sm:px-8 lg:px-[60px]`}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 lg:grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(0,1fr))]">
        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          <Link href="/" aria-label={`${SITE.name} home`} className="inline-flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="home-logo-light h-8 w-auto" src="/home/logo-light.svg" alt="oolo" width={89} height={32} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="home-logo-dark h-8 w-auto" src="/home/logo-dark.svg" alt="oolo" width={89} height={32} />
          </Link>
          <p className="mt-2 max-w-sm text-[15px]">{SITE.tagline} Free games in your browser, on phone, tablet and PC.</p>
          <div className="mt-4">
            <SocialLinks />
          </div>
          <div className="mt-4">
            <ProductHuntLink />
          </div>
        </div>

        <nav aria-label="Popular games">
          <p className={HEAD}>Popular games</p>
          <ul className="mt-2">
            {popularGames("", [], 6).map((g) => (
              <li key={g.slug}>
                <Link href={gamePath(g.slug)} className={LINK}>
                  <GameIcon slug={g.slug} size={20} />
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Game categories">
          <p className={HEAD}>Categories</p>
          <ul className="mt-2">
            {CATEGORY_PAGES.map((page) => (
              <li key={page.slug}>
                <Link href={categoryPath(page.slug)} className={LINK}>
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Footer">
          <p className={HEAD}>{SITE.name}</p>
          <ul className="mt-2">
            {SITE_LINKS.map(([href, name]) => (
              <li key={href}>
                <Link href={href} className={LINK}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <p className="home-line mt-8 border-t pt-5 text-center">
        ©️ <Year />{" "}
        <Link href="/" className="font-semibold text-(--h-text) hover:underline">
          oolo.live
        </Link>{" "}
        · {SITE.name}. All rights reserved.
      </p>
    </footer>
  );
}
