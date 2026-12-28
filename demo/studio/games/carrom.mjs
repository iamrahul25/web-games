import { inside, rnd, saves, sleep } from "../kit.mjs";

/** A board near its end: `left` coins of each side still on it, the queen already covered. */
function endgame(left) {
  const cx = [], cy = [], ins = [], put = [];
  // coins 1 to 9 are white and 10 to 18 black in the engine's order; the page checks and corrects this with E.kind
  for (let c = 0; c < 19; c++) {
    let x, y;
    do { x = rnd(12, 62); y = rnd(16, 58); } while (put.some(([a, b]) => Math.hypot(a - x, b - y) < 7));
    put.push([x, y]); cx.push(x); cy.push(y); ins.push(0);
    if (put.length > 12) put.shift();
  }
  return { cx, cy, ins, left };
}

const pilot = {
  url: "/carrom/index.html", seconds: (m) => (m === "break" ? 17 : 26), inside: ["game.js"],
  script: (m) => saves({ "carrom-v1": { people: 1, bots: 1, level: "elite", mode: "classic", fast: false, sound: true, seen: true, next: 0, board: "birch", striker: "ivory", game: null } }) + `window.__moment = ${JSON.stringify(m)};`,
  async setup(p, run) {
    const last = run.moment === "decider";
    if (!last) { await p.click("#bPlay"); await inside(p, "G.human.fill(false)"); }
    else {
      await p.mouse.click(5, 5); // wakes the sound
      await inside(p, `((e) => {
        const g = E.fresh({ mode: "classic", seats: [0, 2], start: 0 });
        const n = [0, 0, 0];
        for (let c = 0; c < 19; c++) {
          const k = c ? E.kind(c) : 0;
          if (c && n[k] < e.left) { n[k]++; g.in[c] = -1; g.cx[c] = e.cx[c]; g.cy[c] = e.cy[c]; } else g.in[c] = k === 0 ? 0 : (k === 1) === (g.white === 0) ? 0 : 1;
        }
        g.queen = 0; g.strokes = 24; g.shots = [12, 0, 12, 0]; g.turn = 0;
        document.querySelectorAll(".sheet, dialog").forEach((s) => { if (s.close && s.open) s.close(); });
        G = { g, human: [false, false, false, false], level: "elite", form: 0, spot: [null, null, null, null] };
        on = true;
        document.querySelectorAll(".sheet").forEach((s) => { s.hidden = true; });
        reset(); loop();
      })(${JSON.stringify(endgame(2))})`);
    }
    await inside(p, `(() => {
      // the first seat was a person's: draw it as the bot that plays there now
      build(); syncTrays();
      const was = fell, end = finish;
      fell = (s, e, side, seat) => { was(s, e, side, seat); window.__mark(e.i === 1 ? "Queen" : e.i ? "Pocketed" : "Foul", e.i === 1 ? 4 : e.i ? 2 : 1); };
      finish = async () => { window.__won = true; window.__mark("Board won", 6); confetti(); S.play("win"); };
      const st = document.getElementById("status"); st.innerHTML = st.innerHTML.replace(/You<\\/b> break/, A.BOTS[0] + "</b> breaks");
    })()`);
    await sleep(last ? 250 : 900);
  },
  async play(p, run) {
    const t0 = Date.now(), won = await run.until(() => window.__won);
    if (won) await sleep(2000);
    if (run.moment === "decider") {
      if (!won) run.bad("nobody finished in time");
      else if (Date.now() - t0 < 8500) run.bad("it was over too soon");
    } else if ((await p.evaluate(() => window.__marks.filter((m) => m.weight >= 2).length)) < 2) run.bad("too few coins went in");
  },
};

export default pilot;
