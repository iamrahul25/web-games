"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import DigDropPreview from "@/components/DigDropPreview";
import TrailPreview from "@/components/TrailPreview";
import ParcelPreview from "@/components/ParcelPreview";
import StardropPreview from "@/components/StardropPreview";
import TwofoldPreview from "@/components/TwofoldPreview";
import WordwindPreview from "@/components/WordwindPreview";
import LumenBoardPreview from "@/components/LumenBoardPreview";
import TumbleBrickPreview from "@/components/TumbleBrickPreview";
import GlazePreview from "@/components/GlazePreview";
import SproutSplashPreview from "@/components/SproutSplashPreview";
import NeonLinkPreview from "@/components/NeonLinkPreview";
import LoopLinePreview from "@/components/LoopLinePreview";
import StillBugPreview from "@/components/StillBugPreview";
import FairSlicePreview from "@/components/FairSlicePreview";
import CritterCratePreview from "@/components/CritterCratePreview";
import SnipIslandPreview from "@/components/SnipIslandPreview";
import PictoSumsPreview from "@/components/PictoSumsPreview";
import BrickBreachPreview from "@/components/BrickBreachPreview";
import DoubleTakePreview from "@/components/DoubleTakePreview";
import CableFixPreview from "@/components/CableFixPreview";
import SizzleSortPreview from "@/components/SizzleSortPreview";
import BuzzOffPreview from "@/components/BuzzOffPreview";
import WaterSortPreview from "@/components/WaterSortPreview";
import TileTalesPreview from "@/components/TileTalesPreview";
import MowbotPreview from "@/components/MowbotPreview";
import LootLassoPreview from "@/components/LootLassoPreview";
import PipeBloomPreview from "@/components/PipeBloomPreview";
import RingletPreview from "@/components/RingletPreview";
import SnapfitPreview from "@/components/SnapfitPreview";
import HeroHeadline from "@/components/home/HeroHeadline";
import ThemeToggle from "@/components/ThemeToggle";
import FullscreenToggle from "@/components/FullscreenToggle";
import InstallAppButton, { InstallBanner } from "@/components/pwa/InstallAppButton";
import { readResume } from "@/lib/resume";
import { GAMES, type GameEntry } from "@/games/registry";
import { FAQ, SITE } from "@/lib/site";

const PREVIEWS: Record<string, React.ComponentType> = {
  "dig-drop": DigDropPreview,
  trail: TrailPreview,
  twofold: TwofoldPreview,
  wordwind: WordwindPreview,
  parcel: ParcelPreview,
  stardrop: StardropPreview,
  "lumen-board": LumenBoardPreview,
  "tumble-brick": TumbleBrickPreview,
  glaze: GlazePreview,
  "sprout-splash": SproutSplashPreview,
  "neon-link": NeonLinkPreview,
  "loop-line": LoopLinePreview,
  "still-bug": StillBugPreview,
  "fair-slice": FairSlicePreview,
  "critter-crate": CritterCratePreview,
  "snip-island": SnipIslandPreview,
  "picto-sums": PictoSumsPreview,
  "brick-breach": BrickBreachPreview,
  "double-take": DoubleTakePreview,
  "cable-fix": CableFixPreview,
  "sizzle-sort": SizzleSortPreview,
  "buzz-off": BuzzOffPreview,
  "water-sort": WaterSortPreview,
  "tile-tales": TileTalesPreview,
  mowbot: MowbotPreview,
  "loot-lasso": LootLassoPreview,
  "pipe-bloom": PipeBloomPreview,
  ringlet: RingletPreview,
  snapfit: SnapfitPreview,
};

