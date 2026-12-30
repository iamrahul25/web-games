// Serves the site's public/ folder and this one, keeps what the pages send back in build/, and opens the real game in headless Chrome.
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import { LUCK } from "./player.mjs";

export const HERE = import.meta.dirname, PUBLIC = join(HERE, "../../public"), BUILD = join(HERE, "build"), OUTRO = join(HERE, "../end-outro/build");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
export async function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replaceAll("\\", "/");
    if (req.method === "POST") {
      const parts = []; for await (const c of req) parts.push(c);
      const file = join(BUILD, path); if (!file.startsWith(BUILD)) return res.writeHead(403).end();
      mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, Buffer.concat(parts)); return res.writeHead(204).end();
    }
    for (const root of [HERE, PUBLIC, OUTRO]) try { const body = await readFile(join(root, path)); return res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body); } catch { /* next place */ }
    res.writeHead(404).end();
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
export const launch = () => chromium.launch({
  executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true,
  args: ["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--force-color-profile=srgb", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"],
});
/** The game with its clock stopped: only film.js moves it. Random numbers come from a seed. */
export async function openGame(browser, base) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 2667 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  page.on("pageerror", (e) => console.log("page error:", e.message)); page.on("console", (m) => m.type() === "error" && !/Failed to load|ERR_/.test(m.text()) && console.log(m.text()));
  await page.route(/\/ingest\/|\/api\/|posthog|google/, (r) => r.abort());
  await page.addInitScript(`window.TEST = 1; window.LUCK = (${LUCK.toString()})(1); Math.random = window.LUCK;`);
  await page.goto(base + "/jelly-stack/index.html"); await page.addScriptTag({ url: base + "/film.js", type: "text/javascript" });
  await page.waitForFunction(() => window.ready); return page;
}
