"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import CategoryIcon from "@/components/home/CategoryIcon";
import GameRow, { HomeCard } from "@/components/home/GameRow";
import HeroClip from "@/components/home/HeroClip";
import HeroHeadline from "@/components/home/HeroHeadline";
import HomeHeader from "@/components/home/HomeHeader";
import { useGamesSpot } from "@/components/home/useGamesSpot";
import { InstallBanner } from "@/components/pwa/InstallAppButton";
import { inHomeOrder, ONLINE, toCategories, type Category, type HomeLayout } from "@/games/categories";
import { HOME_SORTS, sortHome, type HomeSort } from "@/games/home-sort";
import { LIVE_GAMES, type GameEntry } from "@/games/registry";
import { searchGames } from "@/games/search";
import { onCollapsedChange, readCollapsed, setCollapsed } from "@/lib/home-sections";
import { readRecent } from "@/lib/recent-games";
import { readResume } from "@/lib/resume";
import { FAQ, SITE } from "@/lib/site";

const noopSubscribe = () => () => {};
const nothing = () => "";

/** The category in the address (/?category=puzzle), so the browser's Back button closes a category again. */
function CategoryInAddress({ onChange }: { onChange: (id: string | null) => void }) {
  const id = useSearchParams().get("category");
  // Read from the address itself: on the way back from a game, `id` can be a step behind it.
  useLayoutEffect(() => onChange(new URLSearchParams(window.location.search).get("category")), [id, onChange]);
  return null;
}

/** Games that match a search (by name also the ones the home page hides), then the games of a category that is named in it ("card" also means "Board & Card"). */
function findGames(query: string, categories: Category[]): GameEntry[] {
  const typed = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const named = categories.filter((c) => typed.length > 0 && typed.every((w) => c.title.toLowerCase().split(/[^a-z0-9]+/).includes(w)));
  // Nearly every game has "online" in its text: the ones with rooms go first.
  const first = named.find((c) => c.id === ONLINE)?.games ?? [];
  return [...new Set([...first, ...searchGames(query), ...named.flatMap((c) => c.games)])];
}

/** "Level 7 of 30" for the games the player has got somewhere in. */
function levelNotes(games: GameEntry[]): Record<string, string> {
  const notes: Record<string, string> = {};
  for (const g of games) {
    if (!g.levels) continue;
    const { level, total, solved } = readResume(g.slug, g.levels);
    if (solved > 0 || level > 1) notes[g.slug] = `Level ${level} of ${total}`;
  }
  return notes;
}

const PILL =
  "inline-flex h-10 flex-none cursor-pointer items-center gap-1.5 rounded-full border border-(--h-field-line) bg-(--h-field) pr-3 pl-1.5 text-sm font-semibold whitespace-nowrap transition-colors sm:h-9 hover:border-(--h-link-hover) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1072ED] aria-pressed:border-(--h-text) aria-pressed:bg-(--h-text) aria-pressed:text-(--h-bg)";

interface Props {
  fontClass: string;
  /** The rows and their games. */
  layout: HomeLayout;
  /** The category page of each row that has one, by the row's id. */
  rowPages: Record<string, string>;
  /** Links to the category pages, for the footer. */
  categoryLinks: React.ReactNode;
  children?: React.ReactNode;
}

