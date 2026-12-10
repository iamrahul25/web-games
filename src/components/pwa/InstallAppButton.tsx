"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { getInstallState, promptInstall, subscribeInstall, type InstallState } from "@/lib/pwa";

/**
 * "Install app" button. Uses the browser's own install dialog where there is one (Chrome, Edge, Samsung Internet,
 * Android); in iPhone/iPad Safari, which has none, it opens a short "Add to Home Screen" guide instead. Hidden when
 * the site is already running as an installed app, or when the browser can't install it.
 */
export default function InstallAppButton({ className = "", size = 18, labelClassName = "" }: { className?: string; size?: number; labelClassName?: string }) {
  const state = useSyncExternalStore<InstallState>(subscribeInstall, getInstallState, () => "unknown");
  const [guide, setGuide] = useState(false);

  if (state !== "prompt" && state !== "ios") return null;

  const onClick = () => (state === "prompt" ? void promptInstall() : setGuide(true));

  return (
    <>
      <button type="button" onClick={onClick} aria-label="Install Oolo app" title="Install Oolo app" className={`flex cursor-pointer items-center justify-center gap-2 ${className}`}>
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
          <path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3" />
        </svg>
        <span className={labelClassName}>Install app</span>
      </button>
      {/* Portalled to <body> so a sticky header's stacking context can't trap it. */}
      {guide && createPortal(<IosGuide onClose={() => setGuide(false)} />, document.body)}
    </>
  );
}

const DISMISSED = "oolo:install-banner-dismissed";
const subscribeNothing = () => () => {};

/** Bottom banner offering the install, for phones. Closing it hides it on this device for good. */
function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function InstallBanner({ className = "" }: { className?: string }) {
  const state = useSyncExternalStore<InstallState>(subscribeInstall, getInstallState, () => "unknown");
  const savedDismissed = useSyncExternalStore(subscribeNothing, () => localStorage.getItem(DISMISSED) === "1", () => true);
  const [closed, setClosed] = useState(false);
  const [guide, setGuide] = useState(false);
  // Wait until the visitor has scrolled past the first screen, so the banner never covers the welcome and its buttons.
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > window.innerHeight, () => false);

  if ((state !== "prompt" && state !== "ios") || savedDismissed || closed || !scrolled) return null;

  const close = () => {
    setClosed(true);
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {}
  };

  return (
    <>
      <div
        role="region"
        aria-label="Install the Oolo app"
        className={`fixed inset-x-3 z-50 flex items-center gap-3 rounded-2xl border border-(--s-line) bg-(--s-bg) p-3 text-(--s-text) shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] ${className}`}
        style={{ bottom: "calc(12px + env(safe-area-inset-bottom))" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-192.png" alt="" width={40} height={40} className="h-10 w-10 flex-none rounded-xl" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="font-display truncate text-[15px] font-bold">Get the Oolo app</p>
          <p className="truncate text-[13px] text-(--s-sub)">Play full screen from your home screen</p>
        </div>
        <button
          type="button"
          onClick={() => (state === "prompt" ? void promptInstall() : setGuide(true))}
          className="flex-none cursor-pointer rounded-xl bg-[#FDD535] px-4 py-2 text-sm font-semibold text-[#0b0b0f] transition hover:brightness-95 active:scale-[0.97]"
        >
          Install
        </button>
        <button type="button" onClick={close} aria-label="Not now" className="-ml-1 grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-lg text-(--s-sub) hover:bg-(--s-surface)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      {guide && createPortal(<IosGuide onClose={() => setGuide(false)} />, document.body)}
    </>
  );
}

function IosGuide({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[900] flex items-end justify-center bg-black/50 p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="oolo-ios-install"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-(--s-line) bg-(--s-bg) p-5 text-left text-(--s-text) shadow-2xl"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mb-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl" />
          <div>
            <h2 id="oolo-ios-install" className="font-display text-lg font-bold">
              Install Oolo
            </h2>
            <p className="text-sm text-(--s-sub)">Play from your home screen, full screen.</p>
          </div>
        </div>
        <ol className="mb-5 space-y-3 text-[15px]">
          <li className="flex items-center gap-3">
            <Step n={1} />
            <span className="flex flex-wrap items-center gap-1.5">
              Tap
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Share" className="text-(--s-accent)">
                <path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
              </svg>
              <b>Share</b> in Safari&apos;s toolbar
            </span>
          </li>
          <li className="flex items-center gap-3">
            <Step n={2} />
            <span>
              Choose <b>Add to Home Screen</b>
            </span>
          </li>
          <li className="flex items-center gap-3">
            <Step n={3} />
            <span>
              Tap <b>Add</b>
            </span>
          </li>
        </ol>
        <button type="button" onClick={onClose} autoFocus className="w-full cursor-pointer rounded-xl bg-[#FDD535] py-3 font-semibold text-[#0b0b0f] transition hover:brightness-95">
          Got it
        </button>
      </div>
    </div>
  );
}

const Step = ({ n }: { n: number }) => (
  <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-(--s-surface) text-sm font-bold" aria-hidden>
    {n}
  </span>
);
