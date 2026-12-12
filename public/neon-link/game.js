/* Neon Link: draw a line between each pair of matching dots, fill every cell. */
{
  const E = window.NeonEngine;
  const LEVELS = window.NEON_LEVELS;
  const TOTAL = LEVELS.length;
  const $ = (id) => document.getElementById(id);
  const KEY = 'neon-link-v1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let prog = { unlocked: 1, stars: {}, best: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null;
  function tone(f, dur, type = 'sine', vol = 0.07, delay = 0) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
  const sfx = {
    step: (c, n) => tone(SCALE[(c + n) % SCALE.length] * 2, 0.06, 'triangle', 0.035),
    pick: (c) => tone(SCALE[c % SCALE.length] * 2, 0.08, 'sine', 0.05),
    link: (c) => { tone(SCALE[c % 7 + 5], 0.3, 'triangle', 0.07); tone(SCALE[c % 7 + 7], 0.4, 'sine', 0.05, 0.08); },
    cut: () => tone(180, 0.08, 'square', 0.025),
    win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, i * 0.08)),
    tap: () => tone(660, 0.05, 'sine', 0.04),
  };

  // ---------- state ----------
  const canvas = $('board'), ctx = canvas.getContext('2d');
  let idx = 0, lv = null, L = null, paths = [], undo = [], moves = 0, lastColor = -1, hints = 0, won = false;
  let drag = null, particles = [], linkedPulse = [], size = 300, cs = 30, dpr = 1, pad = 8;

  const HINTS = {
    1: 'Drag from a dot to its twin. Lines can\'t cross, and every cell must be filled.',
    6: 'Dark holes are off limits. Route your lines around them.',
    9: 'Glowing walls between cells block a line from passing.',
    13: 'Bridges let two lines cross: one goes over, one goes under. Both must be used.',
    17: 'Colour gates only let a line of their own colour through.',
  };

  function load(i) {
    idx = i; lv = LEVELS[i]; L = E.prepare(lv);
    GS.level(lv.id);
    paths = lv.dots.map(() => []); undo = []; moves = 0; lastColor = -1; hints = 0; won = false; drag = null;
    particles = []; linkedPulse = lv.dots.map(() => 0);
    $('par').textContent = lv.dots.length;
    GS.head({ eyebrow: `Level ${lv.id} of ${TOTAL} · ${lv.w}×${lv.h ?? lv.w}`, title: lv.name, tag: GS.diff(i, TOTAL), tip: (HINTS[lv.id] || 'Drag from a dot to its twin. Fill every cell.').replace(/<[^>]+>/g, '') });
    prog.last = lv.id; save();
    fit(); hud();

  }

  function fit() {
    const st = $('stage').getBoundingClientRect();
    size = Math.floor(Math.min(st.width, st.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.width = canvas.style.height = size + 'px';
    canvas.width = canvas.height = Math.round(size * dpr);
    pad = Math.max(6, size * 0.02);
    cs = (size - pad * 2) / lv.w;
    zoom.reset();
  }
  GS.onResize(() => lv && fit());
  // big grids get small cells on a phone: two fingers zoom and pan, one finger still draws
  const zoom = GS.pinch(canvas, { onCancel: () => { drag = null; hud(); }, small: () => cs < 36, key: 'neon-link' });
  // the board's on-screen size over its layout size: more than 1 while zoomed
  const zoomOf = (r) => r.width / size;

  const shown = () => (drag ? drag.view : paths);
  function hud() {
    const ps = shown();
    const linked = ps.filter((p, c) => E.connected(L, p, c)).length;
    $('pairs').textContent = `${linked}/${lv.dots.length}`;
    $('fill').textContent = Math.floor((E.filled(L, ps) / L.slots) * 100) + '%';
    $('moves').textContent = moves;
    $('bUndo').disabled = !undo.length;
  }

  let toastT = 0;
  function toast(msg, ms = 2600) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }

  // ---------- path rules ----------
  const keyAt = (p, k) => (L.bridge[p[k]] ? p[k] + E.useAxis(L, p, k) : String(p[k]));
  function cutOthers(base, c, cur) {
    const taken = new Set(cur.map((_, k) => keyAt(cur, k)));
    return base.map((p, k) => {
      if (k === c) return cur;
      for (let j = 0; j < p.length; j++) if (taken.has(keyAt(p, j))) return j <= 1 ? [] : p.slice(0, j);
      return p;
    });
  }
  const complete = (cur, c) => cur.length > 1 && L.dot[cur[cur.length - 1]] === c;

  /** Try to move the drawing head of colour c into neighbouring cell n. */
  function stepTo(cur, c, n) {
    const last = cur[cur.length - 1];
    if (n === last) return cur;
    if (cur.length >= 2 && n === cur[cur.length - 2]) return cur.slice(0, -1);
    const at = cur.indexOf(n);
    if (at >= 0 && !(L.bridge[n] && E.useAxis(L, cur, at) !== E.axis(L, last, n))) return cur.slice(0, at + 1);
    if (complete(cur, c)) return null;
    if (!E.canStep(L, cur.length > 1 ? cur[cur.length - 2] : -1, last, n, c, cur[0])) return null;
    return cur.concat(n);
  }

  function cellAt(e) {
    const r = canvas.getBoundingClientRect(), k = zoomOf(r);
    const x = ((e.clientX - r.left) / k - pad) / cs, y = ((e.clientY - r.top) / k - pad) / cs;
    if (x < 0 || y < 0 || x >= lv.w || y >= lv.h) return -1;
    return (y | 0) * lv.w + (x | 0);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (won) return;
    const i = cellAt(e);
    if (i < 0) return;
    canvas.setPointerCapture(e.pointerId);
    let c = -1, cur = null, tap = false;
    if (L.dot[i] >= 0) { c = L.dot[i]; cur = [i]; }
    else {
      for (let k = paths.length - 1; k >= 0; k--) {
        const j = paths[k].indexOf(i);
        if (j >= 0) { c = k; cur = paths[k].slice(0, j + 1); tap = true; break; }
      }
    }
    if (c < 0) return;
    sfx.pick(c);
    drag = { c, cur, base: paths.map((p) => p.slice()), view: null, tap, moved: false, cell: i, x: e.clientX, y: e.clientY, wasDone: E.connected(L, paths[c], c) };
    drag.view = cutOthers(drag.base, c, cur);
    hud();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.x = e.clientX; drag.y = e.clientY;
    const i = cellAt(e);
    if (i < 0 || i === drag.cell) return;
    drag.cell = i;
    // walk there one cell at a time, so fast swipes still follow the grid
    let cur = drag.cur, guard = 0;
    while (cur[cur.length - 1] !== i && guard++ < 40) {
      const last = cur[cur.length - 1];
      const lx = last % lv.w, ly = (last / lv.w) | 0, tx = i % lv.w, ty = (i / lv.w) | 0;
      const dx = tx - lx, dy = ty - ly;
      const n = Math.abs(dx) >= Math.abs(dy) ? last + Math.sign(dx) : last + Math.sign(dy) * lv.w;
      const nx = stepTo(cur, drag.c, n);
      if (!nx) break;
      const grew = nx.length > cur.length;
      cur = nx;
      drag.moved = true;
      if (grew) {
        sfx.step(drag.c, cur.length);
        if (complete(cur, drag.c)) {
          sfx.link(drag.c);
          linkedPulse[drag.c] = 1;
          burst(cur[cur.length - 1], drag.c);
          if (navigator.vibrate) navigator.vibrate(12);
          break;
        }
      }
    }
    if (cur !== drag.cur) {
      const before = drag.view;
      drag.cur = cur;
      drag.view = cutOthers(drag.base, drag.c, cur);
      if (drag.view.some((p, k) => k !== drag.c && p.length < before[k].length)) sfx.cut();
      hud();
    }
  });

  function endDrag() {
    if (!drag) return;
    const d = drag; drag = null;
    let next = d.view;
    if (d.tap && !d.moved) { next = paths.map((p, k) => (k === d.c ? [] : p)); toast('Line removed', 1200); }
    if (d.view[d.c].length === 1 && !d.moved) next = paths.map((p, k) => (k === d.c ? [] : p));
    const changed = next.some((p, k) => p.length !== paths[k].length || p.some((v, j) => v !== paths[k][j]));
    if (changed) {
      undo.push(paths);
      if (undo.length > 200) undo.shift();
      if (d.c !== lastColor && next[d.c].length > 1) { moves++; lastColor = d.c; }
      paths = next;
    }
    hud();
    checkWin();
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function checkWin() {
    const all = paths.every((p, c) => E.connected(L, p, c));
    if (!all) return;
    if (E.filled(L, paths) < L.slots) { toast('Every pair is linked. Now fill every empty cell!'); return; }
    won = true;
    sfx.win();
    for (let c = 0; c < paths.length; c++) for (const i of paths[c]) if (Math.random() < 0.35) burst(i, c, 4);
    const pairs = lv.dots.length;
    let stars = moves <= pairs ? 3 : moves <= pairs + Math.ceil(pairs / 2) ? 2 : 1;
    if (hints) stars = Math.min(stars, 2);
    prog.stars[lv.id] = Math.max(prog.stars[lv.id] || 0, stars);
    GS.win(stars, { moves });
    prog.best[lv.id] = Math.min(prog.best[lv.id] || 999, moves);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, lv.id + 1));
    save();
    setTimeout(() => showWin(stars), 900);
  }

  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffd23f' : '#2a3466'}" stroke="${on ? '#ffb020' : '#3a4680'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  function showWin(stars) {
    $('winTitle').textContent = lv.id === TOTAL ? 'Full power!' : stars === 3 ? 'Perfect link!' : 'Fully linked!';
    $('winStars').innerHTML = [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.1 + k * 0.15}s" `)).join('');
    const pairs = lv.dots.length;
    $('winNote').textContent = stars === 3
      ? `Solved in ${moves} moves, the best possible.`
      : hints ? `Solved with a hint in ${moves} moves. Try it without hints for 3 stars.` : `Solved in ${moves} moves. Draw each line once (${pairs} moves) for 3 stars.`;
    $('bNext').textContent = lv.id === TOTAL ? 'All levels' : 'Next level';
    $('winSheet').hidden = false;
  }

  // ---------- drawing ----------
  const C = (c) => E.COLORS[c % E.COLORS.length];
  const ctr = (i) => [pad + (i % lv.w + 0.5) * cs, pad + (((i / lv.w) | 0) + 0.5) * cs];
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function burst(i, c, n = 14) {
    if (reduce) return;
    const [x, y] = ctr(i);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, sp = cs * (2 + Math.random() * 4);
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.5 + Math.random() * 0.4, c, r: cs * (0.05 + Math.random() * 0.06) });
    }
  }

  function linePath(p, from, to) {
    ctx.beginPath();
    for (let k = from; k <= to; k++) { const [x, y] = ctr(p[k]); if (k === from) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  }

  function draw(now) {
    const t = now / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    // board
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, '#111a3c'); g.addColorStop(1, '#0b1030');
    ctx.fillStyle = g; rr(0, 0, size, size, 18); ctx.fill();
    ctx.strokeStyle = '#39e1ff33'; ctx.lineWidth = 1.5; ctx.stroke();

    const ps = shown();
    const owner = new Map();
    ps.forEach((p, c) => p.forEach((i) => { if (!owner.has(i)) owner.set(i, c); }));
    const gap = Math.max(1.5, cs * 0.06);
    for (let i = 0; i < L.N; i++) {
      const x = pad + (i % lv.w) * cs, y = pad + ((i / lv.w) | 0) * cs;
      if (L.blocked[i]) {
        ctx.fillStyle = '#05071299'; rr(x + gap, y + gap, cs - gap * 2, cs - gap * 2, cs * 0.18); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = 1.5;
        for (let s = -cs; s < cs; s += cs / 4) { ctx.beginPath(); ctx.moveTo(x + s, y + cs); ctx.lineTo(x + s + cs, y); ctx.stroke(); }
        ctx.restore();
        continue;
      }
      ctx.fillStyle = '#18214a'; rr(x + gap, y + gap, cs - gap * 2, cs - gap * 2, cs * 0.18); ctx.fill();
      if (owner.has(i)) {
        ctx.fillStyle = C(owner.get(i)) + '2a'; ctx.fill();
      }
      if (L.tint[i] >= 0) {
        const col = C(L.tint[i]);
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, cs * 0.06); ctx.setLineDash([cs * 0.12, cs * 0.08]);
        rr(x + gap * 2, y + gap * 2, cs - gap * 4, cs - gap * 4, cs * 0.16); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col + '30'; ctx.fill();
        if (!owner.has(i)) {
          const [cx, cy] = ctr(i), r = cs * 0.13;
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.fill();
        }
      }
    }

    // lines (glow pass then core)
    const lw = cs * 0.34;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ps.forEach((p, c) => {
      if (p.length < 2) return;
      ctx.save();
      ctx.strokeStyle = C(c); ctx.lineWidth = lw;
      ctx.shadowColor = C(c); ctx.shadowBlur = cs * (E.connected(L, p, c) ? 0.55 : 0.3);
      linePath(p, 0, p.length - 1); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = lw * 0.25;
      linePath(p, 0, p.length - 1); ctx.stroke();
    });

    // bridges: a deck over the vertical lane, then the horizontal line on top
    for (let i = 0; i < L.N; i++) {
      if (!L.bridge[i]) continue;
      const [cx, cy] = ctr(i);
      const dw = cs * 0.98, dh = cs * 0.56;
      ctx.save();
      ctx.shadowColor = '#000'; ctx.shadowBlur = cs * 0.25;
      ctx.fillStyle = '#2a3570'; rr(cx - dw / 2, cy - dh / 2, dw, dh, cs * 0.1); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#9fb0ff'; ctx.lineWidth = Math.max(1.5, cs * 0.05);
      ctx.beginPath(); ctx.moveTo(cx - dw / 2, cy - dh / 2); ctx.lineTo(cx + dw / 2, cy - dh / 2); ctx.moveTo(cx - dw / 2, cy + dh / 2); ctx.lineTo(cx + dw / 2, cy + dh / 2); ctx.stroke();
      ps.forEach((p, c) => {
        for (let k = 0; k < p.length; k++) {
          if (p[k] !== i || E.useAxis(L, p, k) !== 'h') continue;
          ctx.save(); ctx.strokeStyle = C(c); ctx.lineWidth = lw; ctx.lineCap = 'butt'; ctx.shadowColor = C(c); ctx.shadowBlur = cs * 0.3;
          ctx.beginPath(); ctx.moveTo(cx - dw / 2, cy); ctx.lineTo(cx + dw / 2, cy); ctx.stroke(); ctx.restore();
        }
      });
    }

    // walls
    ctx.save();
    ctx.strokeStyle = '#dfe6ff'; ctx.lineWidth = Math.max(3, cs * 0.12); ctx.lineCap = 'round';
    ctx.shadowColor = '#9fb0ff'; ctx.shadowBlur = cs * 0.3;
    for (const [a, b] of lv.walls) {
      const [ax, ay] = ctr(a), [bx, by] = ctr(b);
      const mx = (ax + bx) / 2, my = (ay + by) / 2, half = cs * 0.46;
      ctx.beginPath();
      if (Math.abs(a - b) === 1) { ctx.moveTo(mx, my - half); ctx.lineTo(mx, my + half); } else { ctx.moveTo(mx - half, my); ctx.lineTo(mx + half, my); }
      ctx.stroke();
    }
    ctx.restore();

    // dots
    lv.dots.forEach(([a, b], c) => {
      const done = E.connected(L, ps[c], c);
      linkedPulse[c] = Math.max(0, linkedPulse[c] - 1 / 40);
      for (const i of [a, b]) {
        const [x, y] = ctr(i);
        const r = cs * 0.31 * (1 + linkedPulse[c] * 0.25);
        ctx.save();
        ctx.shadowColor = C(c); ctx.shadowBlur = cs * (done ? 0.7 : 0.35);
        ctx.fillStyle = C(c); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        const hl = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
        hl.addColorStop(0, '#ffffffaa'); hl.addColorStop(0.5, '#ffffff10'); hl.addColorStop(1, '#00000030');
        ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        if (done) {
          ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = Math.max(1.5, cs * 0.05);
          ctx.beginPath(); ctx.arc(x, y, r + cs * 0.07 + Math.sin(t * 3 + c) * cs * 0.015, 0, Math.PI * 2); ctx.stroke();
        }
      }
    });

    // finger halo while drawing
    if (drag && drag.moved) {
      const r = canvas.getBoundingClientRect(), k = zoomOf(r);
      ctx.fillStyle = C(drag.c) + '33';
      ctx.beginPath(); ctx.arc((drag.x - r.left) / k, (drag.y - r.top) / k, cs * 0.8, 0, Math.PI * 2); ctx.fill();
    }

    // particles
    particles = particles.filter((p) => (p.life += 1 / 60) < p.max);
    for (const p of particles) {
      p.x += p.vx / 60; p.y += p.vy / 60; p.vx *= 0.94; p.vy *= 0.94;
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = C(p.c); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  // ---------- buttons ----------
  $('bUndo').onclick = () => { if (!undo.length || won) return; paths = undo.pop(); sfx.tap(); hud(); };
  $('bReset').onclick = () => { if (won) return; if (paths.some((p) => p.length)) { undo.push(paths); paths = lv.dots.map(() => []); } sfx.tap(); hud(); };
  $('bHint').onclick = () => {
    if (won) return;
    const c = lv.sol.findIndex((s, k) => paths[k].length !== s.length || paths[k].some((v, j) => v !== s[j] && v !== s[s.length - 1 - j]));
    if (c < 0) return;
    undo.push(paths);
    paths = cutOthers(paths, c, lv.sol[c].slice());
    GS.hint(); hints++; moves++; lastColor = c;
    linkedPulse[c] = 1; burst(lv.sol[c][0], c); burst(lv.sol[c][lv.sol[c].length - 1], c);
    sfx.link(c);
    toast(`Hint: the ${E.NAMES[c % E.NAMES.length]} line goes like this.`);
    hud(); checkWin();
  };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); sfx.tap(); };
  syncSound();
  $('bReplay').onclick = () => { $('winSheet').hidden = true; load(idx); };
  $('bNext').onclick = () => { $('winSheet').hidden = true; if (lv.id < TOTAL) load(idx + 1); else openLevels(); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); $('bUndo').click(); }
  });

  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    const grid = $('levelGrid');
    grid.innerHTML = '';
    let total = 0;
    LEVELS.forEach((l, i) => {
      const s = prog.stars[l.id] || 0;
      total += s;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell' + (l.id === lv.id ? ' cur' : '');
      b.disabled = l.id > prog.unlocked && !unlockAll();
      b.innerHTML = `<b>${l.id}</b><small>${l.w}×${l.h}</small><span class="s">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span>`;
      b.setAttribute('aria-label', `Level ${l.id}, ${l.name}, ${l.w} by ${l.h}${b.disabled ? ', locked' : `, ${s} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; $('winSheet').hidden = true; load(i); };
      grid.appendChild(b);
    });
    $('totalStars').textContent = `${total} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }

  load(Math.max(0, Math.min(TOTAL - 1, Math.min(prog.last || 1, prog.unlocked) - 1)));
  requestAnimationFrame(draw);
}
