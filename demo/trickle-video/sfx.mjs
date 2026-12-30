import { readFileSync, mkdirSync } from "node:fs";
import { BUILD, launch, serve } from "./stage.mjs";
import { SHOTS } from "./shots.mjs";
const s = await serve(), b = await launch(), log = JSON.parse(readFileSync(BUILD + "/sounds.json")); mkdirSync(BUILD + "/sfx", { recursive: true });
await Promise.all(Object.keys(log).map(async (n) => { const p = await b.newPage(); p.on("pageerror", (e) => console.log(n, e.message)); await p.goto(s.url + "/sfx.html"); await p.waitForFunction(() => window.ready); await p.evaluate(([n, l, d]) => render(n, l, d), [n, log[n], SHOTS[n].out]); await p.close(); console.log(n, log[n].filter((e) => e[1] !== "scoop").length, "sounds"); }));
await b.close(); s.close();
