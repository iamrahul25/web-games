{
  const E = window.GlazeEngine;
  const $ = (id) => document.getElementById(id);
  const boardEl = $('board'), plate = $('plate');
  const TOTAL = E.LEVELS.length, KEY = 'glaze-v1';
  const TWIN = ['#e09a2d', '#2f9f97', '#d0607a', '#7a6ad8', '#5f9e3f', '#c4683a'];

  // developer mode (set on /developer) opens every level in this browser
  const devUnlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  let prog = { unlocked: 1, stars: {}, last: 0 };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- sound ----------
  let ac = null;
  function tone(f, dur, type = 'sine', vol = 0.1, delay = 0) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  const sfx = {
    turn: () => { const f = 1500 + Math.random() * 500; tone(f, 0.09, 'sine', 0.06); tone(f * 2.7, 0.05, 'sine', 0.02); },
    join: (n) => tone(PENTA[n % PENTA.length], 0.5, 'sine', 0.07),
    nope: () => tone(180, 0.12, 'triangle', 0.06),
    win: () => [0, 2, 4, 5, 7].forEach((k, i) => { tone(PENTA[k], 0.9, 'sine', 0.08, i * 0.1); tone(PENTA[k] * 2, 0.5, 'triangle', 0.025, i * 0.1); }),
  };

  // ---------- drawing ----------
  const MID = { 1: [50, 0], 2: [100, 50], 4: [50, 100], 8: [0, 50] };
  const PAIRS = [[1, 2], [2, 4], [4, 8], [8, 1]];
  function shape(m) {
    if (E.bits(m) === 1) {
      const [x, y] = MID[m];
      return `<path class="ln" d="M${x} ${y}L${50 + (x - 50) * 0.28} ${50 + (y - 50) * 0.28}"/><circle class="ring" cx="50" cy="50" r="14"/>`;
    }
    if (m === 5) return '<path class="ln" d="M50 0L50 100"/>';
    if (m === 10) return '<path class="ln" d="M0 50L100 50"/>';
    return PAIRS.filter(([a, b]) => (m & a) && (m & b)).map(([a, b]) => `<path class="ln" d="M${MID[a]}A50 50 0 0 0 ${MID[b]}"/>`).join('');
  }
  function tileHTML(t, i) {
    const label = { empty: 'Empty', pin: 'Pinned tile', dbl: 'Double-turn tile', twin: 'Twin tile', free: 'Tile' }[t.kind];
    const style = t.kind === 'twin' ? ` style="--tw:${TWIN[t.pair % TWIN.length]}"` : '';
    const inner = t.base ? `<div class="rot" style="transform:rotate(${t.rot * 90}deg)"><svg viewBox="0 0 100 100">${shape(t.base)}</svg></div>` : '';
    return `<button type="button" class="tile k-${t.kind}" data-i="${i}" aria-label="${label}"${style} ${t.kind === 'empty' ? 'tabindex="-1" disabled' : ''}>${inner}</button>`;
  }

  // ---------- state ----------
  let L, moves, hist, hints, won, tileEls, prevLoose;

  function load(i) {
    i = Math.max(0, Math.min(TOTAL - 1, i));
  GS.level(i + 1);
    L = E.build(i);
    moves = 0; hist = []; hints = 0; won = false; prevLoose = null;
    prog.last = i; save();
    boardEl.classList.remove('won'); plate.classList.remove('won');
    boardEl.style.setProperty('--cols', L.cols);
    boardEl.innerHTML = L.tiles.map(tileHTML).join('');
    tileEls = [...boardEl.children];
    const cx = (L.cols - 1) / 2, cy = (L.rows - 1) / 2;
    tileEls.forEach((el, k) => el.style.setProperty('--wd', Math.hypot(k % L.cols - cx, Math.floor(k / L.cols) - cy) * 0.06 + 's'));
    $('par').textContent = L.par;
    GS.head({ eyebrow: `Level ${i + 1} of ${TOTAL} · ${L.cols}×${L.rows}`, title: `Level ${i + 1}`, tag: GS.diff(i, TOTAL) });
    $('winSheet').hidden = true;
    fit(); refresh(true); hud(); tip();
  }

  const TIPS = {
    0: 'Tap a tile to turn it. Every line end must meet another: <b>no loose ends</b>.',
    5: '<b>Pinned tiles</b> (silver rivet) can\'t turn. Build around them.',
    7: '<b>Double-turn tiles</b> (marked 2) spin half a circle per tap.',
    10: '<b>Twin tiles</b> share a colour and always turn together.',
    15: 'Bigger plates from here. Start from the edges and corners.',
  };
  let toastT = 0;
  function toast(html, ms = 3500) {
    const el = $('toast'); el.innerHTML = html; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
  }
  function tip() { GS.head({ tip: TIPS[L.index] ? TIPS[L.index].replace(/<[^>]+>/g, '') : 'Tap a tile to turn it. Close every loop: no loose ends.' }); }

  function hud(bump) {
    const m = $('moves'); m.textContent = moves;
    if (bump) { m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
    $('bUndo').disabled = !hist.length || won;
    $('bHint').disabled = won;
  }

  function refresh(silent) {
    const r = E.check(L);
    let joins = 0, total = 0, newly = 0;
    L.tiles.forEach((t, i) => {
      if (!t.base) return;
      total++;
      if (!r.open[i]) joins++;
      tileEls[i].classList.toggle('loose', !!r.open[i]);
      if (!silent && prevLoose && prevLoose[i] && !r.open[i]) newly++;
    });
    if (newly) sfx.join(joins);
    prevLoose = r.open;
    const pct = Math.round((joins / total) * 100);
    $('bar').style.width = pct + '%';
    $('meterText').textContent = `${pct}% joined`;
    if (r.done && !won) { won = true; hud(); setTimeout(celebrate, 220); }
  }

  function spin(i, steps) {
    const t = L.tiles[i];
    t.rot += steps;
    tileEls[i].querySelector('.rot').style.transform = `rotate(${t.rot * 90}deg)`;
  }

  function turn(i, dir = 1) {
    if (won) return;
    const t = L.tiles[i];
    if (!t.base) return;
    if (t.kind === 'pin') { const el = tileEls[i]; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); sfx.nope(); return; }
    const step = t.kind === 'dbl' ? 2 * dir : dir;
    spin(i, step);
    if (t.kind === 'twin') spin(t.twin, step);
    hist.push([i, step]); moves++;
    sfx.turn(); hud(true);
    setTimeout(refresh, 150);
  }

  function undo() {
    if (won || !hist.length) return;
    const [i, step] = hist.pop();
    spin(i, -step);
    if (L.tiles[i].kind === 'twin') spin(L.tiles[i].twin, -step);
    moves--; hud(true); tone(700, 0.08, 'sine', 0.05);
    setTimeout(refresh, 150);
  }

  function hint() {
    if (won) return;
    const r = E.check(L);
    const wrong = L.tiles.map((t, i) => i).filter((i) => {
      const t = L.tiles[i];
      return t.base && t.kind !== 'pin' && E.rotMask(t.base, t.rot) !== t.base;
    });
    if (!wrong.length) return;
    const loose = wrong.filter((i) => r.open[i]);
    const pool = loose.length ? loose : wrong;
    const i = pool[Math.floor(Math.random() * pool.length)], t = L.tiles[i];
    let k = 0;
    if (t.kind === 'twin') {
      const o = L.tiles[t.twin];
      for (k = 1; k < 4; k++) if (E.rotMask(t.base, t.rot + k) === t.base && E.rotMask(o.base, o.rot + k) === o.base) break;
      spin(i, k); spin(t.twin, k);
    } else { k = E.turnsToSolve(t.base, t.rot); spin(i, k); }
    GS.hint(); hist.push([i, k]); moves++; hints++;
    [i, t.twin].forEach((j) => { if (j >= 0) { const el = tileEls[j]; el.classList.remove('hinted'); void el.offsetWidth; el.classList.add('hinted'); } });
    tone(1047, 0.3, 'sine', 0.07); tone(1568, 0.3, 'sine', 0.04, 0.08);
    hud(true); setTimeout(refresh, 200);
  }

  function stars() {
    let s = moves <= L.par ? 3 : moves <= Math.ceil(L.par * 1.4) ? 2 : 1;
    if (hints) s = Math.min(s, 2);
    return s;
  }

  function celebrate() {
    boardEl.classList.add('won'); plate.classList.add('won');
    sfx.win();
    const r = plate.getBoundingClientRect();
    setTimeout(() => flakes(r), 300);
    const s = stars(), i = L.index;
    prog.stars[i] = Math.max(prog.stars[i] || 0, s);
    GS.win(s, { moves });
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, i + 2));
    save();
    setTimeout(() => {
      const last = i === TOTAL - 1;
      $('winTitle').textContent = last ? 'Every plate is glazed' : `Plate ${i + 1} glazed`;
      $('winStars').innerHTML = [0, 1, 2].map((k) => `<svg viewBox="0 0 24 24" class="${k < s ? 'got' : ''}" style="animation-delay:${k * 0.15}s"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`).join('');
      $('winNote').textContent = `${moves} moves, par ${L.par}` + (hints ? `, ${hints} hint${hints > 1 ? 's' : ''}` : '') + (s < 3 ? '. Match par without hints for three stars.' : '. Flawless.');
      $('bNext').textContent = last ? 'Back to level 1' : 'Next level';
      $('winSheet').hidden = false;
      $('bNext').focus();
    }, 1500);
  }

  // ---------- layout ----------
  function fit() {
    if (!L) return;
    const pad = parseFloat(getComputedStyle(plate).paddingLeft) * 2 + 28;
    const st = GS.stage();
    const tile = Math.max(20, Math.floor(Math.min((st.w - pad) / L.cols, (st.h - pad) / L.rows, 84)));
    boardEl.style.setProperty('--bw', tile * L.cols + 'px');
    zoom.reset();
  }
  GS.onResize(fit);
  // big plates get small tiles on a phone: two fingers zoom and pan, one finger still turns tiles
  const zoom = GS.pinch(plate, { small: () => boardEl.offsetWidth / L.cols < 36, key: 'glaze' });

  // ---------- gold flakes ----------
  const fx = $('fx'), ctx = fx.getContext('2d');
  let parts = [], running = false;
  function flakes(r) {
    if (reduce) return;
    for (let k = 0; k < 120; k++) {
      const x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height;
      parts.push({ x, y, vx: (Math.random() - 0.5) * 2, vy: -1.5 - Math.random() * 3, life: 70 + Math.random() * 60, t: 0, s: 2 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: ['#d9a441', '#ffd57a', '#fff3cf', '#1f4fa3'][k % 4] });
    }
    if (!running) { running = true; requestAnimationFrame(step); }
  }
  function step() {
    const dpr = devicePixelRatio || 1;
    if (fx.width !== innerWidth * dpr) { fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.t < p.life);
    for (const p of parts) {
      p.t++; p.vy += 0.06; p.x += p.vx + Math.sin(p.t * 0.08) * 0.6; p.y += p.vy; p.rot += p.vr;
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(step); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  // ---------- level picker ----------
  function openLevels() {
    $('levelGrid').innerHTML = E.LEVELS.map((_, i) => {
      const s = prog.stars[i] || 0, open = i < prog.unlocked || devUnlockAll();
      return `<button type="button" class="lv${i === L.index ? ' cur' : ''}" data-l="${i}" ${open ? '' : 'disabled'} aria-label="Level ${i + 1}${open ? `, ${s} stars` : ', locked'}">${i + 1}<small>${open ? '<b>' + '★'.repeat(s) + '</b>' + '★'.repeat(3 - s) : 'locked'}</small></button>`;
    }).join('');
    const got = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars. Finish a plate to unlock the next.`;
    $('levelSheet').hidden = false;
    $('levelGrid').querySelector('.cur')?.focus();
  }

  // ---------- events ----------
  boardEl.addEventListener('click', (e) => { const b = e.target.closest('.tile'); if (b && !b.disabled) turn(+b.dataset.i, 1); });
  boardEl.addEventListener('contextmenu', (e) => { const b = e.target.closest('.tile'); if (!b) return; e.preventDefault(); if (!b.disabled) turn(+b.dataset.i, -1); });
  boardEl.addEventListener('keydown', (e) => {
    const b = e.target.closest('.tile');
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!b || !mv) return;
    e.preventDefault();
    let x = b.dataset.i % L.cols, y = Math.floor(b.dataset.i / L.cols);
    for (;;) {
      x += mv[0]; y += mv[1];
      if (x < 0 || y < 0 || x >= L.cols || y >= L.rows) return;
      const t = tileEls[y * L.cols + x];
      if (!t.disabled) { t.focus(); return; }
    }
  });
  $('bUndo').onclick = undo;
  $('bReset').onclick = () => load(L.index);
  $('bHint').onclick = hint;
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => {
    if (e.target === $('levelSheet')) { $('levelSheet').hidden = true; return; }
    const b = e.target.closest('.lv');
    if (b && !b.disabled) { $('levelSheet').hidden = true; load(+b.dataset.l); }
  });
  $('bReplay').onclick = () => load(L.index);
  $('bNext').onclick = () => load(L.index === TOTAL - 1 ? 0 : L.index + 1);
  const setSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); setSound(); };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $('levelSheet').hidden = true;
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
  });
  setSound();
  load(Math.min(prog.last || 0, prog.unlocked - 1));
}
