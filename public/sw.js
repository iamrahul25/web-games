/*
 * Oolo service worker: online-only on purpose.
 *
 * Nothing is cached. Every request goes to the network as usual; the worker exists so the site can be installed
 * as an app, and so that opening a page with no connection shows a friendly "Internet required" screen instead of
 * the browser's error page. Bump VERSION when this file changes so open tabs pick up the new worker.
 */
const VERSION = "oolo-sw-v2";

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c0818">
<title>No internet · Oolo</title>
<style>
  :root { color-scheme: dark light; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px;
    font-family: ui-rounded, "Fredoka", system-ui, -apple-system, "Segoe UI", sans-serif;
    background: #0c0818; color: #f4f4f5; text-align: center; }
  .card { max-width: 360px; }
  .icon { width: 84px; height: 84px; margin: 0 auto 20px; border-radius: 24px; display: grid; place-items: center;
    background: rgba(253, 213, 53, 0.12); color: #FDD535; }
  h1 { margin: 0 0 8px; font-size: 26px; }
  p { margin: 0 0 24px; color: #a1a1aa; line-height: 1.5; }
  button { font: inherit; font-weight: 600; font-size: 16px; border: 0; border-radius: 12px; padding: 12px 26px;
    background: #FDD535; color: #0b0b0f; cursor: pointer; }
  button:active { transform: scale(0.97); }
</style>
</head>
<body>
  <div class="card">
    <div class="icon" aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 8.8a15 15 0 0 1 4.2-2.6M10 5.1A15 15 0 0 1 22 8.8M5 12.5a10 10 0 0 1 3.9-2.2M15.5 10.5A10 10 0 0 1 19 12.5M8.5 16a5 5 0 0 1 6.2-.5M12 19.5h.01M3 3l18 18"/>
      </svg>
    </div>
    <h1>Connect to the internet to play</h1>
    <p>You're offline. Oolo games need an internet connection. Turn on Wi-Fi or mobile data, then tap Try again.</p>
    <button type="button" onclick="location.reload()">Try again</button>
  </div>
  <script>window.addEventListener("online", function () { location.reload(); });</script>
</body>
</html>`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Online-only: remove any cache an earlier worker might have left behind.
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  // Only page loads are handled; everything else (scripts, images, analytics) goes straight to the network.
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }),
    ),
  );
});