export default function HomeView({ fontClass, layout, rowPages, categoryLinks, children }: Props) {
  const categories = useMemo(() => toCategories(layout), [layout]);
  const allGames = useMemo(() => inHomeOrder(layout), [layout]);
  const newGames = useMemo(() => new Set(categories.find((c) => c.id === "new")?.games.map((g) => g.slug)), [categories]);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<HomeSort>("popular");
  const findRef = useRef<HTMLElement>(null);
  const gamesRef = useRef<HTMLElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  /** How the page was when a category was opened, and where to scroll once the player is on the way back there. */
  const before = useRef<{ y: number; sort: HomeSort } | null>(null);
  const backToY = useRef<number | null>(null);

  const category = categories.find((c) => c.id === categoryId);
  const searching = query.trim() !== "";

  const followAddress = useCallback((id: string | null) => {
    setCategoryId(id);
    if (id) return setQuery("");
    if (!before.current) return;
    backToY.current = before.current.y;
    setSort(before.current.sort);
    before.current = null;
  }, []);
  useLayoutEffect(() => {
    // Only once the rows are back is the page long enough again.
    if (categoryId === null && backToY.current !== null) window.scrollTo({ top: backToY.current, behavior: "instant" });
    backToY.current = null;
  }, [categoryId]);

  // Back from a game through "Games" (/#games): the page as it was, at the game that was opened.
  const restore = useCallback((id: string | null, text: string, order: HomeSort) => {
    setCategoryId(id);
    setQuery(text);
    setSort(order);
    if (id) window.history.replaceState(null, "", `/?category=${id}#games`);
  }, []);
  const rememberSpot = useGamesSpot({ category: categoryId, query, sort, onRestore: restore });

  const showRows = () => {
    before.current = null;
    setSort("popular");
    setCategoryId(null);
    setQuery("");
    if (new URLSearchParams(window.location.search).has("category")) window.history.pushState(null, "", "/");
  };
  const openCategory = (id: string) => {
    if (!category) before.current = { y: window.scrollY, sort };
    // Before the rows go: the browser keeps the place on the page for Back, and a shorter page would change it.
    if (id !== categoryId) window.history.pushState(null, "", `/?category=${id}`);
    flushSync(() => {
      setCategoryId(id);
      setQuery("");
    });
    // On phones the filter buttons are one line to swipe: bring the picked one into view.
    const pills = pillsRef.current;
    const pill = pills?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (pills && pill) pills.scrollTo({ left: pill.offsetLeft - (pills.clientWidth - pill.offsetWidth) / 2, behavior: "smooth" });
    findRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const search = (text: string) => {
    setQuery(text);
    if (!categoryId) return;
    // A search looks through every game, not only the open category.
    before.current = null;
    setCategoryId(null);
    window.history.replaceState(null, "", "/");
  };

  // The menu's "Trending" goes to a row, so the rows have to be there first.
  const onClick = (e: MouseEvent<HTMLElement>) => {
    rememberSpot(e);
    if ((category || searching || sort !== "popular") && (e.target as Element).closest('a[href="#trending"]')) flushSync(showRows);
  };

  // Empty during server rendering: what was played is only known in the browser.
  const recentSlugs = useSyncExternalStore(noopSubscribe, readRecent, nothing);
  const recent = useMemo(() => recentSlugs.split(",").flatMap((slug) => allGames.find((g) => g.slug === slug) ?? []), [recentSlugs, allGames]);
  const notes = useMemo(() => levelNotes(recent), [recent]);

  const collapsedIds = useSyncExternalStore(onCollapsedChange, readCollapsed, nothing);
  const collapsed = useMemo(() => new Set(collapsedIds.split(",")), [collapsedIds]);
  const allOpen = !categories.some((c) => collapsed.has(c.id));
  const toggle = (id: string) => setCollapsed(categories.map((c) => c.id).filter((x) => collapsed.has(x) !== (x === id)));
  const toggleAll = () => setCollapsed(allOpen ? categories.map((c) => c.id) : []);

  const list = useMemo(() => {
    if (searching) return sortHome(findGames(query, categories), sort);
    if (category) return sortHome(category.games, sort);
    // The rows are the "Popular" order. Any other order is one list of every game.
    return sort === "popular" ? null : sortHome(allGames, sort);
  }, [searching, query, category, sort, categories, allGames]);

  const showGames = () => gamesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div onClickCapture={onClick} className={`home ${fontClass} min-h-dvh`}>
      <Suspense fallback={null}>
        <CategoryInAddress onChange={followAddress} />
      </Suspense>
      <HomeHeader />
      {/* Phones have no room in the header, so the install offer is a dismissible banner instead. */}
      <InstallBanner className="sm:hidden" />

      <main>
        {/* Always dark, in both themes: gameplay clips run behind the text. Phones show the clip below the text and buttons. */}
        <section className="home-hero relative isolate flex items-end overflow-hidden px-4 pt-7 pb-[302px] sm:px-8 md:min-h-[440px] md:items-center md:py-10 lg:min-h-[480px] lg:px-[60px]">
          <HeroClip hidden={layout.hidden} />
          <div className="flex flex-col gap-[18px]">
            <HeroHeadline />
            <p style={{ "--d": "620ms" } as React.CSSProperties} className="home-rise home-sub max-w-[30rem] text-base leading-snug sm:text-xl">
              Arcade, action, sports, strategy, puzzles and more. Play any game instantly in your browser: no download, no sign-up.
            </p>
            <div style={{ "--d": "740ms" } as React.CSSProperties} className="home-rise mt-1 flex flex-col gap-3.5 sm:mt-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={showGames}
                className="home-press home-cta group relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-[#1072ED] px-6 py-[11px] text-[17px] font-semibold text-white hover:bg-[#0b63d4]"
              >
                Start Playing
                <svg className="transition-transform duration-300 group-hover:translate-x-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
              <a
                href="#categories"
                className="home-outline home-press rounded-[10px] border-2 px-5 py-[9px] text-center text-[17px] font-semibold"
              >
                Browse Categories
              </a>
            </div>
          </div>
        </section>

        {/* One compact block: the search, the order and the filters share its lines. On phones the filters are a strip to swipe. */}
        <section
          id="categories"
          ref={findRef}
          aria-label="Find a game"
          className="home-anchor home-line flex flex-wrap items-center gap-2 border-b px-4 py-2.5 sm:px-8 sm:py-3 lg:px-[60px]"
        >
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-(--h-field-line) bg-(--h-field) px-3.5 focus-within:border-[#1072ED] sm:h-9 sm:w-[210px] sm:flex-none">
            <svg className="home-sub flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Search games"
              aria-label="Search games"
              autoComplete="off"
              enterKeyHint="search"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-(--h-muted) sm:text-sm"
            />
          </label>
          <span className="relative flex flex-none items-center">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as HomeSort)}
              aria-label="Sort games"
              className="h-10 cursor-pointer appearance-none rounded-full border border-(--h-field-line) bg-(--h-field) pr-8 pl-3.5 text-sm font-semibold outline-none sm:h-9 focus-visible:border-[#1072ED]"
            >
              {HOME_SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <svg className="home-sub pointer-events-none absolute right-3" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
          <button type="button" onClick={toggleAll} disabled={list !== null} aria-label={allOpen ? "Collapse all" : "Expand all"} className="home-toggle h-10! max-sm:w-10 max-sm:justify-center max-sm:px-0! sm:h-9! sm:text-sm!">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={allOpen ? "m7 3 5 5 5-5M7 21l5-5 5 5" : "m7 8 5-5 5 5M7 16l5 5 5-5"} />
            </svg>
            <span className="max-sm:hidden">{allOpen ? "Collapse all" : "Expand all"}</span>
          </button>
          <div ref={pillsRef} role="group" aria-label="Categories" className="relative -mx-4 flex w-screen gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] sm:contents">
            <button type="button" aria-pressed={!category && !searching} onClick={showRows} className={`${PILL} pl-3`}>
              All
            </button>
            {categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={category?.id === c.id} onClick={() => openCategory(c.id)} className={PILL}>
                <CategoryIcon icon={c.icon} color={c.color} size={24} />
                {c.label}
              </button>
            ))}
          </div>
        </section>

        <section id="games" ref={gamesRef} aria-label="Games" className="home-anchor pt-3 pb-2 sm:pt-4">
          {list ? (
            <div className="px-4 sm:px-8 lg:px-[60px]">
              <div className="mb-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={showRows}
                  aria-label="Back to all categories"
                  title="Back to all categories"
                  className="grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-full border border-(--h-field-line) bg-(--h-field) transition-colors hover:border-(--h-link-hover) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1072ED]"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M19 12H5M11 6l-6 6 6 6" />
                  </svg>
                </button>
                <h2 key={category?.id ?? (searching ? "search" : "all")} className="home-swap min-w-0 flex-1 text-[19px] leading-tight font-extrabold tracking-tight break-words sm:text-[22px]">
                  {category ? category.title : searching ? `Results for “${query.trim()}”` : "All games"}{" "}
                  <span role="status" className="home-sub text-sm font-medium tracking-normal whitespace-nowrap">
                    {list.length} {list.length === 1 ? "game" : "games"}
                  </span>
                </h2>
              </div>
              {list.length > 0 ? (
                <div className="home-grid">
                  {list.map((g) => (
                    <HomeCard key={g.slug} game={g} isNew={newGames.has(g.slug)} />
                  ))}
                </div>
              ) : (
                <p className="home-sub py-6 text-[17px]">No games match. Try another word or pick a category.</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4 px-4 sm:gap-[18px] sm:px-8 lg:px-[60px]">
              {recent.length > 0 && <GameRow id="recent" title="Recently played" icon="clock" color="#64748B" games={recent} newGames={newGames} notes={notes} collapsed />}
              {categories.map((c, i) => (
                <GameRow key={c.id} {...c} href={rowPages[c.id]} newGames={newGames} eager={i === 0} collapsed={collapsed.has(c.id)} onToggle={() => toggle(c.id)} />
              ))}
              <Link href="/games" className="home-outline home-press mt-2 self-center rounded-[10px] border-2 px-5 py-2 text-base font-semibold">
                See all {LIVE_GAMES.length} games
              </Link>
            </div>
          )}
        </section>

        <section id="about" aria-labelledby="about-heading" className="scroll-mt-4 px-4 pt-10 pb-12 sm:px-8 lg:px-[60px]">
          <h2 id="about-heading" className="home-reveal text-[26px] font-bold">
            About {SITE.name}
          </h2>
          <p className="home-reveal home-sub mt-3 max-w-3xl text-lg">{SITE.summary}</p>

          <h2 className="home-reveal mt-12 text-[26px] font-bold">Frequently asked questions</h2>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {FAQ.map((f) => (
              <details key={f.q} className="home-card home-reveal home-faq group rounded-xl border p-5 transition hover:-translate-y-0.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="text-2xl leading-none text-[#1072ED] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="home-faq-a home-sub mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="home-line home-sub border-t py-8 text-center text-sm">
        © {SITE.name} · oolo.live · {SITE.tagline}
        {categoryLinks}
        <nav className="mt-2 flex justify-center gap-4">
          <a href="#about" className="hover:underline">
            About
          </a>
          <Link href="/games" className="hover:underline">
            All games
          </Link>
          <Link href="/feedback" className="hover:underline">
            Feedback
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
        </nav>
      </footer>
      {children}
    </div>
  );
}
