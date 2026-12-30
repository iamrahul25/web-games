/**
 * The game moments that gen-gameplay-videos.mjs records by itself, for games without a recording by hand: only the game, with no names,
 * scores, buttons or any other text. The fields are those of record() in game-recorder.mjs.
 */

import { engine, NO_TEXT, play, stage } from "./clip-kit.mjs";
import { ACTION, fickleFloor } from "./gameplay-clips-action.mjs";
import { ARCADE } from "./gameplay-clips-arcade.mjs";
import { BOARDS } from "./gameplay-clips-boards.mjs";
import { PUZZLES } from "./gameplay-clips-puzzles.mjs";
import { WORDS } from "./gameplay-clips-words.mjs";


/** Holds a game still until setup lets it go, and gives all chairs to bots: a saved game needs a person, so they leave right after loading. */
const BOTS_ONLY = `{
  let wait = true;
  Object.defineProperty(document, "hidden", { get: () => wait });
  window.__go = () => { wait = false; };
  const parse = JSON.parse;
  JSON.parse = (...a) => { const r = parse(...a); if (r && r.game) queueMicrotask(() => { if (r.game.human) r.game.human.fill(false); else r.game.g.players.forEach((p) => { p.human = false; }); }); return r; };
}`;

const carrom = {
  slug: "carrom",
  length: 6.2,
  url: "/carrom/index.html",
  early: `${BOTS_ONLY}
    CanvasRenderingContext2D.prototype.fillText = CanvasRenderingContext2D.prototype.strokeText = () => {};`,
  save: {
    "carrom-v1": {
      sound: false, fast: false, seen: true, board: "birch", striker: "ivory",
      game: { g: engine("carrom").fresh({ seats: [0, 2] }, () => 0.3), human: [true, false, false, false], level: "elite", form: 0, spot: [null, null, null, null] },
    },
  },
  ready: `window.CarromEngine && document.querySelector(".seat")`,
  css: `.players, .status, .rail, .bar, #fx { visibility: hidden !important; }
    body { background: radial-gradient(ellipse at 50% 40%, #1d5552, #071d1e 75%) !important; }
    .app { position: fixed !important; display: block !important; left: 20px; top: -122px; width: 1000px; height: 1000px !important; padding: 0 !important; transform-origin: 50% 50%; transform: perspective(1700px) rotateX(38deg) scale(1.02); }
    .board { position: absolute !important; left: 0; top: 0; width: 1000px !important; height: 1000px !important; }`,
  // The break and the stroke after it. Of many ways to play each, the one that pockets the most in time.
  setup: `(async () => {
    const E = CarromEngine;
    E.plan = function* (g) {
      let best = null, most = -1;
      for (let i = 0; i < 6000; i++) {
        const shot = { x: E.X0 + Math.random() * (E.X1 - E.X0), a: (Math.random() - 0.5) * 1.6, p: 0.6 + Math.random() * 0.4 };
        shot.x = E.seatX(g, g.turn, shot.x);
        const r = E.shoot(E.copy(g), shot);
        if (r.out.foul || r.out.fell.includes(1) || !r.out.again) continue;
        const w = r.start;
        w.log = [];
        E.run(w);
        // only the far pockets are well in the picture
        const far = w.log.filter((e) => e.hole && e.hole[1] < 37 && e.i).length, score = far * 2 + r.out.gain - w.t * 0.5;
        if (w.t < 2.4 && far > 0 && score > most) { most = score; best = shot; }
      }
      return best ?? { x: 37, a: 0, p: 1 };
    };
    await document.fonts.ready;
    await __clip.nap(1200);
    await __clip.hold();
    __go();
    await __clip.nap(400);
    for (let i = 0; i < 55; i++) { __clip.step(1000 / 60); await __clip.nap(2); }
  })()`,
};

/** Repeatable random numbers. */
const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * A lively moment of a game of Business Tycoon: bots play game after game, and the stretch of turns with the most to see within `length`
 * seconds wins: dice, pieces on the move, and houses and hotels going up. The near side of the board is out of the picture, so nothing
 * should happen there. Returns the game as it stood and everything the bots did next, dice included.
 */
function tycoonMoment(length) {
  const E = engine("business-tycoon"), think = { roll: 0.42, buy: 0.45, end: 0.2 }, seen = (at) => at > 9;
  let best = null, most = -Infinity;
  for (let seed = 1; seed <= 1500; seed++) {
    const g = E.fresh({ humans: [false, false, false, false] }), past = [];
    E.setRandom(seeded(seed));
    for (let n = 0; n < 700 && g.phase !== "over"; n++) {
      const before = g.phase === "roll" && !g.dbl ? JSON.stringify(g) : null, phase = g.phase, a = E.bot(g, 2), ev = E.act(g, a);
      past.push({ before, a, phase, ev, dice: a.do === "roll" ? g.dice.slice() : null });
    }
    past.forEach(({ before, a }, i) => {
      if (!before || a.do !== "roll") return;
      const start = JSON.parse(before);
      if (start.players.some((p) => p.out || p.jail || p.rest)) return;
      let time = 0, score = 0, rolls = 0, builds = 0;
      E.DEEDS.forEach((at) => { if (seen(at)) score += Math.min(start.lv[at], 3) * 0.3 + (start.own[at] >= 0 ? 0.1 : 0) - (start.mort[at] ? 1.5 : 0); });
      for (const p of start.players) score += seen(p.pos) ? 0.7 : 0;
      for (let k = i; k < past.length && time < length; k++) {
        time += think[past[k].phase] ?? 99;
        for (const e of past[k].ev) {
          if (time > length) break;
          time += { dice: 0.95, move: 0.155 * Math.abs(e.steps ?? 0), land: 0.22, buy: 1.05, build: 0.62, pay: 1.05, gain: 0.65, turn: 0 }[e.t] ?? 99;
          if (e.t === "dice" && ++rolls < 3) score += 2;
          if (e.t === "move") score += seen(e.from) && e.from + e.steps < E.N ? 3 : -4;
          if (e.t === "build") score += !seen(e.at) ? -4 : ++builds > 4 ? 0 : e.lv === E.HOTEL ? 5 : 3.5;
          if (e.t === "pay" || e.t === "gain") score -= 2;
          if (e.t === "buy") score += seen(e.at) ? 2 : -3;
        }
      }
      if (time < 99 && score > most) { most = score; best = { g: start, acts: past.slice(i, i + 30).map((p) => p.a), dice: past.slice(i, i + 30).flatMap((p) => p.dice ?? []) }; }
    });
  }
  return best;
}

