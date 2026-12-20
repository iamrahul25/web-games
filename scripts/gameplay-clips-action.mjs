/** The clips of the action and skill games (see gameplay-clips.mjs): a simple player steers, or the game's own demo plays. */

import { createRequire } from "node:module";
import { NO_TEXT, engine, play } from "./clip-kit.mjs";

const require = createRequire(import.meta.url);
const progress = (last) => ({ unlocked: 999, last, stars: {}, best: {}, sound: false, music: false, seen: {} });

const alienFarm = {
  slug: "beasts-vs-aliens",
  length: 4.2,
  fps: 12,
  url: "/beasts-vs-aliens/index.html",
  inside: true,
  early: NO_TEXT,
  ready: `window.GS && document.querySelector("canvas").width > 300`,
  css: `#stage > *:not(#cv) { display: none !important; } #stage { width: 1280px !important; left: -70px !important; height: 800px !important; }`,
  setup: play(`
    await ready();
    innerWidth = 1280; // a little wider than the picture, so the farm fills it
    __in("resize()");
    __in("start(3, ['hen', 'porcupine', 'owl', 'cow', 'bear', 'llama'])");
    __in("S.units.length = 0; [['hen', 0, 0], ['owl', 1, 0], ['cow', 0, 1], ['porcupine', 1, 1], ['llama', 2, 1], ['hen', 0, 2], ['porcupine', 1, 2], ['bear', 3, 2], ['hen', 0, 3], ['porcupine', 1, 3], ['goat', 2, 3], ['cow', 0, 4], ['porcupine', 1, 4], ['tortoise', 3, 4], ['tortoise', 3, 1]].forEach(([k, c, r]) => { addUnit(S, k, c, r).born = 1; })");
    const send = (list) => __in("(" + JSON.stringify(list) + ").forEach(([k, r, x]) => S.aliens.push(makeAlien(k, r, x)))");
    send([["blorp", 1, 900], ["domehead", 3, 860], ["blorp", 0, 1000], ["shield", 2, 900], ["blorp", 4, 960], ["blorp", 2, 1060]]);
    await run(2.5);
    at(0.6, () => send([["zipper", 0, 1180], ["blorp", 3, 1180]]));
    at(2, () => send([["zipper", 4, 1180], ["gobbler", 1, 1180], ["blorp", 2, 1180]]));
    at(1, () => __in("addUnit(S, 'porcupine', 2, 0)"));
    at(2.4, () => __in("addUnit(S, 'llama', 2, 4)"));`),
};

const coilClash = {
  slug: "coil-clash",
  length: 5.6,
  fps: 12,
  url: "/coil-clash/index.html",
  inside: true,
  save: { "coil-clash-v1": { sound: false, music: false, names: false, played: true, mode: 1 } },
  ready: `document.querySelector("canvas").width > 300`,
  css: `body > *:not(canvas):not(:has(> canvas)) { display: none !important; } #menu, .menu, .hud, #hud, .sheet { display: none !important; }`,
  setup: play(`await ready(); 
    __in("drawNames = () => {}");
    await run(24);
    // the camera goes to a long snake with others close by
    __in("minDim = 1250");
    __in("attract = snakes.filter((s) => s.alive && Math.hypot(s.x, s.y) < WR * 0.6).map((s) => [s, snakes.filter((o) => o !== s && o.alive && Math.hypot(o.x - s.x, o.y - s.y) < 620).length * 300 + Math.min(s.score, 1500) / 4]).sort((a, b) => b[1] - a[1])[0][0]; attractT = 30; window.__star = attract; window.__near = () => snakes.filter((o) => o !== __star && o.alive && Math.hypot(o.x - __star.x, o.y - __star.y) < 480).length");
    await run(1.6);`),
  good: `__star.alive && __near() >= 1`,
};

const crowdSurge = {
  slug: "crowd-surge",
  length: 4.2,
  fps: 12,
  url: "/crowd-surge/index.html?test",
  inside: true,
  ready: `window.__cs?.P`,
  css: `body *:not(canvas):not(:has(canvas)) { display: none !important; }`,
  setup: play(`
    await ready();
    __cs.loadLevel(7);
    __cs.start();
    const value = (p, n) => ({ "+": n + p.v, "-": n - p.v, x: n * p.v, "/": n / p.v })[p.op];
    setInterval(() => {
      const { P, gates } = __cs, next = gates.filter((g) => !g.done && !g.slide && g.d > P.cd).sort((a, b) => a.d - b.d)[0];
      if (next) { const best = next.panels.slice().sort((a, b) => value(b, P.count) - value(a, P.count))[0]; __cs.setX((Math.max(best.x0, -4) + Math.min(best.x1, 4)) / 2); }
    }, 30);
    await run(2.2);`),
};

