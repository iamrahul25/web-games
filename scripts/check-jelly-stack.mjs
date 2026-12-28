// Checks Jelly Stack without a browser: the jelly holds together and stays in the jar, one color from wall to wall bursts and
// scores, the run ends when the jar is full, the save survives rubbish and two tabs, and the end screen puts the player in the right
// place on the leaderboard. Then the bot of the title screen plays whole runs.
//   npm run check:jelly-stack
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { placeOnBoard } from "../src/lib/player/place-on-board.ts";

const read = (f) => readFileSync(new URL(`../public/jelly-stack/${f}`, import.meta.url), "utf8");
const plain = (v) => JSON.parse(JSON.stringify(v));

/** The game with a page that does nothing: `run(code)` runs among its variables, `told` is what it told the site. */
function open(save = {}, seed = 1) {
  const told = [], disk = { ...save }, els = {};
  const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, firstChild: { style: {} }, setAttribute() {}, addEventListener() {}, blur() {}, append() {}, replaceChildren() {}, hidden: false });
  let luck = seed;
  const math = Object.create(Math, { random: { value: () => { luck = (luck + 0x6d2b79f5) | 0; let t = Math.imul(luck ^ (luck >>> 15), 1 | luck); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } } });
  const page = {
    Math: math, performance: { now: () => 1e6 }, console, navigator: {}, matchMedia: () => ({ matches: false }), addEventListener() {}, requestAnimationFrame() {},
    document: { body: el(), fonts: null, addEventListener() {}, createElement: el },
    localStorage: { getItem: (k) => disk[k] ?? null, setItem: (k, v) => { disk[k] = String(v); } },
    $: (id) => (els[id] ??= el()),
    GS: Object.fromEntries(["level", "score", "best", "board", "openBoard"].map((k) => [k, (v) => told.push([k, v])])),
    Snd: new Proxy({}, { get: () => () => {} }), COL: ["r", "o", "b", "g"], THEMES: [1, 2, 3, 4, 5, 6], themeN: 0, U: 0, DPR: 1, drawStage() {}, resize() {}, mini() {}, paint() {}, faces() {},
  };
  // As one function, not as a page's scripts: the jelly is worked out many times faster.
  const code = ["physics.js", "end.js", "game.js"].map(read).join("\n");
  const run = new Function(...Object.keys(page), `${code}\n;var wait = 0;return (c) => eval(c);`)(...Object.values(page));
  return { told, disk, run };
}

/** Lets the bot play until the run ends or `secs` of the game are over. */
const PLAY = (secs) => `(() => { let seen = null; for (let t = 0; t < ${secs} * 60 && mode === "play"; t++) { step(1 / 60); if (mode === "play" && A && A !== seen) { seen = A; bot(); wait = 24; } else if (mode === "play" && A && --wait === 0) hard(); } })()`;

// one color from wall to wall: it bursts, scores and charges the shake
{
  const { run } = open();
  run(`start(); A = null; spawnT = 99;
    for (const [t, x] of [[0, 2], [0, 6]]) addBody(spawnPiece(t, 1, x, 16)); addBody(spawnPiece(1, 1, 8, 16)); addBody(spawnPiece(1, 2, 3, 12));`);
  run(`for (let t = 0; t < 60 * 4; t++) { spawnT = 99; step(1 / 60); }`);
  assert.equal(run("pops_"), 1, "the orange band burst once");
  assert.deepEqual(plain(run("bodies.map((b) => b.color)")), [2], "only the blue piece is left");
  assert(run("score") >= 90, "three pieces, 30 points each");
  assert(run("juice") >= 0.3 && run("topCombo") === 1);
}

// two colors that reach the walls together, but not one alone: nothing bursts
{
  const { run } = open();
  run(`start(); A = null; addBody(spawnPiece(0, 0, 2, 16)); addBody(spawnPiece(0, 1, 6, 16)); addBody(spawnPiece(1, 0, 8, 16));
    for (let t = 0; t < 60 * 3; t++) { spawnT = 99; step(1 / 60); }`);
  assert.equal(run("pops_"), 0);
  assert.equal(run("bodies.length"), 3);
}

// a jar that stays full ends the run, once, and the site hears the score before it is asked for the board
{
  const { run, told, disk } = open({ "jelly-stack-v1": '{"best":5,"music":false}' });
  assert.equal(run("best"), 5); assert.equal(run("snd.m"), false);
  run(`start(); while (mode === "play" && time < 200) { step(1 / 60); if (A) hard(); }`);
  assert.equal(run("mode"), "over", "dropping everything in the middle fills the jar");
  const score = run("score");
  assert(Number.isInteger(score) && score > 5);
  assert.deepEqual(told.filter(([k]) => k === "score"), [["score", score]]);
  const order = told.map(([k]) => k);
  assert.deepEqual(order.filter((k) => k !== "best"), ["board", "level", "score", "board"], "a run starts, ends, and then the board is asked for");
  assert.deepEqual(JSON.parse(disk["jelly-stack-v1"]), { best: score, music: false });
  run("start()");
  assert.equal(run("mode + score"), "play0");
}