/** Category chips: each matches games that carry any of its tags. */
const CATEGORIES: { label: string; icon: string; tags: string[] }[] = [
  { label: "Brain", icon: "/home/cat-1.png", tags: ["Brain"] },
  { label: "Puzzle", icon: "/home/cat-2.png", tags: ["Puzzle"] },
  { label: "Physics", icon: "/home/cat-3.png", tags: ["Physics"] },
  { label: "Arcade", icon: "/home/cat-4.png", tags: ["Arcade", "Timing"] },
  { label: "Numbers", icon: "/home/cat-5.png", tags: ["Numbers", "Math"] },
  { label: "Logic", icon: "/home/cat-6.png", tags: ["Logic"] },
  { label: "Cute", icon: "/home/cat-7.png", tags: ["Cute"] },
  { label: "Relaxing", icon: "/home/cat-8.png", tags: ["Relaxing", "Satisfying", "Casual"] },
];

/** Hero art: four HD tiles laid out like the design's single hero picture. */
const HERO_TILES = [
  { src: "/home/tile-red-kart.webp", w: 480, h: 479, left: "3%", top: "28%", width: "28%", delay: "0s", depth: 22 },
  { src: "/home/tile-blue-plus.webp", w: 480, h: 439, left: "33%", top: "3%", width: "25%", delay: "-1.2s", depth: 12 },
  { src: "/home/tile-green-character.webp", w: 480, h: 492, left: "70%", top: "5%", width: "23%", delay: "-2.4s", depth: 16 },
  { src: "/home/tile-yellow-kid.webp", w: 480, h: 440, left: "46%", top: "44%", width: "26%", delay: "-3.6s", depth: 28 },
];

const RECENT_KEY = "oolo:recent";

function rememberGame(slug: string) {
  try {
    localStorage.setItem(RECENT_KEY, slug);
  } catch {}
}

const noopSubscribe = () => () => {};

/** A game's card art. Every box that holds it has the scene's own 13:10 shape, so it fills the box edge to edge. */
function CardArt({ slug }: { slug: string }) {
  return (
    <span className="absolute inset-0 block transition duration-500 group-hover:scale-[1.06]">
      <Preview slug={slug} />
    </span>
  );
}

/** "Trending games": hand-picked, shown in this order on one line. */
const TRENDING = ["lumen-board", "critter-crate", "dig-drop", "picto-sums", "still-bug"];

function Preview({ slug }: { slug: string }) {
  const P = PREVIEWS[slug];
  return P ? <P /> : null;
}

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

function SearchIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.6-3.6" />
    </svg>
  );
}