/** The moves that beat a room, found with the game's own rules (as scripts/check-fickle-floor.mjs does). */
function beatRoom(n) {
  const FF = engine("fickle-floor"), levels = require("../public/fickle-floor/levels.js"), L = FF.compile(levels[n - 1]), HOLD = 6;
  const acts = [1, 0, -1].flatMap((d) => [0, 1].map((j) => ({ l: d < 0, r: d > 0, j: !!j })));
  const key = ({ p, fired, got, flip, t }) => `${Math.round(p.x / 5)},${Math.round(p.y / 5)},${Math.round(p.vx / 70)},${Math.round(p.vy / 90)},${p.held ? 1 : 0},${fired.map((f) => (f ? 1 : 0)).join("")},${got ? 1 : 0},${flip},${Math.floor(t * 2)}`;
  const seen = new Set();
  for (let front = [{ S: FF.init(L), path: null }]; front.length; ) {
    const next = [];
    for (const n of front) {
      for (const a of acts) {
        const S = FF.clone(n.S), path = { a, up: n.path };
        for (let i = 0; i < HOLD && !S.dead && !S.won; i++) FF.step(L, S, a);
        if (S.won) { const list = []; for (let q = path; q; q = q.up) list.unshift(q.a); return { list, hold: HOLD }; }
        if (S.dead || seen.has(key(S))) continue;
        seen.add(key(S));
        next.push({ S, path });
      }
    }
    front = next.length > 9000 ? next.filter((_, i) => i % Math.ceil(next.length / 9000) === 0) : next;
  }
  throw new Error("fickle-floor: no way through");
}

export const fickleFloor = () => ({
  slug: "fickle-floor",
  length: 3.7,
  url: "/fickle-floor/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "fickle-floor-v1": { unlocked: 999, best: {}, deaths: 0, sound: false, last: 19 } },
  ready: `window.FF && document.querySelector("canvas").width > 200`,
  css: `#menu, #hud, .sheet, #banner, .banner, #pad { display: none !important; } canvas { transform: scale(1.09); }`,
  setup: play(`
    const way = ${JSON.stringify(beatRoom(19))}, step = FF.step;
    let n = 0;
    await ready();
    __in("startPlay(18)");
    __in("say = () => {}");
    FF.step = (L, S) => step(L, S, way.list[Math.floor(n++ / way.hold)] ?? { l: false, r: false, j: false });
    await run(0.3);`),
});

const hedgerowRun = {
  slug: "hedgerow-run",
  length: 5.6,
  fps: 12,
  url: "/hedgerow-run/index.html?debug",
  inside: true,
  early: NO_TEXT,
  ready: `window.HR`,
  css: `body > *:not(canvas):not(:has(canvas)), #stage > *:not(canvas) { display: none !important; }`,
  good: `HR.s.state === "play"`,
  setup: play(`
    await ready();
    HR.setGfx?.(2, true);
    HR.start();
    const look = () => {
      const s = HR.s, v = s.speed, ahead = (l) => s.obs.filter((o) => o[1] === l && o[2] > -2 && o[0] !== "ramp").sort((a, b) => a[2] - b[2])[0], wall = (o) => ["cart", "tractor", "roll"].includes(o[0]);
      if (s.state !== "play") return;
      const here = ahead(s.lane);
      if (!here || here[2] / v > 1.15) return;
      if (wall(here) && s.py < 1.5) {
        const free = [s.lane - 1, s.lane + 1].filter((l) => Math.abs(l) < 2).map((l) => [l, ahead(l)?.[2] ?? 99, ahead(l)]).sort((a, b) => b[1] - a[1])[0];
        if (free[1] > here[2] || !wall(free[2] ?? [""])) HR.act(free[0] < s.lane ? "left" : "right");
      } else if (here[0] === "bar") { if (here[2] / v < 0.22) HR.act("down"); }
      else if (here[2] / v < 0.3 && s.py < 0.05) HR.act("up");
    };
    let wait = 0;
    setInterval(() => { if (wait-- > 0) return; const l = HR.s.lane; look(); if (HR.s.lane !== l) wait = 8; }, 33);
    for (let i = 0; i < 4 && (i === 0 || HR.s.state !== "play"); i++) { if (i) HR.start(); HR.set({ runT: 45 }); await run(12); }`),
};

