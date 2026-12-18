// Frame-stepped renderer: seeks every CSS animation to t and screenshots, so output is a perfect 30 fps whatever the load.
//   node render.mjs outro            → clips/outro.mp4 (opaque, 9 s)
//   node render.mjs overlay cfg.json → overlay/%05d.png (transparent)
import { launch, FFMPEG } from "./rec.mjs";
import { mkdirSync, rmSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const [what, cfgFile] = process.argv.slice(2);
const FPS = 30;
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.route("http://localhost:3000/__reel/*", (r) => r.fulfill({ contentType: "text/html", body: readFileSync(here(`./${what}.html`), "utf8") }));
await page.goto(`http://localhost:3000/__reel/${what}.html`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);
let dur;
const dir = here(`./${what}_frames`);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
if (what === "outro") {
  dur = 9;
  // freeze animated card images to a still so time-stepping is deterministic
  await page.evaluate(() => { for (const im of document.querySelectorAll("#wall img")) { const c = document.createElement("canvas"); c.width = 450; c.height = 345; c.getContext("2d").drawImage(im, 0, 0, 450, 345); im.src = c.toDataURL("image/jpeg", .9); } });
  await page.waitForTimeout(500);
  await page.evaluate(() => { document.body.classList.remove("paused"); window.seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } }; });
} else {
  const cfg = JSON.parse(readFileSync(cfgFile, "utf8"));
  dur = cfg.dur;
  await page.evaluate((c) => window.build(c), cfg);
}
const n = Math.round(dur * FPS);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.seek(t), i / FPS);
  await page.screenshot({ path: `${dir}/${String(i).padStart(5, "0")}.${what === "outro" ? "jpg" : "png"}`, omitBackground: what !== "outro", ...(what === "outro" ? { type: "jpeg", quality: 95 } : {}) });
  if (i % 60 === 0) console.log(`${what} ${i}/${n}`);
}
await b.close();
if (what === "outro") {
  const r = spawnSync(FFMPEG, ["-y", "-framerate", String(FPS), "-i", `${dir}/%05d.jpg`, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", String(dur), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", here("./clips/outro.mp4")], { encoding: "utf8" });
  if (r.status) console.log(r.stderr.slice(-1500));
}
console.log("done", what, n, "frames");