function tycoon() {
  const length = 7.2, { g, acts, dice } = tycoonMoment(length);
  g.players[0].human = true; // see BOTS_ONLY
  return {
    slug: "business-tycoon",
    length: 6.6, // up to the next throw, so the loop starts with one
    url: "/business-tycoon/index.html",
    save: { "business-tycoon-v1": { sound: false, fast: false, level: "hard", game: { g, colours: [0, 1, 2, 3], level: "hard", log: [] } } },
    early: BOTS_ONLY,
    ready: `window.TycoonEngine && document.querySelector(".piece")`,
    // The camera looks down at a slant. What stands on the board is drawn taller, so that it doesn't look squashed.
    css: `.players, .ledger, .bar, .fly, .top, .status, .panel, .pr, .lock { display: none !important; }
      .nm { font-size: 0 !important; } /* still there: the game puts the pieces below it */
      body { background: radial-gradient(ellipse at 50% 40%, #7a1747, #22030f 78%) !important; }
      .app { position: fixed !important; display: block !important; left: 20px; top: -122px; width: 1000px; height: 1000px !important; padding: 0 !important; --b: 1000px !important; --bw: 1000px !important; transform: perspective(1700px) rotateX(38deg) scale(1.02); }
      .rangoli { animation: none !important; } /* it turns so slowly that it only makes the file bigger */
      .tile { --pic: 8cqw !important; } .s1, .s3 { --pic: 6cqw !important; } .corner { --pic: 10cqw !important; }
      .piece { width: 9.5cqw !important; aspect-ratio: 1 / 1.25 !important; animation: none !important; }
      .tiles { z-index: 1; } .tile { overflow: visible !important; } .tile:has(.band svg) { z-index: 1; }
      .band svg { flex: none; width: 3cqw !important; height: 3cqw !important; margin: -0.35cqw; transform: scaleY(1.3); } .band .hotel { width: 6cqw !important; height: 4cqw !important; }
      .hub .dice { display: flex !important; margin: auto !important; --ds: 13cqw !important; gap: 5cqw !important; transform: scaleY(1.3); }`,
    setup: `(async () => {
      const E = TycoonEngine, acts = ${JSON.stringify(acts)}, dice = ${JSON.stringify(dice)}, act = E.act;
      E.bot = () => acts.shift();
      E.act = (g, a) => { if (a.do === "roll") E.setRandom(() => (dice.shift() - 0.5) / 6); return act(g, a); };
      await document.fonts.ready;
      await __clip.nap(1200);
      await __clip.hold();
      __go();
      await __clip.nap(400);
      for (let i = 0; i < 20; i++) { __clip.step(1000 / 60); await __clip.nap(2); }
    })()`,
  };
}

// The same wide strip of both pictures, one above the other, with most of the level's changes in it.
const doubleTake = {
  slug: "double-take",
  length: 6,
  url: "/double-take/index.html",
  save: { "double-take-v1": { unlocked: 40, last: 35, stars: {}, best: {}, sound: false } },
  ready: `window.__dt`,
  css: `${stage()} #fx { z-index: 5; } .gs-stage.pics { gap: 12px !important; flex-direction: column !important; background: #fff; }
    .pic { width: 1040px !important; height: 394px !important; border-radius: 0 !important; overflow: hidden !important; position: relative; } .pic svg { position: absolute !important; left: 0; top: -344px; width: 1040px !important; height: 780px !important; }`,
  setup: play(`
    document.getElementById("bPlay").click();
    await ready();
    await run(1);
    const b = document.getElementById("picB").getBoundingClientRect(), hits = __dt.diffs().map((d) => [b.left + d.x * 1.3, b.top + d.y * 1.3]).filter(([, y]) => y > 415 && y < 795);
    hits.sort((p, q) => p[0] - q[0]).slice(0, 5).forEach((p, i) => at(0.5 + i * 0.95, () => point(document.getElementById(i % 2 ? "picA" : "picB"), "pointerdown", p[0], p[1] - (i % 2 ? 406 : 0))));`),
};

// A wrong bug flies off, then the still one is found.
const stillBug = {
  slug: "still-bug",
  length: 4.4,
  fps: 12,
  url: "/still-bug/index.html",
  early: NO_TEXT,
  save: { "still-bug-v1": { unlocked: 30, last: 18, stars: {}, best: {}, sound: false } },
  ready: `window.__stillBug`,
  css: stage(0, -410, 1040, 1618),
  setup: play(`
    const view = document.getElementById("view"), $ = (id) => document.getElementById(id), px = (v) => v * 1040 / 360, py = (v) => v * 1040 / 360 - 410;
    await ready();
    let t;
    do { $("bAgain").onclick(); t = __stillBug.target(); } while (py(t.y) < 250 || py(t.y) > 600 || px(t.x) < 250 || px(t.x) > 790);
    $("bStart").onclick();
    await run(0.5);
    at(1.5, () => { const side = px(t.x) < 520 ? 1 : -1; for (let d = 180; d < 420 && !document.querySelector(".timer.bump"); d += 30) point(view, "pointerdown", px(t.x) + side * d, py(t.y) - 70); });
    at(3.2, () => point(view, "pointerdown", px(t.x), py(t.y)));`),
};

// The critters go into the crate one after another, up to the last one.
const critterCrate = {
  slug: "critter-crate",
  length: 7.4,
  url: "/critter-crate/index.html",
  early: NO_TEXT,
  save: { "critter-crate-v1": { unlocked: 45, last: 13, stars: {}, best: {}, sound: false } },
  ready: `window.__critter`,
  css: stage(0, -131, 1040, 997),
  setup: play(`
    await ready();
    await run(3);
    const view = document.getElementById("view"), pieces = CRITTER_LEVELS[__critter.level() - 1].pieces;
    pieces.forEach((p, i) => at(0.3 + i * 0.95, () => {
      const d = __critter.dbg(), [cx, cy] = p.c[0], from = d.ps[i], px = (x, y) => [d.ox + x * d.scale, d.oy + y * d.scale - 131];
      const a = px(from.x + (cx + 0.5) * from.s, from.y + (cy + 0.5) * from.s), b = px(d.bx + (p.s[0] + cx + 0.5) * d.cs, d.by + (p.s[1] + cy + 0.5) * d.cs);
      drag(view, [a, [(a[0] + b[0]) / 2 + 40, (a[1] + b[1]) / 2], b], 0, 0.65);
    }));`),
};