const helixDrop = {
  slug: "helix-drop",
  length: 5.6,
  url: "/helix-drop/index.html",
  inside: true,
  save: { "helix-drop-v1": { unlocked: 999, stars: {}, best: {}, gems: 0, skin: "cherry", owned: ["cherry"], sound: false, last: 12, seen: ["drag"] } },
  ready: `window.HD && window.__in && document.querySelector("canvas")`,
  css: `body *:not(canvas):not(:has(canvas)) { display: none !important; }`,
  setup: play(`
    await ready();
    __in("startLevel(12)");
    __in("pop = () => {}");
    // turns the nearest gap of the next floor under the ball, as fast as a thumb would, and only when there is time before it lands
    setInterval(() => __in(\`(() => {
      if (mode !== "play") return;
      const SPEED = 0.1, b = run.ball, r = run.rings.find((q) => !q.passed && !q.data.finish && q.y < b.y);
      if (!r) return;
      const here = localAng(r), near = (ok) => { let best = null; for (let k = 0; k < SLICES; k++) if (ok(kindAt(r, (k + 0.5) * SA))) { const d = norm((k + 0.5) * SA - here + Math.PI) - Math.PI; if (best === null || Math.abs(d) < Math.abs(best)) best = d; } return best; };
      const fall = b.y - BALL_R - r.y, time = (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * G * fall))) / G;
      let turn = near((k) => k === "gap");
      if (turn === null || Math.abs(turn) / SPEED / 60 > time) turn = near((k) => k !== "danger" && k !== "gap");
      if (turn !== null) towerRot += Math.max(-SPEED, Math.min(SPEED, turn));
    })()\`), 16);
    await run(1);`),
};

const kettleCorps = {
  slug: "kettle-corps",
  length: 5.6,
  fps: 12,
  url: "/kettle-corps/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "kettle-corps-v1": { sfx: false, music: false } },
  ready: `window.KC?.world`,
  css: `body > *:not(canvas):not(:has(canvas)), .screen, #hud, #touch, #tglT { display: none !important; } canvas { transform: scale(1.4); }`,
  setup: play(`await ready(); await run(9);`),
};

const knifeToss = {
  slug: "knife-toss",
  length: 6.4,
  url: "/knife-toss/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "knife-toss-v1": { ...progress(9), seen: ["hint"], knife: "steel" } },
  ready: `window.__kt?.state`,
  css: `body *:not(canvas):not(:has(canvas)) { display: none !important; } canvas { transform: scale(1.5); transform-origin: 50% 46%; }`,
  good: `__kt.state !== "fail"`,
  setup: play(`
    await ready();
    __in("startLevel(23)");
    let wait = 0;
    setInterval(() => {
      if (wait-- > 0) return;
      if (__in("state === 'play' && tg && !tg.breaking && !fk && tg.born >= 0.25 && ready >= 0.55 && (() => { const local = KT.norm(Math.PI / 2 - tg.rot - KT.omega(tg.spin, tg.t) * 0.08); return tg.knives.every((k) => KT.adist(k.a, local) > KT.sepAt(tg.r) * 1.7); })()")) { __kt.throwKnife(); wait = 16; }
    }, 16);
    await run(0.6);`),
};

const lootLasso = {
  slug: "loot-lasso",
  length: 7,
  url: "/loot-lasso/index.html?level=14",
  inside: true,
  early: NO_TEXT,
  save: { "loot-lasso-v1": progress(14) },
  ready: `window.__lasso?.L && window.__lasso.sol`,
  css: `body > *:not(canvas):not(:has(canvas)), #hud, #dock, .sheet, #banner, #flash { display: none !important; } canvas { transform: scale(1.5); transform-origin: 50% 2%; }`,
  setup: play(`
    await ready();
    __in("showIntro = (k, then) => {}");
    __lasso.load(13);
    await run(0.6);
    const cv = document.querySelector("canvas"), px = (p) => [__lasso.OX + p.x * __lasso.S, __lasso.OY + p.y * __lasso.S], path = __lasso.sol.path.map(px);
    const N = 3.3 * 60;
    at(0.2, () => point(cv, "pointerdown", ...path[0]));
    const long = [0]; for (let i = 1; i < path.length; i++) long.push(long[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const along = (d) => { const i = Math.max(1, long.findIndex((l) => l >= d)), k = (d - long[i - 1]) / Math.max(0.001, long[i] - long[i - 1]); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k]; };
    for (let i = 1; i <= N; i++) at(0.25 + i / 60, () => point(cv, "pointermove", ...along((long.at(-1) * i) / N)));
    at(3.8, () => point(cv, "pointerup", ...path.at(-1)));`),
};

