// node render.mjs              every scene -> build/scenes/<id>.mp4, then all of them -> build/picture.mp4  (about 2 minutes; or do it in parts:)
// node render.mjs hook,card    only these again
// node render.mjs join         only joins the scenes that are there
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { BUILD, launch, openGame, serve } from "./stage.mjs";
import { PLAYER } from "./player.mjs";
import { CARD, SCENES } from "./cut.mjs";
const run = promisify(execFile), only = process.argv[2]?.split(","), t0 = Date.now(), all = [...SCENES, CARD], jobs = all.filter((s) => !only || only.includes(s.id)).sort((a, b) => (b.from ?? 0) + b.len * 8 - (a.from ?? 0) - a.len * 8);
mkdirSync(BUILD + "/scenes", { recursive: true });
const s = await serve(), b = await launch(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + "s";
async function encode(id) {
  await run("ffmpeg", ["-y", "-v", "error", "-framerate", "60", "-i", `${BUILD}/frames/${id}/%04d.jpg`, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-threads", "3", "-preset", "medium", "-crf", "18", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-video_track_timescale", "15360", `${BUILD}/scenes/${id}.mp4`]);
  rmSync(`${BUILD}/frames/${id}`, { recursive: true, force: true });
}
async function card() {
  const N = Math.round(CARD.len * 60); mkdirSync(`${BUILD}/frames/card`, { recursive: true }); let next = 0;
  await Promise.all([0, 1].map(async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on("pageerror", (e) => console.log("card:", e.message)); await p.goto(s.url + "/outro.html?render"); await p.evaluate(() => window.ready);
    while (next < N) { const i = next++; await p.evaluate((t) => window.seek(t), CARD.from + i / 60); await p.screenshot({ type: "jpeg", quality: 95, path: `${BUILD}/frames/card/${String(i).padStart(4, "0")}.jpg` }); } await p.close(); }));
}
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => { let page; while (jobs.length) { const c = jobs.shift(); rmSync(`${BUILD}/frames/${c.id}`, { recursive: true, force: true });
  if (c.id === "card") await card(); else { page ??= await openGame(b, s.url); const r = await page.evaluate(([c, d]) => __film.shoot(c, d), [{ ...c, player: PLAYER }, `frames/${c.id}`]); console.log(c.id, "bursts", JSON.stringify(r.bursts), r.mode); }
  await encode(c.id); console.log("  ", c.id, sec()); } }));
await b.close(); s.close();
const missing = all.filter((c) => !existsSync(`${BUILD}/scenes/${c.id}.mp4`)); if (missing.length) { console.log("still to do:", missing.map((c) => c.id).join()); process.exit(); }
writeFileSync(`${BUILD}/scenes/list.txt`, all.map((c) => `file ${c.id}.mp4`).join("\n")); await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", `${BUILD}/scenes/list.txt`, "-c", "copy", `${BUILD}/picture.mp4`]); console.log("picture.mp4", sec());
