"use client";

// The performance monitor's switch and settings, this browser's graphics check, and the per-game load report the
// monitor builds up in this browser. Works without the backend.
import { useEffect, useState } from "react";
import { playPath } from "@/games/links";
import { getGpuInfo, type GpuInfo } from "@/lib/perf/gpu";
import { clearReport, type GameReport, loadReport, monitor, OTHER_PAGES } from "@/lib/perf/monitor";
import { loadPerfSettings, PERF_DEFAULTS, PERF_EVENT, type PerfCorner, type PerfSettings, type PerfWindow, savePerfSettings } from "@/lib/perf/settings";
import { gameTitle, GameIcon } from "../meta";

const CORNERS: [PerfCorner, string][] = [
  ["tl", "Top left"],
  ["tr", "Top right"],
  ["bl", "Bottom left"],
  ["br", "Bottom right"],
];
const WINDOWS: [PerfWindow, string][] = [
  [60, "1 min"],
  [300, "5 min"],
  [900, "15 min"],
];

const n0 = (v: number) => Math.round(v).toLocaleString();
const ago = (t: number) => {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};
const duration = (s: number) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);

export function PerformanceView() {
  const [s, setS] = useState<PerfSettings>(PERF_DEFAULTS);
  const [ready, setReady] = useState(false);
  const [gpu, setGpu] = useState<GpuInfo | null>(null);
  const [report, setReport] = useState<Record<string, GameReport>>({});

  useEffect(() => {
    const read = () => setS(loadPerfSettings());
    read();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setReady(true);
    getGpuInfo().then(setGpu);
    window.addEventListener(PERF_EVENT, read);
    // While the monitor runs, its report grows each second; otherwise read what earlier visits stored.
    const pull = () => setReport(monitor.running ? { ...monitor.report } : loadReport());
    pull();
    const timer = setInterval(pull, 2000);
    return () => {
      window.removeEventListener(PERF_EVENT, read);
      clearInterval(timer);
    };
  }, []);

  const set = (patch: Partial<PerfSettings>) => setS(savePerfSettings(patch));

  const rows = Object.values(report)
    .filter((r) => r.seconds > 0)
    .map((r) => ({ ...r, fps: r.fpsSum / r.seconds, busy: r.busySum / r.seconds, low: (r.below30 / r.seconds) * 100 }))
    .sort((a, b) => b.busy + b.low - (a.busy + a.low));

  const download = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), userAgent: navigator.userAgent, gpu, report }, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `oolo-performance-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const reset = () => {
    if (!window.confirm("Erase the performance report kept in this browser? This can't be undone.")) return;
    clearReport();
    setReport({});
  };

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-4">
        <p className="text-sm text-(--d-sub)">
          A floating panel over every page of this tab: frame rate, main-thread load, memory, draw calls and network, with graphs and a log of slow moments. Only this browser sees it.
        </p>

        <section className="dash-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-semibold">Performance monitor</h2>
              <p className="mt-1 text-sm text-(--d-sub)">Records once a second while a page is open and visible. Alt+Shift+P hides the panel without stopping it.</p>
            </div>
            <Switch on={s.on} disabled={!ready} label="Performance monitor" onClick={() => set({ on: !s.on })} />
          </div>

          <div className="mt-5 space-y-4">
            <Field label="Show on">
              <Segmented
                value={s.gamesOnly ? "games" : "all"}
                options={[
                  ["all", "Every page"],
                  ["games", "Games only"],
                ]}
                onPick={(v) => set({ gamesOnly: v === "games" })}
                disabled={!ready}
              />
            </Field>
            <Field label="Graph history">
              <Segmented value={String(s.windowSec)} options={WINDOWS.map(([v, l]) => [String(v), l])} onPick={(v) => set({ windowSec: Number(v) as PerfWindow })} disabled={!ready} />
            </Field>
            <Field label="Corner">
              <Segmented value={s.corner} options={CORNERS} onPick={(v) => set({ corner: v as PerfCorner })} disabled={!ready} />
            </Field>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Count draw calls</p>
                <p className="mt-0.5 text-xs text-(--d-sub)">Counts canvas drawing per frame, the closest a page can get to GPU work. Adds a little cost to every draw. Reload a game after changing it.</p>
              </div>
              <Switch on={s.drawCalls} disabled={!ready} label="Count draw calls" onClick={() => set({ drawCalls: !s.drawCalls })} small />
            </div>
          </div>
        </section>

        <section className="dash-card p-5">
          <h2 className="text-[15px] font-semibold">Graphics in this browser</h2>
          {!gpu ? (
            <p className="mt-2 text-sm text-(--d-sub)">Checking…</p>
          ) : (
            <>
              <p className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${gpu.accel === "on" ? "bg-emerald-500/15 text-emerald-600" : "bg-rose-500/15 text-rose-600"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${gpu.accel === "on" ? "bg-emerald-400" : "bg-rose-400"}`} />
                Graphics acceleration {gpu.accel}
              </p>
              <p className="mt-2 text-sm text-(--d-sub)">{gpu.why}</p>
              <dl className="mt-3 grid grid-cols-[88px_1fr] gap-x-3 gap-y-1.5 text-sm">
                <dt className="text-(--d-faint)">GPU</dt>
                <dd className="break-words">{gpu.renderer || "Hidden by the browser"}</dd>
                <dt className="text-(--d-faint)">WebGL</dt>
                <dd>{gpu.webgl === "none" ? "Unavailable" : `${gpu.webgl === "webgl2" ? "WebGL 2" : "WebGL 1"} · max texture ${gpu.maxTexture}`}</dd>
                <dt className="text-(--d-faint)">WebGPU</dt>
                <dd className="break-words">{gpu.webgpu === "none" ? "Unavailable" : `${gpu.webgpu === "fallback" ? "Software fallback" : "Available"}${gpu.webgpuAdapter ? ` · ${gpu.webgpuAdapter}` : ""}`}</dd>
                <dt className="text-(--d-faint)">CPU</dt>
                <dd>{navigator.hardwareConcurrency || "?"} threads</dd>
              </dl>
            </>
          )}
        </section>
      </div>

      <div className="min-w-0 space-y-5 xl:col-span-8">
        <section className="dash-card min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
            <div>
              <h2 className="text-[15px] font-semibold">Load by game</h2>
              <p className="mt-0.5 text-xs text-(--d-sub)">Every second the monitor recorded in this browser, heaviest first. Play each game for a minute with the monitor on to compare them.</p>
            </div>
            <span className="flex gap-2">
              <button type="button" onClick={download} disabled={!rows.length} className="rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover) disabled:opacity-40">
                Download JSON
              </button>
              <button type="button" onClick={reset} disabled={!rows.length} className="rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 ring-1 ring-rose-400/40 hover:bg-rose-500/15 disabled:opacity-40">
                Clear
              </button>
            </span>
          </header>
          {rows.length === 0 ? (
            <p className="border-t border-(--d-line) px-5 py-10 text-center text-sm text-(--d-sub)">{s.on ? "Open a game: its numbers appear here within a few seconds." : "Turn the monitor on and open a game."}</p>
          ) : (
            <div className="overflow-x-auto border-t border-(--d-line)">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-xs text-(--d-faint)">
                  <tr className="[&>th]:px-3 [&>th]:py-2 [&>th]:text-right [&>th]:font-medium">
                    <th className="!text-left !pl-5">Game</th>
                    <th title="Time recorded">Time</th>
                    <th title="Average frames per second">Avg fps</th>
                    <th title="Share of seconds under 30 fps">Under 30</th>
                    <th title="Average share of time the main thread spent in long tasks (stands in for CPU)">Main thread</th>
                    <th title="Slowest single frame">Worst frame</th>
                    <th title="Peak JS memory">Peak MB</th>
                    <th title="Canvas draw calls per frame">Draws</th>
                    <th title="Long frames, slow inputs, slow requests, low-fps runs">Spikes</th>
                    <th className="!pr-5">Last</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key} className="border-t border-(--d-line) [&>td]:px-3 [&>td]:py-2 [&>td]:text-right">
                      <td className="!pl-5 !text-left">
                        {r.key === OTHER_PAGES ? (
                          <span className="text-(--d-sub)">Site pages (not a game)</span>
                        ) : (
                          <a href={playPath(r.key)} className="inline-flex items-center gap-2 font-medium hover:text-(--d-accent)">
                            <GameIcon slug={r.key} size={22} />
                            <span className="truncate">{gameTitle(r.key)}</span>
                          </a>
                        )}
                      </td>
                      <td className="text-(--d-sub)">{duration(r.seconds)}</td>
                      <td className={tone(r.fps < 30, r.fps < 55)}>{n0(r.fps)}</td>
                      <td className={tone(r.low > 10, r.low > 2)}>{n0(r.low)}%</td>
                      <td className={tone(r.busy > 40, r.busy > 10)}>{n0(r.busy)}%</td>
                      <td className={tone(r.worstFrame > 200, r.worstFrame > 50)}>{n0(r.worstFrame)} ms</td>
                      <td>{r.heapPeak ? n0(r.heapPeak) : "–"}</td>
                      <td>{r.drawSecs ? n0(r.drawSum / r.drawSecs) : "–"}</td>
                      <td>{r.spikes}</td>
                      <td className="!pr-5 whitespace-nowrap text-(--d-faint)">{ago(r.lastSeen)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="dash-card p-5">
          <h2 className="text-[15px] font-semibold">Reading the numbers</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <Explain term="Frame rate">Frames the browser drew each second. Under 30 feels choppy. A 120 Hz screen tops out at 120.</Explain>
            <Explain term="Slowest frame">The longest gap between two frames that second. Over 50 ms is a visible hitch.</Explain>
            <Explain term="Main thread">Share of each second spent in tasks over 50 ms. This is the tab&apos;s CPU load as far as a page can see it: per-tab CPU % is not exposed.</Explain>
            <Explain term="Draw calls">Canvas drawing per frame (2D operations and WebGL draws). Browsers do not expose GPU load; this and canvas memory stand in for it.</Explain>
            <Explain term="JS memory">JavaScript heap in use (Chrome and Edge). A line that only climbs while playing points to a leak.</Explain>
            <Explain term="Spikes">Long frames name the script and function behind them in Chrome and Edge. Slow inputs are taps or keys that took over 200 ms to show.</Explain>
          </dl>
        </section>
      </div>
    </div>
  );
}

