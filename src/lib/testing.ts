// Play that is testing, not real players. Local and dev-server play is never sent anywhere; developer mode is kept out
// of PostHog and Google Analytics but still reaches our own backend.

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

/** True on a development server or a page on this computer / the local network. Then nothing is sent anywhere. */
export function isLocalTesting(): boolean {
  if (process.env.NODE_ENV === "development") return true;
  if (typeof window === "undefined") return false;
  return isLocalHost(window.location.hostname);
}

/**
 * True when this browser is testing for third-party analytics (PostHog, Google Analytics): a local or development
 * server, or developer mode (all levels unlocked, switched on at /developer). Our own play telemetry still records
 * developer mode on the live site, so the developer dashboard shows the developer's own play; see isLocalTesting.
 */
export function isTesting(): boolean {
  if (isLocalTesting()) return true;
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem("oolo.dev.unlockAll") === "1";
  } catch {
    return false;
  }
}
