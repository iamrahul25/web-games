// Play from this computer or the local network is testing, never real players. The site already sends nothing
// from such pages; this is the server's own check, for older pages or anything else that posts.

/** localhost, 127.x, ::1, *.localhost, *.local, 10.x, 192.168.x, 172.16-31.x. Same list as src/lib/testing.ts. */
export function isLocalHost(hostname) {
  const h = String(hostname).toLowerCase().replace(/^\[|\]$/g, "");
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

/** True when the request came from a page on a local address (its Origin, or Referer when Origin is missing). */
export function fromLocalPage(req) {
  const page = req.get("origin") || req.get("referer");
  if (!page || page === "null") return false;
  try {
    return isLocalHost(new URL(page).hostname);
  } catch {
    return false;
  }
}
