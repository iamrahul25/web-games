/**
 * The performance monitor's sampler. Once a second it records what this tab did in that second: frame rate and the
 * slowest frame, the share of time the main thread spent in long tasks, JavaScript memory, network transfer, canvas
 * draw calls and page size, tagged with the game on screen. It also keeps a log of spikes (long frames with the
 * script that caused them, slow inputs, slow requests, low frame rate) and a per-game summary that is kept in this
 * browser across visits, so games can be compared.
 *
 * Everything here is measured from inside the page, so it covers this tab only. Browsers do not expose per-tab CPU
 * or GPU load: "main thread busy" (long tasks) stands in for CPU, draw calls for GPU work, and the Compute Pressure
 * API (Chrome) gives the whole computer's CPU pressure.
 */
import { contextsCreated, drawCounts, installProbe, isOwnCanvas, probeInstalled, removeProbe } from "./probe";
import { gameOfPath } from "@/games/addresses";

export interface Sample {
  /** Epoch ms at the end of the second. */
  t: number;
  game: string | null;
  fps: number;
  frameAvg: number;
  frameMax: number;
  /** Frames over 33 ms (below 30 fps) in this second. */
  slow: number;
  /** Percent of the second the main thread spent in long tasks (over 50 ms). */
  busy: number;
  /** JS heap in use, MB (Chrome and Edge only). */
  heap: number | null;
  netKB: number;
  reqs: number;
  /** Canvas draw calls per frame (2D operations + WebGL draws). Null when draw counting is off. */
  draws: number | null;
  nodes: number;
  canvases: number;
  /** Memory the canvases' pixels take, MB (width × height × 4 bytes each). Most of it lives on the GPU. */
  canvasMB: number;
}

export type SpikeKind = "long frame" | "long task" | "slow input" | "low fps" | "slow request" | "mark";

export interface Spike {
  t: number;
  game: string | null;
  kind: SpikeKind;
  /** How bad, as shown: "212 ms", "18 fps for 4 s". */
  value: string;
  /** What caused it, when the browser says: the script and function, the event, the URL. */
  detail: string;
  /** For sorting worst first: milliseconds, or for low fps the seconds below 30. */
  weight: number;
  /** Low fps runs: the lowest fps and when the run last grew. */
  low?: number;
  end?: number;
}

export interface NetEntry {
  t: number;
  name: string;
  type: string;
  ms: number;
  kb: number;
  cached: boolean;
}

export interface GameReport {
  key: string;
  seconds: number;
  fpsSum: number;
  below30: number;
  worstFps: number;
  worstFrame: number;
  busySum: number;
  heapPeak: number;
  netKB: number;
  drawSum: number;
  drawSecs: number;
  spikes: number;
  lastSeen: number;
}

export interface Mark {
  t: number;
  label: string;
}

const HISTORY = 900;
const MAX_SPIKES = 200;
const REPORT_KEY = "oolo.dev.perf.report";
export const OTHER_PAGES = "(other pages)";

type Listener = () => void;

const state = {
  running: false,
  paused: false,
  samples: [] as Sample[],
  spikes: [] as Spike[],
  requests: [] as NetEntry[],
  marks: [] as Mark[],
  pressure: null as string | null,
  battery: null as { level: number; charging: boolean } | null,
  /** Milliseconds per second the monitor itself spends (sampling and drawing the panel). */
  overhead: 0,
  startedAt: 0,
  worstInput: 0,
  /** Frames are being held back by the browser (window covered or in the background); nothing is recorded. */
  throttled: false,
  report: {} as Record<string, GameReport>,
  supports: { longtask: false, loaf: false, event: false, memory: false, pressure: false, draws: false },
};

export type MonitorState = typeof state;

const listeners = new Set<Listener>();
let raf = 0;
let timer = 0;
let lastTick = 0;
let lastFrame = 0;
let frames = 0;
let frameSum = 0;
let frameMax = 0;
let slow = 0;
let busyMs = 0;
let netBytes = 0;
let reqs = 0;
let ticksSinceSave = 0;
let drawOverheadMs = 0;
const observers: PerformanceObserver[] = [];
let pressureObserver: { disconnect: () => void } | null = null;
let drawCounting = false;

export const monitor = state;

export function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** The panel reports how long it took to draw, so its cost is counted in the overhead figure. */
export function addOverhead(ms: number) {
  drawOverheadMs += ms;
}

const currentGame = () => gameOfPath(location.pathname);

