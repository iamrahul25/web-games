// Play that is testing, not real players: it is never sent anywhere (our own analytics, PostHog or Google Analytics).

/** This computer or the local network: localhost, 127.x, ::1, *.localhost, *.local, 10.x, 192.168.x, 172.16-31.x. */
export function isLocalHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return (
    h === "localhost" ||
    h === "::1" ||
    h === "0.0.0.0" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    /^127\./.test(h) ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h)
  );
}

/**
 * True when this browser is testing: a local or development server, or developer mode (all levels unlocked,
 * switched on at /developer). Then no analytics of any kind is sent.
 */
export function isTesting(): boolean {
  if (process.env.NODE_ENV === "development") return true;
  if (typeof window === "undefined") return false;
  if (isLocalHost(window.location.hostname)) return true;
  try {
    return localStorage.getItem("oolo.dev.unlockAll") === "1";
  } catch {
    return false;
  }
}
