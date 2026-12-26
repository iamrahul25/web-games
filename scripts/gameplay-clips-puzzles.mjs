/** The clips of the puzzle games (see gameplay-clips.mjs). __in() runs code among a game's own variables (see game-recorder.mjs). */

import { NO_TEXT, play, stage } from "./clip-kit.mjs";

const progress = (last) => ({ unlocked: 999, last, stars: {}, best: {}, sound: false, music: false, seen: {}, hints: 5 });

// Three balls in the gap, eating the wall from the inside.
const brickBreach = {
  slug: "brick-breach",
  length: 6,
  url: "/brick-breach/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "brick-breach-v1": progress(15) },
  ready: `window.__breach`,
  css: `${stage(0, -80, 1040, 1500)} body { background: #0c0e1a !important; }`,
  setup: play(`
    await ready();
    __breach.auto = true;
    __in("launch()");
    await run(0.5);
    for (let i = 0; i < 9; i++) __breach.shoot(200 + (i % 3 - 1) * 24, 200 + Math.floor(i / 3) * 24, 0.5 + i * 0.7);
    __breach.boost(3);
    await run(1.6);`),
};

// The knife goes round, cuts, and the slices come apart.
const fairSlice = {
  slug: "fair-slice",
  length: 5.6,
  url: "/fair-slice/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "fair-slice-v1": progress(9) },
  ready: `window.__fairSlice`,
  css: `${stage(0, -240, 1040, 1280)} #readySheet, #ready, .ready { display: none !important; } body { background: radial-gradient(ellipse at 50% 45%, #fff6e8, #f3cfa6 90%) !important; }`,
  setup: play(`
    await ready();
    if (__fairSlice.state() === "ready") __in("press()");
    __in("drawLabel = () => {}");
    await run(0.4);
    const n = __in("L.n"), all = __fairSlice.ideal();
    all.slice(0, n).forEach((v, i) => at(0.5 + (i * 3.4) / n, () => __fairSlice.cutAt(v)));`),
};

/** Taps every tile that is still wrong, from the top left to the bottom right. */
const turnAll = (from, to) => `
    await ready();
    const L = __in("L"), E = __in("E"), jobs = [];
    L.tiles.forEach((t, i) => {
      if (!t.base || t.kind === "pin" || (t.kind === "twin" && t.twin < i)) return;
      const n = t.kind === "dbl" ? E.turnsToSolve(t.base, t.rot, 2) : E.turnsToSolve(t.base, t.rot);
      if (n > 0 && n < 4) jobs.push({ i, n, d: (i % L.cols) + Math.floor(i / L.cols) });
    });
    const taps = jobs.sort((a, b) => a.d - b.d).flatMap(({ i, n }) => Array(n).fill(i)), extra = Math.max(0, taps.length - 34);
    for (const i of taps.slice(0, extra)) { __in("turn(" + i + ")"); }
    await run(0.6);
    taps.slice(extra).forEach((i, k) => at(${from} + ((${to} - ${from}) * k) / (taps.length - extra), () => __in("turn(" + i + ")")));`;

const glaze = {
  slug: "glaze",
  length: 6,
  url: "/glaze/index.html",
  inside: true,
  save: { "glaze-v1": { unlocked: 25, stars: {}, last: 11 } },
  ready: `document.querySelector(".tile")`,
  css: `${stage(0, 0, 832, 640)} .gs-stage { transform: scale(1.25); transform-origin: 0 0; } body { background: radial-gradient(ellipse at 50% 40%, #eaf0fb, #a9bde4 95%) !important; }`,
  setup: play(`GS.stage = () => ({ w: 832, h: 640 }); dispatchEvent(new Event("resize")); __in("fit()"); ${turnAll(0.2, 4.6)}`),
};

const lumenBoard = {
  slug: "lumen-board",
  length: 6,
  url: "/lumen-board/index.html",
  inside: true,
  save: { "lumen-board-v1": { unlocked: 20, stars: {}, last: 11 } },
  ready: `document.querySelector(".tile")`,
  css: `${stage(0, 0, 832, 640)} .gs-stage { transform: scale(1.25); transform-origin: 0 0; } .silk, .pcb > small, .pcb > span { visibility: hidden !important; } body { background: radial-gradient(ellipse at 50% 40%, #1f4f48, #071d1e 90%) !important; }`,
  setup: play(`GS.stage = () => ({ w: 832, h: 640 }); __in("fit()"); ${turnAll(0.2, 4.6)}`),
};

