// Veggie Drop (stardrop): a React game with no debug handle, so the page's game-state ref is found through the React
// fiber of the jar canvas. The jar is pre-filled with a mid-game mix, then a greedy bot drops each veggie onto the
// highest matching one (real pointer taps, so the game's own drop/merge/sfx paths run). Next's dev badge is hidden.
import { launch, record, sleep } from "../rec.mjs";
const SECS = +(process.env.SECS ?? 14), NAME = process.env.NAME ?? "veggie-drop", GAP = +(process.env.GAP ?? 520);
const b = await launch();
const r = await record(b, {
  name: NAME, url: "/game/stardrop/play", mobile: true, seconds: SECS, settle: 5000,
  initScript: `try { localStorage.setItem('oolo.sound.muted','0'); localStorage.setItem('oolo.stardrop.scores.v1', JSON.stringify([{score: 18420, highest: 14, at: Date.now() - 864e5}])); } catch {}`,
  setup: async (p) => {
    await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await p.evaluate(() => {
      const c = document.querySelector(".stardrop-frame canvas");
      const k = Object.keys(c).find((k) => k.startsWith("__reactFiber"));
      let f = c[k];
      while (f && !window.__g) { let s = f.memoizedState; while (s && typeof s === "object" && "next" in s) { const v = s.memoizedState; if (v && v.current && v.current.world) { window.__g = v.current; break; } s = s.next; } f = f.return; }
      const w = window.__g.world, W = w.width;
      // bottom: a row of big veggies; above them a loose mid-size mix with matching neighbours for chains
      const rows = [[10, 9, 8], [7, 8, 6, 7], [5, 6, 4, 5, 3], [4, 3, 2, 4, 3, 2]];
      let y = 600;
      for (const row of rows) { const n = row.length; row.forEach((t, i) => w.add(((i + 0.5) / n) * W + (Math.random() - 0.5) * 10, y - Math.random() * 20, t)); y -= 120; }
    });
    // let it settle, and unlock audio + start the music with a real tap (that tap also drops a piece)
    const box = await p.locator(".stardrop-frame").boundingBox();
    await sleep(1500);
    await p.mouse.click(box.x + box.width * 0.5, box.y + 40);
    await sleep(2500);
  },
  play: async (p, ms) => {
    const box = await p.locator(".stardrop-frame").boundingBox();
    const t0 = Date.now();
    while (Date.now() - t0 < ms - 300) {
      const x = await p.evaluate(() => {
        const g = window.__g, w = g.world, B = w.bodies.filter((q) => !q.dead);
        if (g.status !== "play") return null;
        const same = B.filter((q) => q.tier === g.cur).sort((a, b) => a.y - b.y);
        if (same.length) return same[0].x / w.width;
        // otherwise drop over the smallest exposed piece so the pile stays mergeable
        const top = B.filter((q) => !B.some((o) => o !== q && Math.abs(o.x - q.x) < o.r + q.r - 6 && o.y < q.y)).sort((a, b) => a.tier - b.tier);
        return top.length ? top[0].x / w.width : 0.5;
      });
      if (x === null) break;
      await p.mouse.click(box.x + Math.min(0.97, Math.max(0.03, x)) * box.width, box.y + 40);
      await sleep(GAP);
    }
    console.log(await p.evaluate(() => JSON.stringify({ status: window.__g.status, n: window.__g.world.bodies.length, made: window.__g.world.made })));
  },
});
console.log(JSON.stringify(r));
await b.close();