function onFrame(now: number) {
  if (lastFrame) {
    const d = now - lastFrame;
    frames++;
    frameSum += d;
    if (d > frameMax) frameMax = d;
    if (d > 33.4) slow++;
  }
  lastFrame = now;
  raf = requestAnimationFrame(onFrame);
}

function resetAcc() {
  frames = 0;
  frameSum = 0;
  frameMax = 0;
  slow = 0;
  busyMs = 0;
  netBytes = 0;
  reqs = 0;
  drawCounts.d2 = 0;
  drawCounts.gl = 0;
}

const shortUrl = (u: string) => {
  if (!u) return "";
  try {
    const url = new URL(u, location.href);
    const file = url.pathname.split("/").filter(Boolean).pop() ?? url.pathname;
    return url.origin === location.origin ? file : `${url.host}/…/${file}`;
  } catch {
    return u.slice(-60);
  }
};

function addSpike(s: Omit<Spike, "t" | "game"> & { t?: number }) {
  if (state.paused) return;
  const spike: Spike = { t: s.t ?? Date.now(), game: currentGame(), ...s } as Spike;
  state.spikes.push(spike);
  if (state.spikes.length > MAX_SPIKES) state.spikes.shift();
  const r = reportFor(spike.game);
  r.spikes++;
}

function reportFor(game: string | null): GameReport {
  const key = game ?? OTHER_PAGES;
  return (state.report[key] ??= {
    key,
    seconds: 0,
    fpsSum: 0,
    below30: 0,
    worstFps: Infinity,
    worstFrame: 0,
    busySum: 0,
    heapPeak: 0,
    netKB: 0,
    drawSum: 0,
    drawSecs: 0,
    spikes: 0,
    lastSeen: 0,
  });
}

// ---- Observers ---------------------------------------------------------------------------------------------------

interface LoafScript {
  duration: number;
  invoker?: string;
  invokerType?: string;
  sourceURL?: string;
  sourceFunctionName?: string;
  sourceCharPosition?: number;
}
interface LoafEntry extends PerformanceEntry {
  blockingDuration: number;
  renderStart: number;
  styleAndLayoutStart: number;
  scripts: LoafScript[];
}

type Win = Window & typeof globalThis;

function observe(type: string, cb: (entries: PerformanceEntry[], origin: number) => void, extra: Record<string, unknown> = {}, win: Win = window) {
  const PO = win.PerformanceObserver;
  if (!PO?.supportedEntryTypes?.includes(type)) return false;
  try {
    const origin = win.performance.timeOrigin;
    const o = new PO((list) => cb(list.getEntries(), origin));
    o.observe({ type, buffered: false, ...extra } as PerformanceObserverInit);
    observers.push(o);
    return true;
  } catch {
    return false;
  }
}

function startObservers() {
  state.supports.longtask = PerformanceObserver.supportedEntryTypes?.includes("longtask") ?? false;
  state.supports.loaf = observeFrame(window);
  state.supports.event = PerformanceObserver.supportedEntryTypes?.includes("event") ?? false;
  startSystemObservers();
}

// ---- Game frames -------------------------------------------------------------------------------------------------

let watchedDocs = new WeakSet<Document>();

/** The page's document and every same-origin frame inside it, at any depth. Frames from other sites are skipped. */
function allDocs(): Document[] {
  const out: Document[] = [];
  const walk = (doc: Document) => {
    out.push(doc);
    const iframes = doc.getElementsByTagName("iframe");
    for (let i = 0; i < iframes.length; i++) {
      try {
        const inner = iframes[i].contentDocument;
        if (inner) walk(inner);
      } catch {
        /* another origin */
      }
    }
  };
  walk(document);
  return out;
}

/** Starts watching frames that appeared or navigated since the last look: draw counting and their own observers. */
function watchFrames(docs: Document[]) {
  for (const doc of docs) {
    if (doc === document || watchedDocs.has(doc)) continue;
    const win = doc.defaultView as Win | null;
    if (!win) continue;
    watchedDocs.add(doc);
    if (drawCounting) installProbe(win);
    observeFrame(win);
  }
}

/** A frame's scripts run before its load event, so catch frames as they load rather than only once a second. */
function onFrameLoad(e: Event) {
  if ((e.target as Element | null)?.tagName === "IFRAME") watchFrames(allDocs());
}

/**
 * Entries that a page and its frames may both report (the same long frame, the same tap). Keyed by kind and time.
 */
