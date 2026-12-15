"use client";

import { useEffect, useRef, useState } from "react";
import GameIcon from "@/components/GameIcon";
import { LIVE_GAMES } from "@/games/registry";

/** Every game as a tile on one sliding line, one of them picked. The arrows show while there are more games on that side. */
export default function GamePicker({ value, onChange }: { value: string; onChange: (slug: string) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const [more, setMore] = useState({ left: false, right: true });

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const update = () => {
      const left = el.scrollLeft > 4;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    el.addEventListener("scroll", update, { passive: true });
    const size = new ResizeObserver(update); // also runs once at the start
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      size.disconnect();
    };
  }, []);

  // Brings the picked game to the middle. Moves only the strip, never the page.
  useEffect(() => {
    const el = strip.current;
    const tile = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !tile) return;
    el.scrollTo({ left: tile.offsetLeft - (el.clientWidth - tile.offsetWidth) / 2, behavior: placed.current ? "smooth" : "instant" });
    placed.current = true;
  }, [value]);

  const slide = (way: 1 | -1) => strip.current?.scrollBy({ left: way * strip.current.clientWidth * 0.75, behavior: "smooth" });

  return (
    <div className={`pl-picker ${more.left ? "has-left" : ""} ${more.right ? "has-right" : ""}`}>
      <div ref={strip} role="group" aria-label="Game" className="pl-picker-strip">
        {LIVE_GAMES.map((g) => (
          <button key={g.slug} type="button" aria-pressed={g.slug === value} onClick={() => onChange(g.slug)} title={g.title} className="pl-picker-item">
            <GameIcon slug={g.slug} size={44} />
            <span className="w-full truncate">{g.title}</span>
          </button>
        ))}
      </div>
      {more.left && (
        <button type="button" onClick={() => slide(-1)} aria-label="Previous games" className="pl-picker-arrow left-0">
          <Chevrons d="M12 6l-6 6 6 6M19 6l-6 6 6 6" />
        </button>
      )}
      {more.right && (
        <button type="button" onClick={() => slide(1)} aria-label="More games" className="pl-picker-arrow right-0">
          <Chevrons d="M5 6l6 6-6 6M12 6l6 6-6 6" />
        </button>
      )}
    </div>
  );
}

function Chevrons({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