// The rails are drawn, then the trains go.
const loopLine = {
  slug: "loop-line",
  length: 7,
  url: "/loop-line/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "loop-line-v1": progress(7) },
  ready: `window.LOOP_LEVELS && document.querySelector("#view").width > 300`,
  css: `${stage(0, -70, 1040, 1010)} body { background: #cfeeee !important; } #view { box-shadow: none !important; border-radius: 0 !important; }`,
  setup: play(`
    await ready();
    const lv = __in("lv"), view = document.getElementById("view"), { BW, BH } = __in("E"), px = (p) => { const r = view.getBoundingClientRect(); return [r.left + (p[0] / BW) * r.width, r.top + (p[1] / BH) * r.height]; };
    const n = lv.sol.length, each = 2.4 / n;
    lv.sol.forEach((line, i) => drag(view, line.map(px), 0.2 + i * each, 0.2 + (i + 0.85) * each));
    at(2.8, () => __in("if (tracks.every(Boolean)) start(); else { raw = lv.sol.map((s) => s.slice()); tracks = raw.map((r) => E.track(r)); start(); }"));`),
};

// A mowing robot rolls from wall to wall until the lawn is done.
const mowbot = {
  slug: "mowbot",
  length: 6.4,
  url: "/mowbot/index.html",
  inside: true,
  save: { "mowbot-v1": progress(23) },
  ready: `window.__mb?.L`,
  css: `${stage(0, 0, 717, 552)} .gs-stage { transform: scale(1.45); transform-origin: 0 0; } body { background: #e9ae47 !important; }`,
  setup: play(`
    await ready();
    await run(0.5);
    const moves = __mb.L.solution.slice();
    setInterval(() => { if (__mb.phase !== "play" || __mb.anim || !moves.length) return; __mb.go(moves[0]); if (__mb.anim) moves.shift(); }, 30);
    const skip = Math.max(0, moves.length - 13);
    for (let i = 0; i < 2000 && moves.length > 13 && skip; i++) await run(1 / 60);`),
  good: `__mb.phase !== "dead"`,
};

const neonLink = {
  slug: "neon-link",
  length: 6.4,
  url: "/neon-link/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "neon-link-v1": progress(14) },
  ready: `window.NEON_LEVELS && document.querySelector("#board").width > 300`,
  css: `${stage(0, 0, 1040, 800)} body { background: radial-gradient(ellipse at 50% 50%, #16204a, #05081a 90%) !important; }`,
  setup: play(`
    await ready();
    await run(0.3);
    const lv = __in("lv"), board = document.getElementById("board"), r = board.getBoundingClientRect(), pad = __in("pad"), cs = __in("cs"), c = (i) => [r.left + pad + ((i % lv.w) + 0.5) * cs, r.top + pad + (Math.floor(i / lv.w) + 0.5) * cs];
    const total = lv.sol.reduce((t, l) => t + l.length + 2, 0); let t = 0.2;
    for (const line of lv.sol) { const len = (4.6 * (line.length + 2)) / total; drag(board, line.map(c), t, t + len * 0.82); t += len; }`),
};

// Pictures instead of unknowns: the answer is typed in and it is right.
const pictoSums = {
  slug: "picto-sums",
  length: 4.6,
  url: "/picto-sums/index.html",
  inside: true,
  save: { "picto-sums-v1": progress(5) },
  ready: `window.__picto`,
  css: `${stage(0, 0, 832, 640)} .gs-stage { transform: scale(1.25); transform-origin: 0 0; } #endSheet, .pad, #pad, button { display: none !important; }`,
  setup: play(`
    await ready();
    __in("load(levelId)");
    const a = String(__picto.answer());
    [...a].forEach((d, i) => at(1.9 + i * 0.5, () => __in("press(" + d + ")")));
    at(2 + a.length * 0.5, () => __in("check()"));`),
};