const seenEntries = new Set<string>();
function firstSighting(kind: string, t: number) {
  const key = `${kind}:${Math.round(t)}`;
  if (seenEntries.has(key)) return false;
  if (seenEntries.size > 400) seenEntries.clear();
  seenEntries.add(key);
  return true;
}

/** Observers that run in each document: the page itself and each same-origin game frame inside it. */
function observeFrame(win: Win) {
  // Tasks over 50 ms: the main thread could do nothing else meanwhile.
  observe(
    "longtask",
    (entries, origin) => {
      for (const e of entries) {
        if (!firstSighting("task", origin + e.startTime)) continue;
        busyMs += e.duration;
        if (!state.supports.loaf && e.duration >= 100) addSpike({ t: origin + e.startTime, kind: "long task", value: `${Math.round(e.duration)} ms`, detail: "Script work (this browser does not say which)", weight: e.duration });
      }
    },
    {},
    win,
  );

  // Long animation frames (Chrome 123+): frames that took over 50 ms, with the scripts that ran in them.
  const loaf = observe("long-animation-frame", (entries, origin) => {
    for (const raw of entries) {
      const e = raw as LoafEntry;
      // A frame that blocked nothing (a throttled background frame, say) is not a hitch anyone felt.
      if (e.duration < 100 || (e.blockingDuration ?? e.duration) < 50 || !firstSighting("loaf", origin + e.startTime)) continue;
      const end = e.startTime + e.duration;
      const layout = e.styleAndLayoutStart ? end - e.styleAndLayoutStart : 0;
      const top = [...(e.scripts ?? [])].sort((a, b) => b.duration - a.duration)[0];
      const parts: string[] = [];
      if (top && top.duration >= 10) {
        const where = shortUrl(top.sourceURL ?? "");
        const fn = top.sourceFunctionName || top.invoker || top.invokerType || "script";
        parts.push(`${fn}${where ? ` in ${where}` : ""} ${Math.round(top.duration)} ms`);
      }
      if (layout >= 15) parts.push(`style & layout ${Math.round(layout)} ms`);
      addSpike({
        t: origin + e.startTime,
        kind: "long frame",
        value: `${Math.round(e.duration)} ms`,
        detail: parts.join(" · ") || "Rendering (no script over 10 ms)",
        weight: e.duration,
      });
    }
  }, {}, win);

  // Event timing: how long a tap or key press took to show on screen (the basis of INP).
  observe(
    "event",
    (entries, origin) => {
      for (const e of entries as (PerformanceEntry & { target?: Element | null; interactionId?: number })[]) {
        if (!e.interactionId || !firstSighting(`event${e.interactionId}`, origin + e.startTime)) continue;
        if (e.duration > state.worstInput) state.worstInput = e.duration;
        if (e.duration >= 200) {
          const el = e.target;
          const what = el ? `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${typeof el.className === "string" && el.className ? `.${el.className.split(" ")[0]}` : ""}` : "";
          addSpike({ t: origin + e.startTime, kind: "slow input", value: `${Math.round(e.duration)} ms`, detail: `${e.name}${what ? ` on ${what}` : ""}`, weight: e.duration });
        }
      }
    },
    { durationThreshold: 40 },
    win,
  );

  observe("resource", (entries, origin) => {
    for (const raw of entries) {
      const e = raw as PerformanceResourceTiming;
      const bytes = e.transferSize || 0;
      netBytes += bytes;
      reqs++;
      const entry: NetEntry = {
        t: origin + e.startTime,
        name: e.name,
        type: e.initiatorType,
        ms: e.duration,
        kb: bytes / 1024,
        cached: bytes === 0 && e.decodedBodySize > 0,
      };
      state.requests.push(entry);
      if (state.requests.length > 60) state.requests.shift();
      if (e.duration >= 1500) addSpike({ t: entry.t, kind: "slow request", value: `${(e.duration / 1000).toFixed(1)} s`, detail: shortUrl(e.name), weight: e.duration });
    }
  }, {}, win);
  return loaf;
}

