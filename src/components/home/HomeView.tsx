"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState, useSyncExternalStore } from "react";
import GameRating from "@/components/GameRating";
import SortSelect from "@/components/SortSelect";
import HeroHeadline from "@/components/home/HeroHeadline";
import CardPreview from "@/components/home/CardPreview";
import HomeHeader, { RECENT_KEY } from "@/components/home/HomeHeader";
import { useGamesSpot } from "@/components/home/useGamesSpot";
import { InstallBanner } from "@/components/pwa/InstallAppButton";
import { readResume } from "@/lib/resume";
import { playPath } from "@/games/links";
import { homeOrder } from "@/games/home-order";
import { GAMES, type GameEntry } from "@/games/registry";
import { sortGames, type GameSort } from "@/games/sort";
import { useRatings } from "@/lib/player/ratings";
import { FAQ, SITE } from "@/lib/site";


/** Category chips: each matches games that carry any of its tags. The icons are SVGs that animate themselves (still with reduced motion). */
const CATEGORIES: { label: string; icon: string; tags: string[] }[] = [
  { label: "Brain", icon: "/home/cat-brain.svg", tags: ["Brain"] },
  { label: "Puzzle", icon: "/home/cat-puzzle.svg", tags: ["Puzzle"] },
  { label: "Physics", icon: "/home/cat-physics.svg", tags: ["Physics"] },
  { label: "Arcade", icon: "/home/cat-arcade.svg", tags: ["Arcade", "Timing"] },
  { label: "Numbers", icon: "/home/cat-numbers.svg", tags: ["Numbers", "Math"] },
  { label: "Logic", icon: "/home/cat-logic.svg", tags: ["Logic"] },
  { label: "Cute", icon: "/home/cat-cute.svg", tags: ["Cute"] },
  { label: "Relaxing", icon: "/home/cat-relaxing.svg", tags: ["Relaxing", "Satisfying", "Casual"] },
];

/**
 * Hero art: four HD tiles laid out like the design's single hero picture. width is the tile's share of the art box, in %.
 * Each tile also comes 240 and 360 pixels wide (public/home/<name>-240.webp), so phones fetch a size that fits.
 */
const HERO_TILES = [
  { name: "tile-red-kart", w: 480, h: 479, left: "3%", top: "28%", width: 28, delay: "0s", depth: 22 },
  { name: "tile-blue-plus", w: 480, h: 439, left: "33%", top: "3%", width: 25, delay: "-1.2s", depth: 12 },
  { name: "tile-green-character", w: 480, h: 492, left: "70%", top: "5%", width: 23, delay: "-2.4s", depth: 16 },
  { name: "tile-yellow-kid", w: 480, h: 440, left: "46%", top: "44%", width: 26, delay: "-3.6s", depth: 28 },
];

/** The art box is up to 420px wide on phones (full width less padding) and about half the screen from md up. */
const tileSizes = (pct: number) => `(min-width: 768px) ${Math.round(pct * 0.47)}vw, min(${pct}vw, ${Math.round(pct * 4.2)}px)`;

const noopSubscribe = () => () => {};

/** A game's card art. Every box that holds it has the scene's own 13:10 shape, so it fills the box edge to edge. */
function CardArt({ slug, eager }: { slug: string; eager?: boolean }) {
  return <CardPreview slug={slug} eager={eager} className="absolute inset-0 block transition duration-500 group-hover:scale-[1.06]" />;
}

/** "Trending games": hand-picked, shown in this order on one line. */
const TRENDING = ["coil-clash", "lumen-board", "critter-crate", "dig-drop", "pipe-bloom"];

