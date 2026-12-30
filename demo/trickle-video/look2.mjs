// node look2.mjs 245:13,102:1 -> build/look/<level>-<moves>.jpg: a level after its first moves, for choosing where a shot starts
import { serve, launch, openGame, BUILD } from "./stage.mjs";
const s = await serve(), b = await launch(), jobs = process.argv[2].split(",").map((j) => j.split(":").map(Number));
await Promise.all([0, 1, 2].map(async (w) => { const mine = jobs.filter((_, i) => i % 3 === w); if (!mine.length) return; const p = await openGame(b, s.url, { scale: 1.5 });
  for (const [n, k] of mine) console.log(n, k, await p.evaluate(async ([n, k]) => {
    trickle.play(Math.floor((n - 1) / 50), (n - 1) % 50 + 1); const { Player } = await import("/trickle/engine.js"), L = trickle.LEVELS[n - 1], pl = new Player(L); pl.sim = trickle.G.sim; for (const m of L.moves.slice(0, k)) pl.do(m); trickle.G.sim.events.length = 0; trickle.G.redraw = true; __tick(1 / 60);
    const o = new OffscreenCanvas(600, 960), g = o.getContext("2d"); g.fillStyle = "#222"; g.fillRect(0, 0, 600, 960); for (const id of ["sand", "props"]) g.drawImage(document.getElementById(id), 0, 0, 600, 960);
    g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.font = "9px sans-serif"; g.strokeStyle = "#fff8"; for (let x = 0; x <= 400; x += 50) { g.fillStyle = "#fff"; g.fillText(x, x, 10); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.lineWidth = .4; g.stroke(); } for (let y = 0; y < 640; y += 50) { g.fillText(y, 1, y); g.beginPath(); g.moveTo(0, y); g.lineTo(400, y); g.stroke(); }
    await fetch(`/look/s-${n}-${k}.jpg`, { method: "POST", body: await o.convertToBlob({ type: "image/jpeg", quality: .9 }) }); const q = trickle.G.sim; return `${q.status} home ${q.home}/${q.total} dug ${q.dug}`; }, [n, k])); }));
await b.close(); s.close();
