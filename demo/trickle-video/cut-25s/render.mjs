// node render.mjs            every picture to build/frames, then build/picture.mp4
// node render.mjs part 3-4,22-25   only these seconds again, then the whole build/picture.mp4
// node render.mjs look 0,1.5 single moments, small, on one sheet: build/sheet.jpg
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { BUILD, launch, serve } from "./stage.mjs";
import { LENGTH } from "./shots.mjs";
const look = process.argv[2] === "look", part = process.argv[2] === "part", N = LENGTH * 60, list = look ? process.argv[3].split(",").map((t) => Math.round(+t * 60)) : part ? process.argv[3].split(",").flatMap((r) => { const [a, b] = r.split("-").map((t) => Math.round(+t * 60)); return Array.from({ length: Math.min(b, N) - a }, (_, i) => a + i); }) : [...Array(N).keys()], dir = look ? "look/film" : "frames", s = await serve(), t0 = Date.now();
if (!part) rmSync(`${BUILD}/${dir}`, { recursive: true, force: true }); mkdirSync(`${BUILD}/${dir}`, { recursive: true });
const workers = look ? Math.min(3, list.length) : 5, size = look ? Math.ceil(list.length / workers) : Math.min(50, Math.ceil(list.length / workers)), blocks = []; for (let i = 0; i < list.length; i += size) blocks.push(list.slice(i, i + size));
await Promise.all(Array.from({ length: workers }, async () => { const b = await launch(), p = await b.newPage({ viewport: { width: 400, height: 700 } }); p.on("pageerror", (e) => console.log("page error:", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text())); await p.goto(s.url + "/film.html" + (process.env.GPU ? "" : "?cpu")); await p.waitForFunction(() => window.ready); while (blocks.length) await p.evaluate(([l, d, w]) => shoot(l, d, w), [blocks.shift(), dir, look ? 360 : 1080]); await b.close(); }));
s.close(); console.log(list.length, "pictures in", ((Date.now() - t0) / 1000).toFixed(1), "s");
const ff = (a) => { const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...a], { encoding: "utf8" }); if (r.status) throw new Error(r.stderr); };
if (look) { const cols = Math.min(8, list.length); const files = [...list].sort((a, b) => a - b); ff([...files.flatMap((n) => ["-i", `${BUILD}/${dir}/${String(n).padStart(4, "0")}.jpg`]), "-filter_complex", `${files.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${files.length}:fill=black:layout=${files.map((_, i) => `${i % cols * 366}_${Math.floor(i / cols) * 646}`).join("|")}`, `${BUILD}/sheet.jpg`]); }
else ff(["-framerate", "60", "-i", `${BUILD}/${dir}/%04d.jpg`, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", `${BUILD}/picture.mp4`]);
