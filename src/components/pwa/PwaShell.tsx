"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getOnline, registerServiceWorker, subscribeOnline } from "@/lib/pwa";

/**
 * Mounted once in the root layout. Registers the online-only service worker and, whenever the device loses its
 * connection, covers the page (games included) with an "Internet required" screen until it comes back.
 */
export default function PwaShell() {
  useEffect(registerServiceWorker, []);
  // Online on the server and before hydration, so the first render matches.
  const online = useSyncExternalStore(subscribeOnline, getOnline, () => true);
  return online ? null : <OfflineScreen />;
}

function OfflineScreen() {
  const [stillOffline, setStillOffline] = useState(false);

  const retry = () => {
    if (navigator.onLine) location.reload();
    else {
      setStillOffline(false);
      requestAnimationFrame(() => setStillOffline(true));
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="oolo-offline-title"
      aria-describedby="oolo-offline-text"
      className="fixed inset-0 z-[1000] grid place-items-center bg-[#0c0818]/95 p-6 text-center text-[#f4f4f5] backdrop-blur-sm"
    >
      <div className="max-w-[360px]">
        <div className="mx-auto mb-5 grid h-[84px] w-[84px] place-items-center rounded-3xl bg-[#FDD535]/12 text-[#FDD535]" aria-hidden>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 8.8a15 15 0 0 1 4.2-2.6M10 5.1A15 15 0 0 1 22 8.8M5 12.5a10 10 0 0 1 3.9-2.2M15.5 10.5A10 10 0 0 1 19 12.5M8.5 16a5 5 0 0 1 6.2-.5M12 19.5h.01M3 3l18 18" />
          </svg>
        </div>
        <h2 id="oolo-offline-title" className="font-display mb-2 text-[26px] font-bold">
          Connect to the internet to play
        </h2>
        <p id="oolo-offline-text" className="mb-6 leading-relaxed text-[#a1a1aa]">
          You&apos;re offline. Oolo games need an internet connection. Turn on Wi-Fi or mobile data, then tap Try again.
        </p>
        <button
          type="button"
          onClick={retry}
          autoFocus
          className="cursor-pointer rounded-xl bg-[#FDD535] px-7 py-3 text-base font-semibold text-[#0b0b0f] transition hover:brightness-95 active:scale-[0.97]"
        >
          Try again
        </button>
        <p aria-live="polite" className="mt-4 h-5 text-sm text-[#a1a1aa]">
          {stillOffline ? "Still offline. We'll reconnect as soon as you're back." : ""}
        </p>
      </div>
    </div>
  );
}
