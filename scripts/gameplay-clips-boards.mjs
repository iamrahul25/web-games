/** The clips of the board and card games (see gameplay-clips.mjs): bots in every chair, or a famous game played again. */

import { NO_TEXT, onTable, play, stage } from "./clip-kit.mjs";
import { act, deal, makeTable, options } from "../public/river-rats/js/engine.js";
import { category, seeded } from "../public/river-rats/js/cards.js";

/** The start window is closed: a game waits while one is open. */
const CLOSE = `document.querySelectorAll("dialog").forEach((d) => d.close());`;

/** Starts a game of the house style with bots in every chair and plays on for a while. */
const allBots = (seconds, more = "") => play(`
    await ready();
    ${CLOSE}
    __in("start()");
    __in("G.human?.fill(false)");
    ${more}
    await run(${seconds});`);

// Morphy at the opera, Paris 1858: the last moves.
const chess = {
  slug: "chess",
  length: 7,
  url: "/chess/index.html",
  inside: true,
  save: { "chess-v1": { last: 1, time: "free", theme: "walnut", sound: false, coords: false, dots: false, chat: false, color: "w", game: null } },
  ready: `window.Chess && document.querySelector("#pieces > *")`,
  css: onTable("#board", "radial-gradient(ellipse at 50% 40%, #5b4636, #1c130d 85%)", { more: ".badges, .coords, .promo, .bubble { display: none !important; }" }),
  setup: play(`
    __in("start(0, 'w', 'free')");
    __in("botMoves = () => {}");
    __in("finish = () => paint()");
    await ready();
    const moves = "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#".split(" ");
    const go = (san) => { const m = Chess.legal().find((x) => Chess.san(x) === san); if (m) __in("play(" + m + ")"); };
    moves.slice(0, 23).forEach(go);
    await run(1.5);
    moves.slice(23).forEach((san, i) => at(0.3 + i * 0.6, () => go(san)));`),
};

const ludo = {
  slug: "ludo",
  length: 6.6,
  speed: 2,
  url: "/ludo/index.html",
  inside: true,
  save: { "ludo-v1": { people: 1, bots: 3, last: 3, fast: true, sound: false } },
  ready: `document.querySelector("#tokens")`,
  css: onTable("#board", "radial-gradient(ellipse at 50% 40%, #35507e, #101b33 85%)", { more: ".pops, .ranks { display: none !important; }" }),
  setup: allBots(120),
};

const dotsAndBoxes = {
  slug: "dots-and-boxes",
  length: 6.6,
  url: "/dots-and-boxes/index.html",
  inside: true,
  save: { "dots-and-boxes-v1": { people: 1, bots: 1, size: "medium", level: "elite", fast: true, sound: false } },
  ready: `document.querySelector("#board")`,
  css: onTable("#board", "radial-gradient(ellipse at 50% 40%, #ffe1ea, #e9a3ba 90%)"),
  setup: allBots(24),
};

const snakesAndLadders = {
  slug: "snakes-and-ladders",
  length: 6.6,
  speed: 2,
  url: "/snakes-and-ladders/index.html",
  inside: true,
  save: { "snakes-and-ladders-v1": { board: 1, people: 1, bots: 3, fast: true, sound: false } },
  ready: `document.querySelector("#cells > *")`,
  css: onTable("#board", "radial-gradient(ellipse at 50% 40%, #2f6f4d, #0d2a1c 88%)", { more: "#board text { display: none !important; } .pops { display: none !important; }" }),
  setup: play(`await ready(); ${CLOSE} __in("start()"); __in("G.players.forEach((p) => { p.bot = true; })"); __in("life++; run()"); await run(30);`),
};