/** Hero parallax: the tiles drift a little toward the pointer (mouse only). */
function moveParallax(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
  e.currentTarget.style.setProperty("--my", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
}
function resetParallax(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--mx", "0");
  e.currentTarget.style.setProperty("--my", "0");
}

export default function HomeView({ fontClass, children }: { fontClass: string; children?: React.ReactNode }) {
  const live = useMemo(() => GAMES.filter((g) => g.status === "live"), []);
  const trending = useMemo(() => TRENDING.map((slug) => live.find((g) => g.slug === slug)).filter((g): g is GameEntry => !!g), [live]);
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<GameSort>("default");
  const { games: ratings, status: ratingsStatus } = useRatings();
  const gamesRef = useRef<HTMLElement>(null);

  // Back from a game through "Games" (/#games): the list as it was, at the game that was opened.
  const restoreList = useCallback((c: string | null, s: GameSort) => {
    setCategory(c);
    setSort(s);
  }, []);
  const rememberSpot = useGamesSpot({ category, sort, onRestore: restoreList, ratingsLoading: ratingsStatus === "loading" });

  const recentSlug = useSyncExternalStore(
    noopSubscribe,
    () => {
      try {
        return localStorage.getItem(RECENT_KEY);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const recent = live.find((g) => g.slug === recentSlug);
  // Only ever computed in the browser: `recent` is null during server rendering.
  const resume = useMemo(() => (recent?.levels ? readResume(recent.slug, recent.levels) : null), [recent]);

  const filtered = useMemo(() => {
    const cat = CATEGORIES.find((c) => c.label === category);
    const games = homeOrder(GAMES);
    return cat ? games.filter((g) => g.tags.some((t) => cat.tags.includes(t))) : games;
  }, [category]);
  const sorted = useMemo(() => sortGames(filtered, sort, ratings), [filtered, sort, ratings]);
  const liveCount = filtered.filter((g) => g.status === "live").length;

  const showGames = () => gamesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const pickCategory = (label: string) => {
    setCategory((c) => (c === label ? null : label));
    showGames();
  };

  return (
    <div onClickCapture={rememberSpot} className={`home ${fontClass} min-h-dvh`}>
      <HomeHeader />
      {/* Phones have no room in the header, so the install offer is a dismissible banner instead. */}
      <InstallBanner className="sm:hidden" />

      <main>
        <section
          onPointerMove={moveParallax}
          onPointerLeave={resetParallax}
          className="home-hero relative grid overflow-hidden items-center gap-3 px-4 pt-7 pb-8 sm:px-8 sm:py-10 md:grid-cols-2 md:gap-6 lg:px-[60px] lg:py-4">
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
          <div aria-hidden className="relative order-first mx-auto aspect-[570/271] w-full max-w-[420px] md:order-none md:max-w-none">
            <div className="home-glow" />
            {HERO_TILES.map((t, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={t.name}
                src={`/home/${t.name}.webp`}
                srcSet={`/home/${t.name}-240.webp 240w, /home/${t.name}-360.webp 360w, /home/${t.name}.webp 480w`}
                sizes={tileSizes(t.width)}
                fetchPriority={i === 0 ? "high" : undefined}
                alt=""
                width={t.w}
                height={t.h}
                className="home-tile absolute h-auto"
                style={{ left: t.left, top: t.top, width: `${t.width}%`, "--i": i, "--fd": t.delay, "--depth": t.depth } as React.CSSProperties}
              />
            ))}
          </div>
        </section>

        <nav
          id="categories"
          aria-labelledby="categories-title"
          className="scroll-mt-4 px-4 pt-6 pb-2 sm:px-8 sm:pt-7 lg:px-[60px] lg:pt-5"
        >
          <h2 id="categories-title" className="home-reveal mb-3 text-[21px] font-bold">Categories</h2>
          <div className="grid grid-cols-4 gap-x-2 gap-y-[22px] text-center text-[15px] font-medium lg:grid-cols-8">
            {CATEGORIES.map((c, i) => (
              <button
                style={{ "--d": `${200 + i * 60}ms` } as React.CSSProperties}
                key={c.label}
                type="button"
                onClick={() => pickCategory(c.label)}
                aria-pressed={category === c.label}
                className="home-cat home-rise flex cursor-pointer flex-col items-center gap-2 rounded-xl py-1"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.icon} alt="" width={70} height={70} className="home-cat-icon h-[70px] w-[70px]" />
                {c.label}
              </button>
            ))}
          </div>
        </nav>

        <section id="trending" className="scroll-mt-4 px-4 pt-3.5 pb-4 sm:px-8 lg:px-[60px]">
          <h2 className="home-reveal mb-3 text-[21px] font-bold">Trending games</h2>
          {/* One line: a swipeable strip on phones, five equal columns from tablet up. */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible sm:px-0 lg:gap-[18px]">
            {trending.map((g) => (
              <Link
                key={g.slug}
                href={playPath(g.slug)}
                aria-label={g.title}
                className="home-reveal home-shine group relative block aspect-[13/10] flex-[0_0_42%] snap-start overflow-hidden rounded-xl sm:flex-auto"
              >
                <CardArt slug={g.slug} eager />
                <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-black/75 lg:bottom-2 lg:left-2 lg:px-2.5 lg:py-1 lg:text-sm">
                  {g.title}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {recent && (
          <section id="continue" aria-label="Continue playing" className="home-reveal px-4 pt-3 pb-5 sm:px-8 lg:px-[60px]">
            <Link
              href={playPath(recent.slug)}
              className="home-card home-continue group flex items-center gap-3 rounded-2xl border p-3 min-[400px]:gap-4 min-[400px]:pr-4 sm:gap-5 sm:p-3.5 sm:pr-5"
            >
              <span className="relative block aspect-[13/10] w-[76px] flex-none min-[400px]:w-[96px] overflow-hidden rounded-xl sm:w-[124px]">
                <CardArt slug={recent.slug} />
                <span className="absolute inset-0 grid place-items-center bg-black/25 opacity-0 transition group-hover:opacity-100">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#0B0B0F] shadow-lg">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M8 5.5v13l10.5-6.5z" />
                    </svg>
                  </span>
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="home-sub flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] uppercase">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 12a9 9 0 1 0 3-6.7" />
                    <path d="M3 4v4.5h4.5" />
                  </svg>
                  Continue playing
                </span>
                <span className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="truncate text-lg font-bold sm:text-xl">{recent.title}</span>
                  {resume && (
                    <span className="home-level flex-none rounded-full px-2.5 py-0.5 text-[13px] font-bold">
                      Level {resume.level}
                      <span className="font-semibold opacity-70"> of {resume.total}</span>
                    </span>
                  )}
                </span>
                {resume ? (
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 sm:flex-nowrap">
                    <span className="home-chip relative block h-1.5 w-full max-w-[220px] overflow-hidden rounded-full" aria-hidden>
                      <span className="absolute inset-y-0 left-0 rounded-full bg-[#1072ED]" style={{ width: `${Math.max(4, (resume.solved / resume.total) * 100)}%` }} />
                    </span>
                    <span className="home-sub flex-none text-[13px] font-medium whitespace-nowrap">
                      {resume.solved} of {resume.total} solved
                      {resume.stars > 0 && (
                        <span className="hidden sm:inline">
                          {" · "}
                          <span className="text-[#E0A800]">★</span> {resume.stars}
                        </span>
                      )}
                    </span>
                  </span>
                ) : (
                  <span className="home-sub hidden truncate text-[15px] sm:block">{recent.tagline}</span>
                )}
              </span>
              <span className="home-resume flex h-12 w-12 flex-none items-center justify-center gap-2 rounded-full bg-[#1072ED] font-semibold text-white sm:h-11 sm:w-auto sm:rounded-[10px] sm:px-5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M8 5.5v13l10.5-6.5z" />
                </svg>
                <span className="hidden sm:inline">{resume ? `Resume level ${resume.level}` : "Resume"}</span>
              </span>
            </Link>
          </section>
        )}

        <section id="games" ref={gamesRef} className="home-line scroll-mt-4 border-t px-4 pt-8 pb-4 sm:px-8 lg:px-[60px]">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 key={category ?? "all"} className="home-swap text-[26px] font-bold">
              {category ? `${category} games` : "All games"}
            </h2>
            <div className="flex items-center gap-3 text-sm">
              <span className="home-sub" role="status">
                {liveCount} {liveCount === 1 ? "game" : "games"}
              </span>
              {category && (
                <button
                  type="button"
                  onClick={() => setCategory(null)}
                  className="home-field h-9 cursor-pointer rounded-lg border px-3 font-semibold"
                >
                  Clear filter
                </button>
              )}
              <SortSelect value={sort} onChange={setSort} own="Featured" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-4">
            {sorted.map((g) => (g.status === "live" ? <GameCard key={g.slug} g={g} /> : <SoonCard key={g.slug} g={g} />))}
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading" className="scroll-mt-4 px-4 pt-14 pb-16 sm:px-8 lg:px-[60px]">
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

function GameCard({ g }: { g: GameEntry }) {
  return (
    <div className="home-card home-reveal home-gamecard group relative flex flex-col overflow-hidden rounded-xl border">
      <div className="relative aspect-[13/10] overflow-hidden">
        <CardArt slug={g.slug} />
        <span aria-hidden className="home-play absolute right-2 bottom-2 grid h-9 w-9 place-items-center rounded-full bg-white text-[#0B0B0F] shadow-lg sm:right-3 sm:bottom-3 sm:h-11 sm:w-11">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-start justify-between gap-1 sm:gap-2">
          <h3 className="min-w-0 pt-0.5 text-[15px] font-bold sm:pt-0 sm:text-lg">
            <Link href={playPath(g.slug)} className="home-cardlink">
              {g.title}
            </Link>
          </h3>
          <GameRating slug={g.slug} title={g.title} />
        </div>
        <p className="home-sub mt-0.5 text-[13px] leading-snug sm:text-[15px]">{g.tagline}</p>
        <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-3">
          {g.tags.map((t) => (
            <span key={t} className="home-chip hidden rounded-full px-2.5 py-0.5 text-xs font-medium sm:inline">
              {t}
            </span>
          ))}
          {g.levels && <span className="rounded-full bg-[#FDD535] px-2.5 py-0.5 text-xs font-semibold text-[#0B0B0F]">{g.levels} levels</span>}
        </div>
      </div>
    </div>
  );
}

function SoonCard({ g }: { g: GameEntry }) {
  return (
    <div className="home-card home-reveal flex flex-col overflow-hidden rounded-xl border">
      <div className="home-soon relative grid aspect-[13/10] place-items-center overflow-hidden">
        <span className="home-soon-pill absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase">Coming soon</span>
        {/* A wrapped present: a new game on its way. */}
        <svg className="home-soon-gift" width="104" height="104" viewBox="0 0 64 64" fill="none" aria-hidden>
          <g className="home-soon-lid">
            <path d="M32 17c-3-7-13-9-14-3s9 6 14 3zM32 17c3-7 13-9 14-3s-9 6-14 3z" fill="#FDD535" stroke="#e0b400" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="11" y="17" width="42" height="11" rx="3" fill="#1072ED" />
            <rect x="28" y="17" width="8" height="11" fill="#FDD535" />
          </g>
          <rect x="14" y="28" width="36" height="24" rx="3" fill="#2F80ED" />
          <rect x="14" y="28" width="36" height="4" fill="#0b5fd0" opacity=".45" />
          <rect x="28" y="28" width="8" height="24" fill="#FDD535" />
        </svg>
        <svg className="home-soon-spark" style={{ left: "24%", top: "26%" }} width="14" height="14" viewBox="0 0 10 10" aria-hidden><path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" fill="#FDD535" /></svg>
        <svg className="home-soon-spark" style={{ right: "23%", top: "34%", animationDelay: "-0.8s" }} width="11" height="11" viewBox="0 0 10 10" aria-hidden><path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" fill="#E53935" /></svg>
        <svg className="home-soon-spark" style={{ left: "30%", bottom: "20%", animationDelay: "-1.5s" }} width="9" height="9" viewBox="0 0 10 10" aria-hidden><path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" fill="#2F80ED" /></svg>
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="pt-0.5 text-[15px] font-bold sm:pt-0 sm:text-lg">{g.title}</h3>
        <p className="home-sub mt-0.5 text-[13px] leading-snug sm:text-[15px]">{g.tagline}</p>
      </div>
    </div>
  );
}