// The end of a level, up to the goal.
const tumbleBrick = {
  slug: "tumble-brick",
  length: 4.4,
  url: "/tumble-brick/index.html",
  save: { "tumble-brick-v1": { unlocked: 25, last: 9, stars: {}, best: {}, sound: false } },
  ready: `window.__tumble`,
  css: `${stage(-50, -50, 1140, 900)} body { background: radial-gradient(ellipse at 50% 45%, #fff4e6, #f9c9a3 85%) !important; }`,
  setup: play(`
    const level = TUMBLE_LEVELS[9], path = [...level.sol], go = () => { if (path.length && !__tumble.state.busy) __tumble.tryMove(path.shift()); };
    await ready();
    const skip = Math.max(0, path.length - 16);
    const every = setInterval(() => go(), 30);
    for (let i = 0; i < 3000 && level.sol.length - path.length < skip; i++) await run(1 / 60);`),
};

// The last pours of a level, with its tubes filling up one by one.
const waterSort = {
  slug: "water-sort",
  length: 6.5,
  url: "/water-sort/index.html",
  early: NO_TEXT,
  save: { "water-sort-v1": { unlocked: 60, last: 4, stars: {}, best: {}, sound: false } },
  ready: `window.__ws?.model`,
  css: `${stage(0, 0, 770, 593)} .gs-stage { transform: scale(1.351); transform-origin: 0 0; background: radial-gradient(ellipse at 50% 40%, #f4f8ff, #cfdcf2 90%) !important; }`,
  setup: play(`
    await ready();
    const path = WaterEngine.solve(__ws.model.t, 4).path, left = 6;
    const pour = () => { if (!path.length || __ws.anims.length) return; const [a, b] = path.shift(); __ws.tap(a); setTimeout(() => __ws.tap(b), 160); };
    await run(1.5);
    let wait = 0;
    setInterval(() => { if (__ws.anims.length) { wait = 0; return; } if (++wait === 3) pour(); if (wait > 25) wait = 0; }, 30);
    for (let i = 0; i < 9000 && path.length > left; i++) await run(1 / 60);`),
};

const buzzOff = {
  slug: "buzz-off",
  length: 6.5,
  url: "/buzz-off/index.html",
  early: NO_TEXT,
  save: { "buzz-off-v1": { unlocked: 40, last: 19, stars: {}, best: {}, sound: false } },
  ready: `window.__buzz`,
  css: stage(0, -766, 1040, 1733),
  setup: play(`
    await ready();
    await run(0.3);
    const view = document.getElementById("view"), r = view.getBoundingClientRect(), k = Math.min(r.width / 360, r.height / 600), ox = r.left + (r.width - 360 * k) / 2, oy = r.top + (r.height - 600 * k) / 2;
    drag(view, __buzz.sol().map(([x, y]) => [ox + x * k, oy + y * k]), 0.2, 1.5);`),
};

const pipeBloom = {
  slug: "pipe-bloom",
  length: 5.5,
  url: "/pipe-bloom/index.html",
  save: { "pipe-bloom-v1": { unlocked: 50, last: 5, stars: {}, best: {}, sound: false } },
  ready: `window.__pb?.L`,
  css: `${stage(0, 0, 832, 640)} .gs-stage { transform: scale(1.25); transform-origin: 0 0; }`,
  setup: play(`
    GS.stage = () => ({ w: 832, h: 640 });
    __pb.loadLevel(4);
    await ready();
    await run(0.5);
    __pb.solution().forEach((i, k) => at(0.2 + k * 0.21, () => __pb.tap(i)));`, 1500),
};

/** The board of a game that is part of the site, alone in the picture, seen at a slant like a real board. Returns the CSS for it. */
const board = (name, look) => `body * { visibility: hidden !important; animation: none; } svg[aria-label^="${name}"], svg[aria-label^="${name}"] * { visibility: visible !important; }
  html, body { background: ${look} !important; overflow: hidden !important; } nextjs-portal { display: none !important; }
  body :has(.clip-board) { display: contents !important; }
  .clip-board { position: fixed !important; left: 105px; top: -44px; width: 830px !important; height: 830px !important; z-index: 9999; transform: perspective(1700px) rotateX(34deg) !important; animation: none !important; filter: drop-shadow(0 30px 40px rgba(10, 10, 50, 0.35)); }`;
/** Puts that board in place. Touches count as if the board lay flat, 1000 by 1000. */
const flat = (name) => `
  const svg = document.querySelector('svg[aria-label^="${name}"]');
  svg.classList.add("clip-board");
  svg.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 1000);`;

const twofold = {
  slug: "twofold",
  length: 6,
  url: "/game/twofold/play",
  save: { "oolo.twofold.progress.v1": { stars: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [i + 1, 3])), best: {} } },
  ready: `document.querySelector('svg[aria-label^="Twofold board"]')`,
  css: board("Twofold board", "radial-gradient(ellipse at 50% 35%, #cfd8ff, #8b96e8 90%)"),
  setup: play(`
    const path = [[21,20],[0,5],[20,15],[10,11],[22,17],[8,13],[1,2]];
    ${flat("Twofold board")}
    await ready();
    const c = (i) => [(i % 5) * 200 + 100, Math.floor(i / 5) * 200 + 100];
    path.forEach(([a, b], i) => drag(svg, [c(a), c(b)], 0.3 + i * 0.75, 0.75 + i * 0.75));`, 1500),
};

