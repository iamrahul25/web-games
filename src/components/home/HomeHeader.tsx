"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import ProfileButton from "@/components/player/ProfileButton";
import SettingsButton from "@/components/settings/SettingsButton";
import FullscreenToggle from "@/components/FullscreenToggle";
import InstallAppButton from "@/components/pwa/InstallAppButton";
import { playPath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { showInContinue } from "@/lib/home-lists";
import { SITE } from "@/lib/site";

const RECENT_KEY = "oolo:recent";

/** Remembers the last game opened, for the home page's "Continue playing" card. */
export function rememberGame(slug: string) {
  try {
    localStorage.setItem(RECENT_KEY, slug);
  } catch {}
  showInContinue(slug);
}
export { RECENT_KEY };

function SearchIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.6-3.6" />
    </svg>
  );
}

/**
 * The site's main header: logo, section links, settings / full screen / install, search, profile and Play Random.
 * The home page passes its own search state; on other pages a search takes the player to the home page's results.
 */
export default function HomeHeader({
  query: outerQuery,
  onQuery,
  onSearch,
}: {
  query?: string;
  onQuery?: (q: string) => void;
  onSearch?: () => void;
}) {
  const router = useRouter();
  const path = usePathname();
  const home = path === "/";
  const [ownQuery, setOwnQuery] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);
  const query = outerQuery ?? ownQuery;
  const setQuery = onQuery ?? setOwnQuery;
  // On the home page the sections are on this page; elsewhere the links lead back to them.
  const section = (id: string) => (home ? `#${id}` : `/#${id}`);

  const search = () => {
    if (onSearch) return onSearch();
    const q = query.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}#games` : "/#games");
  };

  const playRandom = () => {
    const g = LIVE_GAMES[Math.floor(Math.random() * LIVE_GAMES.length)];
    router.push(playPath(g.slug));
  };

  const searchField = (id: string, className: string) => (
    <label htmlFor={id} className={`home-field flex h-10 items-center gap-2 rounded-[10px] border px-3 ${className}`}>
      <SearchIcon size={16} />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && search()}
        placeholder="Search games..."
        aria-label="Search games"
        className="w-full bg-transparent text-[15px] outline-none placeholder:text-(--h-muted)"
      />
    </label>
  );

  const onBoard = path === "/leaderboard";
  const ICON = "home-iconbtn grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-lg";

  return (
    <header className="home-header home-line relative z-40 flex flex-wrap items-center gap-x-3 border-b px-4 pt-2.5 sm:sticky sm:top-0 sm:gap-x-5 sm:px-8 lg:px-11 xl:h-16 xl:flex-nowrap xl:gap-x-8 xl:pt-0">
      <Link href="/" aria-label={`${SITE.name} home`} className="flex flex-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="home-logo-light h-7 w-auto sm:h-8" src="/home/logo-light.svg" alt="oolo" width={89} height={32} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="home-logo-dark h-7 w-auto sm:h-8" src="/home/logo-dark.svg" alt="oolo" width={89} height={32} />
      </Link>

      {/* Below xl the menu is a second row; on phones its four links share the width evenly. */}
      <nav
        aria-label="Main"
        className="home-line order-3 mt-2 flex w-full justify-between border-t text-[14px] font-semibold whitespace-nowrap sm:justify-start sm:gap-8 sm:text-[15px] xl:order-none xl:mt-0 xl:w-auto xl:gap-7 xl:border-0"
      >
        <a href={section("games")} className="home-link home-navlink">Games</a>
        <a href={section("categories")} className="home-link home-navlink">Categories</a>
        <a href={section("trending")} className="home-link home-navlink">Trending</a>
        <Link
          href="/leaderboard"
          aria-current={onBoard ? "page" : undefined}
          className={`home-link home-navlink inline-flex items-center gap-1.5 ${onBoard ? "pl-nav-active" : ""}`}
        >
          <svg className="hidden text-[#E0A800] sm:block" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />
          </svg>
          Leaderboard
        </Link>
      </nav>

      <div className="ml-auto flex flex-none items-center gap-1 sm:gap-3">
        {searchField("home-search", "hidden w-[200px] sm:flex lg:w-[240px]")}
        <button
          type="button"
          onClick={() => setMobileSearch((v) => !v)}
          aria-label="Search games"
          aria-expanded={mobileSearch}
          className={`${ICON} sm:hidden!`}
        >
          <SearchIcon size={20} />
        </button>

        {/* Settings-type buttons sit together in one quiet group, apart from the actions. */}
        <div className="home-tools flex items-center">
          <SettingsButton size={19} className={ICON} />
          <FullscreenToggle size={19} className={ICON} />
          <InstallAppButton size={19} labelClassName="sr-only" className={`${ICON} hidden! sm:grid!`} />
        </div>

        <button
          type="button"
          onClick={playRandom}
          aria-label="Play a random game"
          title="Play a random game"
          className="home-press home-random flex h-9 w-9 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#FDD535] text-[15px] font-semibold whitespace-nowrap text-[#0B0B0F] hover:brightness-95 sm:h-10 sm:w-auto sm:px-4"
        >
          <svg className="home-dice" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
            <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
            <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
            <circle cx="12" cy="12" r="1.2" fill="currentColor" />
          </svg>
          <span className="hidden sm:inline">Play Random</span>
        </button>

        {/* The player's own corner, last: where people look for their account. */}
        <ProfileButton className="ml-0.5" streakClassName="hidden! sm:inline-flex!" />
      </div>
      {mobileSearch && <div className="order-4 w-full pt-2 sm:hidden">{searchField("home-search-m", "flex w-full")}</div>}
    </header>
  );
}
