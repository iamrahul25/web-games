import posthog from "posthog-js";

/** Safe wrapper: no-op when PostHog isn't initialised (no key, SSR, blocked). */
export function track(event: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    posthog.capture(event, props);
  } catch {
    /* analytics must never break the game */
  }
}
