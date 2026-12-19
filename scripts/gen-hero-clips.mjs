/**
 * Records the short gameplay clips that run behind the home page's hero: public/hero/<slug>.mp4 (H.264, plays
 * everywhere), <slug>.webm (AV1, smaller) and <slug>.webp (the still shown until the video plays). The real game runs in
 * headless Chrome on a made-up clock and with made-up luck, one frame at a time, so every frame is drawn at full quality,
 * none is dropped, and a clip comes out much the same every time (look at it before you keep it). No buttons, no scores.
 * A version map (src/components/home/hero-clips.ts) gives each clip a content hash, so browsers can cache the files
 * forever and still pick up a new recording.
 *
 *   npm run gen:hero-clips              every clip
 *   npm run gen:hero-clips -- farwheel  only the named ones
 *
 * Needs the site running (npm run dev; BASE for another address), Google Chrome (CHROME) and ffmpeg (FFMPEG).
 */
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

/** Wide, like the hero on a computer. Phones show the part of it round `focus`. */
const W = 1920, H = 720, FPS = 30;
/** Width of the finished files: still sharp behind the dark layer, at about half the size of the full picture. */
const WIDE = 1600;

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "public", "hero");
const MAP = join(ROOT, "src", "components", "home", "hero-clips.ts");
const BASE = process.env.BASE ?? "http://localhost:3000";
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const CHROME =
  process.env.CHROME ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
if (!CHROME) throw new Error("Chrome not found: set CHROME to its path");

/**
 * One entry per clip, in playing order. The text stands on the left, so the action belongs on the right.
 * focus: where it is, in % from the left and from the top (narrow and low screens cut the picture round it).
 * length: seconds. ready: true once the game can start. setup: starts it and plays up to the first frame
 * (__clip.step(ms) moves the game on once __clip.hold() has stopped the real clock).
 * canvas: what to record, for a game drawn on one canvas. Without it the whole page is taken, with css on top.
 */
