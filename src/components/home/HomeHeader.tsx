"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import ProfileButton from "@/components/player/ProfileButton";
import SettingsButton from "@/components/settings/SettingsButton";
import FullscreenToggle from "@/components/FullscreenToggle";
import InstallAppButton from "@/components/pwa/InstallAppButton";
import { useAccount } from "@/lib/player/hooks";
import { playPath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { SITE } from "@/lib/site";

const RECENT_KEY = "oolo:recent";

/** Remembers the last game opened, for the home page's "Continue playing" card. */
export function rememberGame(slug: string) {
  try {
    localStorage.setItem(RECENT_KEY, slug);
  } catch {}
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

function CloseIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/** A menu icon in its own colour; small holes in the shapes show the background. */
function NavIcon({ color, children }: { color: string; children: ReactNode }) {
  return (
    <svg className="home-navicon" style={{ color }} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden>
      {children}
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
  const account = useAccount();
  const admin = account.status === "signed-in" && account.user.admin;
  const path = usePathname();
  const home = path === "/";
  const [ownQuery, setOwnQuery] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);
  // Refs, not ids: Next keeps the last pages hidden in the document, each with its own header and search boxes.
  const wideInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const query = outerQuery ?? ownQuery;
  const setQuery = onQuery ?? setOwnQuery;
  // On the home page the sections are on this page; elsewhere the links lead back to them.
  const section = (id: string) => (home ? `#${id}` : `/#${id}`);
  // A search hides those sections, so going to one ends the search first, then scrolls once it is back.
  const endSearch = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!home || !query || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const { hash } = e.currentTarget;
    flushSync(() => setQuery(""));
    history.pushState(null, "", hash);
    document.querySelector(hash)?.scrollIntoView();
  };

  const search = () => {
    if (onSearch) return onSearch();
    const q = query.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}#games` : "/#games");
  };

  // On phones the search box opens with the button, and stays while there is a search to see or change.
  const showMobileSearch = mobileSearch || query !== "";
  const toggleMobileSearch = () => {
    if (showMobileSearch) {
      setMobileSearch(false);
      setQuery("");
      return;
    }
    // Rendered right away, so the focus still belongs to this tap: phones open the keyboard only then.
    flushSync(() => setMobileSearch(true));
    phoneInput.current?.focus();
  };

  // The logo leads to the home page itself, so it also leaves the search results shown on it.
  const goHome = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!home || e.ctrlKey || e.metaKey || e.shiftKey) return;
    setMobileSearch(false);
    setQuery("");
  };

  const playRandom = () => {
    const g = LIVE_GAMES[Math.floor(Math.random() * LIVE_GAMES.length)];
    router.push(playPath(g.slug));
  };

  const searchField = (input: RefObject<HTMLInputElement | null>, className: string) => (
    <div role="search" className={`home-field h-10 items-center rounded-[10px] border ${className}`}>
      <button
        type="button"
        onClick={() => (query.trim() ? search() : input.current?.focus())}
        aria-label="Search"
        className="grid h-full flex-none cursor-pointer place-items-center rounded-l-[10px] pr-2 pl-3"
      >
        <SearchIcon size={16} />
      </button>
      <input
        ref={input}
        type="search"
        value={query}
        onChange={(e) => {
          setMobileSearch(true); // deleting the last letter must not close the box on phones
          setQuery(e.target.value);
        }}
        onKeyDown={(e) => e.key === "Enter" && search()}
        placeholder="Search games..."
        aria-label="Search games"
        className="h-full w-full min-w-0 bg-transparent pr-3 text-[15px] outline-none placeholder:text-(--h-muted)"
      />
    </div>
  );

  const onBoard = path === "/leaderboard";
  // The list of all games and every game's guide belong to "Games".
  const inGames = path === "/games" || path.startsWith("/game/");
  const ICON = "home-iconbtn grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-lg";

  return (
    <header className="home-header home-line relative z-40 flex flex-wrap items-center gap-x-3 border-b px-4 pt-2.5 sm:sticky sm:top-0 sm:gap-x-5 sm:px-8 lg:px-11 xl:h-16 xl:flex-nowrap xl:gap-x-6 xl:pt-0">
      <Link href="/" onClick={goHome} aria-label={`${SITE.name} home`} className="flex flex-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="home-logo-light h-7 w-auto sm:h-8" src="/home/logo-light.svg" alt="oolo" width={89} height={32} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="home-logo-dark h-7 w-auto sm:h-8" src="/home/logo-dark.svg" alt="oolo" width={89} height={32} />
      </Link>

      {/* Only where the logo and the menu share a row. */}
      <span aria-hidden className="-mr-2.5 hidden h-7 w-px flex-none bg-(--h-field-line) xl:block" />

      {/* Below xl the menu is a second row; on phones it works like a tab bar, with each icon above its label. */}
      <nav
        aria-label="Main"
        className="home-line order-3 mt-2 flex w-full justify-between border-t py-1 font-semibold whitespace-nowrap sm:justify-start sm:gap-1.5 xl:order-none xl:mt-0 xl:w-auto xl:gap-0.5 xl:border-0 xl:py-0"
      >
        <a href={section("games")} onClick={endSearch} className={`home-navlink ${inGames ? "is-active" : ""}`}>
          <NavIcon color="#1072ED">
            <path d="M7.5 6.5h9A5.5 5.5 0 0 1 22 12v2.8a3.2 3.2 0 0 1-5.8 1.9L14.8 15H9.2l-1.4 1.7A3.2 3.2 0 0 1 2 14.8V12a5.5 5.5 0 0 1 5.5-5.5zM7.2 9v1.3H5.9v1.6h1.3v1.3h1.6v-1.3h1.3v-1.6H8.8V9zM16.3 9.8a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" />
          </NavIcon>
          Games
        </a>
        <a href={section("categories")} onClick={endSearch} className="home-navlink">
          <NavIcon color="#7C4DFF">
            <rect x="3" y="3" width="8" height="8" rx="2.2" />
            <circle cx="17" cy="7" r="4" />
            <rect x="3" y="13" width="8" height="8" rx="2.2" />
            <rect x="13" y="13" width="8" height="8" rx="2.2" />
          </NavIcon>
          Categories
        </a>
        <a href={section("trending")} onClick={endSearch} className="home-navlink">
          <NavIcon color="#FF6B1A">
            <path d="M13 2c.6 3.4-1.2 5.2-2.7 6.9-.5-.9-.8-1.7-.8-2.6-2.9 2.3-5 5.1-5 8.2a7.5 7.5 0 0 0 15 0C19.5 9.7 16.6 5 13 2zM12 19.5a3 3 0 0 1-3-3c0-1.8 1.3-2.7 2.6-4.5 1.8 1.2 3.4 2.7 3.4 4.5a3 3 0 0 1-3 3z" />
          </NavIcon>
          Trending
        </a>
        <Link href="/leaderboard" aria-current={onBoard ? "page" : undefined} className={`home-navlink ${onBoard ? "is-active" : ""}`}>
          <NavIcon color="#E0A800">
            <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />
          </NavIcon>
          Leaderboard
        </Link>
      </nav>

      <div className="ml-auto flex flex-none items-center gap-1 sm:gap-3 xl:min-w-0 xl:shrink">
        {searchField(wideInput, "hidden w-[140px] sm:flex md:w-[200px] lg:w-[240px] xl:w-[170px] xl:min-w-[110px] min-[1400px]:w-[240px]")}
        <button
          type="button"
          onClick={toggleMobileSearch}
          aria-label={showMobileSearch ? "Close search" : "Search games"}
          aria-expanded={showMobileSearch}
          className={`${ICON} sm:hidden!`}
        >
          {showMobileSearch ? <CloseIcon size={20} /> : <SearchIcon size={20} />}
        </button>

        {/* Settings-type buttons sit together in one quiet group, apart from the actions. */}
        <div className="home-tools flex flex-none items-center">
          <SettingsButton size={19} className={ICON} />
          {/* The narrowest phones have no room left in this row. */}
          {admin && (
            <Link href="/developer" aria-label="Admin dashboard" title="Admin dashboard" aria-current={path === "/developer" ? "page" : undefined} className={`${ICON} max-[374px]:hidden! ${path === "/developer" ? "text-(--h-link-hover)!" : ""}`}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 3l7.5 2.8v5.4c0 4.6-3.1 8.2-7.5 9.8-4.4-1.6-7.5-5.2-7.5-9.8V5.8z" />
                <path d="M8.8 14.5v-2M12 14.5V9M15.2 14.5v-3.7" />
              </svg>
            </Link>
          )}
          <FullscreenToggle size={19} className={ICON} />
          <InstallAppButton size={19} labelClassName="sr-only" className={`${ICON} hidden! sm:grid!`} />
        </div>

        <button
          type="button"
          onClick={playRandom}
          aria-label="Play a random game"
          title="Play a random game"
          className="home-press home-random flex h-9 w-9 flex-none cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#FDD535] text-[15px] font-semibold whitespace-nowrap text-[#0B0B0F] hover:brightness-95 sm:h-10 sm:w-auto sm:px-4"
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
        {/* From tablet up the margin takes back the button's own side padding, so every gap in this row is the same. */}
        <ProfileButton className="ml-0.5 flex-none sm:-ml-1" streakClassName="hidden! sm:inline-flex!" />
      </div>
      {showMobileSearch && <div className="order-4 w-full pt-1 pb-2.5 sm:hidden">{searchField(phoneInput, "flex w-full")}</div>}
    </header>
  );
}
