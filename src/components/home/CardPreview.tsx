"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CARD_VIDEOS } from "@/components/home/card-videos";
import { GAMEPLAY_VIDEOS } from "@/components/home/gameplay-videos";
import { PREVIEWS } from "@/components/home/previews";
import { currentCardMotion, onCardMotionChange, type CardMotion } from "@/lib/card-motion";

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

/** The clip a card plays for this setting, or null if it has none (then the live scene is used). */
function videoOf(slug: string, motion: CardMotion) {
  if (motion === "animation") return null;
  if (motion === "gameplay" && GAMEPLAY_VIDEOS[slug]) return `/cards/gameplay/${slug}.webp?v=${GAMEPLAY_VIDEOS[slug]}`;
  return CARD_VIDEOS[slug] ? `/cards/${slug}.webp?v=${CARD_VIDEOS[slug]}` : null;
}

/**
 * A game's animated card scene, shown only while its card is on (or near) the screen. Off-screen cards hold no scene
 * at all, so a page of sixty cards runs a handful of animations instead of over a thousand. With "Card animations:
 * Video" in Settings, a card shows its recorded animated WebP instead of running the scene: the file is cached by the
 * browser (long-lived headers on /cards/), so it downloads once. "Gameplay video" does the same with a clip of the real
 * game, for the games that have one.
 * eager: also render it on the server (cards that are on screen when the page opens).
 */
export default function CardPreview({ slug, eager = false, className = "absolute inset-0 block" }: { slug: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(eager);
  const motion = useSyncExternalStore(onCardMotionChange, currentCardMotion, () => "animation" as CardMotion);
  const P = PREVIEWS[slug];
  const video = videoOf(slug, motion);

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
