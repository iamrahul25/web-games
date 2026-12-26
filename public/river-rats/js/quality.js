// High and Low graphics. Auto starts from what the device reports, then watches real frames and drops to Low if they lag.
import { save, store } from './save.js';
export let low = false;
const root = document.documentElement;
const weak = () => (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function apply() {
  const g = save.set.gfx;
  low = g === 'low' || (g === 'auto' && (save.autoLow || weak()));
  root.dataset.q = low ? 'low' : 'high';
  root.dataset.four = save.set.four ? '1' : '';
}

// True when a run of frame times (ms) shows a device that cannot keep up.
export function lagging(frames) {
  const f = frames.filter((x) => x < 250);
  if (f.length < 60) return false;
  return f.filter((x) => x > 24).length / f.length > 0.3;
}
let bad = 0, until = 0, on = false, last = 0, frames = [];
// Called when something starts moving, so nothing is measured (or drawn) while the table is still.
export function watch(ms) {
  if (low || save.set.gfx !== 'auto') return;
  until = Math.max(until, performance.now() + ms);
  if (on) return;
  on = true; last = 0;
  requestAnimationFrame(function tick(now) {
    // A window in the background is slowed down by the browser, which says nothing about the device.
    if (last && document.hasFocus()) frames.push(now - last);
    last = now;
    if (frames.length >= 120) {
      if (lagging(frames) && ++bad > 1) { save.autoLow = true; store(); apply(); on = false; return; }
      frames = frames.slice(60);
    }
    if (now < until && !low) requestAnimationFrame(tick); else on = false;
  });
}

const box = document.getElementById('fps');
let fpsOn = false;
export function fpsMeter() {
  box.hidden = !save.set.fps;
  if (!save.set.fps || fpsOn) return;
  fpsOn = true;
  let n = 0, from = performance.now();
  requestAnimationFrame(function tick(now) {
    if (!save.set.fps) { fpsOn = false; return; }
    n++;
    if (now - from >= 500) { box.textContent = `${Math.round(n * 1000 / (now - from))} fps, ${low ? 'low' : 'high'}`; n = 0; from = now; }
    requestAnimationFrame(tick);
  });
}
