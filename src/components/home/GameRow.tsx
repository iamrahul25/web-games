"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CardPreview from "@/components/home/CardPreview";
import CategoryIcon from "@/components/home/CategoryIcon";
import { gamePath, playPath } from "@/games/links";
import type { GameEntry } from "@/games/registry";

/**
 * A game on the home page: the picture starts it, the name below leads to its guide. Search engines find the guides through
 * these names, because the game's own page is kept out of their results. `note` is a second line, such as the player's level.
 */
export function HomeCard({ game, isNew, eager, note }: { game: GameEntry; isNew: boolean; eager?: boolean; note?: string }) {
  return (
    <div className="group min-w-0">
      <Link href={playPath(game.slug)} aria-label={`Play ${game.title}`} className="home-game home-shine relative block aspect-[13/10] overflow-hidden rounded-xl bg-(--h-chip)">
        <CardPreview slug={game.slug} eager={eager} className="absolute inset-0 block transition duration-500 group-hover:scale-[1.06]" />
        {isNew && (
          <span className="absolute top-2 left-2 rounded-full bg-[#FDD535] px-2.5 py-0.5 text-xs font-bold text-[#0B0B0F]">New</span>
        )}
      </Link>
      {/* The space above and below belongs to the link, so a finger finds it. */}
      <Link href={gamePath(game.slug)} title={`About ${game.title}`} className="home-game block truncate rounded-md pt-1.5 pb-1 text-[15px] leading-tight font-semibold hover:underline">
        {game.title}
      </Link>
      {note && <span className="home-sub block text-[13px]">{note}</span>}
    </div>
  );
}

function Arrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous games" : "More games"}
      className={`home-arrow pointer-events-auto absolute grid h-9 w-9 cursor-pointer place-items-center rounded-full lg:h-10 lg:w-10 ${side === "left" ? "-left-2.5 lg:-left-5" : "-right-2.5 lg:-right-5"}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={side === "left" ? "m14.5 5.5-6.5 6.5 6.5 6.5" : "m9.5 5.5 6.5 6.5-6.5 6.5"} />
      </svg>
    </button>
  );
}

interface Props {
  id: string;
  title: string;
  icon: string;
  color: string;
  games: GameEntry[];
  /** Slugs of the games with the "New" mark. */
  newGames: Set<string>;
  notes?: Record<string, string>;
  /** The page about this kind of game, if there is one. */
  href?: string;
  /** Its first games are on screen when the page opens. */
  eager?: boolean;
  /** Collapsed: one line of games to slide through. Otherwise all of them, in lines below each other. */
  collapsed: boolean;
  /** Without it there is no button to expand or collapse. */
  onToggle?: () => void;
}

/** One category on the home page. A thin line with its heading in the middle separates it from the one above. */
export default function GameRow({ id, title, icon, color, games, newGames, notes, href, eager, collapsed, onToggle }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  /** Whether there are more games to the left and to the right. */
  const [more, setMore] = useState({ left: false, right: false });

  useEffect(() => {
    const el = strip.current;
    if (!el || !collapsed) return;
    const look = () => {
      const left = el.scrollLeft > 8, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 8;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    const sizes = new ResizeObserver(look);
    sizes.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      sizes.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, [collapsed, games]);

  // By the games that are on screen, so none is skipped. The strip stops at a whole game by itself.
  const slide = (way: 1 | -1) => strip.current?.scrollBy({ left: way * strip.current.clientWidth, behavior: "smooth" });

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="home-anchor">
      <div className="mb-1.5 flex min-h-9 items-center gap-2.5">
        {/* As wide as the side with the button, so the heading is in the middle. */}
        <span aria-hidden className="home-rule" />
        <CategoryIcon icon={icon} color={color} size={28} />
        <h2 id={`${id}-title`} className="min-w-0 truncate text-[19px] leading-tight font-extrabold tracking-tight sm:text-[20px]">
          {href ? (
            <Link href={href} className="home-link hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}{" "}
          <span className="home-sub ml-0.5 text-sm font-medium tracking-normal">{games.length}</span>
        </h2>
        <div className="flex flex-1 items-center gap-2.5">
          <span aria-hidden className="home-rule" />
          {/* Five games are one line on a computer either way, so there the button would do nothing. */}
          {onToggle && (
            <button type="button" onClick={onToggle} aria-expanded={!collapsed} aria-controls={`${id}-games`} aria-label={`${collapsed ? "Expand" : "Collapse"} ${title}`} className={`home-quiet ${games.length <= 5 ? "lg:hidden!" : ""}`}>
              <span className="hidden sm:inline">{collapsed ? "Expand" : "Collapse"}</span>
              <svg className={`transition-transform duration-200 ${collapsed ? "" : "rotate-180"}`} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
        </div>
      </div>
      <div className="relative">
        <div ref={strip} id={`${id}-games`} className={collapsed ? "home-strip" : "home-grid"}>
          {games.map((g, i) => (
            <HomeCard key={g.slug} game={g} isNew={newGames.has(g.slug)} eager={eager && i < 5} note={notes?.[g.slug]} />
          ))}
        </div>
        {collapsed && (
          // As high as the pictures, so the arrows sit in the middle of them.
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-[29px] flex items-center">
            {more.left && <Arrow side="left" onClick={() => slide(-1)} />}
            {more.right && <Arrow side="right" onClick={() => slide(1)} />}
          </div>
        )}
      </div>
    </section>
  );
}
