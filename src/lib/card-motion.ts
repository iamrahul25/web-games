/**
 * How game cards animate, picked in Settings: "animation" runs each card's live SVG scene; "video" shows a recorded
 * animated WebP of the same scene instead (public/cards/<slug>.webp, made by scripts/gen-card-videos.mts), which the
 * browser caches and plays without running any scene code. The choice lives in localStorage ("oolo:card-motion")
 * and is shared across tabs.
 */
export const CARD_MOTIONS = [
  { id: "animation", name: "Animation" },
  { id: "video", name: "Video" },
] as const;
export type CardMotion = (typeof CARD_MOTIONS)[number]["id"];

const KEY = "oolo:card-motion";
const EVENT = "oolo:cardmotionchange";

let cached: CardMotion | null = null;
const read = (): CardMotion => {
  try {
    return localStorage.getItem(KEY) === "video" ? "video" : "animation";
  } catch {
    return "animation";
  }
};

export const currentCardMotion = (): CardMotion => (cached ??= read());

export function setCardMotion(motion: CardMotion) {
  cached = motion;
  try {
    if (motion === "animation") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, motion);
  } catch {}
  dispatchEvent(new Event(EVENT));
}

/** Calls back when the choice changes, here or in another tab. */
export function onCardMotionChange(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cached = null;
    cb();
  };
  addEventListener(EVENT, cb);
  addEventListener("storage", onStorage);
  return () => {
    removeEventListener(EVENT, cb);
    removeEventListener("storage", onStorage);
  };
}