// One long line through the whole level, drawn in a single go.
const trail = {
  slug: "trail",
  length: 6,
  url: "/game/trail/play",
  save: { "oolo.trail.progress.v1": { stars: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, 3])), best: {} } },
  ready: `document.querySelector('svg[aria-label^="Trail board"]')`,
  css: board("Trail board", "radial-gradient(ellipse at 50% 35%, #ffd9b8, #f0905a 95%)"),
  setup: play(`
    ${flat("Trail board")}
    await ready();
    const path = [36,29,22,15,8,9,10,11,12,5,6,13,20,19,18,17,16,23,24,25,26,27,34,41,48,47,46,45,38,39,40,33,32,31,30,37,44,43,42,35,28,21,14,7,0,1,2,3,4], c = (i) => [((i % 7) + 0.5) * 1000 / 7, (Math.floor(i / 7) + 0.5) * 1000 / 7];
    at(0.2, () => point(svg, "pointerdown", ...c(path[0])));
    path.slice(1).forEach((i, k) => at(0.2 + (k + 1) * 0.1, () => point(svg, "pointermove", ...c(i))));
    at(5.2, () => point(svg, "pointerup", ...c(path.at(-1))));`, 1500),
};

// Two bots. The camera is the game's own.
const rinkRush = {
  slug: "rink-rush",
  length: 6,
  url: "/rink-rush/index.html?rrdebug",
  early: NO_TEXT,
  save: { "rink-rush-v1": { unlocked: 25, stars: {}, last: 1, sound: false, shot: 0, wins: 3, played: 5, quick: { d: 3, t: 1 }, upright: true } },
  ready: `window.__rr`,
  css: `.hud, .corner, .banner, .toast, .screen, .sheet { display: none !important; } #stage { position: fixed !important; inset: auto !important; left: -40px !important; top: -60px !important; width: 1120px !important; height: 912px !important; }`,
  setup: play(`
    const $ = (id) => document.getElementById(id);
    $("bQuick").click(); await __clip.nap(300); $("bQuickGo").click();
    __rr.autoplay(0.99); __rr.autoplay(0.99);
    await ready();
    await run(7);`),
};

// Endless, high up: mostly perfect drops, now and then one that gets sliced.
const stackTower = {
  slug: "stack-tower",
  length: 6,
  url: "/stack-tower/index.html#qa",
  early: NO_TEXT,
  save: { "stack-tower-v1": { unlocked: 9, sound: false, vibe: false } },
  ready: `document.querySelector("#menuGems") && window.stackTowerQA`,
  css: `.hud, .pops, .toast, .hint, .screen, .sheet { display: none !important; } #view { transform: scale(1.35); transform-origin: 50% 62%; }`,
  setup: play(`
    await ready();
    document.getElementById("bEndless").click();
    let n = 0, was = null;
    setInterval(() => {
      const q = stackTowerQA();
      if (!q || q.mode !== "play" || !q.f || q.sliding || q.t < 0.3 || q.stretch < 0.95 || q.droneOn) return;
      if (was !== q.f) { was = q.f; n++; }
      const aim = n % 6 === 2 ? 0.4 : 0, land = q.u + (q.f.ice ? q.f.ice * q.dir : 0), off = q.f.axis === "d" ? land / Math.SQRT2 : land;
      if (Math.abs(off - aim) < 0.06) point(document.getElementById("view"), "pointerdown", 520, 400);
    }, 16);
    await run(34);`),
};

// Flash Grid: the tiles light up, then every one of them is found again.
const mindMeter = {
  slug: "mind-meter",
  length: 6.6,
  url: "/mind-meter/index.html",
  save: { "mind-meter-v1": { sound: false } },
  ready: `document.querySelector('[data-test="visual"]')`,
  css: `.phud, .status, #toast { display: none !important; } .play { padding: 0 !important; } .arena { border: 0 !important; border-radius: 0 !important; position: fixed !important; inset: 0 !important; }
    .vgrid { width: 730px !important; max-width: none !important; height: 730px !important; }`,
  setup: play(`
    await ready();
    document.documentElement.dataset.theme = "dark";
    document.querySelector('[data-test="visual"]').click();
    document.querySelector('[data-act="start"]').click();
    let done = null;
    const look = () => {
      const tiles = [...document.querySelectorAll(".vgrid .tile")], up = tiles.filter((t) => t.classList.contains("up")), grid = tiles[0]?.parentElement;
      if (!up.length || done === grid) return;
      done = grid;
      const gap = LEVEL >= 4 ? 0.3 : 0.05;
      up.forEach((t, i) => at(1.3 + LEVEL * 0.07 + i * gap, () => t.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }))));
      LEVEL++;
    };
    let LEVEL = 1;
    setInterval(look, 50);
    for (let i = 0; i < 3000 && LEVEL < 4; i++) await run(1 / 60);
    for (let i = 0; i < 3000 && document.querySelectorAll(".vgrid .tile").length !== 25; i++) await run(1 / 60);
    await run(0.3);`),
};

const gulpington = {
  slug: "gulpington",
  length: 3.6,
  fps: 12,
  url: "/gulpington/index.html#debug",
  early: NO_TEXT,
  ready: `window.GG && document.body.classList.contains("ready")`,
  canvas: "#cv",
  setup: play(`
    GG.S.skill = "easy";
    GG.play();
    GG.sim.auto = true;
    await ready();
    await run(52);`, 1500),
};

