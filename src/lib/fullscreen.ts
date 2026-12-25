/**
 * Full screen for the whole page, and immersive mode: full screen with the game bar hidden too.
 *
 * The site moves between pages without a reload, so full screen stays on when a game is opened. Immersive mode belongs
 * to one play page (components/game/Immersive.tsx) and lives on <html data-immersive>, which globals.css reads.
 */
type Doc = Document & { webkitFullscreenElement?: Element | null; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => Promise<void> };
type El = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

/**
 * The document to put in full screen: this page's, or, when this page is the game inside the developer recording
 * frame (RatioFrame), the outer page's, so the whole black frame fills the screen and keeps its shape.
 */
function doc(): Doc {
  try {
    const top = window.parent !== window ? window.parent.document : null;
    if (top?.documentElement.hasAttribute("data-oolo-frame")) return top as Doc;
  } catch {
    /* parent not same-origin */
  }
  return document as Doc;
}

/** False where the browser has no full-screen support (iPhone Safari). */
export const canFullscreen = () => !!(doc().fullscreenEnabled || doc().webkitFullscreenEnabled);
export const isFullscreen = () => !!(doc().fullscreenElement || doc().webkitFullscreenElement);

export function onFullscreenChange(cb: () => void) {
  const d = doc();
  d.addEventListener("fullscreenchange", cb);
  d.addEventListener("webkitfullscreenchange", cb);
  return () => {
    d.removeEventListener("fullscreenchange", cb);
    d.removeEventListener("webkitfullscreenchange", cb);
  };
}

export function enterFullscreen() {
  if (isFullscreen()) return;
  const el = doc().documentElement as El;
  (el.requestFullscreen ?? el.webkitRequestFullscreen)?.call(el)?.then?.(turnScreen)?.catch?.(() => {});
}

/** Android turns the screen for a game made for one on its side. Where that isn't possible, globals.css has turned the game itself. */
function turnScreen() {
  if (!document.querySelector(".play-sideways") || !matchMedia("(pointer: coarse)").matches) return;
  return (screen.orientation as ScreenOrientation & { lock?: (to: string) => Promise<void> }).lock?.("landscape");
}

export function exitFullscreen() {
  if (!isFullscreen()) return;
  const d = doc();
  (d.exitFullscreen ?? d.webkitExitFullscreen)?.call(d)?.catch?.(() => {});
}

const listeners = new Set<() => void>();

export const isImmersive = () => document.documentElement.hasAttribute("data-immersive");

export function onImmersiveChange(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Hides or shows the game bar, and nothing else: full screen is entered and left by the functions above. */
export function setImmersive(on: boolean) {
  if (on === isImmersive()) return;
  document.documentElement.toggleAttribute("data-immersive", on);
  for (const cb of listeners) cb();
}
