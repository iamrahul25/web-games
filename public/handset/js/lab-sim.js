// Puts the phone's attitude into words and ticks off the test positions. No drawing in here.
import { turn, inverse, clamp } from './motion.js';
const DEG = 180 / Math.PI, wrap = a => ((a + 540) % 360 + 360) % 360 - 180;

/** Which way up the phone is. Only gravity matters here, so this never drifts. */
export function pose(q) {
  const [x, y, z] = turn(inverse(q), [0, 0, 1]), top = Math.asin(clamp(y, -1, 1)) * DEG, side = Math.asin(clamp(-x, -1, 1)) * DEG; let id, name;
  if (y > .85) [id, name] = ['up', 'Upright']; else if (y < -.85) [id, name] = ['down', 'Upside down'];
  else if (x > .85) [id, name] = ['left', 'On its left side']; else if (x < -.85) [id, name] = ['right', 'On its right side'];
  else if (z > .85) [id, name] = ['face', 'Flat, screen up']; else if (z < -.85) [id, name] = ['back', 'Flat, screen down'];
  else if (Math.abs(x) > Math.abs(y)) name = x < 0 ? 'Tilted right' : 'Tilted left'; else name = y > 0 ? (z > 0 ? 'Leaning back' : 'Leaning forward') : 'Top edge down';
  const say = (v, a, b) => Math.abs(v) < 4 ? null : `${v > 0 ? a : b} ${Math.round(Math.abs(v))}°`;
  return { id: id || null, name, top, side, text: [say(top, 'top edge up', 'top edge down'), say(side, 'right side down', 'left side down')].filter(Boolean).join(', ') || 'level' };
}

/** Turning left and right on the spot, measured from wherever "forward" was set. Lying flat, the top edge points the way; held up, the back does. On its side neither can be told apart, so the last direction stands. */
export class Heading {
  constructor() { this.zero = null; this.last = null; }
  yaw(q) { const y = turn(q, [0, 1, 0]), z = turn(q, [0, 0, 1]); if (Math.hypot(y[2], z[2]) > .6) { const f = Math.abs(y[2]) > Math.abs(z[2]) ? [-z[0], -z[1]] : y; this.last = Math.atan2(f[0], f[1]) * DEG; } return this.last; }
  forward(q) { this.last = null; this.zero = this.yaw(q); } // set on its side: waits until the phone next points somewhere
  read(q) { const a = this.yaw(q); if (a === null) return 0; if (this.zero === null) this.zero = a; return wrap(a - this.zero); }
}
/** 'turnL', 'turnR' or null. Past 140 degrees it is facing back at you, not turned to a side. */
export const turned = a => Math.abs(a) > 40 && Math.abs(a) < 140 ? (a < 0 ? 'turnL' : 'turnR') : null;

export const STEPS = [['up', 'Upright'], ['down', 'Upside down'], ['left', 'Left side'], ['right', 'Right side'], ['face', 'Screen up'], ['back', 'Screen down'], ['turnL', 'Turn left'], ['turnR', 'Turn right'], ['swing', 'Swing'], ['shake', 'Shake']];
export class Checklist {
  constructor() { this.done = new Set(); this.at = null; this.since = 0; this.side = null; this.turnedAt = 0; this.jolts = []; this.swing = false; }
  /** t in ms. Returns the ids ticked off by this sample. */
  see({ q, a, r, heading }, t) {
    const now = [], tick = id => { if (!this.done.has(id)) { this.done.add(id); now.push(id); } };
    if (q) { const id = pose(q).id, side = turned(heading || 0); if (id !== this.at) { this.at = id; this.since = t; } else if (id && t - this.since > 350) tick(id); if (side !== this.side) { this.side = side; this.turnedAt = t; } else if (side && t - this.turnedAt > 350) tick(side); }
    const push = a ? Math.hypot(...a) : 0, spin = r ? Math.hypot(...r) : 0;
    if (a && push > 11) { const k = [0, 1, 2].reduce((m, i) => Math.abs(a[i]) > Math.abs(a[m]) ? i : m, 0), way = k * 2 + (a[k] > 0), l = this.jolts.at(-1); if (!l || l.way !== way) this.jolts.push({ t, way }); } this.jolts = this.jolts.filter(j => t - j.t < 1100); if (this.jolts.length >= 4) tick('shake');
    if (spin > 420) tick('swing'); return now;
  }
}
