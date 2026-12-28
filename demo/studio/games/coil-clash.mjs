import { inside, pick, rnd, saves, sleep } from "../kit.mjs";

const pilot = {
  url: "/coil-clash/index.html", seconds: 24, inside: ["game.js"],
  // the player's snake gets the brain of the best bot, and starts at a size of our choosing
  patch: (code) => code.replace(/function steerPlayer\(\) \{\s*const p = player;/, `function steerPlayer() {
    const p = player;
    if (window.__auto) {
      if (!p.ai) { p.tier = Object.assign({}, TIERS[5], window.__brain); p.ai = { next: 0, want: p.ang, food: null, foodVal: 0, foodD: 0, target: null, huntT: 0, mode: 'feed', boostT: 0, wander: p.ang, wanderT: 0, csign: 1 }; }
      if (time >= p.ai.next) think(p);
      p.want = p.ai.want;
      if (window.__brave) {
        // brave: heads for the nearest big snake and slides along its body, as long as nobody else is close
        let bd = 1e9, near = null, at = 0, other = 1e9;
        const dist = (o, i) => Math.hypot(o.sx[i] - p.x, o.sy[i] - p.y) - o.sr[i];
        for (const o of snakes) if (o !== p && o.alive && o.score > p.score) for (let i = 8; i < o.n - 8; i += 2) { const d = dist(o, i); if (d < bd) { bd = d; near = o; at = i; } }
        for (const o of snakes) if (o !== p && o.alive && o !== near) for (let i = 0; i < o.n; i += 2) other = Math.min(other, dist(o, i));
        if (near) for (let i = 0; i < 8; i++) other = Math.min(other, dist(near, i) - 30);
        if (near && bd < 1800 && other > 62) {
          const to = Math.atan2(near.sy[at] - p.y, near.sx[at] - p.x);
          if (bd > 110) p.want = to;
          else {
            let along = Math.atan2(near.sy[at + 4] - near.sy[at - 4], near.sx[at + 4] - near.sx[at - 4]);
            if (Math.cos(along - p.ang) < 0) along += Math.PI;
            const side = Math.sin(to - along) >= 0 ? 1 : -1, gap = p.r * 1.5 + 9;
            p.want = along + side * Math.max(-0.9, Math.min(0.8, (bd - gap) / 55));
          }
        }
      }
      const b = time < p.ai.boostT && p.score > MIN_BOOST + 4;
      if (b !== p.boost) AU.boost(b);
      p.boost = b;
      return;
    }`).replace("score: START, name: prog.name || 'You'", "score: window.__startScore || START, name: prog.name || 'You'"),
  script: (m) => saves({ "coil-clash-v1": { name: "You", skin: 0, mode: m === "hunt" ? 1 : 2, best: 9000, bestKills: 30, topLevel: 6, games: 20, totalKills: 120, sound: true, music: true, names: true, played: true, theme: 0 } })
    + `window.__auto = true; window.__brave = ${m === "squeeze"}; window.__startScore = ${Math.round(m === "hunt" ? rnd(2200, 3200) : rnd(260, 420))}; window.__brain = ${m === "hunt" ? "{ hunt: 1 }" : "{ hunt: .55, boost: 1 }"};`,
  async setup(p, run) {
    await p.click("#bPlay", { force: true });
    await inside(p, `(() => {
      const kill = playerKilled, died = playerDied;
      playerKilled = (v) => { kill(v); window.__mark(killStreak > 1 ? "Kill streak" : "Takedown", 3 + Math.min(3, killStreak - 1)); };
      playerDied = (k, c) => { died(k, c); window.__mark("Crash", 1); };
      let near = 0;
      // a close call: the head passes a bigger body with hardly any room, and lives
      setInterval(() => {
        if (state !== "play" || !player || !player.alive || time - near < 1.1) return;
        for (const o of snakes) {
          if (o === player || !o.alive || o.score < player.score) continue;
          for (let i = 0; i < o.n; i++) {
            const d = Math.hypot(o.sx[i] - player.x, o.sy[i] - player.y) - o.sr[i] - player.r;
            if (d < player.r * 1.6) { near = time; window.__mark("Close call", 2); return; }
          }
        }
      }, 40);
    })()`);
    if (run.moment === "squeeze") {
      // a small snake is only in danger next to a big one: let some grow, then start beside the longest
      await inside(p, `(() => { const big = snakes.filter((s) => s !== player && s.alive).sort((a, b) => b.score - a.score); for (const s of big.slice(0, 18)) s.score = Math.max(s.score, ${Math.round(rnd(1500, 2800))} + Math.random() * 600); })()`);
      await sleep(3500);
      await inside(p, `(() => {
        snakes.splice(snakes.indexOf(player), 1);
        const o = snakes.filter((s) => s.alive && Math.hypot(s.x, s.y) < WR * 0.7).sort((a, b) => b.n - a.n)[0], i = Math.floor(o.n * 0.6);
        const a = Math.atan2(o.sy[i - 4] - o.sy[i + 4], o.sx[i - 4] - o.sx[i + 4]) + Math.PI / 2, was = safeSpot;
        safeSpot = () => ({ x: o.sx[i] + Math.cos(a) * 130, y: o.sy[i] + Math.sin(a) * 130 });
        spawnPlayer();
        safeSpot = was;
        // no small fry around it, which would only scare it off
        for (let k = snakes.length - 1; k >= 0; k--) { const s = snakes[k]; if (s !== player && s.score < 900 && Math.hypot(s.x - player.x, s.y - player.y) < 1300) snakes.splice(k, 1); }
      })()`);
      await sleep(900);
    } else {
      // rivals who look less far ahead: the hunt pays off within a take
      await inside(p, `setInterval(() => { for (const s of snakes) if (s !== player && !s.studio) { s.studio = true; s.tier = Object.assign({}, s.tier, { look: TIERS[0].look, react: TIERS[0].react }); } }, 200)`);
      await sleep(pick([3000, 5000]));
    }
    await p.evaluate(() => { window.__marks.length = 0; });
  },
  async play(p, run) {
    const t0 = Date.now();
    while (run.left() > 0) {
      if (await inside(p, "state !== 'play'")) { await sleep(700); break; }
      await sleep(80);
    }
    if (Date.now() - t0 < 8500) run.bad("the snake died too soon");
    const n = await p.evaluate(() => ({ kills: window.__marks.filter((m) => m.weight >= 3).length, near: window.__marks.filter((m) => m.label === "Close call").length }));
    if (run.moment === "hunt" ? !n.kills : n.near < 2) run.bad(run.moment === "hunt" ? "no takedown" : "too few close calls");
  },
};

export default pilot;
