import posthog from "posthog-js";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;

if (key && typeof window !== "undefined") {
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
      // Session replay
      disable_session_recording: false,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "[data-ph-mask]",
        recordCrossOriginIframes: false,
        // Games render to <canvas>; capture it so replays show gameplay (also enabled in PostHog project settings).
        captureCanvas: { recordCanvas: true, canvasFps: 4, canvasQuality: "0.4" },
      },
    });
  } catch (err) {
    console.warn("PostHog init failed", err);
  }
}

export { posthog };
