// node look.mjs hook,room .5     scenes, one small picture every .5 s: build/look-<id>.jpg
import { spawnSync } from "node:child_process"; import { rmSync } from "node:fs";
import { BUILD, launch, openFilm, save, serve } from "./stage.mjs"; import { SCENES } from "./cut.js";
const ids = process.argv[2]?.split(",") ?? SCENES.map((s) => s.id), every = +(process.argv[3] ?? .5), s = await serve(), b = await launch(), t0 = Date.now();
await Promise.all(ids.map(async (id) => { try { const p = await openFilm(b, s.url), n = await p.evaluate((id) => __film.open(id), id); rmSync(`${BUILD}/look/${id}`, { recursive: true, force: true }); let k = 0;
  for (let i = 0; i < n; i += Math.round(every * 60)) { await p.evaluate((i) => __film.to(i), i); save(`look/${id}/${String(k++).padStart(3, "0")}.jpg`, await p.screenshot({ type: "jpeg", quality: 85 })); }
  console.log(id, k, "pictures", JSON.stringify(await p.evaluate(() => __film.sounds())).slice(0, 500), ((Date.now() - t0) / 1000).toFixed(0) + "s"); await p.close();
  spawnSync("ffmpeg", ["-y", "-v", "error", "-i", `${BUILD}/look/${id}/%03d.jpg`, "-vf", `scale=360:-1,tile=${Math.min(k, 8)}x${Math.ceil(k / 8)}:padding=6`, "-frames:v", "1", `${BUILD}/look-${id}.jpg`]); } catch (e) { console.log(id, "FAIL", e.message.slice(0, 500)); } }));
await b.close(); s.close();
