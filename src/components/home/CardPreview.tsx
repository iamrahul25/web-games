"use client";

import { useEffect, useRef, useState } from "react";
import { PREVIEWS } from "@/components/home/previews";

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

/**
 * A game's animated card scene, shown only while its card is on (or near) the screen. Off-screen cards hold no scene
 * at all, so a page of sixty cards runs a handful of animations instead of over a thousand.
 * eager: also render it on the server (cards that are on screen when the page opens).
 */
export default function CardPreview({ slug, eager = false, className = "absolute inset-0 block" }: { slug: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(eager);
  const P = PREVIEWS[slug];

  useEffect(() => {
    const el = ref.current;
    if (!el || !P) return;
    return watch(el, setShown);
  }, [P]);

  return (
    <span ref={ref} className={className}>
      {shown && P ? <P /> : null}
    </span>
  );
}
