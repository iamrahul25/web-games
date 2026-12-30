import { rnd, sleep } from "../kit.mjs";

/**
 * Veggie Drop is a page of the site, not a page of its own, so the jar is found through React: window.__g is the game's
 * state, window.__g.world its physics.
 */
const pilot = {
  url: "/game/veggie-drop/play", seconds: (m) => (m === "rescue" ? 14 : 18), settle: 2500,
  script: () => `try { localStorage.setItem("oolo.sound.muted", "0"); localStorage.setItem("oolo.stardrop.scores.v1", JSON.stringify([{ score: 18420, highest: 14, at: Date.now() - 864e5 }])); } catch {}`,
  async setup(p, run) {
    await p.addStyleTag({ content: "nextjs-portal, header:not(.gshell-head), .gshell-tip, .gshell-ctrl{display:none!important}" });
    await p.waitForFunction(() => {
      const c = document.querySelector(".stardrop-frame canvas");
      if (!c) return false;
      let f = c[Object.keys(c).find((k) => k.startsWith("__reactFiber"))];
      while (f) { let s = f.memoizedState; while (s && typeof s === "object" && "next" in s) { const v = s.memoizedState; if (v && v.current && v.current.world) { window.__g = v.current; return true; } s = s.next; } f = f.return; }
      return false;
    }, null, { timeout: 40000 });
    // the page goes on below the game: not in the picture
    await p.evaluate(() => { for (const h of document.querySelectorAll("h2")) if (/^More about/.test(h.textContent)) (h.closest("section") ?? h.parentElement).style.visibility = "hidden"; });
    const box = await p.locator(".stardrop-frame").boundingBox();
    run.box = box;
    // a first tap starts the sound and the music
    await p.mouse.click(box.x + box.width / 2, box.y + 40);
    await sleep(500);
    await p.evaluate((rescue) => {
      const g = window.__g, w = g.world, W = w.width, merge = w.merge;
      // the rescue needs a pile over the line: build it again until it is
      for (let tries = 0; tries < 25; tries++) {
        w.bodies = [];
        w.danger = 0;
        let y = 600;
        const row = (list, h) => { list.forEach((t, i) => w.add(((i + 0.5) / list.length) * W + (Math.random() - 0.5) * 6, y - Math.random() * 14, t)); y -= h; };
        // small on top of big, with equals close together: that is what chains are made of. For the rescue it stands on two
        // big ones, which lifts it over the line.
        if (rescue) row([13, 12], 165);
        row([10, 9, 8], 120); row([7, 8, 6, 7], 120); row([5, 6, 4, 5, 3], 120); row(rescue ? [4, 3, 2, 4] : [4, 3, 2, 4, 3, 2], 100);
        for (let i = 0; i < 360; i++) w.step();
        if (!rescue || (w.danger > 0.3 && w.danger < 1.7)) break;
      }
      w.events.length = 0; w.danger = 0;
      // what merges, and with how much of a chain
      w.merge = function () {
        const n = this.events.length;
        merge.call(this);
        for (const e of this.events.slice(n)) window.__mark(e.combo > 1 ? "Chain x" + e.combo : "Merge", e.combo > 1 ? Math.min(6, e.combo) : e.tier > 8 ? 2 : 0.4);
      };
      let warned = -9999, high = false, calm = 0;
      setInterval(() => {
        const now = performance.now();
        if (w.danger > 0.3 && now - warned > 2500) { warned = now; high = true; window.__mark("Over the line", 2); }
        if (rescue && w.danger > 1.45) w.danger = 1.45; // the bot gets a little longer than a player would
        calm = w.danger ? 0 : calm + 1;
        if (high && calm > 25) { high = false; window.__mark("Saved", 5); }
      }, 30);
    }, run.moment === "rescue");
    await sleep(350);
    await p.evaluate(() => { window.__marks.length = 0; });
  },
  async play(p, run) {
    const { box } = run, gap = run.moment === "rescue" ? 620 : 430;
    while (run.left() > 500) {
      const x = await p.evaluate(() => {
        const g = window.__g, w = g.world, B = w.bodies.filter((q) => !q.dead);
        if (g.status !== "play") return null;
        const open = B.filter((q) => !B.some((o) => o !== q && Math.abs(o.x - q.x) < Math.min(o.r, q.r) && o.y < q.y));
        const same = open.filter((q) => q.tier === g.cur).sort((a, b) => a.y - b.y);
        if (same.length) return same[0].x / w.width;
        // nothing matches: on top of the smallest open one, so the pile can still merge
        const top = open.sort((a, b) => a.tier - b.tier);
        return top.length ? top[0].x / w.width : 0.5;
      });
      if (x === null) break;
      await run.tap(box.x + Math.min(0.96, Math.max(0.04, x)) * box.width, box.y + 60, 260);
      await sleep(gap + rnd(0, 90));
    }
    if (await p.evaluate(() => window.__g.status !== "play")) run.bad("the jar was too full");
    const got = await p.evaluate(() => ({ chain: Math.max(0, ...window.__marks.filter((m) => m.label.startsWith("Chain")).map((m) => m.weight)), saved: window.__marks.some((m) => m.label === "Saved") }));
    if (got.chain < 3) run.bad("no chain worth showing");
    else if (run.moment === "rescue" && !got.saved) run.bad("the jar stayed over the line");
  },
};

export default pilot;
