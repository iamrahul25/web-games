// Mouse + keyboard, touch sticks and gamepad, folded into one state object.
export const input = { mx: 0, mz: 0, dx: 0, dy: 0, fire: false, touch: false, locked: false, active: false };
const keys = new Set(), press = new Set(); let canvas, drag = null;
export const hit = (a) => press.delete(a);
export const clearPresses = () => press.clear();
const MAP = { Space: 'jump', ShiftLeft: 'dash', ShiftRight: 'dash', KeyR: 'reload', KeyF: 'boot', KeyV: 'boot', KeyE: 'rush', KeyQ: 'swap', Digit1: 'gun1', Digit2: 'gun2', Escape: 'pause', KeyP: 'pause' };
export const isTouch = () => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && innerWidth < 1100;

export function initInput(cv) {
  canvas = cv;
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && input.active) e.preventDefault(); if (e.repeat) return; keys.add(e.code); if (MAP[e.code]) press.add(MAP[e.code]); });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => { keys.clear(); input.fire = false; });
  document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === canvas; if (input.locked && !l && input.active) press.add('pause'); input.locked = l; if (!l) input.fire = false; });
  canvas.addEventListener('mousedown', (e) => { if (!input.active || input.touch) return; if (!input.locked) { lock(); drag = [e.clientX, e.clientY]; } if (e.button === 0) input.fire = true; if (e.button === 2) press.add('boot'); if (e.button === 1) { press.add('rush'); e.preventDefault(); } });
  addEventListener('mouseup', (e) => { if (e.button === 0) input.fire = false; drag = null; });
  addEventListener('mousemove', (e) => { if (!input.active || input.touch) return; if (input.locked) { input.dx += Math.abs(e.movementX) < 400 ? e.movementX : 0; input.dy += Math.abs(e.movementY) < 400 ? e.movementY : 0; } else { if (drag) { input.dx += (e.clientX - drag[0]); input.dy += (e.clientY - drag[1]); } drag = [e.clientX, e.clientY]; } });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('wheel', () => { if (input.active) press.add('swap'); }, { passive: true });
  initTouch();
}
export function lock() { if (input.touch || !canvas.requestPointerLock) return; try { const p = canvas.requestPointerLock({ unadjustedMovement: true }); p?.catch?.(() => { try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* not allowed here */ } }); } catch { /* not allowed here */ } }
export function unlock() { if (document.pointerLockElement) document.exitPointerLock(); input.fire = false; keys.clear(); }

let stick = null, look = null; const tv = { x: 0, y: 0 };
function initTouch() {
  const pad = document.getElementById('touch'), base = document.getElementById('stick'), knob = base.firstElementChild;
  const start = (e) => {
    input.touch = true; document.body.classList.add('touch'); if (!input.active) return;
    for (const t of e.changedTouches) {
      const b = t.target.closest?.('[data-act]'); if (b) { const a = b.dataset.act; if (a === 'fire') { input.fire = true; look = { id: t.identifier, x: t.clientX, y: t.clientY, fire: true }; } else { press.add(a); look ||= { id: t.identifier, x: t.clientX, y: t.clientY }; } b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120); continue; }
      if (t.clientX < innerWidth * 0.42 && !stick) { stick = { id: t.identifier, x: t.clientX, y: t.clientY }; base.style.left = `${t.clientX}px`; base.style.top = `${t.clientY}px`; base.classList.add('on'); } else if (!look) look = { id: t.identifier, x: t.clientX, y: t.clientY };
    }
    e.preventDefault();
  };
  pad.addEventListener('touchstart', start, { passive: false });
  addEventListener('touchstart', () => { input.touch = true; document.body.classList.add('touch'); }, { passive: true });
  pad.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (stick?.id === t.identifier) { let x = t.clientX - stick.x, y = t.clientY - stick.y; const l = Math.hypot(x, y), m = 52; if (l > m) { x *= m / l; y *= m / l; } knob.style.transform = `translate(${x}px,${y}px)`; tv.x = x / m; tv.y = y / m; } if (look?.id === t.identifier) { input.dx += (t.clientX - look.x) * 2.3; input.dy += (t.clientY - look.y) * 1.9; look.x = t.clientX; look.y = t.clientY; } } e.preventDefault(); }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) { if (stick?.id === t.identifier) { stick = null; tv.x = tv.y = 0; knob.style.transform = ''; base.classList.remove('on'); } if (look?.id === t.identifier) { if (look.fire) input.fire = false; look = null; } } };
  pad.addEventListener('touchend', end); pad.addEventListener('touchcancel', end);
}
let gpPrev = [];
export function pollInput() {
  let x = (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft')), z = (keys.has('KeyW') || keys.has('ArrowUp')) - (keys.has('KeyS') || keys.has('ArrowDown'));
  if (input.touch) { x += tv.x; z -= tv.y; }
  const g = navigator.getGamepads?.()[0];
  if (g?.connected) { const d = (v) => (Math.abs(v) < 0.16 ? 0 : v); x += d(g.axes[0]); z -= d(g.axes[1]); input.dx += d(g.axes[2]) * 17; input.dy += d(g.axes[3]) * 12; const b = g.buttons.map((q) => q.pressed); [[0, 'jump'], [1, 'dash'], [2, 'reload'], [3, 'swap'], [5, 'boot'], [4, 'rush'], [9, 'pause']].forEach(([i, a]) => { if (b[i] && !gpPrev[i]) press.add(a); }); if (b[7] !== gpPrev[7]) input.fire = !!b[7]; gpPrev = b; }
  const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } input.mx = x; input.mz = z;
}
export const debugPress = (a) => press.add(a);
