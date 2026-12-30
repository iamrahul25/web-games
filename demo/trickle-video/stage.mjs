// Opens the real game in headless Chrome on a clock we turn by hand: every picture is exact, whatever the computer's speed,
// and slow motion is real slow motion. Also serves this folder and public/, and takes pictures the pages send back.
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";

export const HERE = import.meta.dirname, PUBLIC = join(HERE, "../../public"), BUILD = join(HERE, "build");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };

export async function serve() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://x"), path = normalize(decodeURIComponent(url.pathname)).replaceAll("\\", "/");
    if (req.method === "POST") {
      const parts = []; for await (const c of req) parts.push(c);
      const file = join(BUILD, path); if (!file.startsWith(BUILD)) return res.writeHead(403).end();
      mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, Buffer.concat(parts)); return res.writeHead(204).end();
    }
    for (const root of [HERE, PUBLIC]) try { const body = await readFile(join(root, path)); return res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body); } catch { /* next place */ }
    res.writeHead(404).end();
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

export const launch = () => chromium.launch({
  executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true,
  args: ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--force-color-profile=srgb", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"],
});

const CLOCK = () => {
  let now = 1000, id = 0, rafs = []; const timers = new Map(), t0 = 1.79e12;
  let r = 20261228; Math.random = () => (r = r * 16807 % 2147483647) / 2147483647; // the same loose grains every time
  performance.now = () => now; Date.now = () => t0 + now;
  window.requestAnimationFrame = (f) => { rafs.push(f); return ++id; };
  window.setTimeout = (f, ms = 0) => { timers.set(++id, { at: now + ms, f }); return id; };
  window.clearTimeout = (k) => timers.delete(k);
  window.__tick = (dt) => { now += dt * 1000; for (const [k, t] of [...timers]) if (t.at <= now) { timers.delete(k); t.f(); } const run = rafs; rafs = []; for (const f of run) f(now); };
};
const SEEN = Object.fromEntries("rule rock plank pearl pin gate bumper urchin dye portal twin fan belt tnt spin boulder coal slider limit".split(" ").map((k) => [k, 1]));

/** The game on level `first`, best graphics, nothing explained any more. w: how wide the box is in CSS pixels (3 real ones each). */
export async function openGame(browser, base, { w = 360, h = 700, scale = 3 } = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: "no-preference" });
  page.on("pageerror", (e) => console.log("page error:", e.message));
  await page.route(/\/ingest\/|\/api\/|posthog|google/, (r) => r.abort());
  await page.addInitScript(CLOCK);
  await page.addInitScript((seen) => localStorage.setItem("trickle-v1", JSON.stringify({ seen, stars: { 1: 3 }, set: { sound: true, ambience: false, buzz: false, unlock: true, gfx: "high", cap: 0 } })), SEEN);
  await page.goto(base + "/trickle/index.html#dev");
  await page.waitForFunction(() => window.trickle && document.getElementById("props"), null, { polling: 100 });
  await page.evaluate((scale) => {
    const T = window.trickle; T.QUALITY.high.dpr = scale; T.quality("high"); T.G.fine = 1;
    window.__log = []; window.__out = 0;
    for (const k of ["scoop", "click", "thud", "home", "wrong", "lost", "full", "dye", "twin", "warp", "key", "pin", "boing", "fuse", "boom", "win", "star", "fail"]) T.snd[k] = (...a) => { window.__log.push([window.__out, k, ...a]); };
    T.snd.start = () => {};
  }, scale);
  return page;
}
