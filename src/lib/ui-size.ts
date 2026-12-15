/**
 * Site-wide size (text, buttons, cards: everything together), picked in Settings.
 *
 * The choice lives in localStorage ("oolo:size") and on <html data-size>, where globals.css turns it into --ui, the
 * zoom of every page's content. An inline script in the root layout applies it before first paint. The header and
 * the games already fill the screen's width, so they are not scaled.
 */
export const UI_SIZES = [
  { id: "small", name: "Small" },
  { id: "normal", name: "Normal" },
  { id: "large", name: "Large" },
  { id: "xlarge", name: "Extra large" },
] as const;
export type UiSize = (typeof UI_SIZES)[number]["id"];

const SIZE_KEY = "oolo:size";
const SIZE_EVENT = "oolo:sizechange";

const apply = (v: string | null) => {
  if (v && v !== "normal" && UI_SIZES.some((s) => s.id === v)) document.documentElement.dataset.size = v;
  else delete document.documentElement.dataset.size;
};

export const currentSize = () => (document.documentElement.dataset.size as UiSize | undefined) ?? "normal";

export function setSize(size: UiSize) {
  apply(size);
  try {
    localStorage.setItem(SIZE_KEY, size);
  } catch {}
  dispatchEvent(new Event(SIZE_EVENT));
}

/** Calls back when the size changes, here or in another tab. */
export function onSizeChange(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== SIZE_KEY) return;
    apply(e.newValue);
    cb();
  };
  addEventListener(SIZE_EVENT, cb);
  addEventListener("storage", onStorage);
  return () => {
    removeEventListener(SIZE_EVENT, cb);
    removeEventListener("storage", onStorage);
  };
}
