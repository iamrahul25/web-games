"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SettingsButton from "@/components/settings/SettingsButton";
import { playPath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { useAccount, useStats } from "@/lib/player/hooks";
import { Dice, FLAME, HEART, Icon, Logo, Scene, Solid, TROPHY } from "./parts";

export function searchGames(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return LIVE_GAMES.filter((g) => [g.title, g.tagline, ...g.tags].some((s) => s.toLowerCase().includes(q)));
}

const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </Icon>
);

/** The home page's top bar: menu, logo, search with instant results, settings, leaderboard, saved games, random game, streak, profile. */
export default function HomeTopBar({
  menu,
  onMenu,
  searchOpen,
  onSearchOpen,
  onSearch,
  saved,
  onRandom,
  profile,
  leaderboard,
}: {
  menu: boolean;
  onMenu: () => void;
  /** Phones only: the search field is tucked behind a button. */
  searchOpen: boolean;
  onSearchOpen: (open: boolean) => void;
  /** Enter was pressed: show every match in the grid. */
  onSearch: (query: string) => void;
  /** The saved games link. */
  saved: { href: string; onClick?: (e: React.MouseEvent) => void };
  onRandom: () => void;
  /** On the profile page: rings the avatar. */
  profile?: boolean;
  /** On the leaderboard page: marks the trophy. */
  leaderboard?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [showing, setShowing] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = searchGames(query);

  // A press or focus anywhere else closes the results.
  useEffect(() => {
    if (!showing) return;
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setShowing(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [showing]);

  useEffect(() => {
    if (searchOpen) input.current?.focus();
  }, [searchOpen]);

  const close = () => {
    setShowing(false);
    onSearchOpen(false);
  };

  return (
    <header className="top">
      <div className="top-in">
        <button type="button" className="ib" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="browse-menu" onClick={onMenu}>
          <Icon width={2.2}>
            <path d="M4 6h16M4 12h10M4 18h16" />
          </Icon>
        </button>
        <Logo />

        <div className="search" ref={box} onKeyDown={(e) => e.key === "Escape" && close()}>
          <label className="sr" htmlFor="oo-q">
            Search games and categories
          </label>
          <SearchIcon />
          <input
            id="oo-q"
            ref={input}
            type="search"
            enterKeyHint="search"
            placeholder="Search games and categories"
            autoComplete="off"
            value={query}
            onFocus={() => setShowing(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowing(true);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !query.trim()) return;
              e.currentTarget.blur();
              close();
              onSearch(query.trim());
            }}
          />
          {showing && query.trim() && (
            <div className="sres">
              <span className="sr-k" role="status">
                {results.length ? `${results.length} ${results.length === 1 ? "game" : "games"}` : "Games"}
              </span>
              {results.slice(0, 6).map((g) => (
                <Link key={g.slug} className="sr-row" href={playPath(g.slug)}>
                  <span className="btile">
                    <Scene slug={g.slug} />
                  </span>
                  <span className="sr-t">
                    <span className="sr-n">{g.title}</span>
                    <span className="sr-m">{g.tagline}</span>
                  </span>
                </Link>
              ))}
              {!results.length && <p className="sr-none">No game matches that yet. Try Puzzle, Logic or Relaxing.</p>}
            </div>
          )}
        </div>

        <div className="right">
          <button type="button" className="ib search-btn" aria-label="Search games" aria-expanded={searchOpen} onClick={() => onSearchOpen(!searchOpen)}>
            <SearchIcon />
          </button>
          <div className="tools">
            <SettingsButton className="ib" />
            {/* Phones have it in the tab bar. */}
            <Link className={`ib top-lb ${leaderboard ? "on" : ""}`} href="/leaderboard" aria-label="Leaderboard" title="Leaderboard" aria-current={leaderboard && "page"}>
              <Solid d={TROPHY} className="tro" />
            </Link>
            <Link className="ib opt" {...saved} aria-label="Saved games" title="Saved games">
              <Icon>
                <path d={HEART} />
              </Icon>
            </Link>
          </div>
          <button type="button" className="cta" aria-label="Play a random game" title="Play a random game" onClick={onRandom}>
            <Dice />
            <span className="lbl">Play Random</span>
          </button>
          <Player current={profile} />
        </div>
      </div>
    </header>
  );
}

/** The streak (once there is one) and the way into the profile. */
function Player({ current }: { current?: boolean }) {
  const account = useAccount();
  const { stats } = useStats();
  const user = account.status === "signed-in" ? account.user : null;
  const streak = stats?.streak ?? 0;

  return (
    <>
      {streak > 0 && (
        <Link className="streak" href="/profile" aria-label={`Your streak: ${streak} ${streak === 1 ? "day" : "days"}`}>
          <Solid d={FLAME} />
          <span>{streak}</span>
        </Link>
      )}
      <Link className={`avatar ${current ? "on" : ""}`} href="/profile" aria-label="Your profile" title="Your profile" aria-current={current && "page"}>
        {user?.name.trim() ? (
          user.name.trim()[0].toUpperCase()
        ) : (
          <Icon width={2.1}>
            <circle cx="12" cy="8.5" r="3.8" />
            <path d="M4.5 20.2c1.2-3.6 4.1-5.4 7.5-5.4s6.3 1.8 7.5 5.4" />
          </Icon>
        )}
      </Link>
    </>
  );
}