/** The moves that turn over the last hidden cards, then everything goes home by itself. Of many deals, the one with the liveliest end. */
function solitaire() {
  const E = engine("solitaire"), LEAD = 6;
  let best = null, most = -Infinity;
  for (let n = 1; n <= 60; n++) {
    const states = [E.deal(n * 7919, 1)], { path } = E.solve(states[0], 30000);
    if (!path) continue;
    for (const m of path) states.push(E.apply(states.at(-1), m));
    const open = states.findIndex((g) => g.down.every((d) => !d.length)), from = open - LEAD;
    if (from < 0) continue;
    const lead = path.slice(from, open), left = 52 - states[open].f.reduce((a, b) => a + b, 0), score = left * 0.4 + lead.reduce((t, m, i) => t + (m[0] === "d" ? -4 : m[0] === "f" ? -6 : E.reveals(states[from + i], m) ? 3 : 1), 0);
    if (score > most) { most = score; best = { seed: n * 7919, before: path.slice(0, from), lead }; }
  }
  return {
    slug: "solitaire",
    length: 7,
    url: "/solitaire/index.html",
    save: { "solitaire-v1": { opts: { k: 1, table: "baize", large: true, sound: false, auto: false }, game: { seed: best.seed, k: 1, daily: "", moves: best.before, ms: 60000, counted: true, replay: true } } },
    ready: `document.querySelector(".card")`,
    css: `.head, .tools, .finish, .notice, dialog, #party { display: none !important; } .stage { position: fixed !important; inset: 0 !important; width: 1040px !important; height: 800px !important; max-width: none !important; border-radius: 0 !important; margin: 0 !important; }`,
    setup: play(`
      const E = SolitaireEngine, stage = document.getElementById("stage"), lead = ${JSON.stringify(best.lead)}, before = ${JSON.stringify(best.before)}, look = getComputedStyle(stage);
      let g = E.deal(${best.seed}, 1);
      for (const m of before) g = E.apply(g, m);
      await ready();
      await run(0.3);
      const cw = parseFloat(look.getPropertyValue("--cw")), ch = parseFloat(look.getPropertyValue("--ch")), gap = cw * 0.16, x0 = (1040 - 7 * cw - 6 * gap) / 2, col = (i) => x0 + i * (cw + gap) + cw / 2;
      const box = (c) => document.querySelector('.card[data-c="' + c + '"]').getBoundingClientRect();
      let t = 0.3;
      for (const m of lead) {
        const s = g;
        g = E.apply(g, m);
        if (m[0] === "d") { at(t, () => point(stage, "pointerdown", col(0), 6 + ch / 2)); t += 0.45; continue; }
        at(t, () => {
          const a = box(E.carried(s, m)[0]), up = s.up[m[4]], to = m[3] === "f" ? [col(m[4] + 3), 6 + ch / 2] : [col(m[4]), up.length ? box(up.at(-1)).top + ch * 0.75 : 213 + ch / 2], from = [a.left + cw / 2, a.top + 22], end = [to[0], to[1] - ch / 2 + 22];
          const el = document.querySelector('.card[data-c="' + E.carried(s, m)[0] + '"]');
          drag(el, [from, end], 0, 0.42);
        });
        t += 0.6;
      }
      at(t + 0.2, () => document.getElementById("bFinish").click());`),
  };
}

// A small bot plays: for each piece the place that leaves the tidiest stack.
const dockfall = {
  slug: "dockfall",
  length: 6,
  url: "/dockfall/index.html#test",
  early: NO_TEXT,
  save: { "dockfall-v1": { v: 1 } },
  ready: `window.DF`,
  css: `#left, #right, #bPause, #pops, #sign, #count, #menu, .sheet { display: none !important; }`,
  setup: play(`
    const E = Engine, { W, H } = E;
    const best = (g) => {
      let top = null, most = -Infinity;
      for (let r = 0; r < 4; r++) for (let x = -2; x < W; x++) {
        const t = g.p.t; if (!g.fits(t, r, x, g.p.y)) continue;
        let y = g.p.y; while (g.fits(t, r, x, y + 1)) y++;
        const b = g.b.map((row) => row.map(Boolean)); for (const c of E.SHAPES[t][r]) if (b[y + c.y]) b[y + c.y][x + c.x] = true;
        const kept = b.filter((row) => !row.every(Boolean)), n = H - kept.length; while (kept.length < H) kept.unshift(Array(W).fill(false));
        let holes = 0, high = 0, bumps = 0, was = null;
        for (let cx = 0; cx < W; cx++) { let h = 0; for (let cy = 0; cy < H; cy++) if (kept[cy][cx]) h ||= H - cy; else if (h) holes++; high += h; if (was !== null) bumps += Math.abs(h - was); was = h; }
        const score = n * 0.76 - high * 0.51 - holes * 0.9 - bumps * 0.18; if (score > most) { most = score; top = { r, x }; }
      }
      return top;
    };
    DF.start("endless");
    await ready();
    let plan = null, piece = null;
    const bot = () => { const g = DF.game; if (DF.state !== "play" || !g.p) return; if (g.p !== piece) { piece = g.p; plan = best(g); return; } if (g.p.r !== plan.r) return void g.rotate((plan.r - g.p.r + 4) % 4 === 3 ? -1 : 1); if (g.p.x !== plan.x) return void (g.move(Math.sign(plan.x - g.p.x)) || g.hardDrop()); g.hardDrop(); };
    setInterval(bot, 75);
    await run(21);`),
};

// Layers of sand with a saffron band that stops short of the right wall. A long saffron block drops into the gap, crumbles and closes it,
// the band flashes and is swept, and the next blocks keep coming and pour. The glass is shown large, around the top of the sand.
const dunefall = {
  slug: "dunefall",
  length: 6,
  url: "/dunefall/index.html#test",
  early: NO_TEXT,
  save: { "dunefall-v1": { v: 1, muted: true } },
  ready: `window.DN`,
  css: `#hud, #side, #pad, #toast, .sheet { display: none !important; } #stage { position: fixed !important; left: 0 !important; right: 0 !important; top: -400px; height: 1500px !important; }`,
  setup: play(`
    DN.start();
    await ready();
    const g = DN.game, { W, H, G, N, SHAPES } = DN.Engine;
    // packed wavy layers of clay, jade and lapis, each broken by a wedge of another color so none reaches both walls, and on top a
    // saffron band from the left wall that leaves a gap one long block wide
    const S = 100, pal = [1, 3, 4];
    for (let x = 0; x < W; x++) for (let y = S; y < H; y++) {
      let k = 0; while (k < 8 && y >= S + (k + 1) * 9 + Math.round(3 * Math.sin(x / 9 + k * 1.3))) k++;
      let c = pal[k % 3];
      const wx = (17 + k * 29) % 64 + 8, top = S + k * 9 + Math.round(3 * Math.sin(wx / 9 + k * 1.3));
      if (Math.abs(x - wx) < 7 - (y - top) * 0.4) c = pal[(k + 2) % 3];
      const i = y * W + x; g.grid[i] = c; g.tone[i] = 3 + Math.floor(Math.random() * 10);
    }
    for (let x = 0; x < 48; x++) for (let y = S - 8; y < S; y++) { const i = y * W + x; g.grid[i] = 2; g.tone[i] = 4 + Math.floor(Math.random() * 9); }
    g.sandActive = g.dirty = true; g.spawnT = 99;
    await run(1);
    // the camera: the top of the sand a little below the middle of the picture
    const well = document.getElementById("well"), stage = document.getElementById("stage"), box = well.getBoundingClientRect();
    stage.style.setProperty("top", (stage.getBoundingClientRect().top + 520 - (box.top + (g.top() * box.height) / H)) + "px", "important");
    g.clears = 0; g.score = 0;
    // the next block is a long saffron one
    Object.assign(g.next, { k: "I", m: SHAPES.I.map((r) => r.slice()), c: 2 });
    g.spawnT = 0.5;
    let piece = null, plan = null;
    const choose = (p) => {
      if (p.k === "I" && p.c === 2 && !g.clears) return { x: 48, r: 0 };
      let best = null;
      for (let r = 0; r < 4; r++) {
        for (let x = -16; x < W; x += 4) {
          if (!g.fits(p.m, x, p.y)) continue;
          let y = p.y; while (g.fits(p.m, x, y + 1)) y++;
          let same = 0;
          g.eachGrain(p.m, x, y, (i) => { for (const j of [i + W, i - 1, i + 1]) if (j >= 0 && j < N && g.grid[j] === p.c) same++; });
          const s = y + same * 0.03;
          if (!best || s > best.s) best = { s, x, r };
        }
        g.rotate(1);
      }
      return best;
    };
    const bot = () => {
      if (DN.state !== "play" || !g.piece || g.busy()) return;
      const p = g.piece;
      if (p !== piece) { piece = p; plan = choose(p); return; }
      if (plan.r > 0) { plan.r--; g.rotate(1); return; }
      if (p.x !== plan.x) { for (let k = 0; k < 2 && p.x !== plan.x; k++) if (!g.shift(Math.sign(plan.x - p.x))) { plan.x = p.x; break; } }
      p.fy += 3.2;                                // lowered faster, so the clip shows more than one block
    };
    setInterval(bot, 40);
    await run(0.4);`),
  good: `DN.state === "play" && DN.game.clears > 0`,
};

