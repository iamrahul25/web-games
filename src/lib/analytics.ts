import { sendGAEvent } from "@next/third-parties/google";
import posthog from "posthog-js";

/** Safe wrapper: sends to PostHog and Google Analytics; no-op when either isn't loaded (SSR, blocked). */
export function track(event: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    posthog.capture(event, props);
  } catch {
    /* analytics must never break the game */
  }
  try {
    if ("gtag" in window) sendGAEvent("event", event, props ?? {});
  } catch {
    /* ignore */
  }
}
