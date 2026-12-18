/**
 * Records every home-card scene (src/components/*Preview.tsx) as a looping animated WebP in public/cards/, for the
 * "Card animations: Video" setting. Each scene is rendered to SVG, stepped through one full loop in headless Chrome
 * frame by frame, and encoded with sharp. A version map (src/components/home/card-videos.ts) gives each file a
 * content hash, so browsers can cache the files forever and still pick up a re-recorded card.
 *
 *   npm run gen:card-videos               every card
 *   npm run gen:card-videos -- coil-clash  only the named slugs
 *
 * Needs Google Chrome (set CHROME to its path if it isn't in the usual place).
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { renderToStaticMarkup } = require("react-dom/server");
const { createElement } = require("react");

/** Card size on the page (CSS px) and how much sharper the video is than that: 1.25× stays crisp on most screens
 *  at a fraction of the size of a full 2× recording. 15 fps is smooth for these eased loops and keeps files small. */
const W = 260, H = 200, SCALE = 1.25;
const FPS = 15;
/** Longest loop we record; scenes whose animations only line up after longer than this use their longest one. */
const MAX_LOOP = 12;
/** Encoding quality, stepped down for scenes that move the whole picture every frame until the file fits BUDGET.
 *  Below the last step the picture gets visibly blotchy, so a file may stay a little over budget instead. */
const QUALITIES = [62, 52, 44, 36];
const BUDGET = 200 * 1024;
/** Cards that stay live in Video mode: their scene can't be recorded both small and clean. last-card mixes 6 s, 4 s
 *  and 18 s loops over a full-card gradient, so a seamless clip is 18 s long and blotchy at any size near BUDGET,
 *  while the live scene itself is cheap to draw. */
const LIVE_ONLY = new Set(["last-card"]);
/** Frames per row of the capture sheet. */
const COLS = 10;

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "public", "cards");
const MAP = join(ROOT, "src", "components", "home", "card-videos.ts");
const CHROME =
  process.env.CHROME ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
if (!CHROME) throw new Error("Chrome not found: set CHROME to its path");

/** slug → component file, read from the PREVIEWS table. */
function previews() {
  const src = readFileSync(join(ROOT, "src", "components", "home", "previews.ts"), "utf8");
  const out: [string, string][] = [];
  for (const m of src.matchAll(/^\s*"?([a-z0-9-]+)"?:\s*dynamic\(\(\) => import\("@\/components\/(\w+)"\)\)/gm)) out.push([m[1], m[2]]);
  return out;
}

/** Loop length in seconds: the least common multiple of every animation's dur, if that stays short. */
function loopOf(svg: string) {
  const durs = [...svg.matchAll(/\bdur="([\d.]+)(ms|s)"/g)].map(([, v, u]) => Math.round((u === "ms" ? +v / 1000 : +v) * 100));
  if (!durs.length) return 0;
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const lcm = durs.reduce((a, b) => (a / gcd(a, b)) * b);
  return (lcm <= MAX_LOOP * 100 ? lcm : Math.max(...durs)) / 100;
}

/** A minimal Chrome DevTools Protocol session. */
async function chrome() {
  const prof = mkdtempSync(join(tmpdir(), "cardvid-"));
  const port = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME!, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
  let ws: WebSocket | undefined;
  for (let i = 0; i < 80 && !ws; i++) {
    try {
      const list = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
      const page = list.find((t) => t.type === "page");
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch {}
    if (!ws) await new Promise((r) => setTimeout(r, 250));
  }
  if (!ws) throw new Error("Chrome did not start");
  await new Promise((r) => ws!.addEventListener("open", r));
  let id = 0;
  const pending = new Map<number, (m: { result?: Record<string, unknown> }) => void>();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)!(m);
      pending.delete(m.id);
    }
  });
  const send = (method: string, params: object = {}) =>
    new Promise<{ result?: Record<string, unknown> }>((r) => {
      const i = ++id;
      pending.set(i, r);
      ws!.send(JSON.stringify({ id: i, method, params }));
    });
  return {
    send,
    eval: (expression: string) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }),
    close() {
      proc.kill();
      try {
        rmSync(prof, { recursive: true, force: true });
      } catch {}
    },
  };
}