const marbleMosaic = {
  slug: "marble-mosaic",
  length: 6.4,
  speed: 1.5,
  url: "/marble-mosaic/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "marble-mosaic-v1": { last: 55, stars: {}, sound: false, music: false } },
  ready: `document.querySelector("canvas").width > 300`,
  css: `#title, #hud > *:not(#area), #levels, #win, #toast, #tip { opacity: 0 !important; } #area { position: fixed !important; inset: 0 !important; width: 100% !important; height: 100% !important; }`,
  setup: play(`
    await ready();
    __in("startLevel(56)");
    __in("toast = () => {}; openWin = () => {}");
    __in("layout()");
    const move = () => { const b = __in("G"); if (b.anim || b.won) return; const r = __in("solveFrom(G, G.bx, G.by, G.painted, 200000)"); if (r && r.first >= 0) __in("tryMove(" + r.first + ")"); };
    setInterval(move, 330);
    await run(1);`),
};

const sizzleSort = {
  slug: "sizzle-sort",
  length: 6.6,
  url: "/sizzle-sort/index.html?debug&level=14",
  inside: true,
  early: NO_TEXT,
  save: { "sizzle-sort-v1": { ...progress(14), boost: { tongs: 2, shuffle: 2, burner: 1, chill: 2 } } },
  ready: `window.__dbg && document.querySelector("canvas").width > 300`,
  css: `#hud, #dock, .sheet, #banner, #toast, #combo, #orders, #frost, #redpulse { visibility: hidden !important; } #hud { height: 0 !important; min-height: 0 !important; padding: 0 !important; overflow: hidden; } #dock { transform: translateY(80px); } canvas { transform: scale(1.28); transform-origin: 50% 30%; }`,
  setup: play(`
    await ready();
    __in("layout()");
    __in("afterBanner = () => begin()");
    await run(2.5);
    __in("phase = 'play'");
    const cv = document.querySelector("canvas"), way = __in("E.solve(st)").path ?? [];
    way.slice(0, 11).forEach((m, i) => at(0.1 + i * 0.58, () => { const a = __in("slotPos(" + m.a + "," + m.s + ")"), b = __in("slotPos(" + m.b + "," + m.t + ")"); drag(cv, [[a.x, a.y], [b.x, b.y]], 0.02, 0.34); }));`),
};

const skyfin = {
  slug: "skyfin",
  length: 5.6,
  fps: 12,
  url: "/skyfin/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "skyfin-v1": { best: 40, muted: true } },
  ready: `window.Skyfin && document.querySelector("canvas").width > 300`,
  css: `body *:not(canvas):not(:has(canvas)) { display: none !important; }`,
  good: `__in("game.state") === "play"`,
  setup: play(`
    await ready();
    __in("toReady(); startPlay()");
    const game = __in("game"), step = game.step;
    game.step = function (dt) { if (Skyfin.autopilot(this, 14)) this.flap(); step.call(this, dt); };
    await run(22);`),
};

const snakeFill = {
  slug: "snake-fill",
  length: 6,
  speed: 1.4,
  url: "/snake-fill/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "snake-fill-v1": { mode: 0, sound: false, music: false, tut: false } },
  ready: `document.querySelector("canvas").width > 300`,
  css: `#menu, #hud, .sheet, #hint, #banner, #toast, #flash { display: none !important; }`,
  setup: play(`
    await ready();
    __in("floatText = () => {}");
    __in("layout()");
    for (let i = 0; i < 60 && __in("run.body.length") < 14; i++) await run(2);
    window.__long = __in("run.body.length");`),
  // the demo snake sometimes goes round and round its apple
  good: `__in("run.body.length") >= __long + 3 && !__in("run.dead")`,
};