const snapfit = {
  slug: "snapfit",
  length: 5.4,
  url: "/snapfit/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "snapfit-v1": progress(13) },
  ready: `window.__sf?.L`,
  css: `${stage(0, -100, 1040, 980)} .tray, #tray { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    await run(0.4);
    const cv = document.getElementById("board"), sol = __sf.L.sol.slice(), n = Math.min(8, sol.length);
    const lead = sol.splice(0, sol.length - n);
    for (const mv of lead) { __sf.move(...mv); await run(0.9); }
    sol.forEach(([bi, r, c], i) => at(0.2 + (i * 5) / n, () => {
      const st = __sf.st, b = st.B[bi], k = b.cells[0], S = __in("S"), x = __in("BX") + (b.c + k[1] + 0.5) * S, y = __in("BY") + (b.r + k[0] + 0.5) * S - 100, way = __in("E").reach(__sf.G, st, bi);
      const straight = b.r === r || b.c === c ? [[x, y], [x + (c - b.c) * S, y + (r - b.r) * S]] : null;
      if (straight) drag(cv, straight, 0, 0.36); else __sf.move(bi, r, c);
    }));`),
};

// A tunnel past the flowers, and the water finds the sprout.
const sproutSplash = {
  slug: "sprout-splash",
  length: 7,
  url: "/sprout-splash/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "sprout-splash-v1": progress(1) },
  ready: `window.SPROUT_LEVELS && document.querySelector("#view").width > 300`,
  css: `${stage(0, -420, 1040, 1230)} body { background: #a9582f !important; }`,
  setup: play(`
    await ready();
    await run(0.5);
    const view = document.getElementById("view"), lv = __in("level"), K = __in("E.K"), W = __in("W"), H = __in("H"), px = ([x, y]) => { const r = view.getBoundingClientRect(); return [r.left + ((x + 0.5) * K / W) * r.width, r.top + ((y + 0.5) * K / H) * r.height]; };
    const rows = lv.map, pot = rows.findIndex((l) => /P/.test(l)), water = rows.findLastIndex((l) => /W/.test(l));
    const path = [[lv.stars[0][0], water - 1], ...lv.stars, [(rows[0].length - 1) / 2, rows.length - 4]];
    drag(view, path.map(px), 0, 2.6);`),
};

const stickerSlide = {
  slug: "sticker-slide",
  length: 6.4,
  url: "/sticker-slide/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "sticker-slide-v1": progress(11) },
  ready: `window.SLIDE_LEVELS && document.querySelector("#board .ss-frame, #board > *")`,
  css: `${stage()} .ss-slot { color: transparent !important; } .ss-tile.home::after { content: none !important; } #startCard, .start, #cheer, .num, .ss-num, .card, #hand, .hand { display: none !important; }`,
  setup: play(`
    await ready();
    GS.stage = () => ({ w: 1040, h: 800 });
    __in("layout()");
    __in("load(11)");
    __in("hideBanner(true)");
    await run(0.8);
    __in("phase = 'play'");
    const steps = __in("Array.from(E.route(G, pos, 60000) ?? [], (m) => [m[0], m[1]])"), skip = Math.max(0, steps.length - 13);
    for (const m of steps.slice(0, skip)) __in("apply([" + JSON.stringify(m) + "])");
    await run(0.6);
    steps.slice(skip).forEach((m, i, all) => at(0.2 + (i * 4.6) / all.length, () => __in("act([" + JSON.stringify(m) + "])")));`, 1500),
};

// The last pieces of the picture find their places.
const tileTales = {
  slug: "tile-tales",
  length: 6.6,
  url: "/tile-tales/index.html",
  inside: true,
  save: { "tile-tales-v1": progress(1) },
  ready: `window.__tt && document.querySelector("#board > *, .board > *")`,
  css: `${stage(0, -220, 1040, 1400)} body { background: #24406b !important; }`,
  setup: play(`
    await ready();
    GS.stage = () => ({ w: 1060, h: 1420 });
    __in("layout()");
    await run(1.5);
    // the same picture, with a few tiles swapped
    const C = __in("C"), N = __in("N"), swaps = [[5, 10], [6, 13], [9, 14], [4, 11], [7, 12]].filter((s) => s.every((i) => i < N));
    const b = Array.from({ length: N }, (_, i) => i);
    for (const [p, q] of swaps) [b[p], b[q]] = [b[q], b[p]];
    __in("board = " + JSON.stringify(b) + "; board.forEach((t, c) => { pos[t] = c; }); edgesBefore = edges(); renderAll(true)");
    await run(0.4);
    const el = __in("boardEl");
    let n = 0;
    const next = () => {
      const pos = __tt.pos, t = [...pos].findIndex((c, i) => c !== i);
      if (t < 0 || n++ > 12) return;
      const r = el.getBoundingClientRect(), tw = __in("tw") * (r.width / __in("BW")), th = __in("th") * (r.height / __in("BH")), spot = (c) => [r.left + ((c % C) + 0.5) * tw, r.top + (Math.floor(c / C) + 0.5) * th];
      drag(el, [spot(pos[t]), spot(t)], 0, 0.6);
    };
    for (let i = 0; i < 6; i++) at(0.2 + i * 1.02, next);`, 1500),
};

