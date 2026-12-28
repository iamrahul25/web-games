// What the Studio's autopilots (games/*.mjs) share. An autopilot is { url, seconds, play(page, run), ... }:
//   url       the game's page                     mobile   false for a page without touch (default true)
//   seconds   the longest take, a number or (moment) => number
//   inside    file names whose own variables __in("code") can reach, e.g. ["game.js"]; patch(code, name) may change them first
//   script    (moment) => code that runs before the game's own scripts (saves, mostly)
//   setup     (page, run) gets the game to the first second worth filming: no menus, no countdowns
//   play      (page, run) plays while recording; the take ends when it returns
// run = { moment, rnd(a, b), bad(why), mark(label, weight), tap(x, y), left() }. bad() throws the take away and tries again.
import { readFile } from "node:fs/promises";
import { sleep } from "../rec.mjs";

export { sleep };
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
const PUBLIC = new URL("../../public/", import.meta.url);

/** Saves for localStorage, as code for script(). */
export const saves = (all) => `try { if (!sessionStorage.getItem("studio")) { sessionStorage.setItem("studio", "1"); localStorage.setItem("oolo.sound.muted", "0"); ${Object.entries(all).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(JSON.stringify(v))});`).join(" ")} } } catch {}`;

/** Runs code among the game's own variables (see inside), and gives back what it says. */
export const inside = (page, code) => page.evaluate((c) => window.__in(c), code);

/** The page gets a copy of the file with one line more, before the last bracket of the function around it (a module has none). */
export async function letIn(page, dir, file, patch) {
  let code = await readFile(new URL(`${dir}/${file}`, PUBLIC), "utf8");
  if (patch) {
    const was = code;
    code = patch(code);
    if (code === was) throw new Error(`${dir}/${file} has changed: the autopilot's patch no longer fits`);
  }
  const hook = "\n;window.__in = (c) => eval(c);\n", end = code.search(/\}\s*\)?\s*(\(\s*\))?\s*\)?;?\s*$/), isModule = /^import\s/m.test(code);
  const body = isModule || end < 0 ? code + hook : code.slice(0, end) + hook + code.slice(end);
  await page.route(`**/${dir}/${file}*`, (r) => r.fulfill({ contentType: "text/javascript; charset=utf-8", body }));
}

/** A finger on the glass: a soft white dot that slides to where the next tap lands and presses down there. */
export const FINGER = `(() => {
  let dot, x = 300, y = 700;
  const make = () => {
    if (dot && dot.isConnected) return dot;
    dot = document.createElement("div");
    dot.style.cssText = "position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.42);border:2.5px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.45),inset 0 0 0 1px rgba(0,0,0,.18);z-index:2147483647;pointer-events:none;will-change:transform";
    document.documentElement.append(dot);
    dot.style.transform = "translate(" + x + "px," + y + "px)";
    return dot;
  };
  window.__finger = (nx, ny, ms) => {
    const d = make(), a = d.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "translate(" + nx + "px," + ny + "px)" }], { duration: ms, easing: "cubic-bezier(.35,.05,.25,1)", fill: "forwards" });
    x = nx; y = ny;
    return a.finished.then(() => {});
  };
  addEventListener("pointerdown", (e) => {
    if (!dot) return;
    const at = "translate(" + x + "px," + y + "px)";
    dot.animate([{ transform: at + " scale(1)" }, { transform: at + " scale(.72)", offset: .35 }, { transform: at + " scale(1)" }], { duration: 230 });
    const ring = document.createElement("div");
    ring.style.cssText = "position:fixed;left:" + (e.clientX - 22) + "px;top:" + (e.clientY - 22) + "px;width:44px;height:44px;border-radius:50%;border:3px solid #fff;z-index:2147483646;pointer-events:none";
    document.documentElement.append(ring);
    ring.animate([{ transform: "scale(.8)", opacity: .9 }, { transform: "scale(1.9)", opacity: 0 }], { duration: 380 }).finished.then(() => ring.remove());
  }, true);
})();`;

/** What an autopilot gets while it plays. */
export function makeRun(page, moment, finger, ms) {
  let t0 = 0;
  const run = {
    moment, rnd, pick, why: "",
    start() { t0 = Date.now(); },
    left: () => ms - (Date.now() - t0),
    bad(why) { run.why ||= why; },
    mark: (label, weight = 1) => page.evaluate(([l, w]) => window.__mark(l, w), [label, weight]),
    /** A tap at x, y of the page; travel: how long the finger takes to get there. */
    async tap(x, y, travel = 220) {
      if (finger) await page.evaluate(([a, b, c]) => window.__finger(a, b, c), [x, y, travel]);
      else await sleep(travel);
      await page.mouse.move(x, y);
      await page.mouse.down();
      await sleep(45);
      await page.mouse.up();
    },
    /** Looks at the page again and again until check gives something, or the take is over. */
    async until(check, every = 60, arg = undefined) {
      while (run.left() > 0) {
        const v = await page.evaluate(check, arg);
        if (v) return v;
        await sleep(every);
      }
      return null;
    },
  };
  return run;
}
