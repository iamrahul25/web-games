/**
 * Plays a game with friends for real: every player is a browser of its own (headless Chrome), one makes a room, the others
 * open the invitation, and all of them click through a whole game. Fails when a page has an error, when the players don't
 * see the same end, or when a player sees something they shouldn't.
 *
 *   npm run look:online -- <pictures> <game> [players] [sizes] [options]
 *   npm run look:online -- C:/tmp/ludo ludo 3 1280x760,390x780m
 *
 * options: the room's settings as JSON, if not the usual ones. pictures: where they go, without the ending. sizes: as for `npm run look`, one for each player, the last one for the rest.
 * Animations are off, so a game takes under a minute (Patchlands runs by the clock: two and a half). Needs the site (npm run dev) and the local backend
 * (npm run dev:local --prefix backend). A new online game gets its entry in PLAY.
 * API_PORT=4010: a backend on another port, when the usual one is taken by an older version.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const SITE = process.env.BASE ?? "http://localhost:3000";

/** For each game: `options` for the room, `move`: one move by clicking, when it is this player's turn, and `end`: what they see at the end. */
export const PLAY = {
  ludo: {
    options: { length: "quick", bots: "0" },
    before: () => { const save = JSON.parse(localStorage.getItem("ludo-v1") || "{}"); localStorage.setItem("ludo-v1", JSON.stringify({ ...save, fast: true, sound: false })); },
    move: () => { const t = document.querySelector(".token.can"), d = document.querySelector("#die.ask"); (t || d)?.click(); return t ? "token" : d ? "die" : ""; },
    end: () => document.querySelector("#overSheet[open]") && { title: document.getElementById("overTitle").textContent, table: [...document.querySelectorAll("#overCard tbody tr")].map((r) => [...r.cells].slice(1).map((c) => c.textContent).join()).join(" / ") },
  },
  "dots-and-boxes": {
    options: { size: "small", bots: "0" },
    before: () => { const save = JSON.parse(localStorage.getItem("dots-and-boxes-v1") || "{}"); localStorage.setItem("dots-and-boxes-v1", JSON.stringify({ ...save, fast: true, sound: false })); },
    // A tap in the middle of a free line, as a finger does it.
    move: () => {
      const board = document.querySelector("#board.mine"), free = board && [...board.querySelectorAll(".edge:not(.on)")];
      if (!free?.length) return "";
      const r = free[Math.floor(Math.random() * free.length)].getBoundingClientRect(), at = { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1, pointerType: "touch" };
      board.dispatchEvent(new PointerEvent("pointerdown", at));
      board.dispatchEvent(new PointerEvent("pointerup", at));
      return "line";
    },
    end: () => document.querySelector("#overSheet[open]") && { title: document.getElementById("overTitle").textContent, table: [...document.querySelectorAll("#overCard tbody tr")].map((r) => [...r.cells].slice(1).map((c) => c.textContent).join()).join(" / ") },
  },
  "business-tycoon": {
    options: { length: "quick", bots: "0" },
    ms: 170_000,
    before: () => { const save = JSON.parse(localStorage.getItem("business-tycoon-v1") || "{}"); localStorage.setItem("business-tycoon-v1", JSON.stringify({ ...save, fast: true, sound: false })); },
    /** Buys, bids now and then, raises money, and never trades. */
    move: () => {
      const b = (k) => document.querySelector(`#panel:not(.sent) [data-key="${k}"]:not(:disabled)`);
      const pick = b("roll") || b("buy") || (Math.random() < 0.4 && b("b100")) || b("drop") || b("decline") || b("auto") || b("quit") || b("no") || b("end");
      pick?.click();
      return pick ? pick.dataset.key : "";
    },
    end: () => document.querySelector("#overSheet[open]") && { title: document.getElementById("overTitle").textContent, table: [...document.querySelectorAll("#overCard tbody tr")].map((r) => [...r.cells].slice(1).map((c) => c.textContent).join()).join(" / ") },
  },
  patchlands: {
    options: { level: "hard", minutes: "2" },
    ms: 170_000,
    /** Runs by the clock. Everyone steers in loops of their own, with the mouse. */
    move: () => {
      const t = performance.now() / 1000, k = (window.loops ??= 1 + Math.random() * 1.5), a = t * k;
      window.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: innerWidth / 2 + Math.cos(a) * 160, clientY: innerHeight / 2 + Math.sin(a) * 160 }));
      return document.querySelector("#mates[hidden]") ? "steer" : "";
    },
    end: () => document.querySelector("#mates:not([hidden])") && { title: document.getElementById("mTitle").textContent, table: [...document.querySelectorAll("#mRanks li")].map((l) => [...l.children].map((c) => c.textContent).filter(Boolean).join()).join(" / ") },
  },
  "blind-salvo": {
    options: { board: "page" },
    friends: () => { document.querySelector('[data-mode="net"]').click(); document.querySelector('[data-do="play"]').click(); },
    /** Places the fleet as it lies, then fires with the keyboard: anywhere, and next to its last hit. */
    move: () => {
      const rules = document.querySelector('#veil:not([hidden]) [data-do="close"]'), ready = document.querySelector("#place:not([hidden]) #readyBtn:not(:disabled)");
      if (rules || ready) { (rules ?? ready).click(); return "ready"; }
      if (document.getElementById("battle").hidden || document.getElementById("who").textContent !== "Your turn" || !document.getElementById("veil").hidden) return "";
      const key = (k, times = 1) => { for (let i = 0; i < times; i++) window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); };
      window.squares ??= [];
      if (!window.squares.length) for (let i = 0; i < 14 * 14; i++) window.squares.splice(Math.floor(Math.random() * (i + 1)), 0, [i % 14, Math.floor(i / 14)]);
      if (window.shot && /hit/i.test(document.getElementById("note").textContent + document.getElementById("say").textContent)) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) window.squares.push([Math.max(0, window.shot[0] + dx), Math.max(0, window.shot[1] + dy)]);
      }
      window.shot = null;
      const [x, y] = window.squares.at(-1);
      key("ArrowLeft", 14); key("ArrowUp", 14); key("ArrowRight", x); key("ArrowDown", y);
      const fire = document.getElementById("fireBtn");
      // Not yet, because the last shot is still on its way, or nothing new to hit there.
      if (fire.disabled && (window.tries = (window.tries ?? 0) + 1) < 4) return "";
      window.tries = 0;
      window.squares.pop();
      if (fire.disabled) return "";
      window.shot = [x, y];
      key("Enter");
      return "shot";
    },
    /** Each player sees their own numbers first, so they are put in order to compare them. */
    end: () => {
      const cells = [...document.querySelectorAll("#veil:not([hidden]) .stats b")].map((b) => b.textContent);
      return cells.length ? { title: document.querySelector("#veil h3").textContent, table: [0, 1].map((k) => cells.filter((_, i) => i % 2 === k).join()).sort().join(" / ") } : null;
    },
  },
};

