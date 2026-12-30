// node sfx.mjs   plays the scenes without painting them, keeps what was heard in build/sounds.json and makes it sound again -> build/sfx/*.f32
import { mkdirSync, writeFileSync } from "node:fs";
import { BUILD, launch, openGame, serve } from "./stage.mjs";
import { PLAYER } from "./player.mjs";
import { SCENES } from "./cut.mjs";
const s = await serve(), b = await launch(), out = {}, jobs = [...SCENES].sort((a, b) => b.from - a.from); mkdirSync(BUILD, { recursive: true });
await Promise.all([0, 1, 2, 3].map(async () => { const page = await openGame(b, s.url); while (jobs.length) { const c = jobs.shift(), r = await page.evaluate(([c]) => __film.shoot(c, "none", []), [{ ...c, player: PLAYER }]); out[c.id] = { log: r.log, bursts: r.bursts, len: c.len };
  const q = await b.newPage(); q.on("pageerror", (e) => console.log(c.id, e.message)); await q.goto(s.url + "/sfx.html"); await q.evaluate(([n, l, d]) => renderSounds(n, l, d), [c.id, r.log, c.len]); await q.close(); console.log(c.id, r.log.length, "sounds, bursts", JSON.stringify(r.bursts)); } }));
writeFileSync(BUILD + "/sounds.json", JSON.stringify(out)); await b.close(); s.close();
