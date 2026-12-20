"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GAMEPLAY_VIDEOS } from "@/components/home/gameplay-videos";
import { PREVIEWS } from "@/components/home/previews";
import { currentCardMotion, DEFAULT_CARD_MOTION, onCardMotionChange } from "@/lib/card-motion";

/** How far outside the screen a card starts (and stops) running its scene, so it is ready before it scrolls in. */
const MARGIN = "300px";

/** One observer for every card on the page. */
const watchers = new WeakMap<Element, (on: boolean) => void>();
let observer: IntersectionObserver | null = null;

function watch(el: Element, onChange: (on: boolean) => void) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) watchers.get(e.target)?.(e.isIntersecting);
    },
    { rootMargin: MARGIN },
  );
  watchers.set(el, onChange);
  observer.observe(el);
  return () => {
    observer?.unobserve(el);
    watchers.delete(el);
  };
}

/** The clip of the real game, or null if there is none (then the live scene is used). */
const videoOf = (slug: string) => (GAMEPLAY_VIDEOS[slug] ? `/cards/gameplay/${slug}.webp?v=${GAMEPLAY_VIDEOS[slug]}` : null);

/**
 * A game's card picture, shown only while its card is on (or near) the screen: a looping clip of the real game (an
 * animated WebP), which the browser keeps after the first view (long-lived headers on /cards/). With "Card animations:
 * Animation" in Settings, or for a game without a clip, it is the game's live SVG scene instead. Off-screen cards hold
 * neither, so a page of sixty cards runs a handful of animations instead of over a thousand.
 * eager: also render it on the server (cards that are on screen when the page opens).
 */
export default function CardPreview({ slug, eager = false, className = "absolute inset-0 block" }: { slug: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(eager);
  const motion = useSyncExternalStore(onCardMotionChange, currentCardMotion, () => DEFAULT_CARD_MOTION);
  const P = PREVIEWS[slug];
  const video = motion === "video" ? videoOf(slug) : null;

  useEffect(() => {
    const el = ref.current;
    if (!el || !P) return;
    return watch(el, setShown);
  }, [P]);

  return (
    <span ref={ref} className={className}>
      {shown && video ? (
        // eslint-disable-next-line @next/next/no-img-element -- an animated WebP: next/image would re-encode it
        <img src={video} alt="" width={260} height={200} decoding="async" draggable={false} className="block h-full w-full object-cover" />
      ) : shown && P ? (
        <P />
      ) : null}
    </span>
  );
}
