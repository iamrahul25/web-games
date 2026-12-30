// node render.mjs              every scene -> build/scenes/<id>.mp4 and its sounds -> build/sfx/<id>.f32, then all -> build/picture.mp4
// node render.mjs hook,card    only these again      node render.mjs join   only joins what is there
import { execFile } from "node:child_process"; import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs"; import { promisify } from "node:util";
import { BUILD, launch, openFilm, save, serve } from "./stage.mjs"; import { CARD, SCENES } from "./cut.js";
const run = promisify(execFile), only = process.argv[2]?.split(","), t0 = Date.now(), all = [...SCENES, CARD], jobs = all.filter((s) => !only || only.includes(s.id)).sort((a, b) => b.len - a.len);
mkdirSync(BUILD + "/scenes", { recursive: true }); const s = await serve(), b = await launch(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + "s";
async function encode(id) {
  await run("ffmpeg", ["-y", "-v", "error", "-framerate", "60", "-i", `${BUILD}/frames/${id}/%04d.jpg`, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-threads", "3", "-preset", "medium", "-crf", "18", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-video_track_timescale", "15360", `${BUILD}/scenes/${id}.mp4`]);
  rmSync(`${BUILD}/frames/${id}`, { recursive: true, force: true });
}
const shot = (p, id, i) => p.screenshot({ type: "jpeg", quality: 95, path: `${BUILD}/frames/${id}/${String(i).padStart(4, "0")}.jpg` });
async function card() { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on("pageerror", (e) => console.log("card:", e.message)); await p.goto(s.url + "/outro.html?render"); await p.evaluate(() => window.ready);
  for (let i = 0; i < Math.round(CARD.len * 60); i++) { await p.evaluate((t) => window.seek(t), CARD.from + i / 60); await shot(p, "card", i); } await p.close(); }
async function film(c) { const p = await openFilm(b, s.url), n = await p.evaluate((id) => __film.open(id), c.id); for (let i = 0; i < n; i++) { await p.evaluate((i) => __film.to(i), i); await shot(p, c.id, i); }
  const log = (await p.evaluate(() => __film.sounds())).filter((l) => l[0] >= 0); await p.close(); const q = await b.newPage(); await q.goto(s.url + "/sfx.html"); const { top, data } = await q.evaluate(([l, d]) => renderSounds("", l, d), [log, c.len]); save(`sfx/${c.id}.f32`, Buffer.from(data, "base64")); await q.close(); console.log(c.id, log.length, "sounds, loudest", top.toFixed(2)); }
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) { const c = jobs.shift(); rmSync(`${BUILD}/frames/${c.id}`, { recursive: true, force: true }); mkdirSync(`${BUILD}/frames/${c.id}`, { recursive: true }); await (c.id === "card" ? card() : film(c)); await encode(c.id); console.log("  ", c.id, sec()); } }));
await b.close(); s.close();
const missing = all.filter((c) => !existsSync(`${BUILD}/scenes/${c.id}.mp4`)); if (missing.length) { console.log("still to do:", missing.map((c) => c.id).join()); process.exit(); }
writeFileSync(`${BUILD}/scenes/list.txt`, all.map((c) => `file ${c.id}.mp4`).join("\n")); await run("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", `${BUILD}/scenes/list.txt`, "-c", "copy", `${BUILD}/picture.mp4`]); console.log("picture.mp4", sec());