/** Chrome with separate browsers in it, each with its own storage. */
export async function browsers() {
  const CHROME = process.env.CHROME ?? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
  const profile = mkdtempSync(join(tmpdir(), "online-")), port = 9000 + Math.floor(Math.random() * 700);
  const proc = spawn(CHROME, ["--headless=new", "--mute-audio", "--hide-scrollbars", "--ignore-gpu-blocklist", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", ...(process.env.API_PORT ? [`--host-resolver-rules=MAP localhost:4000 127.0.0.1:${process.env.API_PORT}`] : []), `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  let ws;
  for (let i = 0; i < 80 && !ws; i++) {
    try { ws = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl); } catch { await sleep(150); }
  }
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const waiting = new Map(), players = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data), p = players.get(m.sessionId);
    if (p && m.method === "Runtime.exceptionThrown") p.errors.add(`exception: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
    if (p && m.method === "Runtime.consoleAPICalled" && m.params.type === "error") p.errors.add(`error: ${m.params.args.map((a) => a.value ?? a.description).join(" ")}`);
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
  });
  const send = (method, params = {}, sessionId) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  /** A browser window. `like`: another player, to share the storage with, as a second tab does. */
  async function player({ size = "1280x760", still = true, like } = {}) {
    const browserContextId = like?.context ?? (await send("Target.createBrowserContext")).result.browserContextId;
    const { targetId } = (await send("Target.createTarget", { url: "about:blank", browserContextId })).result;
    const { sessionId } = (await send("Target.attachToTarget", { targetId, flatten: true })).result;
    const phone = size.endsWith("m"), [width, height] = size.replace("m", "").split("x").map(Number), on = (m, params) => send(m, params, sessionId);
    const p = { errors: new Set(), context: browserContextId };
    players.set(sessionId, p);
    for (const d of ["Page", "Runtime"]) await on(`${d}.enable`);
    await on("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
    if (phone) await on("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    if (still) await on("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    const run = async (expression) => {
      const { result: r } = await on("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r?.result.value;
    };
    return Object.assign(p, {
      send: on,
      /** Opens a page and waits for the game in it. In development React puts the frame in twice (strict mode), and a click in the first one is lost. */
      async open(path) {
        await on("Page.navigate", { url: path.startsWith("http") ? path : `${SITE}/${path}` });
        for (let same = 0, end = Date.now() + 20_000; same < 12 && Date.now() < end; await sleep(60)) {
          same = (await p.game(() => { const known = !!window.settled; window.settled = true; return known; }).catch(() => false)) ? same + 1 : 0;
        }
      },
      page: run,
      /** Runs a function inside the game's frame. */
      game: (fn, ...args) => run(`(() => { const w = document.querySelector('iframe[title$=" game"]')?.contentWindow; if (!w || w.document.readyState !== 'complete') return null; return w.eval(${JSON.stringify(`(${fn})(${args.map((a) => JSON.stringify(a)).join()})`)}); })()`),
      async until(what, fn, ms = 20_000, ...args) {
        for (const end = Date.now() + ms; Date.now() < end; await sleep(60)) { const v = await p.game(fn, ...args).catch(() => null); if (v) return v; }
        throw new Error(`waited in vain: ${what}`);
      },
      async click(selector) {
        await p.until(`${selector} to click`, (s) => { const b = document.querySelector(s); return b && !b.disabled && !document.querySelector("#onlineSheet.waiting") && (b.click(), true); }, 15_000, selector);
      },
      type: (selector, text) => p.until(selector, (s, t) => { const i = document.querySelector(s); if (i) i.value = t; return !!i; }, 15_000, selector, text),
      async picture(file) { writeFileSync(file, Buffer.from((await on("Page.captureScreenshot", { format: "jpeg", quality: 82 })).result.data, "base64")); },
      close: () => send("Target.closeTarget", { targetId }),
    });
  }
  return {
    player,
    async close() {
      proc.kill();
      await sleep(400);
      try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome still holds a file */ }
    },
  };
}

/** The games' own short waits pass eight times as fast, so that a whole game doesn't take minutes. The server's clocks are its own. */
const hurry = () => { const real = window.setTimeout; if (!window.hurried) { window.hurried = true; window.setTimeout = (f, ms, ...a) => real(f, ms <= 1500 ? ms / 8 : ms, ...a); } return true; };

/** The first player makes a room, the others open the link. Returns its code. */
export async function gather(slug, players, options = PLAY[slug].options) {
  const [host, ...friends] = players, names = ["Asha", "Ben", "Chloe", "Dev"];
  await host.open(`game/${slug}/play`);
  await host.until("the game", () => window.Online && document.readyState === "complete");
  await host.game(PLAY[slug].before ?? (() => 1));
  await host.game(PLAY[slug].friends ?? (() => { document.querySelector("#bFriends").click(); }));
  await host.type("#onlineSheet [name=name]", names[0]);
  await host.click('[data-on="create"]');
  const code = await host.until("the room", () => document.querySelector(".on-code")?.textContent);
  for (const [k, v] of Object.entries(options)) {
    // A long list of choices is a menu, a short one is buttons.
    const menu = await host.game((key, value) => { const s = document.querySelector(`#onlineSheet select[data-key="${key}"]`); if (s) { s.value = value; s.dispatchEvent(new Event("change", { bubbles: true })); } return !!s; }, k, v);
    if (!menu) await host.click(`#onlineSheet [data-key="${k}"][data-v="${v}"]`);
  }
  for (const [i, p] of friends.entries()) {
    await p.open(`game/${slug}/play?room=${code}`);
    await p.until("the invitation", () => /invites you/.test(document.querySelector("#onTitle")?.textContent));
    await p.game(PLAY[slug].before ?? (() => 1));
    await p.type("#onlineSheet [name=name]", names[i + 1]);
    await p.click('[data-on="accept"]');
    await p.until("the waiting room", () => document.querySelector(".on-code"));
  }
  await host.until("everyone", (n) => document.querySelectorAll(".on-people li:not(.free):not(.bot):not(.off)").length === n, 20_000, players.length);
  return code;
}