// Jelly in the jar, seen from close by. A long orange piece slams down and stretches its color from wall to wall: the mass lights up
// and bursts, what lay on top falls, and the bot plays on.
const jellyStack = {
  slug: "jelly-stack",
  length: 4.4,
  url: "/jelly-stack/index.html",
  early: `${NO_TEXT} Object.defineProperty(window, "innerHeight", { get: () => 1480 });`,
  save: { "jelly-stack-v1": { sound: false, music: false } },
  ready: `typeof frame === "function" && document.body.classList.contains("title")`,
  css: `.side, #over, #end { display: none !important; } #stage, #fx, main { position: fixed !important; inset: auto !important; left: 0 !important; top: -600px !important; width: 1040px !important; height: 1480px !important; } #fx { top: 0 !important; } main { grid-template-columns: auto !important; }`,
  setup: play(`
    start();
    await ready();
    // an empty jar, and the jelly worked out equally finely on every computer: the clip comes out the same every time
    reset(); cost = 0; spawnT = 99;
    // the page is moved up to show the bottom of the jar, and its shadow with it
    OY += 600; drawStage(); OY -= 600;
    // shape, color, middle: from the floor up
    for (const [t, c, x] of [[2, 2, 1.5], [5, 3, 4.5], [1, 0, 8], [0, 1, 2], [0, 1, 5], [2, 2, 2]]) {
      const b = spawnPiece(t, c, x, 6);
      addBody(b);
      spawnT = 99;
      await run(0.75);
    }
    queue = [[0, 1], [0, 2], [3, 3], [6, 0], [2, 2], [0, 3], [1, 0], [4, 1], [5, 2], [0, 0]];
    spawn(); A.left = 5; A.cx = 7;
    await run(0.45);
    at(0.35, () => hard());
    let seen = A, wait = 0;
    setInterval(() => { if (A && A !== seen && !charge) { seen = A; bot(); wait = 7; } else if (A && A === seen && wait && !--wait) hard(); }, 50);`),
  good: `mode === "play" && pops_ > 0`,
};

// A Lumo on its way across: it hops on whenever the next row is safe, and sideways when a garden is blocked.
const lumoLeap = {
  slug: "lumo-leap",
  length: 4,
  fps: 12,
  url: "/lumo-leap/index.html#test",
  save: { "lumo-leap-v1": { diff: "medium", world: "meadow", worlds: ["meadow"], seenHelp: true, best: {}, set: { music: 0, sfx: 0, buzz: false, gfx: "high", pad: false, zoom: 0.88, calm: false } } },
  ready: `window.lumo && document.body.classList.contains("ready")`,
  canvas: "#view",
  setup: play(`
    const g = lumo.game;
    lumo.ui.go("play");
    await ready();
    const clear = (l, x, s1) => l.movers.every((m) => { for (let s = 0; s <= s1; s += 0.04) if (Math.abs(m.x + l.v * s - x) < m.len / 2 + 0.34) return false; return true; });
    const ok = (r, x, stay) => {
      const l = g.lanes.get(r);
      if (l.type === "garden") return Math.abs(x) <= 6 && !l.blocked.has(Math.round(x));
      if (l.type === "road") return clear(l, Math.round(x), 0.13 + stay);
      if (l.type === "rail") return l.train.st === "idle";
      return l.movers.some((m) => { const at = m.x + l.v * 0.13; return Math.abs(at - (l.v ? x : Math.round(x))) < m.len / 2 + 0.1 && Math.abs(at) < 5.5; });
    };
    // the way round what stands in a garden
    const way = (r, x) => {
      const seen = new Set([r + "," + x]), q = [[r, x, null]];
      while (q.length) {
        const [a, b, first] = q.shift();
        if (g.lanes.get(a + 1).type !== "garden" && (a > r || first)) return first;
        for (const [dx, dr] of [[0, 1], [b > 0 ? -1 : 1, 0], [b > 0 ? 1 : -1, 0]]) { const k = a + dr + "," + (b + dx); if (!seen.has(k) && g.lanes.get(a + dr).type === "garden" && ok(a + dr, b + dx, 0)) { seen.add(k); q.push([a + dr, b + dx, first || [dx, dr]]); } }
      }
      return null;
    };
    let rest = 0;
    setInterval(() => {
      if (g.p.hop || g.state !== "play" || (rest -= 0.05) > 0) return;
      const { row, x } = g.p, type = g.lanes.get(row).type;
      const m = ok(row + 1, x, 0.32) ? [0, 1] : type === "garden" ? way(row, Math.round(x)) : type === "road" && (!ok(row, x, 0.3) || !ok(row + 1, x, 0)) ? [[1, 0], [-1, 0], [0, -1]].find(([a, b]) => ok(row + b, x + a, 0.3) && (b || ok(row + 1, x + a, 0) || !ok(row, x, 0.3))) : null;
      if (m) { g.move(...m); rest = 0.16; }
    }, 50);
    await run(4);`),
  good: `lumo.game.state === "play" && lumo.game.score > 10`,
};

