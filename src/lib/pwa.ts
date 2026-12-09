/**
 * App-install and connection state, shared by the install button and the offline screen.
 *
 * The browser's install offer (`beforeinstallprompt`) can fire before React hydrates, so an inline script in the
 * root layout (`PWA_INIT`) catches it first and parks it on `window.__ooloInstall`; this module reads it from there.
 */

export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type PwaWindow = Window & { __ooloInstall?: InstallPromptEvent | null };

const CHANGE = "oolo:pwa-change";

/** Runs before first paint: holds on to the install offer and tells listeners when it arrives or is used up. */
export const PWA_INIT = `(function(){var w=window;function f(){w.dispatchEvent(new Event("${CHANGE}"))}w.addEventListener("beforeinstallprompt",function(e){e.preventDefault();w.__ooloInstall=e;f()});w.addEventListener("appinstalled",function(){w.__ooloInstall=null;f()})})();`;

/* ---------- install ---------- */

export type InstallState = "unknown" | "installed" | "prompt" | "ios" | "unavailable";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isIosSafari() {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  // Other iOS browsers (Chrome, Firefox, Edge…) can't add to the home screen the same way, so only offer it in Safari.
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

export function getInstallState(): InstallState {
  if (isStandalone()) return "installed";
  if ((window as PwaWindow).__ooloInstall) return "prompt";
  if (isIosSafari()) return "ios";
  return "unavailable";
}

export function subscribeInstall(cb: () => void) {
  const mq = window.matchMedia("(display-mode: standalone)");
  window.addEventListener(CHANGE, cb);
  mq.addEventListener("change", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    mq.removeEventListener("change", cb);
  };
}

/** Shows the browser's own install dialog. The offer can only be used once, so it is dropped afterwards. */
export async function promptInstall() {
  const w = window as PwaWindow;
  const e = w.__ooloInstall;
  if (!e) return;
  w.__ooloInstall = null;
  try {
    await e.prompt();
    await e.userChoice;
  } finally {
    window.dispatchEvent(new Event(CHANGE));
  }
}

/* ---------- connection ---------- */

export function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export const getOnline = () => navigator.onLine;

/* ---------- service worker ---------- */

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
}
