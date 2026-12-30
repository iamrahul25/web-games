// node find.mjs <first seed> <big> [shake]   plays runs in Chrome for 50 s, five at a time, and writes their bursts to build/found.txt
import { appendFileSync, mkdirSync } from "node:fs";
import { BUILD, launch, openGame, serve } from "./stage.mjs";
import { PLAYER } from "./player.mjs";
let seed = +process.argv[2]; const big = +process.argv[3], shake = !!process.argv[4], s = await serve(), b = await launch(), end = Date.now() + 38000; mkdirSync(BUILD, { recursive: true });
await Promise.all(Array.from({ length: 5 }, async () => { const p = await openGame(b, s.url); while (Date.now() < end) { const r = await p.evaluate(([a, b, c, d]) => __film.scout(a, b, 62, c, d), [seed++, big, PLAYER, shake]), line = JSON.stringify(r); console.log(line); appendFileSync(BUILD + "/found.txt", (shake ? "S " : "") + line + "\n"); } }));
await b.close(); s.close();