const deedhaven = {
  slug: "deedhaven",
  length: 6.6,
  speed: 2,
  url: "/deedhaven/index.html",
  inside: true,
  save: { "deedhaven-v1": { level: "elite", people: 1, bots: 3, length: "full", look: "lagoon", fast: true, sound: false } },
  ready: `document.querySelector("#tiles > *")`,
  css: onTable("#board", "radial-gradient(ellipse at 50% 40%, #1c6e74, #062a30 88%)", { size: 850, top: -44, more: "#board .nm, #board .pr, #hub .top, #hub .status, #hub .panel { visibility: hidden !important; } #board .nm *, #hub .panel *, #hub .status *, #hub .top * { visibility: hidden !important; }" }),
  setup: allBots(80, `__in("G.g.players.forEach((p) => { p.human = false; })");`),
};

const hopAndCrown = {
  slug: "hop-and-crown",
  length: 6.6,
  url: "/hop-and-crown/index.html",
  inside: true,
  ready: `window.CheckersEngine && document.querySelector("#board > *, .board > *")`,
  css: onTable("#board", "radial-gradient(ellipse at 50% 40%, #7d2745, #2a0b18 88%)", { more: "#board s { display: none !important; }" }),
  setup: play(`
    __in("newGame()");
    await ready();
    // a game in which both sides think, with the jumps it leads to
    const E = CheckersEngine;
    __in("next = () => { render(); }");
    __in("gen++; busy = false; toast = () => {}");
    const turn = async () => { const g = __in("g"); if (g.over) return; const r = E.chooseMove(g.b, g.side, "medium", { rules: __in("rules()"), skill: 0.5 }), i = g.moves.findIndex((x) => E.sameMove(x, r.move)); __in("doMove(g.moves[" + Math.max(0, i) + "], 0, gen)"); };
    setInterval(() => { if (!__in("busy")) turn(); }, 260);
    await run(11);`, 1500),
};

const craterDuel = {
  slug: "crater-duel",
  length: 6.6,
  speed: 1.4,
  url: "/crater-duel/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "crater-duel-v1": { mode: "bot", level: "elite", rounds: 5, wind: "light", land: "rolling", sound: false, fast: true, tipped: true } },
  ready: `window.CraterDuel`,
  css: `dialog, .card, .wind, .panel, .banner, .status { display: none !important; } #field { position: fixed !important; inset: auto !important; left: -190px !important; top: 0 !important; width: 1422px !important; height: 800px !important; max-width: none !important; max-height: none !important; border: 0 !important; border-radius: 0 !important; margin: 0 !important; }`,
  setup: play(`await ready(); ${CLOSE} __in("startMatch()"); __in("M.human = [false, false]; for (const [t, x] of [[world.tanks[0], 215], [world.tanks[1], 745]]) { t.x = x; t.y = world.top[x]; } startTurn(0, true)"); await run(2);`),
};

const oakAndIvory = {
  slug: "oak-and-ivory",
  length: 6.6,
  url: "/oak-and-ivory/index.html",
  inside: true,
  early: NO_TEXT,
  save: { "oak-and-ivory-v1": { set: { sound: false, hints: false, auto: true, nums: false }, mode: "bot", level: "hard", matchTo: 3 } },
  ready: `window.__oi`,
  css: `#modal, #toast, #rollBtn, #pTop, #pBot { display: none !important; } #boardWrap { position: fixed !important; inset: auto !important; left: -20px !important; top: -10px !important; width: 1080px !important; height: 820px !important; }`,
  setup: play(`
    await ready();
    __in("closeModal(); dispatchEvent(new Event('resize'))");
    __in("S.set.auto = true");
    await run(1);
    setInterval(() => { const g = __in("game"), busy = __in("busy"); if (busy) return; if (g.phase === "opening") __in("openingRoll()"); else if (g.phase === "roll") __in("(async () => { busy = true; const d = E.roll(); await animateDice(game.side, d); busy = false; startTurn(game.side, d); })()"); else if (g.phase === "move") __in("botTurn()"); }, 60);
    await run(30);`),
};

