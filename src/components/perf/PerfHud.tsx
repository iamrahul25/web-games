"use client";

// The performance monitor's floating panel. It sits above everything on the page (and inside the full-screen element
// when a game goes full screen), folds to one line, and can be dragged to any corner. Its own cost is measured and
// shown under System, so it can be told apart from the game's.
import { type PointerEvent as ReactPointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GAMES } from "@/app/developer/games";
import { getGpuInfo, type GpuInfo } from "@/lib/perf/gpu";
import { drawCounts } from "@/lib/perf/probe";
import {
  addMark,
  addOverhead,
  clearSession,
  contextsCreated,
  exportSession,
  monitor,
  OTHER_PAGES,
  type Sample,
  setDrawCounting,
  setPaused,
  startMonitor,
  stopMonitor,
  subscribe,
} from "@/lib/perf/monitor";
import { type PerfCorner, type PerfSettings, savePerfSettings } from "@/lib/perf/settings";
import "./perf-hud.css";

const TITLES = new Map(GAMES.map((g) => [g.slug, g.title]));
const gameName = (slug: string | null) => (slug ? (TITLES.get(slug) ?? slug) : "Site page");
const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const n0 = (v: number) => Math.round(v).toLocaleString();
const n1 = (v: number) => (v >= 100 ? Math.round(v).toLocaleString() : v.toFixed(1));

type View = "graphs" | "spikes" | "games" | "system" | "network";
const VIEWS: [View, string][] = [
  ["graphs", "Graphs"],
  ["spikes", "Spikes"],
  ["games", "Games"],
  ["network", "Network"],
  ["system", "System"],
];

interface Series {
  key: string;
  label: string;
  unit: string;
  color: string;
  get: (s: Sample) => number | null;
  fmt: (v: number) => string;
  /** Lowest top of the scale. */
  floor: number;
  guides?: number[];
  /** Higher is better (fps). Colours the current value. */
  good?: (v: number) => "good" | "warn" | "bad";
}

const SERIES: Series[] = [
  { key: "fps", label: "Frame rate", unit: "fps", color: "#34d399", get: (s) => s.fps, fmt: n0, floor: 60, guides: [30, 60], good: (v) => (v >= 55 ? "good" : v >= 30 ? "warn" : "bad") },
  { key: "frame", label: "Slowest frame", unit: "ms", color: "#fbbf24", get: (s) => s.frameMax, fmt: n0, floor: 40, guides: [16.7, 33.3], good: (v) => (v <= 20 ? "good" : v <= 50 ? "warn" : "bad") },
  { key: "busy", label: "Main thread in long tasks", unit: "%", color: "#f87171", get: (s) => s.busy, fmt: n0, floor: 100, guides: [50], good: (v) => (v < 10 ? "good" : v < 40 ? "warn" : "bad") },
  { key: "heap", label: "JS memory", unit: "MB", color: "#60a5fa", get: (s) => s.heap, fmt: n1, floor: 10 },
  { key: "draws", label: "Draw calls per frame", unit: "", color: "#f472b6", get: (s) => s.draws, fmt: n0, floor: 10 },
  { key: "net", label: "Network", unit: "KB/s", color: "#a78bfa", get: (s) => s.netKB, fmt: n1, floor: 5 },
];