const CLIPS = [
  {
    slug: "farwheel",
    focus: [69, 62],
    length: 4,
    url: "/farwheel/index.html",
    canvas: "#cv",
    ready: `window.FW?.Game?.mode === "title" && !FW.Game.busy`,
    // Out of the green hills, under the ringed planet, into the mushroom land.
    setup: `(async () => {
      const G = FW.Game, { V } = FW;
      for (const k of ["auto", "sound", "music"]) G.setting(k, false);
      G.setting("q", 3);
      await G.view.shaders();
      await G.play(true);
      await G.jump(-92, 985, 0.35);
      await __clip.hold();
      let turn = 0;
      FW.auto = (car, world) => { car.fuel = 1; return { ...FW.pilot(car, world, 60), boost: false }; };
      const render = G.view.render.bind(G.view);
      G.view.render = (s) => {
        G.hour(0.69);
        const car = s.car, yaw = s.cam.yaw + 0.46 - turn * 0.03, far = 10.6, pos = [car.p[0] - Math.sin(yaw) * far, s.cam.y + 2.5, car.p[2] - Math.cos(yaw) * far];
        turn += 1 / 60;
        // Aim past the car's left side, which puts the car on the right of the picture.
        const look = V.norm(V.sub([car.p[0], s.cam.y + 0.75, car.p[2]], pos)), a = 0.4, c = Math.cos(a), n = Math.sin(a);
        const f = V.norm([look[0] * c + look[2] * n, look[1], look[2] * c - look[0] * n]), r = V.norm(V.cross(f, [0, 1, 0]));
        render({ ...s, cam: { ...s.cam, pos, f, r, u: V.cross(r, f), fov: 0.78 }, rush: 0 });
      };
      for (let i = 0; i < 1200 && !(G.car.p[0] > 95 && G.car.p[2] > 1150); i++) { __clip.step(1000 / 60); if (i % 4 === 0) await __clip.nap(4); }
      turn = 0;
    })()`,
  },
  {
    slug: "corner-pocket",
    focus: [66, 50],
    length: 3.2,
    url: "/corner-pocket/index.html?debug",
    save: { "corner-pocket-v1": { n: 2, game: "eight", people: 1, level: "elite", guide: "off", cloth: "green", sound: false, fast: false, played: 0, next: 0, match: null } },
    ready: `window.__pool`,
    css: `.hud, .power, .tune, .banner { display: none !important; } .world { transform-origin: 0 0 !important; transform: translate(325px, 78px) perspective(1700px) rotateX(28deg) rotateZ(-6deg) scale(0.86) !important; }`,
    // The break: from the cue coming forward. Of many ways to hit it, the one that drops the most balls in time.
    setup: `(async () => {
      document.getElementById("bPlay").click();
      __pool.G.seats.forEach((s) => { s.human = false; });
      await __clip.hold();
      const P = PoolPhysics, strike = P.strike;
      P.strike = (w, shot) => {
        let best = shot, most = -1;
        for (let i = 0; i < 2500; i++) {
          const go = { angle: shot.angle + (Math.random() - 0.5) * 0.08, power: 0.88 + Math.random() * 0.12, side: Math.random() - 0.5, up: Math.random() - 0.5 }, t = P.clone(w);
          let n = 0;
          strike(t, go);
          for (let k = 0; k < 2.3 / P.DT; k++) P.step(t);
          for (const b of t.balls) if (b.st) n += b.id ? 1 : -9;
          if (n > most) { most = n; best = go; }
        }
        strike(w, best);
      };
      for (let i = 0; i < 1200 && __pool.phase !== "strike"; i++) { __clip.step(1000 / 60); if (i % 8 === 0) await __clip.nap(1); }
    })()`,
  },
  {
    slug: "hill-hopper",
    focus: [64, 52],
    length: 3.5,
    url: "/hill-hopper/index.html?debug",
    save: { "hill-hopper-v1": { best: { moon: 4000 }, coins: 5000, gems: 3, runs: 12, scene: "moon", ride: "bike", scenes: ["meadow", "desert", "snow", "moon"], rides: ["jeep", "bike", "truck", "racer"], up: { bike: { engine: 6, susp: 6, tyres: 6, tank: 8 } }, set: {}, paint: {}, paints: {}, gfx: "high", at: 1 } },
    ready: `window.__hill && !document.getElementById("stage").classList.contains("loading")`,
    canvas: "#cv",
    setup: `(async () => {
      ${readFileSync(join(import.meta.dirname, "..", "demo", "drivers", "hh-pilot.js"), "utf8")}
      window.__pp = { minT: 1.4, look: 0.35 };
      document.getElementById("playBtn").click();
      await __clip.nap(300);
      await __clip.hold();
      const back = Scene.backdrop;
      const air = Scene.weather;
      let z = 1; // closer, and the bike on the right, only while the picture is drawn
      Scene.backdrop = (g, cam, t) => { z = cam.z; cam.z *= 1.45; cam.sx += 1920 * 0.38; back(g, cam, t); };
      Scene.weather = (g, cam, t) => { air(g, cam, t); cam.z = z; };
      const proto = Object.getPrototypeOf(__hill.world), tick = proto.tick;
      proto.tick = function () { if (this === __hill.world && !this.over && !this.parked) __flipPilot(this); return tick.call(this); };
      for (let i = 0; i < 3000 && __hill.world.car.x < 38; i++) { __clip.step(1000 / 60); if (i % 20 === 0) await __clip.nap(1); }
    })()`,
  },
  {
    slug: "patchlands",
    focus: [66, 50],
    length: 3.5,
    url: "/patchlands/index.html#debug",
    ready: `window.PL && document.body.classList.contains("ready")`,
    canvas: "#view",
    setup: `(async () => {
      await __clip.nap(1500);
      PL.S.mode = 1;
      const render = PL.gl.render.bind(PL.gl);
      PL.gl.render = (scene, cam) => { cam.setViewOffset(1920, 720, -54, 72, 1536, 576); cam.updateProjectionMatrix(); render(scene, cam); };
      await __clip.hold();
      PL.auto = 5;
      PL.play();
      for (let i = 0; i < 60 * 19.3; i++) { __clip.step(1000 / 60); if (i % 8 === 0) await __clip.nap(1); }
    })()`,
  },
  {
    slug: "last-card",
    focus: [66, 50],
    length: 3.8,
    url: "/last-card/index.html",
    ready: `window.LastCardEngine`,
    save: { "last-card-v1": { players: 4, level: "normal", stack: true, swap: false, rotate: false, fast: true, sound: false, wins: 0, best: 0, played: 1, round: null } },
    css: `.gs-head, .gs-ctrl { display: none !important; } .gs-stage { position: fixed !important; left: 560px; top: 60px; width: 1340px !important; height: 600px !important; max-width: none !important; }
      .gs-stage::before { content: ""; position: absolute; inset: -80px -40px -80px -580px; background: var(--edge); }
      .mat { inset: -80px -40px; border-radius: 0; box-shadow: none; background: radial-gradient(ellipse 57% 70% at 50% 46%, var(--live), var(--edge) 88%); } .glow { bottom: -80px; border-radius: 0; } body { background: #160d20; } .sigil.pop { animation: none; }`,
    // A rigged deal: one bot after the other answers with a draw card.
    setup: `(async () => {
      const E = LastCardEngine, fresh = E.fresh;
      E.fresh = () => {
        const g = fresh({ players: 4, stack: true }), used = new Set(), take = (...a) => a.map(([c, v]) => { const i = E.CARDS.findIndex((k, n) => k.c === c && k.v === v && !used.has(n)); used.add(i); return i; });
        const up = take([0, "5"]);
        g.hands = [
          take([1, "7"], [2, "3"], [3, "9"], [0, "8"], [1, "turn"], [2, "skip"], [3, "2"]),
          take([0, "plus2"], [1, "3"], [2, "4"], [3, "6"], [1, "8"], [2, "9"], [3, "1"]),
          take([2, "plus2"], [1, "1"], [3, "4"], [1, "6"], [3, "7"], [2, "1"], [1, "9"]),
          take([E.WILD, "plus4"], [1, "2"], [1, "4"], [3, "3"], [1, "6"], [3, "8"], [1, "1"]),
        ];
        return Object.assign(g, { deck: g.deck.concat(g.pile, g.hands.flat()).filter((i) => !used.has(i)), pile: up, colour: 0, turn: 1 });
      };
      await __clip.nap(1500);
      await __clip.hold();
      document.getElementById("bDeal").click();
      for (let i = 0; i < 60 * 2.3; i++) { __clip.step(1000 / 60); if (i % 8 === 0) await __clip.nap(1); }
    })()`,
  },
  {
    slug: "pipe-bloom",
    focus: [73, 50],
    length: 3.5,
    url: "/pipe-bloom/index.html",
    save: { "pipe-bloom-v1": { unlocked: 50, last: 2, stars: {}, best: {}, sound: false } },
    ready: `window.__pb?.L`,
    // The garden fills the picture. The game puts the board in its middle, so it is wider than the picture.
    css: `.gs-head, .gs-meter, .gs-ctrl, .pb-banner, #endSheet { display: none !important; } .gs-stage { position: fixed !important; left: 0; top: 0; width: 2112px !important; height: 600px !important; max-width: none !important; border-radius: 0; box-shadow: none; transform-origin: 0 0; transform: scale(1.2); }`,
    // Level 2 in its fewest taps: the water runs after every turn, up to the flower bed.
    setup: `(async () => {
      GS.stage = () => ({ w: 2112, h: 600 });
      __pb.loadLevel(1);
      await __clip.nap(1600);
      await __clip.hold();
      __pb.solution().forEach((i, k) => setTimeout(() => __pb.tap(i), 200 + k * 210));
    })()`,
  },
];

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
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  });
  const send = (method, params = {}) => new Promise((r) => (pending.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  return {
    send,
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

function ffmpeg(...args) {
  const r = spawnSync(FFMPEG, ["-v", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.error?.message ?? r.stderr}`);
}

async function record(clip, dir) {
  const page = await chrome();
  try {
    await page.send("Page.enable");
    await page.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: clip.canvas ? 1 : 1.5, mobile: false });
    const saves = Object.entries(clip.save ?? {}).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(JSON.stringify(v))});`).join("");
    await page.send("Page.addScriptToEvaluateOnNewDocument", { source: CLOCK + `;try { ${saves} } catch {}` });
    await page.send("Page.navigate", { url: BASE + clip.url });
    for (let i = 0; !(await page.eval(`!!(${clip.ready})`).catch(() => false)); i++) {
      if (i > 240) throw new Error(`${clip.slug}: the game did not load`);
      await sleep(500);
    }
    if (clip.css) await page.eval(`(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(clip.css)}; document.head.append(s); dispatchEvent(new Event("resize")); })()`);
    await page.eval(clip.setup);
    const count = Math.round(clip.length * FPS), step = `__clip.step(1000 / ${FPS * 2})`;
    for (let i = 0; i < count; i++) {
      // two steps of 1/60 s per frame
      let jpg;
      if (clip.canvas) {
        // read in the same task that drew it, or a WebGL canvas is empty
        jpg = (await page.eval(`(() => { ${step}; ${step}; return document.querySelector(${JSON.stringify(clip.canvas)}).toDataURL("image/jpeg", 0.98); })()`)).split(",")[1];
      } else {
        await page.eval(step);
        await page.eval(step);
        jpg = (await page.send("Page.captureScreenshot", { format: "jpeg", quality: 98 })).result.data;
      }
      writeFileSync(join(dir, `${String(i).padStart(4, "0")}.jpg`), Buffer.from(jpg, "base64"));
    }
  } finally {
    await page.close();
  }
}

const only = process.argv.slice(2), clips = CLIPS.filter((c) => !only.length || only.includes(c.slug));
if (!clips.length) throw new Error(`no clips match ${only.join(", ")}`);
mkdirSync(OUT, { recursive: true });
const versions = existsSync(MAP) ? Object.fromEntries([...readFileSync(MAP, "utf8").matchAll(/slug: "([a-z0-9-]+)", v: "([a-f0-9]+)"/g)].map((m) => [m[1], m[2]])) : {};

for (const clip of clips) {
  const dir = mkdtempSync(join(tmpdir(), "heroclip-frames-")), out = (ext) => join(OUT, `${clip.slug}.${ext}`), master = join(dir, "master.mkv");
  try {
    await record(clip, dir);
    ffmpeg("-framerate", `${FPS}`, "-i", join(dir, "%04d.jpg"), "-vf", `scale=${WIDE}:-2:flags=lanczos,format=yuv444p`, "-c:v", "libx264", "-qp", "0", "-preset", "ultrafast", master);
    const look = ["-i", master, "-an", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"];
    // The sharpest of three qualities that stays small enough: a clip where everything moves needs the last one.
    const fit = (ext, budget, crfs, ...args) => { for (const crf of crfs) { ffmpeg(...look, ...args, "-crf", crf, out(ext)); if (statSync(out(ext)).size <= budget * 1024) break; } };
    fit("mp4", 500, ["22", "27", "32"], "-c:v", "libx264", "-preset", "veryslow", "-movflags", "+faststart");
    fit("webm", 400, ["34", "42", "50"], "-c:v", "libsvtav1", "-preset", "3", "-g", "240");
    ffmpeg("-i", master, "-frames:v", "1", "-c:v", "libwebp", "-quality", "72", out("webp"));
    const hash = createHash("sha1");
    for (const ext of ["mp4", "webm", "webp"]) hash.update(readFileSync(out(ext)));
    versions[clip.slug] = hash.digest("hex").slice(0, 10);
    console.log(clip.slug, ["mp4", "webm", "webp"].map((e) => `${e} ${Math.round(readFileSync(out(e)).length / 1024)} KB`).join(", "));
    if (process.env.KEEP) console.log("frames kept in", dir);
  } finally {
    if (!process.env.KEEP) rmSync(dir, { recursive: true, force: true });
  }
}

writeFileSync(
  MAP,
  `/**
 * Generated by scripts/gen-hero-clips.mjs: do not edit. The gameplay clips behind the home page's hero, in playing order:
 * public/hero/<slug>.mp4, .webm and .webp. v is a hash of their content, used as ?v= so browsers can cache the files
 * forever. focus: where the action is, in % from the left and from the top.
 */
export const HERO_CLIPS: { slug: string; v: string; focus: [number, number] }[] = [
${CLIPS.filter((c) => versions[c.slug]).map((c) => `  { slug: "${c.slug}", v: "${versions[c.slug]}", focus: [${c.focus.join(", ")}] },`).join("\n")}
];
`,
);
