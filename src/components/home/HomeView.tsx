"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import HeroHeadline from "@/components/home/HeroHeadline";
import { PREVIEWS } from "@/components/home/previews";
import HomeHeader, { RECENT_KEY, rememberGame } from "@/components/home/HomeHeader";
import { InstallBanner } from "@/components/pwa/InstallAppButton";
import { readResume } from "@/lib/resume";
import { GAMES, type GameEntry } from "@/games/registry";
import { FAQ, SITE } from "@/lib/site";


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

export default function HomeView({ fontClass, children }: { fontClass: string; children?: React.ReactNode }) {
  const live = useMemo(() => GAMES.filter((g) => g.status === "live"), []);
  const trending = useMemo(() => TRENDING.map((slug) => live.find((g) => g.slug === slug)).filter((g): g is GameEntry => !!g), [live]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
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

  // A search typed in the header of another page arrives as /?q=...#games.
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q");
    if (!q) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on arrival
    setQuery(q.slice(0, 60));
    history.replaceState(null, "", "/#games");
    requestAnimationFrame(() => gamesRef.current?.scrollIntoView({ block: "start" }));
  }, []);

  const pickCategory = (label: string) => {
    setCategory((c) => (c === label ? null : label));
    showGames();
  };

  return (
    <div className={`home ${fontClass} min-h-dvh`}>
      <HomeHeader query={query} onQuery={setQuery} onSearch={showGames} />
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
          <a href="#about" className="hover:underline">
            About
          </a>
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
