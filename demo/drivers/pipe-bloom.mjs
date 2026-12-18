import { launch, record, sleep } from "../rec.mjs";
const START = +(process.env.LV ?? 10); // 1-based level to open
const b = await launch();
const SOL = {};
const solveLevel = async (p, gap) => {
  const sol = SOL[await p.evaluate(() => window.__pb.L.name)];
  await p.evaluate(([sol, gap]) => new Promise((res) => { let k = 0; const go = () => { if (k >= sol.length) return res(); window.__pb.tap(sol[k++]); setTimeout(go, gap); }; go(); }), [sol, gap]);
  return sol.length;
};
const waitWin = async (p, max = 6000) => { const t = Date.now(); while (Date.now() - t < max) { if (await p.evaluate(() => window.__pb.phase) === "won") return Date.now() - t; await sleep(50); } return -1; };
const r = await record(b, {
  name: "pipe-bloom", url: "/pipe-bloom/index.html", mobile: true, seconds: 13,
  initScript: `localStorage.setItem('pipe-bloom-v1', JSON.stringify({unlocked:50,last:${START},stars:{},best:{},sound:true}));localStorage.setItem('oolo.sound.muted','0');`,
  setup: async (p) => {
    // prime audio with a no-op tap (undo after) so the stream sound is live
    await p.mouse.click(5, 5);
    await p.evaluate((n) => window.__pb.loadLevel(n), START - 1);
    await p.addStyleTag({ content: '#endSheet{display:none!important}' }).then((h) => h.evaluate((e) => e.id = 'hideEnd'));
    for (const li of [START - 1, START]) {
      const [name, sol] = await p.evaluate((li) => { window.__pb.loadLevel(li); return [window.__pb.L.name, window.__pb.solution()]; }, li);
      SOL[name] = sol;
    }
    await p.evaluate((n) => window.__pb.loadLevel(n), START - 1);
    await sleep(900);
  },
  play: async (p) => {
    const t0 = Date.now();
    const n1 = await solveLevel(p, 120);
    const w1 = await waitWin(p);
    console.log("lvl1 taps", n1, "win after", w1, "at", Date.now() - t0);
    await sleep(2100);
    await p.evaluate((n) => window.__pb.loadLevel(n), START);
    await sleep(800);
    const n2 = await solveLevel(p, 120);
    const w2 = await waitWin(p);
    console.log("lvl2 taps", n2, "win at", Date.now() - t0);
    await sleep(2000);
    await p.evaluate(() => document.getElementById('hideEnd')?.remove());
  },
});
await b.close();
