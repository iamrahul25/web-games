/** The clips of the word and number games, and of the React games with a canvas. Their letters and digits are the game itself. */

import { NO_TEXT, onTable, play } from "./clip-kit.mjs";

/** One part of a page, over a plain backdrop, with the rest hidden. */
const only = (sel, look) => `body * { visibility: hidden !important; } ${sel.split(", ").map((s) => `body ${s}, body ${s} *`).join(", ")} { visibility: visible !important; }
  html, body { background: ${look} !important; overflow: hidden !important; } .veil, .sheet, .toasts, .toast, #cf, nextjs-portal { display: none !important; }`;

/** A React game's canvas at a fixed place. */
const canvasAt = (look, left, top, width, height) => `${only("canvas", look)}
  body :has(canvas) { display: contents !important; }
  body :has(> canvas) { display: block !important; position: fixed !important; left: ${left}px !important; top: ${top}px !important; width: ${width}px !important; height: ${height}px !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; background: none !important; z-index: 99; }
  canvas { border-radius: 0 !important; }`;

/** A React game's board (an svg) lying on a table; touches count as if it lay flat, 1000 by 1000. */
const svgBoard = (name, look) => `${onTable(`svg[aria-label^="${name}"]`, look, { size: 850, tilt: 30, top: -44, more: "nextjs-portal { display: none !important; }" })} svg[aria-label^="${name}"] { filter: drop-shadow(0 30px 40px rgba(10, 10, 50, 0.35)); }`;
const flat = (name) => `const svg = document.querySelector('svg[aria-label^="${name}"]'); svg.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 1000);`;

const done = (n, extra) => ({ stars: Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, 3])), best: {}, ...extra });

