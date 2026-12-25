// Mouse, keyboard and touch all end up as: a direction, an aim, and "bite".
import { clamp, dist, wrap } from './util.js';
export class Input {
  constructor(el, hooks) {
    this.keys = new Set(); this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.touch = matchMedia('(pointer: coarse)').matches; this.stick = null; this.held = false; this.want = 0; this.usingKeys = false; this.live = false; this.hooks = hooks;
    this.stickEl = document.getElementById('stick'); this.nub = document.getElementById('nub'); this.biteEl = document.getElementById('bite'); this.setTouch(this.touch);
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return; hooks.wake(); if (e.repeat) return;
      if (e.code === 'Escape' || e.code === 'KeyP') return hooks.pause(); if (!this.live) return;
      if (/^Digit[123]$/.test(e.code)) return hooks.pick(+e.code[5] - 1);
      if (e.code === 'Space') { e.preventDefault(); this.press(); }
      if (/^(Arrow|Key[WASD]$)/.test(e.code)) { e.preventDefault(); this.keys.add(e.code); this.usingKeys = true; }
    });
    addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'Space') this.held = false; });
    addEventListener('blur', () => { this.keys.clear(); this.held = false; this.drop(); });
    el.addEventListener('pointerdown', e => {
      hooks.wake(); this.setTouch(e.pointerType !== 'mouse'); if (!this.live) return hooks.poke(e.clientX, e.clientY);
      if (e.pointerType === 'mouse') { this.usingKeys = this.keys.size > 0; this.move(e); if (e.button === 0) this.press(); return; }
      e.preventDefault(); el.setPointerCapture?.(e.pointerId);
      if (!this.stick && e.clientX < innerWidth * 0.62) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; this.show(); } else this.press();
    });
    addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { this.move(e); if (this.live && this.touch) this.setTouch(false); return; }
      const s = this.stick; if (!s || s.id !== e.pointerId) return;
      const R = 52; let dx = e.clientX - s.x, dy = e.clientY - s.y; const d = Math.hypot(dx, dy);
      if (d > R) { s.x += dx * (1 - R / d); s.y += dy * (1 - R / d); dx *= R / d; dy *= R / d; }   // the base trails the thumb
      s.dx = dx / R; s.dy = dy / R; this.show();
    });
    const end = e => { if (this.stick?.id === e.pointerId) this.drop(); else if (e.pointerType !== 'mouse' || e.button === 0) this.held = false; };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    this.biteEl.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hooks.wake(); this.press(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  setTouch(v) { this.touch = v; document.body.classList.toggle('touch', v); }
  move(e) { this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (this.usingKeys && !this.keys.size) this.usingKeys = false; }
  press() { this.held = true; this.want = 0.3; }
  show() { const s = this.stick; this.stickEl.style.cssText = `display:block;left:${s.x}px;top:${s.y}px`; this.nub.style.transform = `translate(${s.dx * 52}px,${s.dy * 52}px)`; }
  drop() { this.stick = null; this.stickEl.style.display = 'none'; }
  reset() { this.keys.clear(); this.held = false; this.want = 0; this.drop(); }
  apply(m, scene, match, dt) {
    const i = m.input; let x = 0, y = 0; this.want -= dt; const k = this.keys, has = (a, b) => k.has(a) || k.has(b);
    const p = scene.toWorld(this.mouse.x, this.mouse.y), toMouse = Math.atan2(p.y - m.y, p.x - m.x);
    if (this.stick) { x = this.stick.dx; y = this.stick.dy; const d = Math.hypot(x, y); if (d < 0.14) x = y = 0; else { const b = clamp(d * 1.5, 0, 1) / d; x *= b; y *= b; } i.aim = this.assist(m, match, x || y ? Math.atan2(y, x) : m.ang); }
    else if (k.size || this.usingKeys) { x = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'); y = has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp'); const d = Math.hypot(x, y) || 1; x /= d; y /= d; i.aim = this.assist(m, match, x || y ? Math.atan2(y, x) : m.ang); }
    else if (!this.touch) { const d = Math.hypot(p.x - m.x, p.y - m.y), q = clamp((d - m.r * 0.7) / (m.r * 1.6), 0, 1); x = Math.cos(toMouse) * q; y = Math.sin(toMouse) * q; i.aim = toMouse; }
    else i.aim = this.assist(m, match, m.ang);
    i.x = x; i.y = y; i.bite = this.held || this.want > 0; if (i.bite && m.load >= 1) this.want = 0;
  }
  // Thumbs and keys are coarse, so lean the lunge towards a rival roughly ahead.
  assist(m, match, a) {
    let best = a, score = 0.75; const R = m.lungeLength() + m.reach() + m.r;
    for (const o of match.monsters) { if (o === m || !o.alive) continue; const d = dist(m, o) - o.r; if (d > R) continue; const to = Math.atan2(o.y - m.y, o.x - m.x), off = Math.abs(wrap(to - a)); if (off < score) { score = off; best = to; } }
    return best;
  }
}
