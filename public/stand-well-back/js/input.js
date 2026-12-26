// Keyboard, touch, mouse and gamepad, all turned into the same few calls:
// flip(side, on), pull(on), nudge(dx), pause(), skip().
const KEYS = { KeyZ: 'L', KeyA: 'L', ArrowLeft: 'L', ShiftLeft: 'L', Slash: 'R', KeyL: 'R', KeyD: 'R', ArrowRight: 'R', ShiftRight: 'R' };

export class Input {
  constructor(el, on) {
    this.on = on; this.held = { L: new Set(), R: new Set() }; this.puller = null; this.touch = matchMedia('(pointer: coarse)').matches; this.pad = {}; this.points = new Map();
    addEventListener('keydown', (e) => this.#key(e, true)); addEventListener('keyup', (e) => this.#key(e, false));
    addEventListener('blur', () => this.release());
    el.addEventListener('pointerdown', (e) => this.#down(e)); addEventListener('pointermove', (e) => this.#move(e));
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => this.#up(e));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('dblclick', (e) => e.preventDefault());
  }
  press(side, who, on) { const s = this.held[side], was = s.size; on ? s.add(who) : s.delete(who); if (!!was !== !!s.size) this.on.flip(side, !!s.size); }
  #pull(who, on) { if (on ? this.puller : this.puller !== who) return; this.puller = on ? who : null; this.on.pull(on); }
  release() { for (const side of ['L', 'R']) { if (this.held[side].size) { this.held[side].clear(); this.on.flip(side, false); } } if (this.puller) { this.puller = null; this.on.pull(false, true); } this.points.clear(); }

  #key(e, on) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (on && !e.repeat) this.on.wake();
    if (!this.on.live()) { if (on && !e.repeat) this.on.menu(e); return; }
    const side = KEYS[e.code]; if (on) this.touch = false;
    if (side) { e.preventDefault(); if (!e.repeat) this.press(side, e.code, on); }
    else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) this.#pull(e.code, on); }
    else if (on && !e.repeat) {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); this.on.nudge(0); } else if (e.code === 'KeyX' || e.code === 'KeyQ') this.on.nudge(1); else if (e.code === 'Period' || e.code === 'KeyE') this.on.nudge(-1);
      else if (e.code === 'Escape' || e.code === 'KeyP') this.on.pause(); else if (e.code === 'KeyM') this.on.mute();
    }
  }
  #down(e) {
    this.on.wake(); if (e.button > 0 && e.pointerType === 'mouse') return; e.preventDefault(); if (document.activeElement !== document.body) document.activeElement?.blur?.();
    if (e.pointerType !== 'mouse') this.touch = true;
    if (!this.on.live()) { this.on.skip(); return; }
    const p = { x: e.clientX, y: e.clientY, t: e.timeStamp, side: e.clientX < innerWidth / 2 ? 'L' : 'R' }; this.points.set(e.pointerId, p);
    if (this.on.aiming()) { p.pull = true; this.#pull(e.pointerId, true); } else this.press(p.side, e.pointerId, true);
  }
  #move(e) {   // a quick swipe up is a nudge
    const p = this.points.get(e.pointerId); if (!p || p.pull || p.nudged) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (e.timeStamp - p.t < 260 && Math.hypot(dx, dy) > 56 && -dy > Math.abs(dx) * 0.4) { p.nudged = true; this.on.nudge(Math.abs(dx) > -dy * 0.8 ? Math.sign(dx) : 0); }
  }
  #up(e) { const p = this.points.get(e.pointerId); if (!p) return; this.points.delete(e.pointerId); if (p.pull) this.#pull(e.pointerId, false); else this.press(p.side, e.pointerId, false); }

  poll() {   // gamepads have no events
    const pads = navigator.getGamepads?.() || [], g = [...pads].find((x) => x?.connected && x.mapping === 'standard'); if (!g) return;
    const b = (i) => g.buttons[i]?.pressed, now = { L: b(4) || b(6) || b(14), R: b(5) || b(7) || b(1), A: b(0), up: b(12) || b(3), X: b(2), start: b(9) }, was = this.pad; this.pad = now;
    const edge = (k) => !!now[k] !== !!was[k]; if (Object.keys(now).some((k) => edge(k) && now[k])) this.on.wake();
    if (!this.on.live()) { for (const [k, code] of [['L', 'ArrowLeft'], ['R', 'ArrowRight'], ['A', 'Enter'], ['start', 'Escape']]) if (edge(k) && now[k]) this.on.menu({ code, preventDefault() {}, pad: true }); return; }
    for (const s of ['L', 'R']) if (edge(s)) this.press(s, 'pad', now[s]);
    if (edge('A')) this.#pull('pad', now.A); if (edge('up') && now.up) this.on.nudge(0); if (edge('X') && now.X) this.on.nudge(1); if (edge('start') && now.start) this.on.pause();
  }
}