export const WORDS = [
  {
    slug: "guesswork",
    length: 6.4,
    speed: 1.25,
    url: "/guesswork/index.html",
    inside: true,
    save: { "guesswork-v1": { seenHow: true, sound: false } },
    ready: `document.querySelector("#board")`,
    css: `${only("#board", "radial-gradient(ellipse at 50% 40%, #fdf6ea, #e6d3b4 95%)")} #board { position: fixed !important; left: 345px !important; top: 190px !important; width: 350px !important; transform: scale(1.8); }`,
    setup: play(`
      await ready();
      __in("toast = () => {}; openResult = () => {}; openHow = () => {}");
      __in("begin({ mode: 'free', ans: 'PLANT', rows: ['STORM'], over: false, won: false, hard: false })");
      await run(1.2);
      let t = 0.2;
      for (const word of ["BREAD", "CLOTH", "PLANT"]) {
        [...word].forEach((c, i) => at(t + i * 0.13, () => __in("press('" + c + "')")));
        at(t + 0.8, () => __in("press('Enter')"));
        t += 2.6;
      }`),
  },
  {
    slug: "hangman",
    length: 6.4,
    url: "/hangman/index.html",
    inside: true,
    save: { "hangman-v1": { sound: false } },
    ready: `document.querySelector("#kb .k")`,
    css: `${only("#art, #word", "radial-gradient(ellipse at 50% 35%, #fffaf0, #f3dcb6 95%)")} #scene, .scene { animation: none !important; transform: none !important; filter: none !important; }
      #art { position: fixed !important; left: 170px !important; top: 24px !important; width: 700px !important; height: 560px !important; max-height: none !important; }
      #word { position: fixed !important; left: 0 !important; top: 620px !important; width: 1040px !important; --sw: 100px !important; --gap: 16px !important; font-size: 66px !important; } #word .slot { font-size: 66px !important; }`,
    setup: play(`
      await ready();
      __in("showResult = () => {}; say = () => {}; toast = () => {}; sizeWord = () => {}");
      __in("startLevel(0); setup(['ROCKET', 0, '', ''])");
      await run(1.4);
      [..."EASROLCNTK"].forEach((c, i) => at(0.15 + i * 0.48, () => __in("guess('" + c + "')")));`),
  },
  {
    slug: "ninefold",
    length: 5.8,
    url: "/ninefold/index.html",
    inside: true,
    save: { "ninefold-v1": { seenHelp: true, sound: false } },
    ready: `document.querySelectorAll("#board .c").length === 81`,
    css: `${onTable("#board", "radial-gradient(ellipse at 50% 35%, #ffe3cf, #f59f7c 95%)", { size: 850, tilt: 30, top: -44, more: "#board { --sz: 850px !important; } #board .c.err, .veil { display: none; }" })}`,
    setup: play(`
      await ready();
      __in("toast = () => {}; show = () => {}");
      __in("startLevel(5)");
      // all but the last thirteen numbers are in
      const holes = [40, 30, 50, 32, 48, 4, 76, 36, 44, 10, 70, 16, 64];
      __in("G.grid = G.sol.slice(); G.given = G.given.map((g, i) => g && ![" + holes + "].includes(i)); [" + holes + "].forEach((i) => { G.grid[i] = 0; }); G.sel = " + holes[0] + "; render(true)");
      await run(1.6);
      holes.forEach((i, n) => { at(0.1 + n * 0.36, () => __in("select(" + i + ")")); at(0.26 + n * 0.36, () => __in("input(G.sol[" + i + "])")); });`),
  },
  {
    slug: "wordgrove",
    length: 6.6,
    speed: 1.8,
    url: "/wordgrove/index.html",
    inside: true,
    save: { "wordgrove-v1": { sound: false, seenHow: true } },
    ready: `window.__in`,
    css: `${onTable("#frame", "radial-gradient(ellipse at 50% 35%, #a5713f, #4f2f17 95%)", { size: 850, tilt: 30, top: -44, more: ".badge, .arrow, .floater, .toast, #confetti, #veil { display: none !important; } .cell .pm:not(.p5) { color: transparent !important; } :root { --cell: 53px !important; --gap: 2px !important; }" })}`,
    setup: play(`
      for (let i = 0; i < 60 && !__in("dicts && 1"); i++) await __clip.nap(200);
      await ready();
      __in("toast = floater = confetti = layout = () => {}; finish = () => {}");
      __in("show('game')");
      __in("newGame({ match: 'medium' })");
      __in("buildBoard(); renderAll()");
      // a few words lie there already
      for (let i = 0; i < 9; i++) __in("(() => { const p = G.players[i % 2], m = WG.bestMoves(dicts.v35, board(), p.rack, 1, true, G.bag.length)[0]; if (!m) return; for (const [s, L, w] of m.tiles) { G.B.b[s] = L; G.B.w[s] = w; p.rack.splice(p.rack.indexOf(w ? 26 : L), 1); } while (p.rack.length < 7 && G.bag.length) p.rack.push(G.bag.pop()); })()".replace("i % 2", i % 2));
      __in("G.turn = 0; syncRack(); renderAll()");
      await run(0.5);
      let next = 0;
      setInterval(() => {
        if (!__in("myTurn()") || performance.now() < next) return;
        const tiles = __in("R.some((x) => x.sq >= 0)") ? null : __in("(WG.bestMoves(dicts.v35, board(), G.players[0].rack, 1, true, G.bag.length)[0] || {}).tiles");
        if (!tiles) return;
        next = performance.now() + tiles.length * 170 + 900;
        tiles.slice().sort((a, b) => a[0] - b[0]).forEach(([s, L, w], i) => at(0.05 + i * 0.17, () => __in("placeTile(R.find((x) => x.sq < 0 && x.t === " + (w ? 26 : L) + "), " + s + ", " + (w ? L : "undefined") + ")")));
        at(0.35 + tiles.length * 0.17, () => __in("doPlay()"));
      }, 50);`),
  },
  {
    slug: "parcel",
    length: 6.4,
    url: "/game/parcel/play",
    save: { "oolo.parcel.progress.v1": done(6) },
    ready: `document.querySelector('svg[aria-label^="Parcel board"]')`,
    css: `${svgBoard("Parcel board", "radial-gradient(ellipse at 50% 35%, #dff0c8, #86b065 95%)")} svg[aria-label^="Parcel board"] g[pointer-events="none"]:not([transform]) > g { display: none !important; }`,
    setup: play(`
      ${flat("Parcel board")}
      await ready();
      const c = (i) => (i + 0.5) * 1000 / 7;
      [[4,0,2,4],[0,0,2,2],[2,1,1,6],[3,1,1,4],[6,0,1,4],[0,2,2,2],[4,4,3,1],[1,4,1,3],[3,5,3,1],[0,4,1,3],[2,0,2,1],[6,5,1,2],[3,6,2,1],[5,6,1,1]].forEach(([x, y, w, h], i) =>
        drag(svg, [[c(x), c(y)], [c(x + w - 1), c(y + h - 1)]], 0.15 + i * 0.4, 0.4 + i * 0.4));`, 1500),
  },
  {
    slug: "wordwind",
    length: 6.4,
    url: "/game/wordwind/play",
    save: { "oolo.wordwind.progress.v1": done(9) },
    ready: `document.querySelector('svg[aria-label^="Wordwind board"]')`,
    css: svgBoard("Wordwind board", "radial-gradient(ellipse at 50% 35%, #c9f3ea, #4fae9c 95%)"),
    setup: play(`
      ${flat("Wordwind board")}
      await ready();
      const c = (i) => [((i % 6) + 0.5) * 1000 / 6, (Math.floor(i / 6) + 0.5) * 1000 / 6];
      let t = 0.15;
      for (const path of [[3,2,8,7,1,0],[10,11,5,4],[6,12,13,19,18],[9,15,14,20,21],[17,23,22,16],[24,30,31,25],[27,33,32,26],[34,35,29,28]]) {
        path.forEach((i, k) => at(t + k * 0.1, () => point(svg, k ? "pointermove" : "pointerdown", ...c(i))));
        at(t + path.length * 0.1, () => point(svg, "pointerup", ...c(path.at(-1))));
        t += path.length * 0.1 + 0.22;
      }`, 1500),
  },
  {
    slug: "dig-drop",
    length: 6.6,
    speed: 1.6,
    url: "/game/dig-drop/play",
    early: NO_TEXT,
    save: { "oolo.dig-drop.progress.v1": { stars: done(13).stars, order: 2 } },
    ready: `document.querySelector("canvas")?.width > 300`,
    css: canvasAt("linear-gradient(#ecd09a, #d9ae6c 694px, #2b1a10 694px)", 278, -30, 484, 860),
    setup: play(`
      await ready();
      const cv = document.querySelector("canvas"), px = ([x, y]) => { const r = cv.getBoundingClientRect(); return [r.left + (x / 360) * r.width, r.top + (y / 640) * r.height]; };
      await run(0.4);
      [[[180,280],[180,370],[60,415],[52,552]], [[60,128],[176,282]], [[180,370],[180,430],[250,455],[232,552]], [[300,128],[184,282]], [[180,430],[180,490],[140,530],[138,552]], [[180,68],[180,282]], [[318,388],[306,552]]]
        .forEach((way, i) => drag(cv, way.map(px), 0.1 + [0, 0.7, 2.6, 3.3, 5.2, 5.9, 7.6][i], 0.65 + [0, 0.7, 2.6, 3.3, 5.2, 5.9, 7.6][i]));`, 1500),
  },
  {
    slug: "stardrop",
    length: 6.6,
    url: "/game/veggie-drop/play",
    early: NO_TEXT,
    ready: `document.querySelector("canvas")?.width > 300`,
    css: canvasAt("radial-gradient(ellipse at 50% 40%, #fff4e2, #f3c893 95%)", 250, -6, 540, 812),
    setup: play(`
      await ready();
      const cv = document.querySelector("canvas"), seek = () => { let f = cv[Object.keys(cv).find((k) => k.startsWith("__reactFiber"))]; for (; f; f = f.return) for (let h = f.memoizedState; h && typeof h === "object" && "next" in h; h = h.next) if (h.memoizedState?.current?.world) return h.memoizedState.current; };
      const st = seek(), W = st.world.width ?? st.world.w ?? 420;
      // over the nearest veggie of the same kind, and else beside the next size up
      const aim = () => { const top = st.world.bodies.filter((b) => !st.world.bodies.some((o) => o !== b && o.y < b.y && Math.abs(o.x - b.x) < b.r * 0.8)); const same = top.filter((b) => b.tier === st.cur).sort((a, b) => a.y - b.y)[0], up = top.filter((b) => b.tier > st.cur).sort((a, b) => a.tier - b.tier)[0]; return same ? same.x : up ? Math.max(20, Math.min(W - 20, up.x + (up.x > W / 2 ? 1 : -1) * up.r * 0.9)) : W * 0.3; };
      const go = () => { const r = cv.getBoundingClientRect(), x = r.left + ((aim() + 22) / (W + 44)) * r.width, y = r.top + 60; point(cv, "pointerdown", x, y); point(cv, "pointermove", x, y); point(cv, "pointerup", x, y); };
      for (let i = 0; i < 46; i++) { go(); await run(0.5); }
      await run(0.4);
      for (let i = 0; i < 11; i++) at(0.1 + i * 0.58, go);`, 1500),
  },
];
