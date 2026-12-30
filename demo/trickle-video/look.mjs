// node look.mjs 58,75,...  -> build/look/<level>.jpg : the level at rest with its known way drawn on it
import { serve, launch, openGame, BUILD } from "./stage.mjs";
import { mkdirSync } from "node:fs";
const s = await serve(), b = await launch(); mkdirSync(BUILD + "/look", { recursive: true });
const p = await openGame(b, s.url, { scale: 1.5 });
await p.addStyleTag({ content: "#toast{display:none!important}" });
for (const n of process.argv[2].split(",").map(Number)) {
  await p.evaluate((n) => { trickle.play(Math.floor((n - 1) / 50), (n - 1) % 50 + 1); __tick(1 / 60); __tick(1 / 60);
    const cv = document.getElementById("props"), g = cv.getContext("2d"), k = cv.width / 400; let i = 0;
    for (const m of trickle.LEVELS[n - 1].moves) { if (!Array.isArray(m)) continue; g.setTransform(k, 0, 0, k, 0, 0); g.strokeStyle = "#fff"; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); for (let q = 0; q < m.length; q += 2) g.lineTo(m[q], m[q + 1]); g.stroke(); g.fillStyle = "#000"; g.beginPath(); g.arc(m[0], m[1], 11, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 14px sans-serif"; g.textAlign = "center"; g.fillText(++i, m[0], m[1] + 5); } }, n);
  await p.screenshot({ path: `${BUILD}/look/${n}.png` });
}
await b.close(); s.close();
