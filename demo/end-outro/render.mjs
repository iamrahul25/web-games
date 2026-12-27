// Renders scene.html to build/video.mp4 by stepping through it in headless Chrome (no packages needed, Node 22+).
//   node render.mjs                 every frame
//   node render.mjs stills 0,1.2,5  single moments to build/stills/ for a quick look
//   node render.mjs serve           serve the scene at http://localhost:4178/ to watch it live
import { createServer } from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, mkdtempSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { tmpdir } from "node:os";

const HERE = import.meta.dirname, PUBLIC = join(HERE, "../../public"), BUILD = join(HERE, "build");
const { duration, fps } = JSON.parse(readFileSync(join(HERE, "timeline.json"), "utf8"));
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json", ".jpg": "image/jpeg" };
const [mode = "all", arg = ""] = process.argv.slice(2);

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replaceAll("\\", "/");
  const file = path === "/" ? join(HERE, "scene.html") : path === "/timeline.json" ? join(HERE, path)
    : /^\/(video-ad|home)\//.test(path) ? join(PUBLIC, path) : join(BUILD, path);
  try { const body = await readFile(file); res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(mode === "serve" ? 4178 : 0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;
if (mode === "serve") { console.log(url); await new Promise(() => {}); }

const profile = mkdtempSync(join(tmpdir(), "oolo-outro-"));
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1", "--force-color-profile=srgb", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((r) => { let s = ""; chrome.stderr.on("data", (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]); }); });
const ws = new WebSocket(wsUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const waiting = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); const w = waiting.get(m.id); if (w) { waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

async function openPage() {
  const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const cmd = (m, p) => send(m, p, sessionId);
  await cmd("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  const run = async (expression) => {
    const r = await cmd("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await cmd("Page.navigate", { url: url + "?render" });
  for (let i = 0; !(await run("!!window.ready").catch(() => false)); i++) { if (i > 100) throw new Error("scene did not load"); await new Promise((r) => setTimeout(r, 100)); }
  await run("window.ready");
  return async (t, file) => {
    await run(`window.seek(${t})`);
    const { data } = await cmd("Page.captureScreenshot", { format: "jpeg", quality: 97, optimizeForSpeed: true });
    writeFileSync(file, Buffer.from(data, "base64"));
  };
}

try {
  const dir = join(BUILD, mode === "stills" ? "stills" : "frames");
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const jobs = mode === "stills" ? arg.split(",").map((t) => [+t, join(dir, `${t}.jpg`)])
    : Array.from({ length: Math.round(duration * fps) }, (_, i) => [i / fps, join(dir, `${String(i).padStart(4, "0")}.jpg`)]);
  const workers = Math.min(mode === "stills" ? 1 : 3, jobs.length), started = Date.now();
  let next = 0;
  await Promise.all(Array.from({ length: workers }, async () => { const shoot = await openPage(); while (next < jobs.length) await shoot(...jobs[next++]); }));
  console.log(jobs.length, "frames in", ((Date.now() - started) / 1000).toFixed(1), "s");
  if (mode !== "stills") {
    const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(fps), "-i", join(dir, "%04d.jpg"), "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", join(BUILD, "video.mp4")], { encoding: "utf8" });
    if (r.status) throw new Error(r.stderr);
  }
} finally {
  await send("Browser.close").catch(() => {});
  server.close(); ws.close();
  await new Promise((r) => setTimeout(r, 400));
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
