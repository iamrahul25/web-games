/**
 * How game cards animate, picked in Settings: "video", the default, plays a short clip of the real game
 * (public/cards/gameplay/<slug>.webp, made by scripts/gen-gameplay-videos.mjs), which the browser caches; "animation"
 * runs each card's live SVG scene. People who ask their device for less motion or less data start with "animation": its
 * scenes stand still for them, and only the clips of the first few cards, which come with the page, are downloaded. The
 * choice lives in localStorage ("oolo:card-motion") and is shared across tabs.
 */
export const CARD_MOTIONS = [
  { id: "animation", name: "Animation" },
  { id: "video", name: "Video" },
] as const;
export type CardMotion = (typeof CARD_MOTIONS)[number]["id"];

/** For everyone who has not picked one, and for the page as the server sends it. */
export const DEFAULT_CARD_MOTION: CardMotion = "video";

const KEY = "oolo:card-motion";
const EVENT = "oolo:cardmotionchange";

const wantsLess = () =>
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches;

let cached: CardMotion | null = null;
const read = (): CardMotion => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  if (saved === "gameplay") return "video"; // what "video" was called when it was a third choice
  return CARD_MOTIONS.find((m) => m.id === saved)?.id ?? (wantsLess() ? "animation" : DEFAULT_CARD_MOTION);
};

export const currentCardMotion = (): CardMotion => (cached ??= read());

export function setCardMotion(motion: CardMotion) {
  cached = motion;
  try {
    localStorage.setItem(KEY, motion);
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
