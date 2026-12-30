// Plays every shot in the real game and keeps each picture: build/shots/<shot>/<n>.jpg, its sounds in build/sounds.json, the five
// skies and a wall of all 250 levels. node capture.mjs [shot,shot]   Work is shared out over a few pages at once.
import { mkdirSync, readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { BUILD, launch, openGame, serve } from "./stage.mjs";
import { SHOTS } from "./shots.mjs";
import { frames } from "./hand.mjs";
const only = process.argv[2]?.split(","), jobs = [...Object.keys(SHOTS), "skies", "wall0", "wall1"].filter((n) => !only || only.includes(n)).sort((a, b) => (SHOTS[b]?.out ?? 1.4) - (SHOTS[a]?.out ?? 1.4));
const s = await serve(), b = await launch(), t0 = Date.now(), file = BUILD + "/sounds.json", sounds = existsSync(file) ? JSON.parse(readFileSync(file)) : {}; let bad = 0;
async function shoot(page, name) {
  const shot = SHOTS[name], list = [...frames(shot)]; rmSync(`${BUILD}/shots/${name}`, { recursive: true, force: true });
  const r = await page.evaluate(async ([name, shot, list]) => {
    const T = trickle, G = T.G, { Player } = await import("/trickle/engine.js"), L = T.LEVELS[shot.level - 1], cv = document.getElementById("props"), sand = document.getElementById("sand");
    T.play(Math.floor((shot.level - 1) / 50), (shot.level - 1) % 50 + 1); const pl = new Player(L); pl.sim = G.sim; for (const m of L.moves.slice(0, shot.moves)) pl.do(m); G.sim.events.length = 0; G.redraw = true;
    __log.length = 0; const out = new OffscreenCanvas(1080, 1728), g = out.getContext("2d", { alpha: false }), sent = []; let was = -1, at = null;
    const send = (type, p) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, clientX: r.left + p[0] / 400 * r.width, clientY: r.top + p[1] / 640 * r.height })); };
    for (const f of list) {
      if (f.stroke !== was && was >= 0) send("pointerup", at); if (f.finger) { send(f.stroke !== was ? "pointerdown" : "pointermove", f.finger); at = f.finger; } was = f.stroke;
      __out = f.i / 60; __tick(f.dt); if (f.i < 0) continue;
      g.fillStyle = getComputedStyle(document.getElementById("glass")).backgroundColor; g.fillRect(0, 0, 1080, 1728); g.drawImage(sand, 0, 0, 1080, 1728); g.drawImage(cv, 0, 0, 1080, 1728);
      const body = await out.convertToBlob({ type: "image/jpeg", quality: .94 }); sent.push(fetch(`/shots/${name}/${f.i}.jpg`, { method: "POST", body })); if (sent.length > 6) await sent.shift();
    }
    await Promise.all(sent); const q = G.sim; return { log: __log.filter((e) => e[0] >= -.02), end: `${q.status} ${q.reason} ${q.home}/${q.total} stars ${q.stars()}`, size: [sand.width, sand.height, cv.width, cv.height] };
  }, [name, shot, list]);
  sounds[name] = r.log; console.log(name.padEnd(8), r.end, r.size.join("x"), ((Date.now() - t0) / 1000).toFixed(0) + "s");
  if ((name === "hook") !== r.end.startsWith("lost") || (name === "final" && !r.end.startsWith("won  43/43") && !r.end.startsWith("won undefined 43/43") && !/^won .*43\/43 stars 3/.test(r.end))) { bad++; console.log("  not what the film needs"); }
}
const skies = (page) => page.evaluate(async () => { const { backdrop } = await import("/trickle/props.js"), { THEMES } = await import("/trickle/themes.js"); for (const th of THEMES) { const o = document.createElement("canvas"); backdrop(o, th, 3); const b = await new Promise((r) => o.toBlob(r, "image/jpeg", .93)); await fetch(`/skies/${th.id}.jpg`, { method: "POST", body: b }); } });
// every level as it opens, 15 across; two halves, each on a page of its own
const wall = (page, half) => page.evaluate(async (half) => {
  const W = 216, H = 346, cols = 15, a = half ? 8 * cols : 0, z = half ? 250 : 8 * cols, o = new OffscreenCanvas(W * cols, H * (half ? 9 : 8)), g = o.getContext("2d"), bg = document.getElementById("glass");
  for (let i = a; i < z; i++) { trickle.play(Math.floor(i / 50), i % 50 + 1); __tick(1 / 60); const x = (i % cols) * W, y = (Math.floor(i / cols) - (half ? 8 : 0)) * H; g.fillStyle = getComputedStyle(bg).backgroundColor; g.fillRect(x, y, W, H); for (const id of ["sand", "props"]) g.drawImage(document.getElementById(id), x, y, W, H); }
  await fetch(`/wall${half}.jpg`, { method: "POST", body: await o.convertToBlob({ type: "image/jpeg", quality: .92 }) });
}, half);
mkdirSync(BUILD, { recursive: true });
await Promise.all([0, 1, 2, 3].map(async () => { const page = await openGame(b, s.url, { w: 388, h: 860 }); while (jobs.length) { const n = jobs.shift(); if (n === "skies") await skies(page); else if (n.startsWith("wall")) { await wall(page, +n.at(-1)); console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + "s"); } else await shoot(page, n); } }));
writeFileSync(file, JSON.stringify(sounds)); await b.close(); s.close(); process.exitCode = bad ? 1 : 0;
