// node render.mjs            the whole film -> build/picture-42s.mp4
// node render.mjs part 3-4,22-25   only the blocks with these seconds again, then the whole build/picture-42s.mp4
// node render.mjs look 0,1.5 single moments, small, on one sheet: build/sheet.jpg
// The film is made in blocks of 2 s (build/blocks); a block's pictures are deleted once it is encoded.
import { execFile, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { BUILD, launch, serve } from "./stage.mjs";
import { LENGTH } from "./shots.mjs";
const mode = process.argv[2], look = mode === "look", SIZE = 120, N = LENGTH * 60, s = await serve(), t0 = Date.now(), run = promisify(execFile), pad = (n) => String(n).padStart(4, "0");
const ff = (a) => { const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...a], { encoding: "utf8" }); if (r.status) throw new Error(r.stderr); };
const jobs = look ? process.argv[3].split(",").map((t) => [Math.round(+t * 60)]) : Array.from({ length: Math.ceil(N / SIZE) }, (_, b) => Array.from({ length: Math.min(SIZE, N - b * SIZE) }, (_, i) => b * SIZE + i)).filter((l) => mode !== "part" || process.argv[3].split(",").some((r) => { const [a, b] = r.split("-").map((t) => +t * 60); return l[0] < b && l.at(-1) >= a; }));
const total = jobs.flat().length, files = look ? jobs.flat().sort((a, b) => a - b) : []; if (look) rmSync(`${BUILD}/look/film`, { recursive: true, force: true }); mkdirSync(`${BUILD}/blocks`, { recursive: true });
await Promise.all(Array.from({ length: Math.min(look ? 4 : 6, jobs.length) }, async () => {
  const b = await launch(), p = await b.newPage({ viewport: { width: 400, height: 700 } }); p.on("pageerror", (e) => console.log("page error:", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text())); await p.goto(s.url + "/film.html?cpu"); await p.waitForFunction(() => window.ready);
  while (jobs.length) {
    const list = jobs.shift(), k = pad(list[0] / SIZE), dir = look ? "look/film" : `frames/${k}`; await p.evaluate(([l, d, w]) => shoot(l, d, w), [list, dir, look ? 360 : 1080]); if (look) continue;
    await run("ffmpeg", ["-y", "-v", "error", "-framerate", "60", "-start_number", String(list[0]), "-i", `${BUILD}/${dir}/%04d.jpg`, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-threads", "4", "-preset", "medium", "-crf", "19", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-video_track_timescale", "15360", `${BUILD}/blocks/${k}.mp4`]);
    rmSync(`${BUILD}/${dir}`, { recursive: true, force: true }); console.log("block", k, ((Date.now() - t0) / 1000).toFixed(0) + "s");
  }
  await b.close();
}));
s.close(); console.log(total, "pictures in", ((Date.now() - t0) / 1000).toFixed(1), "s");
if (look) { const cols = Math.min(8, files.length); ff([...files.flatMap((n) => ["-i", `${BUILD}/look/film/${pad(n)}.jpg`]), "-filter_complex", `${files.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${files.length}:fill=black:layout=${files.map((_, i) => `${i % cols * 366}_${Math.floor(i / cols) * 646}`).join("|")}`, `${BUILD}/sheet.jpg`]); }
else { writeFileSync(`${BUILD}/blocks/list.txt`, Array.from({ length: Math.ceil(N / SIZE) }, (_, i) => `file ${pad(i)}.mp4`).join("\n")); ff(["-f", "concat", "-safe", "0", "-i", `${BUILD}/blocks/list.txt`, "-c", "copy", `${BUILD}/picture-42s.mp4`]); }
