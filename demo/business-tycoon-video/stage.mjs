// Opens film.html in headless Chrome. The game runs in a frame of it, on a clock we turn by hand (film.js), so every picture is
// exact and nothing is dropped. Also serves this folder and the site's public/ folder, and keeps what the pages send back.
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
export const HERE = import.meta.dirname, PUBLIC = join(HERE, "../../public"), BUILD = join(HERE, "build"), OUTRO = join(HERE, "../end-outro/build");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
export async function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replaceAll("\\", "/");
    for (const root of [HERE, PUBLIC, OUTRO]) try { const body = await readFile(join(root, path)); return res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body); } catch { /* next place */ }
    res.writeHead(404).end();
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
export const launch = () => chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true,
  args: ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--force-color-profile=srgb", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"] });
/** In every page and frame: time stands still until __tick(seconds). Moves timers, animation frames, CSS and Web animations. */
const CLOCK = () => {
  let now = 1000, id = 0, rafs = []; const timers = new Map(), known = new WeakSet();
  let r = 20261230; Math.random = () => (r = r * 16807 % 2147483647) / 2147483647;
  performance.now = () => now; Date.now = () => 1.7986e12 + now;
  window.requestAnimationFrame = (f) => { rafs.push(f); return ++id; }; window.cancelAnimationFrame = () => {};
  window.setTimeout = (f, ms = 0, ...a) => { timers.set(++id, { at: now + (ms || 0), f: () => f(...a) }); return id; };
  window.setInterval = (f, ms = 0, ...a) => { timers.set(++id, { at: now + ms, f: () => f(...a), every: Math.max(ms, 10) }); return id; };
  window.clearTimeout = window.clearInterval = (k) => timers.delete(k);
  const later = () => new Promise((d) => { const c = new MessageChannel(); c.port1.onmessage = () => d(); c.port2.postMessage(0); }); // lets waiting promises run
  const hold = () => { for (const a of document.getAnimations()) if (!known.has(a)) { known.add(a); a.pause(); a.currentTime = 0; } };
  window.__tick = async (dt) => {
    hold(); const ms = dt * 1000; now += ms;
    for (const a of document.getAnimations()) { const t = (a.currentTime ?? 0) + ms, end = a.effect?.getComputedTiming().endTime ?? 0; if (t >= end && end !== Infinity) { try { a.finish(); } catch { a.currentTime = end; } } else a.currentTime = t; }
    for (let k = 0; k < 4; k++) { const due = [...timers].filter(([, t]) => t.at <= now); if (!due.length) break; for (const [k2, t] of due) { if (t.every) t.at += t.every; else timers.delete(k2); t.f(); } await later(); }
    const run = rafs; rafs = []; for (const f of run) f(now); await later(); hold();
  };
};
export async function openFilm(browser, base) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, reducedMotion: "no-preference", hasTouch: true });
  page.on("pageerror", (e) => console.log("page error:", e.message)); page.on("console", (m) => m.type() === "error" && !/Failed to load|ERR_/.test(m.text()) && console.log("console:", m.text().slice(0, 300)));
  await page.route(/\/ingest\/|\/api\/|posthog/, (r) => r.abort());
  await page.addInitScript(CLOCK); await page.goto(base + "/film.html"); await page.waitForFunction(() => window.ready, null, { polling: 100 }); return page;
}
export const save = (file, body) => { mkdirSync(dirname(join(BUILD, file)), { recursive: true }); writeFileSync(join(BUILD, file), body); };