const lastCard = {
  slug: "last-card",
  length: 6.6,
  speed: 1.4,
  url: "/last-card/index.html",
  inside: true,
  save: { "last-card-v1": { players: 5, level: "hard", stack: true, swap: false, rotate: false, fast: true, sound: false, wins: 0, best: 0, played: 1, round: null } },
  ready: `window.LastCardEngine`,
  css: `${stage(0, 0, 1040, 830)} .cnt, .nm, .acts, .pops, .owed, .shout, #deckLabel { display: none !important; } .mat { border-radius: 0 !important; }`,
  setup: play(`
    await ready();
    document.querySelectorAll(".sheet").forEach((e) => { e.hidden = true; });
    __in("yourTurn = botTurn");
    __in("start()");
    await run(16);`),
};

const moonMarket = {
  slug: "moon-market",
  length: 6.6,
  speed: 1.5,
  url: "/moon-market/index.html",
  inside: true,
  save: { "moon-market-v1": { stars: {}, level: "elite", bots: 2, goal: 3, who: 0, fast: true, sound: false, skill: 1 } },
  ready: `window.MoonEngine && document.querySelector("#street > *")`,
  css: `.app { grid-template: minmax(0, 1fr) 250px / minmax(0, 1fr) !important; height: 800px !important; padding: 26px 20px 10px !important; } .mine { grid-template: minmax(0, 1fr) / minmax(0, 1fr) !important; } .shade, .caption, .rivals, .middle, .bar, .till, .panel, dialog, .fee, .slot small, svg text, .scene p, .scene .cap, .pops { display: none !important; }`,
  setup: play(`
    await ready();
    ${CLOSE}
    __in("drawPay = drawAnswer = drawDiscard = () => {}");
    __in("start()");
    let wait = 0;
    setInterval(() => { if (!__in("!!asking")) wait = 0; else if (wait++ > 5) { wait = 0; __in("choose(E.bot(G.g, skill()))"); } }, 60);
    await run(60);`),
};

// All in before the flop against two rivals: the player calls, five cards come, and the player's hand is the best.
function allIn() {
  const cast = ["otter", "frog", "duck", "turtle", "beaver"];
  for (let seed = 1; seed < 4000; seed++) {
    const g = makeTable({ who: ["you", ...cast], stack: 1500, sb: 25, bb: 50, button: seed % 6 }), rng = seeded(seed);
    deal(g, rng);
    while (!g.over && g.toAct !== 0) { const i = g.toAct, o = options(g); act(g, i === 1 || i === 4 ? (o.canRaise ? { type: "raise", to: o.maxTo } : { type: "call" }) : { type: "fold" }); }
    if (g.over) continue;
    const end = structuredClone(g);
    act(end, { type: "call" });
    const mine = end.result?.scores[0];
    if (end.over && end.result.pots.every((p) => p.winners.length === 1 && p.winners[0].i === 0) && category(mine) >= 6) return g;
  }
  throw new Error("river-rats: no such hand");
}
const riverRats = {
  slug: "river-rats",
  length: 6,
  fps: 12,
  url: "/river-rats/index.html#dev",
  get save() { return { "river-rats-v1": { set: { gfx: "high", speed: "normal", vol: 0, helper: false }, met: { otter: 1 }, session: { mode: "c", venue: "bait", level: "normal", skill: 0.25, t: allIn(), told: {} } } }; },
  ready: `window.dev`,
  css: `#home header, #home nav, #bar, #ctl, #idle, #help, #msg, #toast, #fps, #blinds { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    document.getElementById("resume").click();
    await run(1.5);
    at(0.2, () => dev.move({ type: "call" }));`),
  good: `dev.S.t.over`,
};

export const BOARDS = [riverRats, chess, ludo, dotsAndBoxes, snakesAndLadders, deedhaven, hopAndCrown, craterDuel, oakAndIvory, lastCard, moonMarket];
