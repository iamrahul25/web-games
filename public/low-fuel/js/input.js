// Keyboard, mouse and touch, all turned into the same set of buttons.
import { clamp, angDiff } from './util.js';

export const keys = new Set(); const hit = new Set();
export const mouse = { x: 0, y: 0, l: false, r: false, wheel: 0, seen: false };
export const touch = { on: false, move: null, aim: null, btn: {}, tap: new Set(), aimA: 0, firing: false };
let bound = false, active = () => false;
export const pressed = (k) => hit.has(k);
export const endFrame = () => { hit.clear(); touch.tap.clear(); mouse.wheel = 0; };
export const clearAll = () => { keys.clear(); hit.clear(); mouse.l = mouse.r = false; touch.move = touch.aim = null; touch.btn = {}; touch.firing = false; };

export function bind(root, isActive) {
  active = isActive; if (bound) return; bound = true;
  addEventListener('keydown', (e) => { if (!active()) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (!e.repeat) { keys.add(e.code); hit.add(e.code); } touch.on = false; });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', clearAll);
  root.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; mouse.seen = true; touch.on = false; mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 0) mouse.l = true; if (e.button === 2) mouse.r = true; });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; } });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') { if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; } });
  root.addEventListener('contextmenu', (e) => e.preventDefault()); root.addEventListener('wheel', (e) => { mouse.wheel += Math.sign(e.deltaY); }, { passive: true });
  // Sticks: the left half moves, the right half aims. They appear where the thumb lands.
  const R = () => clamp(innerHeight * 0.155, 46, 74);
  const start = (e) => {
    if (!active()) return; touch.on = true;
    for (const t of e.changedTouches) {
      const b = t.target.closest && t.target.closest('[data-btn]');
      if (b) { touch.btn[b.dataset.btn] = t.identifier; touch.tap.add(b.dataset.btn); b.classList.add('down'); if (b.dataset.btn === 'nade' && !touch.aim) touch.aim = { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 }; }
      else if (t.target.closest && t.target.closest('button,.panel')) continue;
      else if (t.clientX < innerWidth * 0.46) { if (!touch.move) touch.move = { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 }; }
      else if (!touch.aim) touch.aim = { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 };
    }
    if (e.cancelable && !(e.target.closest && e.target.closest('button,.panel'))) e.preventDefault();
  };
  const move = (e) => {
    for (const t of e.changedTouches) for (const k of ['move', 'aim']) { const s = touch[k]; if (!s || s.id !== t.identifier) continue; let dx = t.clientX - s.ox, dy = t.clientY - s.oy; const r = R(), d = Math.hypot(dx, dy); if (d > r * 1.25) { s.ox += dx - (dx / d) * r * 1.25; s.oy += dy - (dy / d) * r * 1.25; dx = t.clientX - s.ox; dy = t.clientY - s.oy; } s.x = clamp(dx / r, -1.25, 1.25); s.y = clamp(dy / r, -1.25, 1.25); }
    if (e.cancelable && active()) e.preventDefault();
  };
  const end = (e) => { for (const t of e.changedTouches) { for (const k of ['move', 'aim']) if (touch[k] && touch[k].id === t.identifier) touch[k] = null; for (const b in touch.btn) if (touch.btn[b] === t.identifier) { delete touch.btn[b]; document.querySelectorAll(`[data-btn="${b}"]`).forEach((n) => n.classList.remove('down')); } } };
  root.addEventListener('touchstart', start, { passive: false }); root.addEventListener('touchmove', move, { passive: false }); root.addEventListener('touchend', end); root.addEventListener('touchcancel', end);
}
export const stickRadius = () => clamp(innerHeight * 0.155, 46, 74);

// Fills the player's buttons. `cam` turns screen points into world points.
export function read(I, me, world, cam, set, dt) {
  const k = (...a) => a.some((c) => keys.has(c));
  I.reload = pressed('KeyR') || touch.tap.has('reload'); I.swap = pressed('KeyQ') || mouse.wheel !== 0 || touch.tap.has('swap'); I.grab = pressed('KeyE') || touch.tap.has('grab'); I.melee = pressed('KeyF') || pressed('KeyV') || touch.tap.has('melee'); I.nadeNext = pressed('KeyC') || touch.tap.has('nadeNext'); I.nadePow = 0; I.nadeCancel = false;
  if (touch.on) {
    const m = touch.move, a = touch.aim; I.mx = m ? clamp(Math.abs(m.x) < 0.16 ? 0 : m.x * 1.25, -1, 1) : 0; I.jet = m && m.y < -0.3 ? clamp((-m.y - 0.3) * 2.6, 0.35, 1) : 0; I.crouch = !!(m && m.y > 0.62 && Math.abs(m.x) < 0.6);
    I.nade = 'nade' in touch.btn;
    if (a && Math.hypot(a.x, a.y) > 0.2) {
      let to = Math.atan2(a.y, a.x);
      if (set.assist && me.alive) {
        // A light pull towards a visible target close to where the thumb already points.
        let best = null, bv = 0.24; const s = world.shoulder(me);
        for (const e of world.fighters) if (e.alive && world.foes(me, e) && e.hidden < 0.5) { const d = Math.hypot(e.x - s.x, e.y - s.y); if (d > 900) continue; const w = world.weapon(me), lead = Math.min(0.4, d / (w.speed || 9000)) * 0.75, off = Math.abs(angDiff(to, Math.atan2(e.y + e.vy * lead - s.y, e.x + e.vx * lead - s.x))); if (off < bv && world.terrain.clear(s.x, s.y, e.x, e.y - 6)) { bv = off; best = Math.atan2(e.y + e.vy * lead - 2 - s.y, e.x + e.vx * lead - s.x); } }
        if (best !== null) to += angDiff(to, best) * 0.72 * (1 - bv / 0.34);
      }
      touch.aimA = touch.aimA + angDiff(touch.aimA, to) * (1 - Math.exp(-26 * dt)); touch.firing = Math.hypot(a.x, a.y) > (set.edgeFire ? 0.78 : 0.3);
    } else { touch.firing = false; if (!a && !I.nade && Math.abs(I.mx) > 0.3 && Math.cos(touch.aimA) * I.mx < 0) touch.aimA = I.mx > 0 ? 0 : Math.PI; }
    I.aim = touch.aimA; I.fire = touch.firing && !I.nade; if (!me.alive && (touch.tap.size || a)) I.fire = true;
  } else {
    I.mx = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0); I.jet = k('KeyW', 'ArrowUp', 'Space') ? 1 : 0; I.crouch = k('KeyS', 'ArrowDown', 'ControlLeft');
    const p = cam.toWorld(mouse.x, mouse.y), s = world.shoulder(me); if (mouse.seen) I.aim = Math.atan2(p.y - s.y, p.x - s.x); I.fire = mouse.l; I.nade = mouse.r || k('KeyG');
  }
}
