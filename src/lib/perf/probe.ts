/**
 * Canvas draw-call counter. Browsers do not tell a page how busy the GPU is, so the monitor counts the drawing work
 * pages ask for instead: 2D canvas operations and WebGL draw calls, plus the canvas contexts created. It wraps the
 * prototype functions while installed and puts the originals back when removed. Only on with the monitor.
 *
 * Most games run in a same-origin iframe, which has its own copies of these prototypes, so each frame's window is
 * wrapped as the monitor finds it.
 */
export const drawCounts = { d2: 0, gl: 0 };
export const contextsCreated = { "2d": 0, webgl: 0, webgl2: 0, other: 0 };

const D2 = ["drawImage", "fill", "stroke", "fillRect", "strokeRect", "clearRect", "fillText", "strokeText", "putImageData"];
const GL1 = ["drawArrays", "drawElements"];
const GL2 = [...GL1, "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements", "drawBuffers"];

type Fn = (...args: unknown[]) => unknown;
type Win = Window & typeof globalThis;

/** Undo lists, one per wrapped window (keyed by its document, which is new on every navigation). */
const wrapped = new Map<Document, (() => void)[]>();

function wrap(undo: (() => void)[], proto: object | undefined, names: string[], key: keyof typeof drawCounts) {
  if (!proto) return;
  const p = proto as Record<string, unknown>;
  for (const name of names) {
    const orig = p[name];
    if (typeof orig !== "function") continue;
    p[name] = function (this: unknown, ...args: unknown[]) {
      drawCounts[key]++;
      return (orig as Fn).apply(this, args);
    };
    undo.push(() => {
      p[name] = orig;
    });
  }
}

/** The monitor's own canvases (its graphs, its GPU check) are not the page's. */
export const isOwnCanvas = (c: HTMLCanvasElement) => c.dataset.perfOwn === "1" || !!c.closest?.(".oolo-perf");

/** True when the top window is wrapped. */
export function probeInstalled() {
  return typeof document !== "undefined" && wrapped.has(document);
}

export function installProbe(win: Win = window) {
  if (typeof window === "undefined") return;
  let doc: Document;
  try {
    doc = win.document;
  } catch {
    return; // another origin
  }
  if (wrapped.has(doc)) return;
  const undo: (() => void)[] = [];
  wrapped.set(doc, undo);
  wrap(undo, win.CanvasRenderingContext2D?.prototype, D2, "d2");
  wrap(undo, win.OffscreenCanvasRenderingContext2D?.prototype, D2, "d2");
  wrap(undo, win.WebGLRenderingContext?.prototype, GL1, "gl");
  wrap(undo, win.WebGL2RenderingContext?.prototype, GL2, "gl");

  const proto = win.HTMLCanvasElement?.prototype;
  if (!proto) return;
  const getContext = proto.getContext;
  const seen = new WeakSet<object>();
  proto.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    const ctx = (getContext as Fn).call(this, type, ...rest) as object | null;
    if (ctx && !seen.has(ctx) && !isOwnCanvas(this)) {
      seen.add(ctx);
      const k = type === "2d" || type === "webgl" || type === "webgl2" ? type : type === "experimental-webgl" ? "webgl" : "other";
      contextsCreated[k]++;
    }
    return ctx;
  } as typeof proto.getContext;
  undo.push(() => {
    proto.getContext = getContext;
  });
}

/** Puts every wrapped window's functions back. */
export function removeProbe() {
  for (const undo of wrapped.values()) for (const fn of undo) fn();
  wrapped.clear();
}
