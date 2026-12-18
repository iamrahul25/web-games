// Records a game in headless Chrome: video via CDP screencast (timestamped JPEG frames) and the game's own
// Web Audio output via a tap on every AudioContext. Produces <out>/<name>.mp4 (h264 + aac) at native size.
import { chromium } from "playwright-core";
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
export const FFMPEG = require("ffmpeg-static");
export const BASE = process.env.BASE ?? "http://localhost:3000";
export const CLIPS = join(import.meta.dirname, "clips");
mkdirSync(CLIPS, { recursive: true });

const TAP = () => {
  const Orig = window.AudioContext || window.webkitAudioContext;
  if (!Orig) return;
  window.__taps = [];
  const origConnect = AudioNode.prototype.connect;
  class Tapped extends Orig {
    constructor(...a) {
      super(...a);
      const dest = this.createMediaStreamDestination();
      this.__dest = dest;
      const rec = new MediaRecorder(dest.stream, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 256000 });
      const chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const tap = { rec, chunks, start: 0 };
      window.__taps.push(tap);
      // start once the context runs, so the recorded timeline matches the wall clock
      const go = () => { if (tap.start) return; tap.start = performance.timeOrigin + performance.now(); rec.start(250); };
      if (this.state === "running") go(); else this.addEventListener("statechange", () => this.state === "running" && go());
    }
  }
  AudioNode.prototype.connect = function (target, ...rest) {
    const r = origConnect.call(this, target, ...rest);
    if (target && target instanceof AudioDestinationNode && this.context.__dest) origConnect.call(this, this.context.__dest);
    return r;
  };
  window.AudioContext = Tapped;
  window.webkitAudioContext = Tapped;
};

export async function launch() {
  return chromium.launch({
    executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    args: ["--autoplay-policy=no-user-gesture-required", "--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"],
  });
}

/**
 * opts: { name, url, w=360, h=640, scale=3, mobile=true, setup(page), play(page, t), seconds, init(storage) }
 * setup runs before recording starts (menus etc.); play runs while recording, recording stops after `seconds`.
 */
export async function record(browser, opts) {
  const { name, url, w = 360, h = 640, scale = 3, mobile = true } = opts;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: mobile, hasTouch: mobile, colorScheme: opts.dark ? "dark" : "light" });
  await ctx.addInitScript(TAP);
  if (opts.initScript) await ctx.addInitScript(opts.initScript);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`[${name}] pageerror`, e.message));
  await page.goto(BASE + url, { waitUntil: "load" });
  await page.waitForTimeout(opts.settle ?? 1500);
  if (opts.setup) await opts.setup(page);

  const dir = join(CLIPS, name + "_frames");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    const i = frames.length;
    frames.push(f.metadata.timestamp * 1000);
    writeFileSync(join(dir, `${String(i).padStart(5, "0")}.jpg`), Buffer.from(f.data, "base64"));
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: w * scale, maxHeight: h * scale, everyNthFrame: 1 });
  const t0 = Date.now();
  // keep repainting so static moments still produce frames
  const stopTick = setInterval(() => page.evaluate(() => document.body.style.setProperty("--tick", Math.random())).catch(() => {}), 33);
  try {
    await Promise.race([opts.play(page, opts.seconds * 1000), new Promise((r) => setTimeout(r, opts.seconds * 1000 + 30000))]);
    const left = opts.seconds * 1000 - (Date.now() - t0);
    if (left > 0) await page.waitForTimeout(left);
  } catch (e) { console.log(`[${name}] play error`, e.message); }
  clearInterval(stopTick);
  const tEnd = Date.now();
  await cdp.send("Page.stopScreencast");
  await page.waitForTimeout(300);

  // audio
  const taps = await page.evaluate(async () => {
    const out = [];
    for (const t of window.__taps ?? []) {
      if (!t.start) continue;
      await new Promise((r) => { t.rec.onstop = r; t.rec.stop(); });
      const b = new Blob(t.chunks, { type: "audio/webm" });
      const buf = new Uint8Array(await b.arrayBuffer());
      let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      out.push({ start: t.start, data: btoa(s) });
    }
    return out;
  });
  await ctx.close();

  // video: frames → CFR 30 fps using real timestamps, trimmed to [t0, tEnd]
  const start = Math.max(frames[0], t0);
  let list = "ffconcat version 1.0\n";
  for (let i = 0; i < frames.length; i++) {
    const a = Math.max(frames[i], start), b = i + 1 < frames.length ? frames[i + 1] : tEnd;
    if (b <= start) continue;
    list += `file '${String(i).padStart(5, "0")}.jpg'\nduration ${((b - a) / 1000).toFixed(4)}\n`;
  }
  list += `file '${String(frames.length - 1).padStart(5, "0")}.jpg'\n`;
  writeFileSync(join(dir, "list.txt"), list);
  const dur = (tEnd - start) / 1000;
  const args = ["-y", "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt")];
  const amix = [];
  taps.forEach((t, k) => {
    const f = join(dir, `a${k}.webm`);
    writeFileSync(f, Buffer.from(t.data, "base64"));
    args.push("-i", f);
    const delay = Math.round(t.start - start);
    amix.push(delay >= 0 ? `[${k + 1}:a]adelay=${delay}|${delay},apad[a${k}]` : `[${k + 1}:a]atrim=start=${-delay / 1000},asetpts=PTS-STARTPTS,apad[a${k}]`);
  });
  let filter = `[0:v]fps=30,scale=${w * scale}:${h * scale}:flags=lanczos,format=yuv420p[v]`;
  if (taps.length) filter += ";" + amix.join(";") + ";" + taps.map((_, k) => `[a${k}]`).join("") + `amix=inputs=${taps.length}:normalize=0[a]`;
  else filter += `;anullsrc=r=48000:cl=stereo[a]`;
  args.push("-filter_complex", filter, "-map", "[v]", "-map", "[a]", "-t", dur.toFixed(3), "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", join(CLIPS, name + ".mp4"));
  const r = spawnSync(FFMPEG, args, { encoding: "utf8" });
  if (r.status !== 0) console.log(r.stderr.slice(-2000));
  const fps = frames.length / dur;
  console.log(`[${name}] ${dur.toFixed(1)}s, ${frames.length} frames (${fps.toFixed(1)} fps), ${taps.length} audio taps`);
  return { dur, fps };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