export default function PerfHud({ settings, visible }: { settings: PerfSettings; visible: boolean }) {
  const [, setVersion] = useState(0);
  const [view, setView] = useState<View>("graphs");
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [gpu, setGpu] = useState<GpuInfo | null>(null);
  const [target, setTarget] = useState<Element | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [note, setNote] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dx: number; dy: number; moved: boolean } | null>(null);

  useEffect(() => {
    startMonitor({ drawCalls: settings.drawCalls });
    const off = subscribe(() => setVersion((v) => v + 1));
    getGpuInfo().then(setGpu);
    return () => {
      off();
      stopMonitor();
    };
    // Started once; the draw-count switch is kept in step below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setDrawCounting(settings.drawCalls);
  }, [settings.drawCalls]);

  // Full screen hides everything outside the full-screen element, so the panel moves into it.
  useEffect(() => {
    const place = () => {
      const fs = document.fullscreenElement;
      setTarget(fs && !/^(CANVAS|VIDEO|IMG|IFRAME)$/.test(fs.tagName) ? fs : document.body);
    };
    place();
    document.addEventListener("fullscreenchange", place);
    return () => document.removeEventListener("fullscreenchange", place);
  }, []);

  // Alt+Shift+P hides and shows the panel (it keeps recording).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.code === "KeyP") {
        e.preventDefault();
        setHidden((h) => !h);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const samples = monitor.samples;
  const last = samples[samples.length - 1];
  const now = last?.t ?? 0;
  const windowed = samples.filter((s) => s.t > now - settings.windowSec * 1000);
  const hovered = hover != null ? nearest(windowed, hover) : null;

  // Dragging: the panel follows the pointer, then snaps to the nearest corner.
  const onDown = (e: ReactPointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const r = panel.current?.getBoundingClientRect();
    if (!r) return;
    grab.current = { dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    const g = grab.current;
    if (!g) return;
    g.moved = true;
    setDrag({ x: e.clientX - g.dx, y: e.clientY - g.dy });
  };
  const onUp = (e: ReactPointerEvent) => {
    const g = grab.current;
    grab.current = null;
    if (!g?.moved) return;
    const right = e.clientX > innerWidth / 2;
    const bottom = e.clientY > innerHeight / 2;
    const corner = `${bottom ? "b" : "t"}${right ? "r" : "l"}` as PerfCorner;
    setDrag(null);
    savePerfSettings({ corner });
  };

  const flash = useCallback((msg: string) => {
    setNote(msg);
    setTimeout(() => setNote(""), 2000);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportSession(), null, 1));
      flash("Copied as JSON");
    } catch {
      flash("Could not copy");
    }
  };

  if (!visible || hidden || !target) return null;

  const status = SERIES[0].good!(last?.fps ?? 60);
  const style = drag ? { left: drag.x, top: drag.y, right: "auto", bottom: "auto" } : undefined;

  const hud = (
    <div
      ref={panel}
      className={`oolo-perf ph-no-capture corner-${settings.corner} ${settings.expanded ? "is-open" : ""} ${drag ? "is-dragging" : ""}`}
      style={style}
      data-ph-mask
      role="complementary"
      aria-label="Performance monitor"
    >
      <div className="op-head" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <span className={`op-dot ${monitor.paused ? "is-paused" : status}`} aria-hidden />
        <div className="op-chips">
          <Chip label="fps" value={last ? n0(last.fps) : "–"} tone={last ? status : undefined} />
          <Chip label="max ms" value={last ? n0(last.frameMax) : "–"} tone={last ? SERIES[1].good!(last.frameMax) : undefined} />
          <Chip label="main" value={last ? `${n0(last.busy)}%` : "–"} tone={last ? SERIES[2].good!(last.busy) : undefined} />
          {last?.heap != null && <Chip label="MB" value={n1(last.heap)} />}
          {last?.draws != null && <Chip label="draws" value={n0(last.draws)} />}
          {gpu && <Chip label="GPU" value={gpu.accel === "on" ? "on" : gpu.accel === "off" ? "off" : "?"} tone={gpu.accel === "on" ? "good" : gpu.accel === "off" ? "bad" : undefined} />}
        </div>
        <div className="op-actions">
          <IconButton label={monitor.paused ? "Resume recording" : "Pause recording"} onClick={() => setPaused(!monitor.paused)}>
            {monitor.paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
          </IconButton>
          <IconButton label="Mark this moment" onClick={() => (addMark(), flash(`Marked M${monitor.marks.length}`))}>
            <path d="M6 3h2v18H6zM9 4h10l-2.5 4L19 12H9z" />
          </IconButton>
          <IconButton label={settings.expanded ? "Fold to one line" : "Open graphs"} onClick={() => savePerfSettings({ expanded: !settings.expanded })}>
            {settings.expanded ? <path d="M7 14l5-5 5 5z" /> : <path d="M7 10l5 5 5-5z" />}
          </IconButton>
          <IconButton label="Turn the monitor off" onClick={() => savePerfSettings({ on: false })}>
            <path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z" />
          </IconButton>
        </div>
      </div>

      {settings.expanded && (
        <div className="op-body">
          <div className="op-sub">
            <span className="op-game">{gameName(last?.game ?? null)}</span>
            <span>
              {monitor.paused ? "Paused" : monitor.throttled ? "Window in background, not recording" : `${Math.round(settings.windowSec / 60)} min`} · {note || "Alt+Shift+P hides"}
            </span>
          </div>
          <div className="op-tabs" role="tablist">
            {VIEWS.map(([v, label]) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? "is-on" : ""} onClick={() => setView(v)}>
                {label}
                {v === "spikes" && monitor.spikes.length > 0 && <span className="op-count">{monitor.spikes.length}</span>}
              </button>
            ))}
          </div>

          {view === "graphs" && (
            <div className="op-graphs">
              {SERIES.filter((s) => (s.key === "heap" ? monitor.supports.memory : s.key === "draws" ? monitor.supports.draws : true)).map((s, i) => (
                <Chart key={s.key} series={s} samples={windowed} now={now} windowSec={settings.windowSec} labels={i === 0} hover={hovered} onHover={setHover} />
              ))}
              {hovered && (
                <p className="op-hint">
                  {clock(hovered.t)} · {gameName(hovered.game)}
                </p>
              )}
            </div>
          )}
          {view === "spikes" && <Spikes />}
          {view === "games" && <Games current={last?.game ?? null} />}
          {view === "network" && <Network />}
          {view === "system" && <System gpu={gpu} last={last} windowed={windowed} />}

          <div className="op-foot">
            <button type="button" onClick={copy}>
              Copy data
            </button>
            <button type="button" onClick={() => (clearSession(), flash("Cleared this session"))}>
              Clear
            </button>
            <span>
              Cost {monitor.overhead.toFixed(1)} ms/s{monitor.supports.draws ? " + draw counting" : ""}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return createPortal(hud, target);
}

function nearest(samples: Sample[], t: number) {
  let best: Sample | null = null;
  for (const s of samples) if (!best || Math.abs(s.t - t) < Math.abs(best.t - t)) best = s;
  return best;
}

function Chip({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" | "bad" }) {
  return (
    <span className={`op-chip ${tone ?? ""}`}>
      <b>{value}</b>
      {label}
    </span>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="op-icon" onClick={onClick} title={label} aria-label={label}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

// ---- Graphs ------------------------------------------------------------------------------------------------------

function Chart({
  series,
  samples,
  now,
  windowSec,
  labels,
  hover,
  onHover,
}: {
  series: Series;
  samples: Sample[];
  now: number;
  windowSec: number;
  labels: boolean;
  hover: Sample | null;
  onHover: (t: number | null) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const values = samples.map(series.get).filter((v): v is number => v != null);
  const cur = hover ? series.get(hover) : values[values.length - 1];
  const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const peak = values.length ? Math.max(...values) : 0;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const t0 = performance.now();
    // The panel's own drawing is not the page's: keep it out of the draw-call count.
    const before = drawCounts.d2;
    draw(c, series, samples, now, windowSec, labels, hover?.t ?? null);
    drawCounts.d2 = before;
    addOverhead(performance.now() - t0);
  });

  const toT = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return now - windowSec * 1000 + ((e.clientX - r.left) / r.width) * windowSec * 1000;
  };

  return (
    <div className="op-chart">
      <div className="op-chart-head">
        <span>{series.label}</span>
        <span>
          <b className={cur != null && series.good ? series.good(cur) : ""}>{cur != null ? series.fmt(cur) : "–"}</b> {series.unit}
          <i>
            {" "}
            avg {series.fmt(avg)} · {series.key === "fps" ? `low ${series.fmt(values.length ? Math.min(...values) : 0)}` : `peak ${series.fmt(peak)}`}
          </i>
        </span>
      </div>
      <canvas ref={ref} data-perf-own="1" onPointerMove={(e) => onHover(toT(e))} onPointerLeave={() => onHover(null)} />
    </div>
  );
}

function draw(c: HTMLCanvasElement, s: Series, samples: Sample[], now: number, windowSec: number, labels: boolean, hoverT: number | null) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (!w || !h) return;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const span = windowSec * 1000;
  const start = now - span;
  const x = (t: number) => ((t - start) / span) * w;
  let top = s.floor;
  for (const p of samples) {
    const v = s.get(p);
    if (v != null && v > top) top = v;
  }
  top *= 1.1;
  const y = (v: number) => h - 2 - (v / top) * (h - 6);

  ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.lineWidth = 1;
  for (const g of s.guides ?? []) {
    if (g > top) continue;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y(g)) + 0.5);
    ctx.lineTo(w, Math.round(y(g)) + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillText(String(Math.round(g)), 2, y(g) - 2);
  }

  // Where the page changed to another game, and the moments marked by hand.
  let prev: Sample | null = null;
  for (const p of samples) {
    if (prev && p.game !== prev.game) {
      const gx = Math.round(x(p.t - 500)) + 0.5;
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
      if (labels) {
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fillText(gameName(p.game).slice(0, 18), gx + 3, 9);
      }
    }
    prev = p;
  }
  for (const m of monitor.marks) {
    if (m.t < start) continue;
    const mx = Math.round(x(m.t)) + 0.5;
    ctx.strokeStyle = "#e879f9";
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, h);
    ctx.stroke();
    ctx.setLineDash([]);
    if (labels) {
      ctx.fillStyle = "#e879f9";
      ctx.fillText(m.label, mx + 3, h - 3);
    }
  }

  // The series: a filled line; gaps where nothing was recorded (hidden tab, paused).
  ctx.strokeStyle = s.color;
  ctx.fillStyle = `${s.color}26`;
  ctx.lineWidth = 1.5;
  let run: [number, number][] = [];
  const flush = () => {
    if (run.length > 1) {
      ctx.beginPath();
      run.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
      ctx.lineTo(run[run.length - 1][0], h);
      ctx.lineTo(run[0][0], h);
      ctx.closePath();
      ctx.fill();
    } else if (run.length === 1) {
      ctx.fillStyle = s.color;
      ctx.fillRect(run[0][0] - 1, run[0][1] - 1, 2, 2);
      ctx.fillStyle = `${s.color}26`;
    }
    run = [];
  };
  let lastT = 0;
  for (const p of samples) {
    const v = s.get(p);
    if (v == null || (lastT && p.t - lastT > 2500)) flush();
    if (v != null) run.push([x(p.t), y(v)]);
    lastT = p.t;
  }
  flush();

  if (hoverT != null) {
    const hx = Math.round(x(hoverT)) + 0.5;
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, 0);
    ctx.lineTo(hx, h);
    ctx.stroke();
  }
}