function startSystemObservers() {
  state.supports.memory = !!(performance as Performance & { memory?: unknown }).memory;

  // Compute Pressure (Chrome 125+): the whole computer's CPU pressure, not just this tab.
  const PO = (window as unknown as { PressureObserver?: new (cb: (r: { state: string }[]) => void) => { observe: (s: string, o?: object) => Promise<void>; disconnect: () => void } }).PressureObserver;
  if (PO) {
    try {
      const po = new PO((records) => {
        const last = records[records.length - 1];
        if (last) state.pressure = last.state;
      });
      po.observe("cpu", { sampleInterval: 1000 })
        .then(() => {
          state.supports.pressure = true;
        })
        .catch(() => {});
      pressureObserver = po;
    } catch {
      /* not allowed here */
    }
  }

  const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (t: string, f: () => void) => void }> };
  nav
    .getBattery?.()
    .then((b) => {
      const read = () => (state.battery = { level: b.level, charging: b.charging });
      read();
      b.addEventListener("levelchange", read);
      b.addEventListener("chargingchange", read);
    })
    .catch(() => {});
}

// ---- Sampling ----------------------------------------------------------------------------------------------------

function tick() {
  const t0 = performance.now();
  const elapsed = (t0 - lastTick) / 1000;
  lastTick = t0;
  if (document.visibilityState === "hidden" || state.paused || elapsed <= 0) {
    resetAcc();
    return;
  }
  // Almost no frames while the main thread sat idle: the browser is holding frames back (window covered or in the
  // background), not the game being slow. Leave a gap rather than record it as a slow second.
  const throttled = frames / elapsed < 5 && busyMs / elapsed < 50;
  if (throttled !== state.throttled) {
    state.throttled = throttled;
    for (const fn of listeners) fn();
  }
  if (throttled) {
    resetAcc();
    return;
  }
  const game = currentGame();
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
  const docs = allDocs();
  watchFrames(docs);
  let canvasPx = 0;
  let canvasCount = 0;
  let nodes = 0;
  for (const doc of docs) {
    const canvases = doc.getElementsByTagName("canvas");
    for (let i = 0; i < canvases.length; i++) {
      if (isOwnCanvas(canvases[i])) continue;
      canvasCount++;
      canvasPx += canvases[i].width * canvases[i].height;
    }
    nodes += doc.getElementsByTagName("*").length;
  }
  const drawing = probeInstalled();

  const s: Sample = {
    t: Date.now(),
    game,
    fps: Math.round(frames / elapsed),
    frameAvg: frames ? frameSum / frames : 0,
    frameMax,
    slow,
    busy: Math.min(100, (busyMs / (elapsed * 1000)) * 100),
    heap: mem ? mem.usedJSHeapSize / 1048576 : null,
    netKB: netBytes / 1024 / elapsed,
    reqs,
    draws: drawing ? (drawCounts.d2 + drawCounts.gl) / Math.max(frames, 1) : null,
    nodes,
    canvases: canvasCount,
    canvasMB: (canvasPx * 4) / 1048576,
  };
  state.supports.draws = drawing;
  state.samples.push(s);
  if (state.samples.length > HISTORY) state.samples.shift();

  // Low frame rate: one spike per run of slow seconds, grown while it lasts.
  if (s.fps < 30 && frames > 0) {
    const last = state.spikes[state.spikes.length - 1];
    if (last?.kind === "low fps" && last.game === game && s.t - (last.end ?? 0) < 1600) {
      last.weight++;
      last.end = s.t;
      last.low = Math.min(last.low ?? s.fps, s.fps);
      last.value = `${last.weight} s under 30 fps`;
      last.detail = `${last.low} fps lowest`;
    } else addSpike({ kind: "low fps", value: "1 s under 30 fps", detail: `${s.fps} fps lowest`, weight: 1, low: s.fps, end: s.t });
  }

  const r = reportFor(game);
  r.seconds++;
  r.fpsSum += s.fps;
  if (s.fps < 30) r.below30++;
  r.worstFps = Math.min(r.worstFps, s.fps);
  r.worstFrame = Math.max(r.worstFrame, s.frameMax);
  r.busySum += s.busy;
  if (s.heap != null) r.heapPeak = Math.max(r.heapPeak, s.heap);
  r.netKB += s.netKB * elapsed;
  if (s.draws != null) {
    r.drawSum += s.draws;
    r.drawSecs++;
  }
  r.lastSeen = s.t;
  if (++ticksSinceSave >= 10) saveReport();

  resetAcc();
  for (const fn of listeners) fn();
  // The cost of this second's sampling and panel drawing, smoothed.
  const cost = performance.now() - t0 + drawOverheadMs;
  drawOverheadMs = 0;
  state.overhead = state.overhead ? state.overhead * 0.8 + cost * 0.2 : cost;
}