const tone = (bad: boolean, warn: boolean) => (bad ? "font-semibold text-rose-600" : warn ? "text-amber-600" : "");

function Switch({ on, disabled, label, onClick, small }: { on: boolean; disabled: boolean; label: string; onClick: () => void; small?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative shrink-0 rounded-full transition-colors disabled:opacity-40 ${small ? "h-6 w-10" : "h-7 w-12"} ${on ? "bg-emerald-500" : "bg-(--d-line)"}`}
    >
      <span className={`absolute top-1 left-1 rounded-full bg-white shadow transition-transform ${small ? "h-4 w-4" : "h-5 w-5"} ${on ? (small ? "translate-x-4" : "translate-x-5") : ""}`} />
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}

function Segmented({ value, options, onPick, disabled }: { value: string; options: [string, string][]; onPick: (v: string) => void; disabled: boolean }) {
  return (
    <div role="radiogroup" className="inline-flex flex-wrap rounded-lg bg-(--d-hover) p-0.5 ring-1 ring-(--d-line)">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          disabled={disabled}
          onClick={() => onPick(v)}
          className={`rounded-md px-3 py-1 text-[13px] font-medium transition disabled:opacity-40 ${value === v ? "bg-(--d-card) text-(--d-ink) shadow-sm ring-1 ring-(--d-line)" : "text-(--d-sub) hover:text-(--d-ink)"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Explain({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-medium">{term}</dt>
      <dd className="mt-0.5 text-(--d-sub)">{children}</dd>
    </div>
  );
}