// ---- Spikes ------------------------------------------------------------------------------------------------------

function Spikes() {
  const [worst, setWorst] = useState(false);
  const list = worst ? [...monitor.spikes].filter((s) => s.kind !== "mark").sort((a, b) => b.weight - a.weight) : [...monitor.spikes].sort((a, b) => b.t - a.t);
  return (
    <div>
      <div className="op-row-head">
        <span>{monitor.spikes.length ? `${monitor.spikes.length} this session` : "Nothing slow yet"}</span>
        <button type="button" onClick={() => setWorst(!worst)}>
          {worst ? "Newest first" : "Worst first"}
        </button>
      </div>
      <ul className="op-list">
        {list.slice(0, 80).map((s, i) => (
          <li key={`${s.t}-${i}`}>
            <span className="op-time">{clock(s.t)}</span>
            <span className={`op-kind k-${s.kind.replace(" ", "-")}`}>{s.kind}</span>
            <b>{s.value}</b>
            <span className="op-detail" title={`${gameName(s.game)} · ${s.detail}`}>
              {gameName(s.game)} · {s.detail}
            </span>
          </li>
        ))}
      </ul>
      {!monitor.supports.loaf && <p className="op-hint">This browser does not name the script behind a long frame. Chrome and Edge do.</p>}
    </div>
  );
}