// The board tips, and the marble rolls past the holes.
const tiltwood = {
  slug: "tiltwood",
  length: 6.4,
  url: "/tiltwood/index.html",
  inside: true,
  save: { "tiltwood-v1": { ...progress(6), skin: "steel", mode: "stick", seenStick: true } },
  ready: `window.__tw?.L`,
  css: `${stage()} #startCard, #stick, #ghost, .stick { display: none !important; }`,
  setup: play(`
    await ready();
    __tw.start();
    __in("fit()");
    await run(0.2);
    __tw.autoplay(true, 3);
    await run(2.5);
    const V = __in("placeCamera"); `, 1500),
};

// The last pieces of a jigsaw go in, one after another.
const jigsaw = {
  slug: "jigsaw",
  length: 6.4,
  url: "/jigsaw/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "jigsaw-v1": { stars: {}, last: 1, size: 24, sound: false, faded: false, done: {}, open: {} } },
  ready: `document.querySelector("#load")?.hidden`,
  css: `${stage()} .zoom, .load, .word { display: none !important; }`,
  setup: play(`
    await ready();
    await run(2);
    const el = __in("stage");
    const put = (i, from, to) => {
      const g = () => __in("game"), home = () => [__in("sx((E.col(game, " + i + ") + 0.5) * game.cw)"), __in("sy((E.row(game, " + i + ") + 0.5) * game.ch)")];
      at(from, () => { const s = __in("traySpot(" + i + ")"), r = el.getBoundingClientRect(), [x, y] = home(); drag(el, [[r.left + s.x, r.top + s.y], [r.left + x, r.top + y]], 0, to - from); });
    };
    // everything but six pieces is in place
    const left = [8, 9, 14, 15, 10, 7], n = __in("game.n");
    for (let i = 0; i < n; i++) if (!left.includes(i)) __in("{ const g = E.take(game, " + i + ", 0, 0); g.dx = 0; g.dy = 0; release(g); }");
    __in("settle(true)");
    await run(1.5);
    left.forEach((i, k) => put(i, 0.2 + k * 0.92, 0.85 + k * 0.92));`, 1500),
};

// A sunny board of the first pack, line after line until every cell is covered.
const connectTheDots = {
  slug: "connect-the-dots",
  length: 5.6,
  url: "/connect-the-dots/index.html#dev",
  save: { "connect-the-dots-v1": { music: false, sfx: false, stars: { 29: 3 }, unlocked: 30 } },
  ready: `window.dots`,
  css: `header, .hud, .controls, #toast, #modal { display: none !important; } .screen { padding: 0 !important; } .stage { justify-content: center !important; }`,
  setup: play(`
    await ready();
    dots.goTo("play-none-030");
    await run(1.2);
    const { game, geom, level } = dots.play, board = document.getElementById("board"), c = (i) => { const r = board.getBoundingClientRect(), k = r.width / geom.width; return [r.left + (geom.pad + ((i % level.w) + 0.5) * geom.cell) * k, r.top + (geom.pad + (Math.floor(i / level.w) + 0.5) * geom.cell) * k]; };
    const total = level.paths.reduce((t, l) => t + l.length + 2, 0); let t = 0.15;
    window.FILLED = () => game.connected();
    for (const line of level.paths) { const len = (4.4 * (line.length + 2)) / total; drag(board, line.map(c), t, t + len * 0.8); t += len; }`),
  good: `FILLED() >= 7`,
};

// The answer to a late level: one push, and the whole board goes over until the bells ring.
const knockOn = {
  slug: "knock-on",
  length: 4.2,
  fps: 11,
  url: "/knock-on/index.html#dev",
  save: { "knock-on-v1": { sound: false, stars: {}, unlocked: 100 } },
  ready: `window.knockOn`,
  css: `.screen { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const K = knockOn;
    K.open(99);
    K.stage.pad = { top: 60, bottom: 60, left: 20, right: 20 }; K.stage.fit();
    K.answer();
    await run(1.2);
    at(0.25, () => K.push());`),
  good: `knockOn.state.wonShown`,
};