const sunpane = {
  slug: "sunpane",
  length: 6.6,
  url: "/sunpane/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "sunpane-v1": { best: 9999999, sound: false, music: false, taught: true, look: "blocks", marks: false, run: null } },
  ready: `window.SunpaneEngine && document.querySelector("canvas").width > 200`,
  css: `.cab > *:not(:has(#board)):not(:has(#pieces)):not(#board):not(#pieces), .sheet, .word, .pts, .stuck { opacity: 0 !important; } .skies { transform: scale(1.15); }`,
  setup: play(`
    await ready();
    __in("word = points = () => {}");
    __in("newGame(true); fit()");
    Object.assign(document.body.style, { transformOrigin: "614px 460px", transform: "translate(-94px, -60px) scale(1.2)" });
    const E = SunpaneEngine, el = document.querySelector("#cab");
    // fills lines when it can, and else keeps the pieces close together
    const pick = () => { const run = __in("run"); let best = null; run.hand.forEach((p, slot) => { if (!p) return; const sh = E.SHAPES[p.s]; for (let y = 0; y <= E.N - sh.h; y++) for (let x = 0; x <= E.N - sh.w; x++) { if (!E.fits(run.board, p.s, x, y)) continue; const got = E.wouldFill(run.board, p.s, x, y).length; let near = 0; for (let dy = -1; dy <= sh.h; dy++) for (let dx = -1; dx <= sh.w; dx++) { const cx = x + dx, cy = y + dy; if (cx < 0 || cy < 0 || cx >= E.N || cy >= E.N || run.board[cy * E.N + cx]) near++; } const score = got * 100 + near + sh.w * sh.h; if (!best || score > best.score) best = { slot, x, y, score, sh }; } }); return best; };
    for (let i = 0; i < 16; i++) { const m = pick(); if (m) __in("set(" + m.slot + "," + m.x + "," + m.y + ")"); await run(0.2); }
    await run(1.5);
    for (let i = 0; i < 7; i++) at(0.1 + i * 0.9, () => { const m = pick(); if (!m) return; const s = __in("slots")[m.slot], [bx, by, frame, cell] = __in("[bx, by, frame, cell]"); drag(el, [[s.hx, s.hy], [bx + frame + (m.x + m.sh.w / 2) * cell, by + frame + (m.y + m.sh.h / 2) * cell]], 0.02, 0.5); });`),
};

const merge2048 = {
  slug: "2048",
  length: 6,
  url: "/2048/index.html",
  inside: true,
  save: { "2048-v1": { best: 99999, top: 10, sound: false, look: "climb", run: { v: [512, 256, 128, 64, 4, 8, 16, 32, 2, 0, 4, 8, 0, 0, 0, 2], score: 9000, undos: 2, won: true, past: [] } } },
  ready: `window.Engine2048 && document.querySelector("#cells > *")`,
  css: `.stops, .side, .sheet, .climb .card { visibility: hidden !important; } .stops *, .side * { visibility: hidden !important; } .climb { transform-origin: 457px 405px; transform: translate(63px, -5px) scale(1.22); }`,
  setup: play(`
    await ready();
    const E = Engine2048;
    // looks a few slides ahead and keeps the big tiles in a corner
    const worth = (c) => { const v = c.map((t) => (t ? t.v : 0)), w = [15, 14, 13, 12, 8, 9, 10, 11, 7, 6, 5, 4, 0, 1, 2, 3]; return v.reduce((s, x, i) => s + x * 2 ** (w[i] / 2), 0) + v.filter((x) => !x).length * 900; };
    let id = 1e6;
    const best = (cells, deep) => { let top = [-1, -1]; for (const d of E.DIRS ? Object.keys(E.DIRS) : [0, 1, 2, 3]) { const r = E.move(cells, Array.isArray(E.DIRS) ? +d : d, () => id++); if (!r) continue; const s = deep ? best(r.cells, deep - 1)[0] : worth(r.cells); if (s > top[0]) top = [s, Array.isArray(E.DIRS) ? +d : d]; } return top[0] < 0 ? [worth(cells) * 0.5, -1] : top; };
    await run(0.5);
    for (let i = 0; i < 16; i++) at(0.1 + i * 0.36, () => { const d = best(__in("run").cells, 3)[1]; if (d !== -1) __in("step(" + JSON.stringify(d) + ")"); });`),
};

export const ACTION = [alienFarm, coilClash, crowdSurge, hedgerowRun, helixDrop, kettleCorps, knifeToss, lootLasso, marbleMosaic, sizzleSort, skyfin, snakeFill, sunpane, merge2048];
