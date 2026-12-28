import { inside, rnd, saves, sleep } from "../kit.mjs";

const pilot = {
  url: "/rink-rush/index.html?rrdebug", mobile: false, seconds: 24, inside: ["game.js"],
  script: () => saves({ "rink-rush-v1": { unlocked: 25, stars: {}, last: 1, sound: true, shot: 0, wins: 3, played: 5, quick: { d: 3, t: 1 }, upright: true } }),
  async setup(p, run) {
    const fire = run.moment === "fire";
    await inside(p, `(() => {
      startMatch({ level: 0, tier: ${fire ? 2 : 4}, stage: 0, name: ${fire ? "'Nova'" : "'Titan'"}, target: ${fire ? 10 : 7}, skill: ${fire ? 0.12 : rnd(0.72, 0.88)}, quick: true, s: ${fire ? "[4, 5]" : "[6, 6]"} });
      autoYou = true; bots.push(makeBot(you, 0.99)); ${fire ? "bots.push(makeBot(you, 0.99));" : ""}
      showBanner("", 0); mode = "play"; phaseT = 0; match.t0 = performance.now();
      const goal = goalScored;
      goalScored = (who) => { const n = streak; goal(who); const end = match.s[0] >= match.target || match.s[1] >= match.target; window.__mark(who ? "They score" : end ? "Winning goal" : fireOn || n >= 1 ? "Another goal" : "Goal", who ? 0 : end ? 6 : 3); };
      let saves = match.saves;
      setInterval(() => { if (match && match.saves > saves) { saves = match.saves; window.__mark("Save", 1); } }, 50);
    })()`);
    await sleep(500);
  },
  async play(p, run) {
    const t0 = Date.now();
    if (run.moment === "fire") {
      while (run.left() > 0 && !(await inside(p, "match.s[0] >= match.target || mode === 'over'"))) await sleep(80);
      if (!(await inside(p, "match.s[0] >= 7"))) run.bad("too few goals");
      await sleep(900);
      return;
    }
    while (run.left() > 0 && !(await inside(p, "mode === 'goal' || mode === 'over'"))) await sleep(50);
    if (!(await inside(p, "match.s[0] === 7"))) run.bad("the rival scored, or nobody did");
    else if (Date.now() - t0 < 6000) run.bad("the goal came too soon");
    await sleep(1450); // the end sheet comes after this
  },
};

export default pilot;
