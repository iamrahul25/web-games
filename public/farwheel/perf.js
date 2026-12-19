/* Farwheel: the performance monitor. Off until it is switched on in Settings. A small bar with the frame rate, the slowest frame and the
   memory; tap it for a minute of graphs, drag it anywhere. While it is off it costs nothing. FW.Perf */
(() => {
  'use strict';
  const FW = globalThis.FW, G = FW.Game, St = FW.Stage, { min, max, round, abs } = Math, { clamp } = FW, body = document.body, EDGE = 6, KEEP = 60;
  const mem = () => performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null;
  const ROWS = [ // key, name, unit, word on the bar, lowest top of the scale, lines to compare with, which end is the bad one
    { k: 'fps', name: 'Frame rate', unit: 'fps', word: 'fps', top: 60, lines: [30, 60], worst: ['lowest', min] },
    { k: 'ms', name: 'Slowest frame', unit: 'ms', word: 'max ms', top: 40, lines: [33], worst: ['highest', max] },
    ...mem() === null ? [] : [{ k: 'mb', name: 'Memory', unit: 'MB', word: 'MB', top: 50, lines: [], worst: ['highest', max] }],
  ];
  const el = document.createElement('section'); el.id = 'perf'; el.hidden = true; el.setAttribute('aria-label', 'Performance monitor');
  el.innerHTML = `<button class="bar" aria-expanded="false" title="Tap for graphs, drag to move">${ROWS.map((r) => `<span class="${r.k}"><b>-</b>${r.word}</span>`).join('')}<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="more" hidden>${ROWS.map((r) => `<figure><figcaption>${r.name}<b></b></figcaption><canvas role="img"></canvas></figure>`).join('')}<p></p></div>`;
  document.getElementById('mini').after(el);
  const bar = el.firstElementChild, more = el.lastElementChild, note = more.lastElementChild, nums = [...bar.querySelectorAll('b')], figs = [...more.querySelectorAll('figure')];
  let on = false, open = false, log = [], n = 0, slow = 0, last = 0, from = 0, loop = 0, pick = null;

  // ---------- where it is: kept as a share of the free space, so it stays on the screen when that turns or changes size ----------
  const free = (h) => [max(1, St.w - el.offsetWidth - EDGE * 2), max(1, St.h - h - EDGE * 2)];
  const home = () => body.classList.contains('flat') && body.classList.contains('touch') ? [172, 1e4] : [18, 178]; // beside the stick on a phone held sideways, below the goal everywhere else
  const place = () => {
    if (!on || !el.offsetWidth) return; const at = G.save.set.perfAt, [fx, fy] = free(bar.offsetHeight), [x, y] = Array.isArray(at) ? [EDGE + at[0] * fx, EDGE + at[1] * fy] : home();
    el.style.left = `${clamp(x, EDGE, EDGE + fx)}px`; el.style.top = `${clamp(y, EDGE, EDGE + free(el.offsetHeight)[1])}px`;
  };
  { let hold = null, moved = false;
    bar.addEventListener('pointerdown', (e) => { if (hold) return; const [x, y] = St.loc(e); hold = { id: e.pointerId, x, y, dx: x - el.offsetLeft, dy: y - el.offsetTop }; moved = false; bar.setPointerCapture(e.pointerId); });
    bar.addEventListener('pointermove', (e) => {
      if (e.pointerId !== hold?.id) return; const [x, y] = St.loc(e); if (!moved && abs(x - hold.x) + abs(y - hold.y) < 8) return; moved = true; el.classList.add('drag');
      const [fx, fy] = free(bar.offsetHeight); G.save.set.perfAt = [clamp((x - hold.dx - EDGE) / fx, 0, 1), clamp(y - hold.dy - EDGE, 0, free(el.offsetHeight)[1]) / fy]; place();
    });
    const up = (e) => { if (e.pointerId !== hold?.id) return; hold = null; el.classList.remove('drag'); if (moved) G.setting('perfAt', G.save.set.perfAt); }; bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up); bar.addEventListener('lostpointercapture', up);
    bar.onclick = (e) => { if (e.detail) bar.blur(); /* or Space would fold the bar as well as hop */ if (moved) { moved = false; return; } fold(!open); };
  }
  const fold = (v) => { open = v; pick = null; more.hidden = !v; el.classList.toggle('open', v); bar.setAttribute('aria-expanded', v); place(); show(); };

  // ---------- the numbers ----------
  const seen = () => G.mode === 'play' && !body.dataset.panel && !document.hidden;
  const tick = (now) => {
    loop = on ? requestAnimationFrame(tick) : 0; if (!on) return; if (!seen()) { last = 0; return; }
    if (!last) { last = from = now; n = slow = 0; return; } n++; slow = max(slow, now - last); last = now; if (now - from < 1000) return;
    log.push({ fps: n * 1000 / (now - from), ms: slow, mb: mem() }); if (log.length > KEEP) log.shift(); if (pick !== null && --pick < 0) pick = null; from = now; n = slow = 0; show();
  };
  const show = () => {
    const q = log.at(-1); ROWS.forEach((r, i) => { nums[i].textContent = q ? round(q[r.k]) : '-'; }); el.dataset.state = !q ? '' : q.fps >= 50 ? 'good' : q.fps >= 28 ? 'fair' : 'poor'; if (!open) return;
    ROWS.forEach((r, i) => { const v = log.map((s) => s[r.k]), [word, f] = r.worst, at = pick ?? v.length - 1, text = v.length ? `${round(v[at])} ${r.unit}` : '', end = v.length ? `${word} ${round(f(...v))}` : ''; figs[i].querySelector('b').textContent = text; figs[i].dataset.end = end; const cv = figs[i].lastElementChild; cv.setAttribute('aria-label', `${r.name}, the last minute: now ${text}, ${end}`); draw(cv, r, v); });
    note.textContent = pick !== null ? `${log.length - 1 - pick} seconds ago` : `Graphics ${['Low', 'Medium', 'High', 'Ultra'][G.view.q]}, sharpness ${round(G.view.scale * 100)}%`;
  };
  const draw = (cv, r, v) => {
    const W = cv.clientWidth, H = cv.clientHeight, d = min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== round(W * d) || cv.height !== round(H * d)) { cv.width = round(W * d); cv.height = round(H * d); }
    const c = cv.getContext('2d'), top = max(r.top, ...v) * 1.08, x = (i) => W - 4 - (v.length - 1 - i) * (W - 6) / (KEEP - 1), y = (q) => H - 2 - q / top * (H - 5); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    c.lineWidth = 1; c.strokeStyle = '#ffffff30'; for (const q of r.lines) { c.beginPath(); c.moveTo(0, round(y(q)) + .5); c.lineTo(W, round(y(q)) + .5); c.stroke(); } if (!v.length) return;
    c.lineWidth = 2; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#6fe0ff'; c.beginPath(); v.forEach((q, i) => c.lineTo(x(i), y(q))); c.stroke(); c.lineTo(x(v.length - 1), H); c.lineTo(x(0), H); c.fillStyle = '#6fe0ff22'; c.fill();
    const i = pick ?? v.length - 1; if (pick !== null) { c.lineWidth = 1; c.strokeStyle = '#ffffff99'; c.beginPath(); c.moveTo(x(i), 0); c.lineTo(x(i), H); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(x(i), y(v[i]), 3, 0, 7); c.fill();
  };
  // a finger or the mouse on a graph reads all of them at that second
  for (const f of figs) { const cv = f.lastElementChild, read = (e) => { if (!log.length) return; const W = cv.clientWidth, i = log.length - 1 - round((W - 4 - St.inside(e, cv)[0]) / ((W - 6) / (KEEP - 1))); pick = clamp(i, 0, log.length - 1); show(); }, off = () => { pick = null; show(); }; cv.addEventListener('pointerdown', read); cv.addEventListener('pointermove', read); cv.addEventListener('pointerleave', off); cv.addEventListener('pointercancel', off); }

  St.onFit(() => { place(); if (open) show(); });
  FW.Perf = { get log() { return log; }, show(v) { v = !!v; if (v === on) return; on = v; el.hidden = !v; body.classList.toggle('perfon', v); log = []; last = 0; pick = null; if (!v) { cancelAnimationFrame(loop); fold(false); return; } place(); show(); loop = requestAnimationFrame(tick); } };
})();
