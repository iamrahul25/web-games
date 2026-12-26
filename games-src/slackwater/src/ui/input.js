// Fingers, mouse and keys, turned into: go in a screen direction, tap a spot, or a named command.
export function input(canvas, on) {
  let p = null;
  canvas.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; canvas.setPointerCapture?.(e.pointerId); p = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, n: 0 }; on.device(e.pointerType !== 'mouse'); });
  canvas.addEventListener('pointermove', (e) => {
    if (!e.isPrimary) return;
    if (!p) { if (e.pointerType === 'mouse') on.hover(e.clientX, e.clientY); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y, need = p.n ? 62 : 22; // keep dragging to keep walking
    if (Math.hypot(dx, dy) >= need) { on.swipe(dx, dy); p.x = e.clientX; p.y = e.clientY; p.n++; }
  });
  const up = (e) => { if (!p || !e.isPrimary) return; const q = p; p = null; if (e.type === 'pointerup' && !q.n) on.tap(q.sx, q.sy); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const KEYS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, KeyW: 0, KeyD: 1, KeyS: 2, KeyA: 3 };
  const CMD = { Space: 'use', Enter: 'use', KeyE: 'use', KeyF: 'throwIt', KeyZ: 'undo', Backspace: 'undo', KeyU: 'undo', KeyR: 'restart', KeyH: 'hint', Escape: 'esc', KeyP: 'esc', KeyM: 'mute' };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.code !== 'KeyZ' || e.metaKey || e.altKey) return;
    if (e.code in KEYS) { if (on.key(KEYS[e.code], e.repeat)) { e.preventDefault(); on.device(false); } return; }
    const c = CMD[e.code]; if (!c || (e.repeat && c !== 'undo')) { if (!c && !e.repeat) on.any(); return; }
    if (on.command(c)) e.preventDefault();
  });
}
