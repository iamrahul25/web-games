import { inside, pick, saves, sleep } from "../kit.mjs";

/** The levels to solve: big enough to be interesting, without frozen pipes at first. */
const LEVELS = [9, 11, 13, 15, 17, 19];

const pilot = {
  url: "/pipe-bloom/index.html", seconds: (m) => (m === "leak" ? 17 : 22), inside: ["game.js"],
  script: () => saves({ "pipe-bloom-v1": { unlocked: 50, last: 10, stars: {}, best: {}, sound: true } }),
  async setup(p, run) {
    const first = pick(LEVELS), left = run.moment === "leak" ? 12 : 10;
    run.levels = [first, first + 1];
    await p.mouse.click(5, 5); // wakes the sound
    await p.addStyleTag({ content: "#endSheet, .gs-zoomhint{display:none!important}" });
    // most of the pipes are turned before the take, so that every tap in it counts
    run.ready = (li, keep) => inside(p, `(() => { loadLevel(${li}); for (const v of V) if (v) v.appear = 1; const sol = window.__pb.solution(); const cut = Math.max(0, sol.length - ${keep}); for (let k = 0; k < cut; k++) tapCell(sol[k]); return sol.slice(cut); })()`);
    run.todo = await run.ready(first, left);
    await sleep(1300);
  },
  async play(p, run) {
    const at = (i) => inside(p, `(() => { const r = svg.getBoundingClientRect(); return [r.left + cx(${i}) / SW * r.width, r.top + cy(${i}) / SH * r.height]; })()`);
    const tap = async (i, travel) => { const [x, y] = await at(i); await run.tap(x, y, travel); };
    const solve = async (todo, travel) => { for (const [k, i] of todo.entries()) await tap(i, k && todo[k - 1] === i ? 90 : travel); };
    const won = async (label) => {
      const t0 = Date.now();
      while (Date.now() - t0 < 7000 && (await inside(p, "phase")) !== "won") await sleep(50);
      if ((await inside(p, "phase")) !== "won") return run.bad("the water did not arrive");
      await sleep(260);
      await run.mark(label, 6);
    };
    if (run.moment === "leak") {
      const todo = run.todo, last = todo[todo.length - 1];
      await solve(todo, 330);
      // one turn too many: the water pours out. A moment to notice, then round again.
      await sleep(120);
      await tap(last, 100);
      await run.mark("It leaks", 3);
      await sleep(1500);
      for (let k = 0; k < 20 && (await inside(p, "phase")) === "play"; k++) { const next = await inside(p, "window.__pb.solution()"); if (!next.length) break; await tap(next[0], k ? 110 : 260); }
      await won("In bloom");
      await sleep(1900);
      return;
    }
    await solve(run.todo, 210);
    await won("First garden");
    await sleep(1500);
    const second = await run.ready(run.levels[1], 10);
    await sleep(650);
    await solve(second, 210);
    await won("Second garden");
    await sleep(1800);
  },
};

export default pilot;