// Team deathmatch through a bot's eyes, right where it wins a fight against four.
const fuseline = {
  slug: "fuseline",
  length: 4,
  fps: 12,
  url: "/fuseline/index.html?demo&auto=tdm&level=hard&seed=68&q=high",
  save: { "fuseline-v1": { settings: { blood: false, shake: false } } },
  ready: `window.fuseline?.state === "play"`,
  canvas: "#gl",
  setup: play(`
    await ready();
    const g = fuseline.game;
    while (g.time < 9.7) g.tick(1 / 60);
    g.events = [];
    await run(0.4);`),
  good: `fuseline.game.human.alive && fuseline.game.human.k > 2`,
};

// Two bots in the ring.
const knuckleRiot = {
  slug: "knuckle-riot",
  length: 4.2,
  fps: 12,
  url: "/knuckle-riot/index.html?test",
  early: NO_TEXT,
  ready: `window.KR?.test && KR.test.mode === "title"`,
  canvas: "#cv",
  setup: play(`
    const t = KR.test;
    t.M.kind = "watch"; t.M.picks = ["raze", "zari"];
    t.match();
    t.M.brains = [new KR.Brain(2, 5), new KR.Brain(2, 9)];
    await ready();
    await run(8);`, 1500),
};

// Out of the green hills, under the ringed planet, into the mushroom land.
const farwheel = {
  slug: "farwheel",
  length: 5,
  url: "/farwheel/index.html",
  ready: `window.FW?.Game?.mode === "title" && !FW.Game.busy`,
  canvas: "#cv",
  setup: play(`
    const G = FW.Game;
    for (const k of ["auto", "sound", "music"]) G.setting(k, false);
    G.setting("q", 3);
    await G.view.shaders();
    await G.play(true);
    await G.jump(-92, 985, 0.35);
    await ready();
    FW.auto = (car, world) => { car.fuel = 1; return { ...FW.pilot(car, world, 60), boost: false }; };
    const render = G.view.render.bind(G.view);
    G.view.render = (s) => { G.hour(0.69); render(s); };
    for (let i = 0; i < 1200 && !(G.car.p[0] > 60 && G.car.p[2] > 1110); i++) await run(1 / 60);`),
};

const bumperCup = {
  slug: "bumper-cup",
  length: 4.2,
  fps: 12,
  url: "/bumper-cup/index.html?debug",
  early: NO_TEXT,
  ready: `window.__bc && !document.getElementById("stage").classList.contains("loading")`,
  css: `#stage > :not(#cv):not(#gl) { display: none !important; }`,
  setup: play(`
    const car = (team, body, paint, trail, num) => ({ team, bot: 0.95, info: { body, paint, trail, boom: "confetti", name: "", num } });
    __bc.play({ kind: "quick", arena: "canyon", first: 9, cars: [car(0, __bc.S.pick.body, "tomato", "flame", "1"), car(1, "dodgem", "sky", "volt", "7")] });
    await ready();
    __bc.goVersus();
    await run(8);`),
};

// The game plays itself as a rival.
const patchlands = {
  slug: "patchlands",
  length: 4.2,
  fps: 12,
  good: `PL.me.alive`,
  url: "/patchlands/index.html#debug",
  early: NO_TEXT,
  ready: `window.PL && document.body.classList.contains("ready")`,
  canvas: "#view",
  setup: play(`PL.S.mode = 1; await ready(); PL.auto = 5; PL.play(); for (let i = 0; i < 90 && !(PL.me.alive && PL.pctOf(PL.me.id) > 9); i++) { if (!PL.me.alive) PL.play(); await run(2); }`, 1500),
};

// Enemy waters, close by: shell after shell hits, ships go down, then a salvo of artillery.
const broadside = {
  slug: "broadside",
  length: 6.6,
  url: "/broadside/index.html?debug",
  early: NO_TEXT,
  save: { "broadside-v1": { sound: false } },
  ready: `window.__bs && document.getElementById("go")`,
  css: `.topbar, .side-head, .fleet, .dock, .banner, .stamp, .toast, .modal { display: none !important; } body { background: #06283a !important; }
    .board-wrap { position: fixed !important; width: 1400px !important; height: 1400px !important; max-width: none !important; max-height: none !important; padding: 0 !important; margin: 0 !important; } #foeWrap { left: -150px; top: -275px; filter: brightness(1.45) saturate(1.15); } #ownWrap { left: -200px; top: 900px; }`,
  setup: play(`
    const $ = (id) => document.getElementById(id);
    $("go").click(); await __clip.nap(400); $("rnd").click(); await __clip.nap(200);
    await ready();
    const G = __bs.G, b = G.players[1].board, seen = ([x, y]) => x > 0 && x < 8 && y > 1 && y < 7;
    // a fleet with three ships and more in the picture
    let ships;
    for (let i = 0; i < 5000; i++) { b.randomize(); ships = b.ships.map((s) => b.shipCells(s)).filter((c) => c.every(seen)).sort((p, q) => q.length - p.length); if (ships.length > 3 && ships[0].length > 3) break; }
    $("ready").click();
    await run(2);
    G.bonus = true;
    const free = () => G.phase === "battle" && G.turn === 0 && !G.busy, empty = [];
    for (let y = 2; y < 7; y++) for (let x = 1; x < 8; x++) if (b.occ[b.idx(x, y)] < 0 && (x * 7 + y * 3) % 6 === 0) empty.push([x, y]);
    const [big, second, ...small] = ships;
    let list = [empty[0], ...small[0], empty[1], second[0], empty[2]].filter(Boolean);
    setInterval(() => { if (!free()) return; while (list.length) { const [x, y] = list.shift(); if (x < 0) { G.players[0].charge = 100; __bs.toggleWeapon("artillery"); return __bs.fireAt(...big[Math.floor(big.length / 2)]); } if (b.canFire(x, y)) return __bs.fireAt(x, y); } }, 40);
    for (let i = 0; i < 6000 && !(free() && !list.length); i++) await run(1 / 60);
    list = [...second.slice(1), ...small[1], [-1, -1]];`),
};

