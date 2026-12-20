/** What the clips in gameplay-clips*.mjs share. */

import { createRequire } from "node:module";

/** The rules of a game, to plan its moves before the recording. */
export const engine = (game) => createRequire(import.meta.url)(`../public/${game}/engine.js`);

/** Nothing a game writes on its canvas shows up. */
export const NO_TEXT = "CanvasRenderingContext2D.prototype.fillText = CanvasRenderingContext2D.prototype.strokeText = () => {};";

/**
 * For the games in the site's own frame (public/shared/gshell.js): only the stage, over the whole picture. A stage larger than the
 * picture ("left top width height", in px) brings the camera closer.
 */
export const stage = (left = 0, top = 0, width = 1040, height = 800) => `.gs-head, .gs-ctrl, .gs-meter, .sheet, .start, .tip, .toast, .banner, [id*="anner"], [id$="oast"] { display: none !important; }
  .gs-stage { position: fixed !important; inset: auto !important; left: ${left}px !important; top: ${top}px !important; width: ${width}px !important; height: ${height}px !important; max-width: none !important; max-height: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; }`;

/**
 * Helpers for setup. ready(): everything has loaded and the clock stands still. run(s): plays on for s seconds. at(s, f): calls f
 * after s seconds. point(el, type, x, y): a pointer event there. drag(el, points, from, to): a finger along points between two times.
 */
export const play = (code, wait = 800) => `(async () => {
  const at = (s, f) => setTimeout(f, s * 1000);
  const ready = async () => { await document.fonts.ready; await __clip.nap(${wait}); await __clip.hold(); };
  const run = async (s) => { for (let i = 0; i < s * 60; i++) { __clip.step(1000 / 60); if (i % 8 === 0) await __clip.nap(1); } };
  const point = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, buttons: type === "pointerup" ? 0 : 1, bubbles: true, cancelable: true }));
  Element.prototype.setPointerCapture = Element.prototype.releasePointerCapture = () => {};
  const drag = (el, points, from, to) => {
    const n = Math.max(2, Math.round((to - from) * 60)), ease = (k) => k * k * (3 - 2 * k);
    at(from, () => point(el, "pointerdown", ...points[0]));
    for (let i = 1; i <= n; i++) at(from + ((to - from) * i) / n, () => { const t = ease(i / n) * (points.length - 1), a = Math.min(points.length - 2, Math.floor(t)), [p, q] = [points[a], points[a + 1]]; point(el, "pointermove", p[0] + (q[0] - p[0]) * (t - a), p[1] + (q[1] - p[1]) * (t - a)); });
    at(to + 0.05, () => point(el, "pointerup", ...points.at(-1)));
  };
  ${code}
})()`;

/**
 * A game board alone in the picture, seen at a slant like a real one on a table. sel: the board. look: what lies around it. size: px,
 * tilt: degrees. Whatever holds the board keeps it where it is on the page, so its box is taken away.
 */
export const onTable = (sel, look, { size = 900, tilt = 32, top = -62, more = "" } = {}) => `body * { visibility: hidden !important; } body ${sel}, body ${sel} * { visibility: visible !important; }
  html, body { background: ${look} !important; overflow: hidden !important; } dialog, .sheet { display: none !important; }
  body :has(${sel}) { display: contents !important; }
  body ${sel} { position: fixed !important; inset: auto !important; left: ${(1040 - size) / 2}px !important; top: ${top}px !important; width: ${size}px !important; height: ${size}px !important; max-width: none !important; max-height: none !important; margin: 0 !important; z-index: 99; transform: perspective(1700px) rotateX(${tilt}deg) !important; animation: none !important; } ${more}`;