function onVisibility() {
  // rAF stops in a hidden tab; the first frame back would read as one huge frame.
  lastFrame = 0;
  lastTick = performance.now();
  resetAcc();
  if (document.visibilityState === "hidden") saveReport();
}

// ---- Report kept in this browser ---------------------------------------------------------------------------------

export function loadReport(): Record<string, GameReport> {
  try {
    const raw = localStorage.getItem(REPORT_KEY);
    return raw ? (JSON.parse(raw) as Record<string, GameReport>) : {};
  } catch {
    return {};
  }
}

function saveReport() {
  ticksSinceSave = 0;
  try {
    const out: Record<string, GameReport> = {};
    for (const [k, r] of Object.entries(state.report)) out[k] = { ...r, worstFps: Number.isFinite(r.worstFps) ? r.worstFps : 0 };
    localStorage.setItem(REPORT_KEY, JSON.stringify(out));
  } catch {
    /* storage full or unavailable */
  }
}

export function clearReport() {
  state.report = {};
  try {
    localStorage.removeItem(REPORT_KEY);
  } catch {
    /* storage unavailable */
  }
  for (const fn of listeners) fn();
}

// ---- Control -----------------------------------------------------------------------------------------------------

export function startMonitor(opts: { drawCalls: boolean }) {
  setDrawCounting(opts.drawCalls);
  if (state.running) return;
  state.running = true;
  state.startedAt = Date.now();
  state.report = loadReport();
  // Stored without Infinity: a game with no seconds yet has no worst frame rate.
  for (const r of Object.values(state.report)) if (!r.seconds) r.worstFps = Infinity;
  resetAcc();
  lastTick = performance.now();
  lastFrame = 0;
  raf = requestAnimationFrame(onFrame);
  timer = window.setInterval(tick, 1000);
  startObservers();
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("load", onFrameLoad, true);
  addEventListener("pagehide", saveReport);
  watchFrames(allDocs());
}

export function stopMonitor() {
  if (!state.running) return;
  saveReport();
  state.running = false;
  cancelAnimationFrame(raf);
  clearInterval(timer);
  for (const o of observers) o.disconnect();
  observers.length = 0;
  pressureObserver?.disconnect();
  pressureObserver = null;
  document.removeEventListener("visibilitychange", onVisibility);
  document.removeEventListener("load", onFrameLoad, true);
  removeEventListener("pagehide", saveReport);
  removeProbe();
  watchedDocs = new WeakSet();
  state.samples = [];
  state.spikes = [];
  state.requests = [];
  state.marks = [];
  state.worstInput = 0;
}

/** Draw counting can be installed early by the page shell (before games make their canvases); keep it in step. */
export function setDrawCounting(on: boolean) {
  drawCounting = on;
  if (!on) return removeProbe();
  installProbe();
  if (state.running) for (const doc of allDocs()) if (doc.defaultView) installProbe(doc.defaultView as Win);
}

export function setPaused(p: boolean) {
  state.paused = p;
  lastTick = performance.now();
  resetAcc();
  for (const fn of listeners) fn();
}

export function addMark() {
  const label = `M${state.marks.length + 1}`;
  state.marks.push({ t: Date.now(), label });
  addSpike({ kind: "mark", value: label, detail: "Marked by you", weight: 0 });
  for (const fn of listeners) fn();
}

export function clearSession() {
  state.samples = [];
  state.spikes = [];
  state.requests = [];
  state.marks = [];
  state.worstInput = 0;
  for (const fn of listeners) fn();
}

export { contextsCreated };

/** Everything recorded this session plus the per-game report, for "Copy" / "Download". */
export function exportSession() {
  const conn = (navigator as Navigator & { connection?: Record<string, unknown> }).connection;
  return {
    exportedAt: new Date().toISOString(),
    page: location.href,
    userAgent: navigator.userAgent,
    device: {
      cores: navigator.hardwareConcurrency,
      memoryGB: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null,
      dpr: devicePixelRatio,
      screen: `${screen.width}×${screen.height}`,
      viewport: `${innerWidth}×${innerHeight}`,
      connection: conn ? { effectiveType: conn.effectiveType, downlink: conn.downlink, rtt: conn.rtt, saveData: conn.saveData } : null,
    },
    supports: state.supports,
    contextsCreated,
    samples: state.samples,
    spikes: state.spikes,
    requests: state.requests,
    marks: state.marks,
    report: state.report,
  };
}
