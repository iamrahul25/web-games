// Keyboard, touch (buttons or slide), tilt and gamepad, merged into one input state.
import { clamp, damp } from './util.js';
import { save } from './save.js';
const $ = (s) => document.querySelector(s);
const K = {}, MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'g', KeyW: 'g', ArrowDown: 'b', KeyS: 'b', Space: 'd', ShiftLeft: 'n', ShiftRight: 'n', KeyN: 'n', KeyX: 'n' };
export const T = { steer: 0, analog: false, d: false, n: false, b: false, g: false };
export const state = { touch: matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1 && !matchMedia('(pointer: fine)').matches, active: false, tiltOk: false, last: 'key' };
let tilt = 0, cur = 0; const hooks = {};
export const on = (k, f) => { hooks[k] = f; };

addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input,select') && e.code !== 'Escape') return;
  const m = MAP[e.code]; if (m && state.active) { K[m] = true; e.preventDefault(); state.last = 'key'; }
  if (!e.repeat && hooks.key) hooks.key(e);
});
addEventListener('keyup', (e) => { const m = MAP[e.code]; if (m) K[m] = false; });
export function clear() { for (const k in K) K[k] = false; ptrs.clear(); Object.assign(T, { steer: 0, d: false, n: false, b: false, g: false }); paint(); cur = 0; }
addEventListener('blur', () => clear());

const ptrs = new Map();
function paint() { const z = $('#touch'); if (!z) return; for (const [id, v] of [['#t-l', T.steer < -0.15], ['#t-r', T.steer > 0.15], ['#t-d', T.d], ['#t-n', T.n], ['#t-b', T.b], ['#t-g', T.g]]) { const e = $(id); if (e._on !== v) { e._on = v; e.classList.toggle('on', v); } } }
function solve() {
  let st = 0; T.d = T.n = T.b = T.g = false;
  for (const p of ptrs.values()) {
    if (p.zone === 'steer') st = save.set.steer === 'slide' ? clamp((p.x - p.x0) / (58 / save.set.sens), -1, 1) : p.x < p.mid ? -1 : 1;
    else { let best = 1e9, hit = null; for (const b of p.btns) { const d = Math.hypot(p.x - b.x, p.y - b.y) / b.r; if (d < best) { best = d; hit = b.k; } } if (hit && best < 1.7) T[hit] = true; }
  }
  T.steer = st; T.analog = save.set.steer === 'slide'; paint();
}
export function bindTouch() {
  for (const zone of ['steer', 'act']) {
    const el = $('#z-' + zone);
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); state.last = 'touch'; const r = el.getBoundingClientRect(); try { el.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      const p = { zone, x: e.clientX, y: e.clientY, x0: e.clientX, mid: r.left + r.width / 2 };
      if (zone === 'steer' && save.set.steer !== 'slide') { const a = $('#t-l').getBoundingClientRect(), b = $('#t-r').getBoundingClientRect(); p.mid = (a.right + b.left) / 2; }
      if (zone === 'act') p.btns = ['d', 'n', 'b', 'g'].map((k) => ({ k, q: $('#t-' + k).getBoundingClientRect() })).filter((b) => b.q.width).map((b) => ({ k: b.k, x: b.q.left + b.q.width / 2, y: b.q.top + b.q.height / 2, r: b.q.width / 2 }));
      ptrs.set(e.pointerId, p); solve();
    });
    el.addEventListener('pointermove', (e) => { const p = ptrs.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (zone === 'steer' && save.set.steer === 'slide') p.x0 = clamp(p.x0, p.x - 75, p.x + 75); solve(); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, (e) => { if (ptrs.delete(e.pointerId)) solve(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
function onTilt(e) {
  if (e.beta == null) return; state.tiltOk = true; const a = (screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0;
  const v = a === 90 ? e.beta : a === 270 || a === -90 ? -e.beta : a === 180 ? -e.gamma : e.gamma; tilt = clamp((v / 24) * save.set.sens, -1, 1); if (Math.abs(tilt) < 0.07) tilt = 0;
}
/** Returns '' when tilt is available, otherwise a reason to show the player. */
export async function enableTilt() {
  if (!window.isSecureContext) return 'Tilt needs an https:// address. Use buttons or slide for now.'; if (!window.DeviceOrientationEvent) return 'This device has no tilt sensor.';
  try { if (DeviceOrientationEvent.requestPermission && (await DeviceOrientationEvent.requestPermission()) !== 'granted') return 'Motion access was not allowed.'; } catch { return 'Tap the Tilt button again to allow motion access.'; }
  removeEventListener('deviceorientation', onTilt); addEventListener('deviceorientation', onTilt); return '';
}
if (save.set.steer === 'tilt' && window.isSecureContext && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', onTilt);

/** Fill a car's input object for this frame. */
export function read(o, dt) {
  let st = (K.r ? 1 : 0) - (K.l ? 1 : 0), gas = K.g ? 1 : 0, br = K.b ? 1 : 0, d = !!K.d, n = !!K.n, raw = false;
  if (T.steer) { st = T.steer; raw = T.analog; } else if (save.set.steer === 'tilt' && state.tiltOk && !st) { st = tilt; raw = true; }
  d = d || T.d; n = n || T.n; if (T.b) br = 1; if (T.g) gas = 1;
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) {
    if (!p || !p.connected) continue; const b = (i) => (p.buttons[i] ? p.buttons[i].value : 0), ax = p.axes[0] || 0, s = Math.abs(ax) > 0.12 ? ax : b(15) - b(14); if (s) { st = s; raw = true; }
    gas = Math.max(gas, b(7)); br = Math.max(br, b(6)); d = d || b(2) > 0.5 || b(5) > 0.5; n = n || b(0) > 0.5; if (b(9) > 0.5 && !read.st && hooks.pause) hooks.pause(); read.st = b(9) > 0.5; break;
  }
  if ((state.last === 'touch' || state.touch || save.set.steer === 'tilt') ? save.set.autoGas : false) gas = 1; if (br) gas = 0;
  const sens = save.set.sens; cur = raw ? damp(cur, clamp(st, -1, 1), 22, dt) : damp(cur, st, (st ? 9 : 13) * sens, dt); if (Math.abs(cur) < 0.01) cur = 0;
  o.steer = clamp(cur, -1, 1); o.gas = gas; o.brake = br; o.drift = d; o.nitro = n; return o;
}