export default function HomeView({ fontClass, children }: { fontClass: string; children?: React.ReactNode }) {
  const router = useRouter();
  const live = useMemo(() => GAMES.filter((g) => g.status === "live"), []);
  const trending = useMemo(() => TRENDING.map((slug) => live.find((g) => g.slug === slug)).filter((g): g is GameEntry => !!g), [live]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [mobileSearch, setMobileSearch] = useState(false);
  const gamesRef = useRef<HTMLElement>(null);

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
    const q = query.trim().toLowerCase();
    const cat = CATEGORIES.find((c) => c.label === category);
    return GAMES.filter((g) => {
      if (cat && !g.tags.some((t) => cat.tags.includes(t))) return false;
      if (!q) return true;
      return [g.title, g.tagline, ...g.tags].some((s) => s.toLowerCase().includes(q));
    });
  }, [query, category]);

  const showGames = () => gamesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const playRandom = () => {
    const g = live[Math.floor(Math.random() * live.length)];
    rememberGame(g.slug);
    router.push(`/games/${g.slug}`);
  };

  const pickCategory = (label: string) => {
    setCategory((c) => (c === label ? null : label));
    showGames();
  };

  const searchField = (id: string, className: string) => (
    <label htmlFor={id} className={`home-field flex h-10 items-center gap-2 rounded-[10px] border px-3 ${className}`}>
      <SearchIcon size={16} />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && showGames()}
        placeholder="Search games..."
        aria-label="Search games"
        className="w-full bg-transparent text-[15px] outline-none placeholder:text-(--h-muted)"
      />
    </label>
  );

  return (
    <div className={`home ${fontClass} min-h-dvh`}>
      <header className="home-header home-line relative z-40 flex sm:sticky sm:top-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b sm:gap-x-6 px-4 pt-3 sm:px-8 lg:px-11 xl:min-h-[60px] xl:flex-nowrap xl:py-0">
        <Link href="/" aria-label={`${SITE.name} home`} className="flex flex-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="home-logo-light h-7 w-auto sm:h-8" src="/home/logo-light.svg" alt="oolo" width={89} height={32} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="home-logo-dark h-7 w-auto sm:h-8" src="/home/logo-dark.svg" alt="oolo" width={89} height={32} />
        </Link>

        <nav
          aria-label="Main"
          className="home-line home-noscroll order-3 flex w-full gap-7 overflow-x-auto overflow-y-hidden border-t py-0.5 text-[15px] font-semibold whitespace-nowrap xl:order-none xl:w-auto xl:flex-1 xl:justify-center xl:gap-9 xl:overflow-visible xl:border-0 xl:py-0"
        >
          <a href="#games" className="home-link home-navlink">Games</a>
          <a href="#categories" className="home-link home-navlink">Categories</a>
          <a href="#trending" className="home-link home-navlink">Trending</a>
          <a href="#about" className="home-link home-navlink">About</a>
        </nav>

        <div className="flex flex-none items-center gap-1.5 sm:gap-4">
          <ThemeToggle className="home-field home-press h-9 w-9 flex-none rounded-[10px] border sm:h-10 sm:w-10" />
          <FullscreenToggle className="home-field home-press h-9 w-9 flex-none rounded-[10px] border sm:h-10 sm:w-10" />
          <InstallAppButton
            labelClassName="hidden lg:inline"
            className="home-field home-press hidden! h-10 w-10 flex-none rounded-[10px] border text-[15px] font-semibold whitespace-nowrap sm:flex! lg:w-auto lg:px-4"
          />
          {searchField("home-search", "hidden w-[200px] sm:flex xl:w-[240px]")}
          <button
            type="button"
            onClick={() => setMobileSearch((v) => !v)}
            aria-label="Search games"
            aria-expanded={mobileSearch}
            className="home-field grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border sm:hidden"
          >
            <SearchIcon size={20} />
          </button>
          <button
            type="button"
            onClick={playRandom}
            className="home-press home-random flex h-9 cursor-pointer items-center gap-2 rounded-[10px] bg-[#FDD535] px-3 text-[14px] sm:h-10 sm:text-[15px] font-semibold whitespace-nowrap text-[#0B0B0F] hover:brightness-95 sm:px-[18px]"
          >
            <svg className="home-dice hidden sm:block" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
              <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
              <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
              <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
              <circle cx="12" cy="12" r="1.2" fill="currentColor" />
            </svg>
            Play Random
          </button>
        </div>
        {mobileSearch && <div className="order-4 w-full pb-2 sm:hidden">{searchField("home-search-m", "flex w-full")}</div>}
      </header>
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
              Play instantly in your browser. No downloads, no sign-up, just tap and play.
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
                key={t.src}
                src={t.src}
                alt=""
                width={t.w}
                height={t.h}
                className="home-tile absolute h-auto"
                style={{ left: t.left, top: t.top, width: t.width, "--i": i, "--fd": t.delay, "--depth": t.depth } as React.CSSProperties}
              />
            ))}
          </div>
        </section>

        <nav
          id="categories"
          aria-label="Categories"
          className="grid scroll-mt-4 grid-cols-4 gap-x-2 gap-y-[22px] px-4 pt-6 pb-2 text-center text-[15px] font-medium sm:px-8 sm:pt-7 lg:grid-cols-8 lg:px-[60px] lg:pt-4"
        >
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
              <img src={c.icon} alt="" width={66} height={66} className="home-cat-icon h-[66px] w-[66px]" />
              {c.label}
            </button>
          ))}
        </nav>

        <section id="trending" className="scroll-mt-4 px-4 pt-3.5 pb-4 sm:px-8 lg:px-[60px]">
          <h2 className="home-reveal mb-3 text-[21px] font-bold">Trending games</h2>
          {/* One line: a swipeable strip on phones, five equal columns from tablet up. */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible sm:px-0 lg:gap-[18px]">
            {trending.map((g) => (
              <Link
                key={g.slug}
                href={`/games/${g.slug}`}
                onClick={() => rememberGame(g.slug)}
                aria-label={`Play ${g.title}`}
                className="home-reveal home-shine group relative block aspect-[13/10] flex-[0_0_42%] snap-start overflow-hidden rounded-xl sm:flex-auto"
              >
                <CardArt slug={g.slug} />
                <span className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-black/75 lg:bottom-2 lg:left-2 lg:px-2.5 lg:py-1 lg:text-sm">
                  {g.title}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {recent && (
          <section aria-label="Continue playing" className="home-reveal px-4 pt-3 pb-5 sm:px-8 lg:px-[60px]">
            <Link
              href={`/games/${recent.slug}`}
              onClick={() => rememberGame(recent.slug)}
              className="home-card home-continue group flex items-center gap-4 rounded-2xl border p-3 pr-4 sm:gap-5 sm:p-3.5 sm:pr-5"
            >
              <span className="relative block aspect-[13/10] w-[96px] flex-none overflow-hidden rounded-xl sm:w-[124px]">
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
                <span className="mt-0.5 flex min-w-0 items-center gap-2.5">
                  <span className="truncate text-lg font-bold sm:text-xl">{recent.title}</span>
                  {resume && (
                    <span className="home-level flex-none rounded-full px-2.5 py-0.5 text-[13px] font-bold">
                      Level {resume.level}
                      <span className="font-semibold opacity-70"> of {resume.total}</span>
                    </span>
                  )}
                </span>
                {resume ? (
                  <span className="mt-1.5 flex items-center gap-3">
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
            <h2 key={category ?? query} className="home-swap text-[26px] font-bold">
              {category ? `${category} games` : query.trim() ? "Search results" : "All games"}
            </h2>
            <div className="flex items-center gap-3 text-sm">
              <span className="home-sub">{filtered.filter((g) => g.status === "live").length} games</span>
              {(category || query) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory(null);
                    setQuery("");
                  }}
                  className="home-field cursor-pointer rounded-lg border px-3 py-1.5 font-semibold"
                >
                  Clear filter
                </button>
              )}
            </div>
          </div>
          {filtered.length === 0 ? (
            <p className="home-sub py-10 text-center text-lg">No games match “{query}”.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-[18px] lg:grid-cols-4">
              {filtered.map((g) => (g.status === "live" ? <GameCard key={g.slug} g={g} /> : <SoonCard key={g.slug} g={g} />))}
            </div>
          )}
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
    <Link
      href={`/games/${g.slug}`}
      onClick={() => rememberGame(g.slug)}
      className="home-card home-reveal home-gamecard group flex flex-col overflow-hidden rounded-xl border"
    >
      <div className="relative aspect-[13/10] overflow-hidden">
        <CardArt slug={g.slug} />
        <span aria-hidden className="home-play absolute right-2 bottom-2 grid h-9 w-9 place-items-center rounded-full bg-white text-[#0B0B0F] shadow-lg sm:right-3 sm:bottom-3 sm:h-11 sm:w-11">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-base font-bold sm:text-lg">{g.title}</h3>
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
    </Link>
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
        <h3 className="text-base font-bold sm:text-lg">{g.title}</h3>
        <p className="home-sub mt-0.5 text-[13px] leading-snug sm:text-[15px]">{g.tagline}</p>
      </div>
    </div>
  );
}
