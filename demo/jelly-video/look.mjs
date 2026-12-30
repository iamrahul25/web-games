// node look.mjs hook 0,1,2   single moments of a scene, small, on one sheet: build/look-<scene>.jpg ("all" = every scene; @n = every n seconds)
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { BUILD, launch, openGame, serve } from "./stage.mjs";
import { PLAYER } from "./player.mjs";
import { SCENES } from "./cut.mjs";
const [ids = "all", when = "@.3"] = process.argv.slice(2), jobs = SCENES.filter((s) => ids === "all" || ids.split(",").includes(s.id)), s = await serve(), b = await launch();
await Promise.all(Array.from({ length: 4 }, async () => { if (!jobs.length) return; const page = await openGame(b, s.url); while (jobs.length) {
  const c = jobs.shift(), ts = when.startsWith("@") ? Array.from({ length: Math.floor((c.len - .01) / +when.slice(1)) + 1 }, (_, i) => i * +when.slice(1)) : when.split(",").map(Number), dir = `look/${c.id}`; rmSync(`${BUILD}/${dir}`, { recursive: true, force: true });
  const r = await page.evaluate(([c, d, t]) => __film.shoot(c, d, t), [{ ...c, player: PLAYER }, dir, ts]); console.log(c.id, "bursts", JSON.stringify(r.bursts), "joins", JSON.stringify(r.log.filter((e) => e[1] === "join").map((e) => e[0])), r.mode, "level", r.level, "danger", r.danger.toFixed(1));
  const f = readdirSync(`${BUILD}/${dir}`).sort(), cols = Math.min(8, f.length), q = spawnSync("ffmpeg", ["-y", "-v", "error", ...f.flatMap((n) => ["-i", `${BUILD}/${dir}/${n}`]), "-filter_complex", f.length > 1 ? `xstack=inputs=${f.length}:fill=black:layout=${f.map((_, i) => `${i % cols * 274}_${Math.floor(i / cols) * 484}`).join("|")}` : "null", `${BUILD}/look-${c.id}.jpg`], { encoding: "utf8" }); if (q.status) console.log(q.stderr); } }));
await b.close(); s.close();