async function main() {
  const only = process.argv.slice(2);
  const cards = previews().filter(([slug]) => !only.length || only.includes(slug));
  if (!cards.length) throw new Error(`no cards match ${only.join(", ")}`);
  mkdirSync(OUT, { recursive: true });
  const versions: Record<string, string> = existsSync(MAP) ? Object.fromEntries([...readFileSync(MAP, "utf8").matchAll(/"([a-z0-9-]+)": "([a-f0-9]+)"/g)].map((m) => [m[1], m[2]])) : {};

  const page = await chrome();
  const work = mkdtempSync(join(tmpdir(), "cardvid-html-"));
  const publicUrl = pathToFileURL(join(ROOT, "public")).href;
  try {
    await page.send("Page.enable");
    for (const [slug, name] of cards) {
      if (LIVE_ONLY.has(slug)) {
        console.log(`${slug.padEnd(20)} skipped: stays live (LIVE_ONLY)`);
        delete versions[slug];
        rmSync(join(OUT, `${slug}.webp`), { force: true });
        continue;
      }
      const mod = await import(pathToFileURL(join(ROOT, "src", "components", `${name}.tsx`)).href);
      const C = mod.default?.default ?? mod.default;
      // root-relative art (/tile-tales/…) is read straight from public/
      const svg = (renderToStaticMarkup(createElement(C)) as string).replace(/href="\//g, `href="${publicUrl}/`);
      const loop = loopOf(svg);
      // Scenes animated from JavaScript (the motion library) render as one still frame here: they keep their live
      // animation in Video mode, so skip them.
      if (!loop) {
        console.log(`${slug.padEnd(20)} skipped: no SVG animation to record (animated from JavaScript)`);
        delete versions[slug];
        continue;
      }
      const count = Math.max(2, Math.round(loop * FPS));
      const t0 = Date.now();

      // Every frame is its own copy of the scene, paused at its own moment, laid out in a grid and captured in one
      // screenshot (one screenshot per frame is far slower). Each copy gets its own ids, so a <use> or url(#…) in one
      // copy can never pick up another copy's (differently timed) element.
      const cols = Math.min(COLS, count), rows = Math.ceil(count / cols);
      const copies = Array.from({ length: count }, (_, i) => {
        const own = svg.replace(/\bid="([^"]+)"/g, `id="$1-f${i}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-f${i})`).replace(/href="#([^"]+)"/g, `href="#$1-f${i}"`);
        return `<div style="left:${(i % cols) * W}px;top:${Math.floor(i / cols) * H}px" data-t="${((i / count) * loop).toFixed(4)}">${own}</div>`;
      });
      const file = join(work, `${slug}.html`);
      writeFileSync(file, `<!doctype html><html><head><style>html,body{margin:0;background:#000}div{position:absolute;width:${W}px;height:${H}px;overflow:hidden}svg{display:block;width:${W}px;height:${H}px}</style></head><body>${copies.join("")}</body></html>`);
      await page.send("Emulation.setDeviceMetricsOverride", { width: cols * W, height: rows * H, deviceScaleFactor: SCALE, mobile: false });
      await page.send("Page.navigate", { url: pathToFileURL(file).href });
      // wait for the page and any game art, then pause every copy at its own time
      await page.eval(`new Promise(r=>{const go=()=>Promise.all([...document.querySelectorAll('image')].map(i=>new Promise(d=>{const im=new Image();im.onload=im.onerror=d;im.src=i.getAttribute('href')}))).then(r);document.readyState==='complete'?go():addEventListener('load',go)})`);
      await page.eval(`(()=>{for(const d of document.querySelectorAll('div[data-t]')){const s=d.firstElementChild;s.pauseAnimations();s.setCurrentTime(+d.dataset.t);}return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()`);
      const shot = await page.send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: cols * W, height: rows * H, scale: 1 } });
      const sheet = Buffer.from(shot.result!.data as string, "base64");
      const fw = Math.round(W * SCALE), fh = Math.round(H * SCALE);
      const frames: Buffer[] = await Promise.all(
        Array.from({ length: count }, (_, i) => sharp(sheet).extract({ left: (i % cols) * fw, top: Math.floor(i / cols) * fh, width: fw, height: fh }).png().toBuffer()),
      );
      const t1 = Date.now();
      let webp: Buffer = Buffer.alloc(0), quality = 0;
      for (quality of QUALITIES) {
        webp = await sharp(frames, { join: { animated: true } })
          .webp({ quality, effort: 6, loop: 0, delay: frames.map(() => Math.round(1000 / FPS)) })
          .toBuffer();
        if (webp.length <= BUDGET) break;
      }
      writeFileSync(join(OUT, `${slug}.webp`), webp);
      versions[slug] = createHash("sha1").update(webp).digest("hex").slice(0, 10);
      console.log(`${slug.padEnd(20)} ${String(loop).padStart(4)}s  ${String(count).padStart(3)} frames  ${(webp.length / 1024).toFixed(0).padStart(4)} KB  q${quality}  (capture ${((t1 - t0) / 1000).toFixed(1)}s, encode ${((Date.now() - t1) / 1000).toFixed(1)}s)`);
    }
  } finally {
    page.close();
    rmSync(work, { recursive: true, force: true });
  }

  const sorted = Object.keys(versions).sort();
  writeFileSync(
    MAP,
    `/**
 * Generated by scripts/gen-card-videos.mts: do not edit. Every recorded card video in public/cards/<slug>.webp and a
 * hash of its content, used as ?v= so browsers can cache the files forever and still fetch a re-recorded one.
 */
export const CARD_VIDEOS: Record<string, string> = {
${sorted.map((s) => `  "${s}": "${versions[s]}",`).join("\n")}
};
`,
  );
}

await main();