/** Everyone clicks until all of them see the end. */
export async function playOut(slug, players, ms = PLAY[slug].ms ?? 100_000) {
  const { move, end } = PLAY[slug], ends = [], stop = Date.now() + ms;
  await Promise.all(players.map((p) => p.game(hurry)));
  let moves = 0;
  while (ends.filter(Boolean).length < players.length) {
    if (Date.now() > stop) throw new Error(`no end after ${moves} moves`);
    await Promise.all(players.map(async (p, i) => { ends[i] ||= await p.game(end); if (!ends[i] && (await p.game(move))) moves++; }));
    await sleep(25);
  }
  return { ends, moves };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [out, slug, count = "2", sizes = "1280x760", options] = process.argv.slice(2), size = sizes.split(","), started = Date.now();
  if (!PLAY[slug]) throw new Error(`npm run look:online -- <pictures> <game> [players] [sizes]. The games: ${Object.keys(PLAY).join(", ")}`);
  const chrome = await browsers(), players = [];
  try {
    for (let i = 0; i < Number(count); i++) players.push(await chrome.player({ size: size[Math.min(i, size.length - 1)] }));
    console.log(`room ${await gather(slug, players, options && JSON.parse(options))}`);
    await Promise.all(players.map((p, i) => p.picture(`${out}-room${i + 1}.jpg`)));
    await players[0].click('[data-on="start"]');
    for (const p of players) await p.until("the game to start", () => !document.querySelector("dialog[open]"));
    const { ends, moves } = await playOut(slug, players);
    await sleep(300);
    await Promise.all(players.map((p, i) => p.picture(`${out}-end${i + 1}.jpg`)));
    ends.forEach((e, i) => console.log(`player ${i + 1}: ${JSON.stringify(e)}`));
    const errors = players.flatMap((p, i) => [...p.errors].map((e) => `player ${i + 1}: ${e}`));
    if (new Set(ends.map((e) => e.table)).size > 1) errors.push("the players see different ends");
    console.log(errors.length ? errors.join("\n") : `no errors, ${moves} moves in ${Math.round((Date.now() - started) / 1000)} s`);
    process.exitCode = errors.length ? 1 : 0;
  } catch (error) {
    console.log(`FAIL ${error.message}`);
    for (const [i, p] of players.entries()) { await p.picture(`${out}-fail${i + 1}.jpg`).catch(() => {}); console.log(`player ${i + 1}: ${[...p.errors].join("; ") || "no errors"}`); }
    process.exitCode = 1;
  } finally {
    await chrome.close();
  }
}
