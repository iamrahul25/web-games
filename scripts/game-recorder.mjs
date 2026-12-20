/**
 * Records a game in headless Chrome on a made-up clock and with made-up luck, one frame at a time: every frame is drawn at
 * full quality, none is dropped, and a clip comes out much the same every time. Used by gen-hero-clips.mjs and
 * gen-gameplay-videos.mjs. Needs the site running and Google Chrome (set CHROME if it isn't in the usual place).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME =
  process.env.CHROME ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
if (!CHROME) throw new Error("Chrome not found: set CHROME to its path");

/**
 * Runs before the game's own scripts. After hold(), time only passes in step(): frames, timers, clocks and CSS animations
 * all wait for it. nap(ms) waits for real. Luck comes from a fixed list of numbers.
 */
const CLOCK = `(() => {
  const raf = window.requestAnimationFrame.bind(window), later = window.setTimeout.bind(window), every = window.setInterval.bind(window), drop = window.clearTimeout.bind(window), real = performance.now.bind(performance), day = Date.now;
  let held = false, now = 0, off = 0, frames = [], id = 1e6, seen = new WeakMap(), luck = 7; const timers = new Map();
  Math.random = () => { luck = (luck + 0x6d2b79f5) | 0; let t = Math.imul(luck ^ (luck >>> 15), 1 | luck); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = () => (held ? now : real());
  Date.now = () => (held ? Math.round(off + now) : day());
  window.requestAnimationFrame = (f) => (held ? frames.push(f) : raf(f));
  const put = (f, ms, args, again) => { timers.set(++id, { f, args, at: now + (+ms || 0), again: again ? Math.max(1, +ms || 1) : 0 }); return id; };
  window.setTimeout = (f, ms, ...a) => (held ? put(f, ms, a) : later(f, ms, ...a));
  window.setInterval = (f, ms, ...a) => (held ? put(f, ms, a, true) : every(f, ms, ...a));
  window.clearTimeout = window.clearInterval = (i) => { if (!timers.delete(i)) drop(i); };
  const animations = (ms) => { for (const a of document.getAnimations()) {
    if (!seen.has(a)) { const t = a.currentTime; a.pause(); a.currentTime = ms ? 0 : t || 0; seen.set(a, 1); continue; }
    if (!ms || a.playState === "finished") continue;
    const t = a.currentTime + ms; if (t >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = t;
  } };
  window.__clip = {
    nap: (ms) => new Promise((r) => later(r, ms)),
    // the short wait lets a frame that was already asked for come in
    hold() { now = real(); off = day() - now; held = true; animations(0); return new Promise((r) => later(r, 80)); },
    step(ms) {
      now += ms; animations(ms);
      for (const [i, t] of [...timers]) if (t.at <= now && timers.has(i)) { if (t.again) t.at = now + t.again; else timers.delete(i); t.f(...t.args); }
      const q = frames; frames = []; for (const f of q) f(now);
    },
  };
})()`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** A minimal Chrome DevTools Protocol session. */
async function chrome() {
  const prof = mkdtempSync(join(tmpdir(), "heroclip-")), port = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME, ["--headless=new", "--hide-scrollbars", "--mute-audio", "--ignore-gpu-blocklist", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 80 && !ws; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch {}
    if (!ws) await sleep(250);
  }
  if (!ws) throw new Error("Chrome did not start");
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pending = new Map(), events = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    if (m.method) return void events.get(m.method)?.(m.params);
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  });
  const send = (method, params = {}) => new Promise((r) => (pending.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  return {
    send,
    on: (method, f) => events.set(method, f),
    async eval(expression) {
      const { result } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
      return result.result.value;
    },
    async close() {
      proc.kill();
      await sleep(500);
      try {
        rmSync(prof, { recursive: true, force: true });
      } catch {}
    },
  };
}

/**
 * Gives a clip a way into a game that keeps everything to itself: __in("code") runs code among the game's own variables. The copy of
 * game.js that the page gets has one line more, before the last bracket of the function around it (a module has none).
 */
async function letIn(page, base) {
  page.on("Fetch.requestPaused", async ({ requestId, request }) => {
    const code = await (await fetch(request.url)).text(), end = code.search(/\}\s*\)?\s*(\(\s*\))?\s*\)?;?\s*$/), isModule = /^\s*import\s/m.test(code) && !/^\{\s*$/m.test(code), hook = ";window.__in = (c) => eval(c);\n";
    const body = isModule || end < 0 ? code + hook : code.slice(0, end) + hook + code.slice(end);
    page.send("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/javascript" }], body: Buffer.from(body).toString("base64") });
  });
  await page.send("Fetch.enable", { patterns: [{ urlPattern: `${base}/*/game.js*` }] });
}

/**
 * Plays a clip and writes its frames to dir as 0000.jpg, 0001.jpg and so on.
 * clip: url: the game's page. ready: true once the game can start. save: its localStorage, before it loads. early: runs
 * before the game's own scripts. css: put on top. setup: starts it and plays up to the first frame (__clip.step(ms) moves the game on once __clip.hold() has
 * stopped the real clock). length: seconds. canvas: what to record, for a game drawn on one canvas; without it the
 * whole page is taken, scale times as sharp. speed: 2 to show the game twice as fast. inside: true to have __in(). good: for a game that never plays the same twice, true after the last frame
 * if the clip is worth keeping; record() returns whether it is.
 */
export async function record(clip, dir, { width, height, fps, scale, base }) {
  const page = await chrome();
  try {
    await page.send("Page.enable");
    await page.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: clip.canvas ? 1 : scale, mobile: false });
    if (clip.inside) await letIn(page, base);
    const saves = Object.entries(clip.save ?? {}).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(JSON.stringify(v))});`).join("");
    await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `${CLOCK};try { ${saves} } catch {};${clip.early ?? ""}` });
    await page.send("Page.navigate", { url: base + clip.url });
    for (let i = 0; !(await page.eval(`!!(${clip.ready})`).catch(() => false)); i++) {
      if (i > 240) throw new Error(`${clip.slug}: the game did not load`);
      await sleep(500);
    }
    if (clip.css) await page.eval(`(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(clip.css)}; document.head.append(s); dispatchEvent(new Event("resize")); })()`);
    await page.eval(clip.setup);
    const count = Math.round(clip.length * fps), steps = Math.round((60 / fps) * (clip.speed ?? 1)), step = `__clip.step(1000 / 60)`;
    for (let i = 0; i < count; i++) {
      let jpg;
      if (clip.canvas) {
        // read in the same task that drew it, or a WebGL canvas is empty
        jpg = (await page.eval(`(() => { ${`${step};`.repeat(steps)} return document.querySelector(${JSON.stringify(clip.canvas)}).toDataURL("image/jpeg", 0.98); })()`)).split(",")[1];
      } else {
        for (let k = 0; k < steps; k++) await page.eval(step);
        jpg = (await page.send("Page.captureScreenshot", { format: "jpeg", quality: 98 })).result.data;
      }
      writeFileSync(join(dir, `${String(i).padStart(4, "0")}.jpg`), Buffer.from(jpg, "base64"));
    }
    return !clip.good || (await page.eval(`!!(${clip.good})`));
  } finally {
    await page.close();
  }
}