// The known way of a level with three jars: one pocket after another runs down past the sea urchins.
const trickle = {
  slug: "trickle",
  length: 5.4,
  fps: 12,
  url: "/trickle/index.html#dev",
  early: `${NO_TEXT} for (const [k, v] of [["innerWidth", 1040], ["innerHeight", 1700]]) Object.defineProperty(window, k, { get: () => v });`,
  save: { "trickle-v1": { set: { sound: false, ambience: false, buzz: false, gfx: "high", cap: 0 }, seen: Object.fromEntries("rule rock plank pearl pin gate bumper urchin dye portal twin fan belt tnt spin boulder coal slider limit".split(" ").map((k) => [k, 1])) } },
  ready: `window.trickle`,
  css: `#hud, #tools, #toast, #brush, #fps, #menu, #sheen { display: none !important; }
    #stage { display: block !important; padding: 0 !important; } #frame { position: absolute !important; left: 87px; top: -584px; width: 865px !important; height: 1384px !important; padding: 0 !important; border-radius: 0 !important; } #glass { width: 865px !important; height: 1384px !important; border-radius: 0 !important; }`,
  setup: play(`
    await ready();
    const T = trickle, board = document.getElementById("props");
    T.play(1, 8);
    await run(0.6);
    const px = (m) => { const r = board.getBoundingClientRect(), out = []; for (let i = 0; i < m.length; i += 2) out.push([r.left + m[i] / 400 * r.width, r.top + m[i + 1] / 640 * r.height]); return out; };
    const ways = T.LEVELS[57].moves.filter(Array.isArray);
    window.HOME = () => T.G.sim.home;
    ways.forEach((m, i) => drag(board, px(m), 0.1 + i * 1.15, 1 + i * 1.15));`),
  good: `HOME() >= 18`,
};

// A gobstopper meets a striped sweet: every sweet of that color turns striped, and most of the tray goes.
const pickAndMix = {
  slug: "pick-and-mix",
  length: 4.6,
  fps: 12,
  url: "/pick-and-mix/index.html#dev",
  save: { "pick-and-mix-v1": {
    sfx: 0, music: 0, buzz: false, calm: false, coins: 0, top: 1000, at: 1,
    seen: Object.fromEntries("start bug jam frost apple saucer lock thick jam2 choc ginger wheel portal honey bag fizz belt pot".split(" ").map((k) => [k, 1])),
    gave: Object.fromEntries("hammer tongs pin shake bug pre".split(" ").map((k) => [k, 1])),
  } },
  ready: `window.pm && document.body.dataset.ready`,
  css: `#hud, #tools, #tip, #say, #modal, #wipe { visibility: hidden !important; } #boardbox { position: fixed !important; inset: auto !important; left: 60px !important; top: -60px !important; width: 920px !important; height: 920px !important; margin: 0 !important; }`,
  setup: play(`
    await ready();
    pm.play(15);
    await run(4.5);
    const G = pm.G, a = 4 * 9 + 4, b = a + 1;
    window.START = G.score;
    G.spec[a] = 5; G.spec[b] = 1;
    await run(0.6);
    setTimeout(() => pm.board.k.swap(a, b), 500);`),
  good: `pm.G.score - START > 1000`,
};

// Three quick friends fill the last part of a picture together, from a table that is already well on its way.
const lastPiece = {
  slug: "last-piece",
  length: 6,
  fps: 12,
  url: "/last-piece/index.html#dev",
  save: { "last-piece-v1": { sound: false, taught: true } },
  ready: "window.lastPiece",
  canvas: "#table",
  css: "#people, #tools, #toast, #missing, #boxlid { display: none !important; }",
  setup: play(`
    await ready();
    lastPiece.begin({ pic: "viaduct", level: "medium", mode: "table", seats: [{ who: "juno", brain: "genius" }, { who: "rosa", brain: "genius" }, { who: "otis", brain: "genius" }], seed: 5 });
    await run(2.5);
    while (lastPiece.game.table.joins < 38) lastPiece.tick(1);
    for (const b of lastPiece.game.players) { b.boost = 1.6; b.boostLeft = 60; }
    await run(1);`),
  good: "lastPiece.game && lastPiece.game.table.joins >= 41",
};

export const PUZZLES = [lastPiece, pickAndMix, trickle, knockOn, connectTheDots, brickBreach, fairSlice, glaze, lumenBoard, loopLine, mowbot, neonLink, pictoSums, snapfit, sproutSplash, stickerSlide, tileTales, tiltwood, jigsaw];