// the save: rubbish is ignored, a better score from another tab stays, and the account's best comes in
{
  for (const bad of ["", "null", "[1]", '{"best":"9","sound":3}', '{"best":-4}', "{"]) { const { run } = open({ "jelly-stack-v1": bad }); assert.equal(run("best"), 0, bad); assert.equal(run("snd.s"), true); }
  const { run, disk, told } = open({ "jelly-stack-v1": '{"best":100}' });
  disk["jelly-stack-v1"] = '{"best":900,"faces":true}';
  run("store.set('best',300)");
  assert.deepEqual(JSON.parse(disk["jelly-stack-v1"]), { best: 900, faces: true });
  run("start()");
  told.find(([k]) => k === "best")[1]({ best: 4000 });
  assert.equal(run("best"), 4000);
}

// the place on the leaderboard
{
  const player = (value, i) => ({ id: `p${i}`, rank: 0, name: `P${i}`, value, clears: 0, stars: 0, bestStreak: 0, you: false });
  const board = (values, you, total) => { const rows = values.map(player), all = you ? [...rows, { ...player(you.value, 99), name: "Me M.", you: true }].sort((a, b) => b.value - a.value) : rows; return { board: "game", rows: all, total: total ?? all.length, you: you ? { ...player(you.value, 99), name: "Me M.", rank: you.rank ?? 1, you: true } : null }; };
  const short = (b) => b.rows.map((r) => `${r.rank}${r.you ? "*" : ""}:${r.score}`).join(" ");
  // the new best is ahead of what the server knows: the player moves up, and is there once
  let b = placeOnBoard(board([90, 70, 50, 30], { value: 40 }), 75, false, 5);
  assert.equal(short(b), "1:90 2*:75 3:70 4:50 5:30"); assert.equal(b.you, null); assert.equal(b.total, 5);
  // the server knows a better score from another device
  assert.equal(short(placeOnBoard(board([90, 30], { value: 80 }), 10, false, 5)), "1:90 2*:80 3:30");
  // first time on the board; whoever had the score first stays in front, on the same place
  b = placeOnBoard(board([90, 70]), 70, false, 5);
  assert.equal(short(b), "1:90 2:70 2*:70"); assert.equal(b.total, 3);
  // below the rows that are shown
  b = placeOnBoard(board([90, 80, 70, 60]), 20, false, 3);
  assert.equal(short(b), "1:90 2:80 3:70"); assert.deepEqual(b.you, { rank: 5, score: 20 });
  // below everyone the server listed
  assert.equal(placeOnBoard(board([90, 80, 70], null, 400), 20, false, 2).you.rank, null);
  // a guest is not on the board, only told the place
  b = placeOnBoard(board([90, 70]), 80, true, 5);
  assert.equal(short(b), "1:90 2:70"); assert.deepEqual(b.you, { rank: 2, score: 80 }); assert.equal(b.total, 2);
  assert.deepEqual(placeOnBoard(board([]), 8, true, 5).you, { rank: 1, score: 8 });
  assert.equal(short(placeOnBoard(board([]), 8, false, 5)), "1*:8");
  assert.equal(placeOnBoard(board([90]), 0, false, 5).you, null);
}

// whole runs by the bot: nothing leaves the jar or turns into NaN, and it bursts jelly
const report = [];
let bursts = 0;
for (const seed of [3, 8]) {
  const { run } = open({}, seed);
  run("start()");
  for (let part = 0; part < 5 && run("mode") === "play"; part++) {
    run(PLAY(10));
    assert(run(`(() => { for (let i = 0; i < nN; i++) if (!(X[i] >= 0 && X[i] <= W && Y[i] <= H && Y[i] > -12)) return false; return true; })()`), `seed ${seed}: jelly left the jar`);
  }
  assert(Number.isSafeInteger(run("score")));
  bursts += run("pops_");
  assert.equal(run("level"), 1 + Math.floor(run("pops_") / 4));
  report.push(`${run("score").toLocaleString("en-US")} points in ${run("pops_")} bursts and ${run("pieces")} pieces`);
}
assert(bursts >= 3, `the bot bursts jelly (${bursts})`);
console.log(`Jelly Stack is fine. The bot: ${report.join("; ")}.`);