// ---- Games -------------------------------------------------------------------------------------------------------

function Games({ current }: { current: string | null }) {
  const rows = Object.values(monitor.report)
    .filter((r) => r.seconds > 0)
    .map((r) => ({ ...r, fps: r.fpsSum / r.seconds, busy: r.busySum / r.seconds, low: (r.below30 / r.seconds) * 100 }))
    .sort((a, b) => b.busy + b.low - (a.busy + a.low));
  return (
    <div>
      <p className="op-hint">Every visit in this browser, heaviest first (main-thread load + time under 30 fps). Clear it at /developer → Performance.</p>
      <table className="op-table">
        <thead>
          <tr>
            <th>Page</th>
            <th>fps</th>
            <th title="Seconds under 30 fps">&lt;30</th>
            <th title="Main thread in long tasks">main</th>
            <th>MB</th>
            <th>draws</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className={r.key === (current ?? OTHER_PAGES) ? "is-now" : ""}>
              <td title={`${n0(r.seconds)} s recorded · ${r.spikes} spikes · worst frame ${n0(r.worstFrame)} ms`}>{r.key === OTHER_PAGES ? "Site pages" : gameName(r.key)}</td>
              <td className={r.fps < 30 ? "bad" : r.fps < 55 ? "warn" : ""}>{n0(r.fps)}</td>
              <td className={r.low > 10 ? "bad" : r.low > 2 ? "warn" : ""}>{n0(r.low)}%</td>
              <td className={r.busy > 40 ? "bad" : r.busy > 10 ? "warn" : ""}>{n0(r.busy)}%</td>
              <td>{r.heapPeak ? n0(r.heapPeak) : "–"}</td>
              <td>{r.drawSecs ? n0(r.drawSum / r.drawSecs) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Network -----------------------------------------------------------------------------------------------------

function Network() {
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean } }).connection;
  const total = monitor.samples.reduce((a, s) => a + s.netKB, 0);
  const reqs = monitor.samples.reduce((a, s) => a + s.reqs, 0);
  return (
    <div>
      <dl className="op-dl">
        <dt>Status</dt>
        <dd className={navigator.onLine ? "good" : "bad"}>{navigator.onLine ? "Online" : "Offline"}</dd>
        {conn && (
          <>
            <dt>Connection</dt>
            <dd>
              {conn.effectiveType?.toUpperCase() ?? "?"} · {conn.downlink ?? "?"} Mb/s · {conn.rtt ?? "?"} ms round trip{conn.saveData ? " · data saver" : ""}
            </dd>
          </>
        )}
        <dt>This session</dt>
        <dd>
          {n0(reqs)} requests · {total >= 1024 ? `${(total / 1024).toFixed(1)} MB` : `${n0(total)} KB`}
        </dd>
      </dl>
      <ul className="op-list">
        {[...monitor.requests].reverse().map((r, i) => (
          <li key={`${r.t}-${i}`}>
            <span className="op-time">{clock(r.t)}</span>
            <span className="op-kind">{r.type}</span>
            <b className={r.ms > 1000 ? "bad" : r.ms > 300 ? "warn" : ""}>{n0(r.ms)} ms</b>
            <span className="op-detail" title={r.name}>
              {r.cached ? "cache" : `${n1(r.kb)} KB`} · {r.name.replace(/^https?:\/\//, "")}
            </span>
          </li>
        ))}
      </ul>
      <p className="op-hint">Sizes are 0 for files from cache and for other sites that do not share timing. WebSocket traffic is not counted.</p>
    </div>
  );
}

// ---- System ------------------------------------------------------------------------------------------------------

function System({ gpu, last, windowed }: { gpu: GpuInfo | null; last: Sample | undefined; windowed: Sample[] }) {
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
  const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const refresh = windowed.reduce((a, s) => Math.max(a, s.fps), 0);
  const ctx = contextsCreated;
  return (
    <div>
      <div className={`op-accel ${gpu?.accel ?? ""}`}>
        <b>Graphics acceleration {gpu ? gpu.accel : "…"}</b>
        <span>{gpu?.why ?? "Checking the GPU"}</span>
      </div>
      <dl className="op-dl">
        <dt>GPU</dt>
        <dd>{gpu?.renderer || "Hidden by the browser"}</dd>
        <dt>Vendor</dt>
        <dd>{gpu?.vendor || "–"}</dd>
        <dt>WebGL</dt>
        <dd>
          {gpu ? (gpu.webgl === "none" ? "Unavailable" : `${gpu.webgl === "webgl2" ? "WebGL 2" : "WebGL 1"} · max texture ${gpu.maxTexture}`) : "…"}
        </dd>
        <dt>WebGPU</dt>
        <dd>{gpu ? (gpu.webgpu === "none" ? "Unavailable" : `${gpu.webgpu === "fallback" ? "Software fallback" : "Available"}${gpu.webgpuAdapter ? ` · ${gpu.webgpuAdapter}` : ""}`) : "…"}</dd>
        <dt>GPU load</dt>
        <dd>Not visible to web pages. Draw calls per frame and canvas memory stand in for it.</dd>
        <dt>Canvases</dt>
        <dd>
          {last ? `${last.canvases} on page · ${n1(last.canvasMB)} MB of pixels` : "–"} · made {ctx["2d"]} 2D, {ctx.webgl + ctx.webgl2} WebGL
        </dd>
        <dt>CPU</dt>
        <dd>
          {navigator.hardwareConcurrency || "?"} threads{monitor.pressure ? ` · computer pressure ${monitor.pressure}` : ""}
        </dd>
        <dt>Memory</dt>
        <dd>
          {mem ? `${n1(mem.usedJSHeapSize / 1048576)} of ${n0(mem.jsHeapSizeLimit / 1048576)} MB JS heap` : "JS heap not exposed here"}
          {deviceMem ? ` · device ${deviceMem} GB+` : ""}
        </dd>
        <dt>Page</dt>
        <dd>{last ? `${n0(last.nodes)} elements` : "–"}</dd>
        <dt>Display</dt>
        <dd>
          {screen.width}×{screen.height} at {devicePixelRatio}x · window {innerWidth}×{innerHeight} · ~{refresh || "?"} Hz
        </dd>
        <dt>Input delay</dt>
        <dd className={monitor.worstInput > 200 ? "bad" : monitor.worstInput > 100 ? "warn" : ""}>{monitor.supports.event ? `${n0(monitor.worstInput)} ms worst tap or key` : "Not measured in this browser"}</dd>
        {monitor.battery && (
          <>
            <dt>Battery</dt>
            <dd>
              {Math.round(monitor.battery.level * 100)}% · {monitor.battery.charging ? "charging" : "on battery (may slow the CPU)"}
            </dd>
          </>
        )}
        <dt>Monitor cost</dt>
        <dd>{monitor.overhead.toFixed(2)} ms per second</dd>
      </dl>
    </div>
  );
}