// Sunset Coast: into the pack on nitro, and past it.
const fullSendRacing = {
  slug: "full-send-racing",
  length: 4.6,
  fps: 12,
  url: "/full-send-racing/index.html",
  save: { "full-send-racing-v1": { car: "falcon", cars: { falcon: { up: { engine: 3, turbo: 4, tyres: 5, nitro: 5 }, style: { paint: "#ff4b1f", accent: "#f3efe4", stripe: "twin" } } }, set: { sfx: 0, music: 0, gfx: "high", shake: false } } },
  ready: `window.__game?.mode === "menu"`,
  canvas: "#c",
  css: `#hud, #touch, #flash, #toast, #ui { display: none !important; }`,
  setup: play(`
    __game.start({ mode: "race", track: "coast", level: "medium", laps: 2 });
    const r = __game.race;
    r.autopilot(2.6);
    await ready();
    for (let i = 0; i < 1500 && !(r.t > 8 && Math.abs(r.tr.curv(r.p.s + 120)) < 0.002); i++) await run(1 / 60);
    // the pack right ahead, a little slower
    r.cars.filter((c) => c !== r.p).forEach((c, i) => { c.s = r.p.s + 13 + i * 11; c.x = [3.4, -3.2, 0.6, 4, -4, 1.5, -2][i]; c.v = r.p.v * 0.86; });
    r.p.nitro = 1;
    await run(0.1);`, 1500),
};

// Two strong bots at the old bench: a flick, a spin, and a pen on the floor.
const penFight = {
  slug: "pen-fight",
  length: 4.2,
  fps: 14,
  url: "/pen-fight/index.html?debug",
  early: NO_TEXT,
  save: { "pen-fight-v1": { looks: { nila: { pattern: "spiral" } }, patterns: ["plain", "name", "spiral"], set: { sound: false, vibrate: false, gfx: "high", guide: true } } },
  ready: `window.pf`,
  css: `.side, #hint, #bubble, #pop, #toast, dialog { visibility: hidden !important; }`,
  good: `pf.match.score[0] === window.__won || (pf.match.world.bodies[0].alive && !pf.match.world.bodies[1].alive)`,
  setup: play(`
    pf.startQuick("elite");
    const m = pf.match, me = m.cfg.players[0], foe = m.cfg.players[1];
    Object.assign(me, { human: false, skill: 1 }); foe.skill = 0.5;
    await ready();
    pf.stage.layout(1040, 800, { x: -10, y: 74, w: 1060, h: 652 }, "bench");
    window.addEventListener("resize", (e) => e.stopImmediatePropagation(), true);
    // from just before a flick that wins the round from a distance: the game's own physics tells which one does
    const P = await import("/pen-fight/js/physics.js"), sim = P.scratchWorld(), [a, b] = [0, 1];
    m.cfg.target = 99;
    for (let i = 0; i < 3000; i++) {
      __clip.step(1000 / 60);
      if (i % 20 === 0) await __clip.nap(1);
      if (m.state !== "windup" || m.turn !== 0 || m.t > 0.02) continue;
      const w = m.world.bodies;
      if (Math.hypot(w[a].x - w[b].x, w[a].y - w[b].y) < 150 || m.plan.power < 0.45) continue;
      P.copyWorld(sim, m.world); P.flick(sim.bodies[a], m.plan.dir, m.plan.power, m.plan.c); P.settle(sim, 480);
      if (sim.bodies[a].alive && !sim.bodies[b].alive) break;
    }
    window.__won = m.score[0] + 1;`),
};

const orbitalPinball = {
  slug: "orbital-pinball", url: "/orbital-pinball/index.html#test", length: 4, fps: 12,
  ready: "window.orbital",
  css: "main,header,#banner,#fx{display:none!important} #stage{width:1120px!important;top:-108px!important;bottom:-560px!important}",
  setup: play(`
    await ready();
    const g = orbital.game;
    g.charge = .10;
    g.launch();
    setInterval(() => {
      for (let i = 0; i < 2; i++) g.pressed[i] = g.balls.some(b => b.z > 16.4 && b.vz > 0 && (i ? b.x > 0 : b.x < 0));
    }, 17);
    await run(1.25);`),
  good: "orbital.game.hits > 1",
};

// Over the spikes for the three sky gems, then under the gate. The bot takes the best move for each obstacle, in time.
const roninRush = {
  slug: "ronin-rush",
  length: 4,
  fps: 12,
  url: "/ronin-rush/index.html#test",
  save: { "ronin-rush-v1": { bests: [0, 0, 9, 0, 0], mode: 2, sound: false } },
  ready: `window.ronin?.state === "menu" && document.fonts.status === "loaded"`,
  canvas: "#world",
  good: `ronin.state === "play" && ronin.run.gems === 3`,
  setup: play(`
    await ready();
    ronin.begin();
    const done = new Set(), first = ronin.run.objects[0].x, sky = [-0.6, -0.28, 0.11, 0.75];
    setInterval(() => {
      const r = ronin.run, eta = (o) => (o.x - r.x) / r.speed;
      if (sky.length && -(first - r.x) / r.speed >= sky[0]) { sky.shift(); r.action("jump"); }
      for (const o of r.objects.slice(2)) if (!done.has(o) && eta(o) < { jump: 0.38, slide: 0.35, dash: 0.26, double: 0.085 }[o.action]) { done.add(o); r.action(o.action === "double" ? "jump" : o.action); }
    }, 1000 / 120);
    await run(1.5);`),
};

/** slug -> the clip, made when it is needed. */
const FIXED = [...ARCADE, roninRush, orbitalPinball, ...PUZZLES, ...BOARDS, ...ACTION, ...WORDS, carrom, doubleTake, stillBug, critterCrate, tumbleBrick, waterSort, buzzOff, pipeBloom, twofold, trail, rinkRush, stackTower, mindMeter, gulpington, dockfall, dunefall, jellyStack, lumoLeap, fuseline, fullSendRacing, penFight, knuckleRiot, farwheel, bumperCup, patchlands, broadside];
export const CLIPS = { ...Object.fromEntries(FIXED.map((c) => [c.slug, () => c])), "business-tycoon": tycoon, solitaire, "fickle-floor": fickleFloor };
