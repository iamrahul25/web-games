import posthog from "posthog-js";
import { GA_ID } from "@/lib/ga";
import { isTesting } from "@/lib/testing";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const testing = typeof window !== "undefined" && isTesting();

// Testing (localhost, local network, dev server, developer mode) is never recorded: Google Analytics' own opt-out
// switch, set before its script loads, and PostHog is not started.
if (testing && GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;

if (key && typeof window !== "undefined" && !testing) {
  try {
    posthog.init(key, {
      // Same-origin proxy (see rewrites in next.config.ts) to avoid ad-blockers.
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      defaults: "2025-11-30", // sane defaults incl. history-change pageviews for the App Router
      person_profiles: "identified_only",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: true,
      capture_exceptions: true,
      // Session replay. Started below once the page has loaded, so the recorder does not compete with the first load.
      disable_session_recording: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "[data-ph-mask]",
        recordCrossOriginIframes: false,
        // Games render to <canvas>; capture it so replays show gameplay (also enabled in PostHog project settings).
        captureCanvas: { recordCanvas: true, canvasFps: 4, canvasQuality: "0.4" },
      },
    });
    startRecordingLater();
  } catch (err) {
    console.warn("PostHog init failed", err);
  }
}

/**
 * Starts session replay on the visitor's first input, or 10 seconds after the page loads, whichever comes first.
 * The recorder (its script and its first full snapshot of the page) is heavy work for a phone; this keeps it out of
 * the first load. Nothing is lost: the replay starts before anything the visitor does.
 */
function startRecordingLater() {
  const inputs = ["pointerdown", "keydown", "touchstart", "scroll", "wheel"] as const;
  let timer = 0;
  const start = () => {
    for (const t of inputs) removeEventListener(t, start, true);
    clearTimeout(timer);
    try {
      posthog.startSessionRecording();
    } catch (err) {
      console.warn("PostHog recording failed to start", err);
    }
  };
  for (const t of inputs) addEventListener(t, start, { capture: true, passive: true });
  const afterLoad = () => {
    timer = window.setTimeout(start, 10_000);
  };
  if (document.readyState === "complete") afterLoad();
  else addEventListener("load", afterLoad, { once: true });
}

export { posthog };
