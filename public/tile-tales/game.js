(() => {
  const LV = window.TILE_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const boardEl = $('board'), frame = $('frame'), fx = $('fx'), peekEl = $('peek');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = (slug) => `img/${slug}.webp`;

  // ======================= progress =======================
  const KEY = 'tile-tales-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };

  // ======================= audio =======================
  let ac = null, master = null, noiseBuf = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d = 0.2, type = 'sine', g = 0.08, when = 0, slide) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d = 0.12, g = 0.05, freq = 3000, when = 0, q = 0.8, freqTo, type = 'bandpass') {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  }
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  const SFX = {
    pick() { tone(740, 0.07, 'triangle', 0.05, 0, 980); noise(0.04, 0.03, 4000, 0, 1.2); buzz(5); },
    drop() { tone(210, 0.09, 'triangle', 0.09, 0, 150); noise(0.06, 0.04, 900, 0, 1, null, 'lowpass'); },
    slide() { noise(0.22, 0.03, 700, 0, 0.9, 2400); },
    merge(n) {
      const base = 523.25 * Math.pow(2, Math.min(n, 14) / 24);
      tone(1800, 0.04, 'square', 0.03); noise(0.03, 0.05, 5000, 0, 2);
      [1, 1.26, 1.5, 2].forEach((m, i) => tone(base * m, 0.32, 'sine', 0.05, 0.03 + i * 0.05));
      buzz(12);
    },
    shuffle() { noise(0.5, 0.05, 400, 0, 0.7, 3500); for (let i = 0; i < 8; i++) tone(rnd(900, 1500), 0.05, 'triangle', 0.025, 0.1 + i * 0.045); },
    nope() { tone(180, 0.12, 'triangle', 0.07, 0, 140); },
    peek() { noise(0.25, 0.03, 600, 0, 0.8, 2500); tone(880, 0.15, 'sine', 0.025, 0.02, 1320); },
    hint() { [1319, 1760, 2349].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, i * 0.07)); },
    win() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.4, 'triangle', 0.06, i * 0.085); tone(f * 2, 0.25, 'sine', 0.018, i * 0.085); });
      [523, 659, 784, 1047].forEach((f) => tone(f, 1.2, 'sine', 0.03, 0.62));
      buzz([20, 50, 30]);
    },
  };

  // ======================= state =======================
  let li = 0, L, C, R, N, board = [], pos = [], els = [], moves = 0, secs = 0, started = false, phase = 'intro';
  let tw = 60, th = 80, BW = 240, BH = 320, G = 2, RAD = 6;
  let hintsLeft = 3, hint = null, sel = null, drag = null, edgesBefore = new Set();
  let pinch = null;

  const colOf = (c) => c % C, rowOf = (c) => Math.floor(c / C);

  // ======================= joins & groups =======================
  // Two tiles are joined when they sit side by side on the board exactly as they do in the picture.
  function joinedR(t) { const c = pos[t]; return t % C !== C - 1 && colOf(c) < C - 1 && board[c + 1] === t + 1; }
  function joinedD(t) { const c = pos[t]; return t + C < N && rowOf(c) < R - 1 && board[c + C] === t + C; }
  function joinedL(t) { return t % C !== 0 && joinedR(t - 1) && pos[t - 1] === pos[t] - 1; }
  function joinedU(t) { return t - C >= 0 && joinedD(t - C) && pos[t - C] === pos[t] - C; }
  function edges() {
    const s = new Set();
    for (let t = 0; t < N; t++) { if (joinedR(t)) s.add(t + 'r'); if (joinedD(t)) s.add(t + 'd'); }
    return s;
  }
  function groups() {
    const p = Array.from({ length: N }, (_, i) => i);
    const find = (x) => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; };
    for (let t = 0; t < N; t++) {
      if (joinedR(t)) p[find(t)] = find(t + 1);
      if (joinedD(t)) p[find(t)] = find(t + C);
    }
    const m = new Map();
    for (let t = 0; t < N; t++) { const r = find(t); if (!m.has(r)) m.set(r, []); m.get(r).push(t); }
    return m;
  }
  function groupOf(t) { for (const g of groups().values()) if (g.includes(t)) return g; return [t]; }

  // ======================= tiles =======================
  function build() {
    boardEl.innerHTML = '';
    els = [];
    for (let t = 0; t < N; t++) {
      const w = document.createElement('div');
      w.className = 'tt-tile';
      const i = document.createElement('div');
      i.className = 'tt-img';
      i.style.backgroundImage = `url(${img(L.slug)})`;
      w.append(i);
      boardEl.append(w);
      els.push({ w, i });
    }
  }
  function place(t, dx = 0, dy = 0) {
    const c = pos[t];
    els[t].w.style.transform = `translate(${colOf(c) * tw + dx}px, ${rowOf(c) * th + dy}px)`;
  }
  function skin(t) {
    const e = els[t];
    const r = joinedR(t), d = joinedD(t), l = joinedL(t), u = joinedU(t);
    const top = u ? 0 : G, left = l ? 0 : G, right = r ? 0 : G, bottom = d ? 0 : G;
    const s = e.i.style;
    s.top = top + 'px'; s.left = left + 'px'; s.right = right + 'px'; s.bottom = bottom + 'px';
    s.borderRadius = `${!u && !l ? RAD : 0}px ${!u && !r ? RAD : 0}px ${!d && !r ? RAD : 0}px ${!d && !l ? RAD : 0}px`;
    s.backgroundSize = `${BW}px ${BH}px`;
    s.backgroundPosition = `${-((t % C) * tw + left)}px ${-(Math.floor(t / C) * th + top)}px`;
    e.w.classList.toggle('single', !(r || d || l || u));
    e.w.style.width = tw + 'px'; e.w.style.height = th + 'px';
  }
  function renderAll(snap) {
    for (let t = 0; t < N; t++) {
      if (snap) els[t].w.classList.add('snap');
      skin(t); place(t);
    }
    if (snap) { void boardEl.offsetWidth; els.forEach((e) => e.w.classList.remove('snap')); }
  }

  // ======================= layout =======================
  function layout() {
    const S = GS.stage();
    const maxW = Math.max(120, S.w - 14), maxH = Math.max(160, S.h - 14);
    let bw = Math.min(maxW, maxH * 0.75, 620);
    tw = Math.max(16, Math.floor(bw / C));
    th = Math.round((tw * C * 4) / (3 * R));
    while (th * R > maxH && tw > 16) { tw--; th = Math.round((tw * C * 4) / (3 * R)); }
    BW = tw * C; BH = th * R;
    G = tw < 40 ? 1 : 1.5; RAD = Math.max(3, Math.min(8, Math.round(tw / 9)));
    boardEl.style.width = BW + 'px'; boardEl.style.height = BH + 'px';
    peekEl.style.backgroundImage = `url(${img(L.slug)})`;
    renderAll(true);
    clearHintMarks();
    if (hint) showHint(hint);
  }

  // ======================= HUD =======================
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function hud() {
    $('moves').textContent = moves;
    $('time').textContent = fmt(secs);
    $('hintN').textContent = hintsLeft; $('hintN').dataset.n = hintsLeft;
    let ok = 0;
    for (let t = 0; t < N; t++) if (pos[t] === t) ok++;
    const p = Math.round((ok / N) * 100);
    $('fill').style.width = p + '%';
    $('pct').textContent = p + '%';
    $('bHint').disabled = phase !== 'play';
    $('bRetry').disabled = phase === 'intro';
  }
  let bannerTimer = 0;
  function banner(text, ms = 2400) {
    const b = $('banner'); b.textContent = text; b.hidden = false;
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { b.hidden = true; }, ms);
  }

  // ======================= level =======================
  function shuffled() {
    const ids = Array.from({ length: N }, (_, i) => i);
    let best = null, bestBad = Infinity;
    for (let k = 0; k < 300; k++) {
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      // no tile at home and no two tiles already joined
      let bad = 0;
      for (let c = 0; c < N; c++) {
        const t = ids[c];
        if (t === c) bad++;
        if (colOf(c) < C - 1 && t % C !== C - 1 && ids[c + 1] === t + 1) bad++;
        if (rowOf(c) < R - 1 && ids[c + C] === t + C) bad++;
      }
      if (bad < bestBad) { bestBad = bad; best = ids.slice(); }
      if (!bad) break;
    }
    return best;
  }

  let introTimers = [];
  function loadLevel(i) {
    introTimers.forEach(clearTimeout); introTimers = [];
    li = clamp(i, 0, TOTAL - 1); L = LV[li]; C = L.cols; R = L.rows; N = C * R;
    GS.level(li + 1);
    board = Array.from({ length: N }, (_, k) => k); pos = board.slice();
    moves = 0; secs = 0; started = false; hintsLeft = 3; hint = null; sel = null; drag = null; phase = 'intro';
    prog.last = li + 1; save();
    GS.head({ eyebrow: `Picture ${li + 1} of ${TOTAL}`, title: L.title, tag: L.tag });
    if (li === 0) GS.note('How to play:', 'drag a tile onto another to swap them. Tiles that belong together snap into one piece and move as a group.');
    else GS.note(`${C} × ${R} = ${N} tiles.`, 'Hold Peek to see the picture.');
    frame.classList.remove('won');
    $('endSheet').hidden = true;
    build();
    layout();
    pinch && pinch.reset();
    edgesBefore = edges();
    hud();
    // show the finished picture, then scatter it
    const pic = new Image();
    pic.src = img(L.slug);
    const go = () => introTimers.push(setTimeout(scatter, reduced ? 200 : 900));
    if (pic.complete) go(); else { pic.onload = go; pic.onerror = go; }
  }

  function scatter() {
    const ids = shuffled();
    board = ids; ids.forEach((t, c) => { pos[t] = c; });
    SFX.shuffle();
    for (let t = 0; t < N; t++) {
      const w = els[t].w;
      if (!reduced) { w.classList.add('fly'); w.style.transitionDelay = `${rnd(0, 0.28).toFixed(3)}s`; }
      skin(t); place(t);
    }
    introTimers.push(setTimeout(() => {
      els.forEach((e) => { e.w.classList.remove('fly'); e.w.style.transitionDelay = ''; });
      phase = 'play'; edgesBefore = edges(); hud();
    }, reduced ? 50 : 1050));
  }

  // ======================= moves =======================
  /** Move a group by (dc, dr) cells. Tiles in the way slide back into the cells the group left. */
  function moveGroup(group, dc, dr, from) {
    const S = new Set(group.map((t) => pos[t]));
    const shift = (c) => c + dr * C + dc;
    const step = dr * C + dc;
    const T = new Set(group.map((t) => shift(pos[t])));
    const newBoard = board.slice();
    for (const t of group) newBoard[shift(pos[t])] = t;
    for (const target of T) {
      if (S.has(target)) continue;
      // the tile that was in `target` walks back against the move until it reaches a cell the group left
      let q = target - step;
      while (T.has(q)) q -= step;
      newBoard[q] = board[target];
    }
    board = newBoard;
    board.forEach((t, c) => { pos[t] = c; });
    moves++;
    if (!started) started = true;
    // group glides from where it was dropped; the others slide
    if (from) {
      for (const t of group) { const w = els[t].w; w.classList.add('snap'); place(t, from.dx - dc * tw, from.dy - dr * th); }
      void boardEl.offsetWidth;
      for (const t of group) els[t].w.classList.remove('snap');
    }
    for (let t = 0; t < N; t++) place(t);
    afterMove();
  }

  function afterMove() {
    const now = edges();
    const fresh = [...now].filter((k) => !edgesBefore.has(k));
    edgesBefore = now;
    for (let t = 0; t < N; t++) skin(t);
    clearHint();
    if (fresh.length) {
      const touched = new Set();
      fresh.forEach((k) => { const t = parseInt(k, 10); touched.add(t); touched.add(k.endsWith('r') ? t + 1 : t + C); });
      const g = groupOf([...touched][0]);
      setTimeout(() => {
        touched.forEach((t) => { const w = els[t].w; w.classList.remove('flash'); void w.offsetWidth; w.classList.add('flash'); });
        SFX.merge(g.length);
        fresh.slice(0, 14).forEach((k) => seamSpark(k));
        ringGroup(g);
      }, 230);
    } else SFX.drop();
    hud();
    if (pos.every((c, t) => c === t)) win();
  }

  function seamSpark(k) {
    if (reduced) return;
    const t = parseInt(k, 10), c = pos[t];
    const right = k.endsWith('r');
    const x = 6 + colOf(c) * tw + (right ? tw : tw / 2), y = 6 + rowOf(c) * th + (right ? th / 2 : th);
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('i');
      s.className = 'tt-spark';
      const a = rnd(0, Math.PI * 2), d = rnd(14, 34);
      s.style.left = x + (right ? 0 : rnd(-tw / 3, tw / 3)) + 'px';
      s.style.top = y + (right ? rnd(-th / 3, th / 3) : 0) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      fx.append(s); setTimeout(() => s.remove(), 750);
    }
  }
  function ringGroup(g) {
    if (reduced) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const t of g) { const c = pos[t]; x0 = Math.min(x0, colOf(c)); y0 = Math.min(y0, rowOf(c)); x1 = Math.max(x1, colOf(c)); y1 = Math.max(y1, rowOf(c)); }
    const r = document.createElement('i');
    r.className = 'tt-ring';
    Object.assign(r.style, { left: 6 + x0 * tw + 'px', top: 6 + y0 * th + 'px', width: (x1 - x0 + 1) * tw + 'px', height: (y1 - y0 + 1) * th + 'px' });
    fx.append(r); setTimeout(() => r.remove(), 650);
  }

  // ======================= drag & tap =======================
  let lift = null, dropMarks = [];
  function scaleNow() { return frame.getBoundingClientRect().width / (BW + 12) || 1; }
  function cellAt(clientX, clientY) {
    const r = boardEl.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * BW, y = ((clientY - r.top) / r.height) * BH;
    if (x < 0 || y < 0 || x >= BW || y >= BH) return -1;
    return Math.floor(y / th) * C + Math.floor(x / tw);
  }
  function clampDelta(group, dc, dr) {
    let minC = C, maxC = -1, minR = R, maxR = -1;
    for (const t of group) { const c = pos[t]; minC = Math.min(minC, colOf(c)); maxC = Math.max(maxC, colOf(c)); minR = Math.min(minR, rowOf(c)); maxR = Math.max(maxR, rowOf(c)); }
    return [clamp(dc, -minC, C - 1 - maxC), clamp(dr, -minR, R - 1 - maxR)];
  }
  function setSel(s) {
    if (sel) sel.group.forEach((t) => els[t].w.classList.remove('sel'));
    sel = s;
    if (sel) sel.group.forEach((t) => els[t].w.classList.add('sel'));
  }
  function startLift() {
    lift = document.createElement('div');
    lift.className = 'tt-lift';
    boardEl.append(lift);
    drag.group.forEach((t) => lift.append(els[t].w));
    SFX.pick();
  }
  function endLift(group) {
    if (!lift) return;
    group.forEach((t) => boardEl.append(els[t].w));
    lift.remove(); lift = null;
  }
  function showDrop(group, dc, dr) {
    dropMarks.forEach((m) => m.remove()); dropMarks = [];
    if (!dc && !dr) return;
    for (const t of group) {
      const c = pos[t] + dr * C + dc;
      const m = document.createElement('i');
      m.className = 'tt-drop';
      Object.assign(m.style, { left: colOf(c) * tw + 'px', top: rowOf(c) * th + 'px', width: tw + 'px', height: th + 'px' });
      boardEl.append(m); dropMarks.push(m);
    }
  }

  boardEl.addEventListener('pointerdown', (e) => {
    if (phase !== 'play' || drag) return;
    audio();
    const c = cellAt(e.clientX, e.clientY);
    if (c < 0) return;
    const t = board[c];
    drag = { t, group: groupOf(t), x0: e.clientX, y0: e.clientY, id: e.pointerId, lifted: false, dc: 0, dr: 0, dx: 0, dy: 0 };
    try { boardEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    e.preventDefault();
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const k = scaleNow();
    const dx = (e.clientX - drag.x0) / k, dy = (e.clientY - drag.y0) / k;
    if (!drag.lifted && Math.hypot(dx, dy) > 6) { drag.lifted = true; setSel(null); startLift(); }
    if (!drag.lifted) return;
    drag.dx = dx; drag.dy = dy;
    lift.style.transform = `translate(${dx}px, ${dy - 3}px)`;
    const [dc, dr] = clampDelta(drag.group, Math.round(dx / tw), Math.round(dy / th));
    if (dc !== drag.dc || dr !== drag.dr) { drag.dc = dc; drag.dr = dr; showDrop(drag.group, dc, dr); if (dc || dr) tone(1200 + (dc + dr * 2) * 30, 0.025, 'sine', 0.015); }
  });
  function finishDrag(e, cancel) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    dropMarks.forEach((m) => m.remove()); dropMarks = [];
    if (d.lifted) {
      endLift(d.group);
      if (!cancel && (d.dc || d.dr)) moveGroup(d.group, d.dc, d.dr, { dx: d.dx, dy: d.dy });
      else {
        // spring back home
        d.group.forEach((t) => { const w = els[t].w; w.classList.add('snap'); place(t, d.dx, d.dy); });
        void boardEl.offsetWidth;
        d.group.forEach((t) => { els[t].w.classList.remove('snap'); place(t); });
        SFX.drop();
      }
      return;
    }
    if (cancel) return;
    // a tap: pick a group, then tap where its tapped tile should go
    if (!sel) { setSel({ t: d.t, group: d.group }); SFX.pick(); return; }
    if (sel.group.includes(d.t)) { setSel(null); SFX.drop(); return; }
    const target = pos[d.t];
    const [dc, dr] = clampDelta(sel.group, colOf(target) - colOf(pos[sel.t]), rowOf(target) - rowOf(pos[sel.t]));
    const g = sel.group;
    setSel(null);
    if (!dc && !dr) { SFX.nope(); return; }
    SFX.slide();
    moveGroup(g, dc, dr);
  }
  boardEl.addEventListener('pointerup', (e) => finishDrag(e, false));
  boardEl.addEventListener('pointercancel', (e) => finishDrag(e, true));

  // ======================= hint =======================
  function clearHintMarks() {
    els.forEach((e) => e.w.classList.remove('hint'));
    boardEl.querySelectorAll('.tt-target').forEach((m) => m.remove());
  }
  function clearHint() { hint = null; clearHintMarks(); }
  function showHint(h) {
    clearHintMarks();
    groupOf(h.t).forEach((t) => els[t].w.classList.add('hint'));
    const m = document.createElement('i');
    m.className = 'tt-target';
    Object.assign(m.style, { left: colOf(h.cell) * tw + 'px', top: rowOf(h.cell) * th + 'px', width: tw + 'px', height: th + 'px' });
    boardEl.append(m);
  }
  function findHint() {
    const gs = [...groups().values()].sort((a, b) => b.length - a.length);
    const G0 = gs[0];
    if (G0.length > 1) {
      const off = pos[G0[0]] - G0[0];
      const offC = colOf(pos[G0[0]]) - (G0[0] % C), offR = rowOf(pos[G0[0]]) - Math.floor(G0[0] / C);
      const inG = new Set(G0);
      for (const g of G0) {
        for (const n of [g - 1, g + 1, g - C, g + C]) {
          if (n < 0 || n >= N || inG.has(n)) continue;
          if ((n === g - 1 && g % C === 0) || (n === g + 1 && g % C === C - 1)) continue;
          const col = (n % C) + offC, row = Math.floor(n / C) + offR;
          if (col < 0 || col >= C || row < 0 || row >= R) continue;
          const cell = row * C + col;
          const ng = groupOf(n);
          const [dc, dr] = clampDelta(ng, col - colOf(pos[n]), row - rowOf(pos[n]));
          if (dc === col - colOf(pos[n]) && dr === row - rowOf(pos[n]) && !ng.some((x) => inG.has(x))) return { t: n, cell };
        }
      }
      if (off !== 0) return { t: G0[0], cell: G0[0] };
    }
    for (let t = 0; t < N; t++) if (pos[t] !== t) return { t, cell: t };
    return null;
  }
  function askHint() {
    if (phase !== 'play') return;
    if (!hintsLeft) { banner('No hints left for this picture.'); return; }
    const h = findHint();
    if (!h) return;
    GS.hint(); hintsLeft--; setSel(null);
    hint = h; showHint(h); SFX.hint(); hud();
  }

  // ======================= win =======================
  function starsFor() { return moves <= Math.round(N * 0.7) ? 3 : moves <= Math.round(N * 1.05) ? 2 : 1; }
  function win() {
    phase = 'won'; setSel(null); clearHint(); hud();
    const stars = starsFor(), n = li + 1;
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    GS.win(stars, { moves });
    prog.best[n] = Math.min(prog.best[n] || Infinity, moves);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    save();
    setTimeout(() => { frame.classList.add('won'); SFX.win(); confetti(); }, 450);
    setTimeout(() => {
      $('endKicker').textContent = `Picture ${n} complete`;
      $('endImg').src = img(L.slug); $('endImg').alt = L.title;
      $('endTitle').textContent = n === TOTAL ? 'Gallery complete!' : stars === 3 ? 'Picture perfect!' : stars === 2 ? 'Beautifully done!' : 'Pieced together!';
      const st = $('endStars'); st.innerHTML = '';
      for (let k = 0; k < 3; k++) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/>';
        if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.3 + k * 0.18}s`; setTimeout(() => tone(880 + k * 220, 0.25, 'sine', 0.05), 300 + k * 180); }
        st.append(s);
      }
      let note = `${moves} moves · ${fmt(secs)}.`;
      if (stars < 3) note += ` Finish in ${Math.round(N * 0.7)} moves or fewer for 3 stars.`;
      if (n === TOTAL) note += ' You rebuilt every picture!';
      $('endNote').textContent = note;
      $('bNext').textContent = n === TOTAL ? 'Back to the first' : 'Next picture';
      $('endSheet').hidden = false;
    }, 2300);
  }
  function confetti() {
    if (reduced) return;
    const cols = ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff922b'];
    const w = BW + 12, h = BH + 12;
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('i');
      c.className = 'tt-conf';
      c.style.background = cols[i % cols.length];
      c.style.left = w / 2 + rnd(-20, 20) + 'px'; c.style.top = h * 0.45 + 'px';
      const a = rnd(-Math.PI, 0), sp = rnd(120, Math.max(w, h) * 0.8);
      c.style.setProperty('--dx', Math.cos(a) * sp + 'px');
      c.style.setProperty('--dy', Math.sin(a) * sp * 0.6 + rnd(200, 420) + 'px');
      c.style.setProperty('--r', rnd(-720, 720) + 'deg');
      c.style.setProperty('--t', rnd(1.6, 2.6) + 's');
      fx.append(c); setTimeout(() => c.remove(), 2700);
    }
  }

  // ======================= controls =======================
  const syncSound = () => {
    $('bSound').setAttribute('aria-pressed', String(prog.sound));
    $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
  };
  $('bSound').onclick = () => {
    prog.sound = !prog.sound; save(); syncSound();
    try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
    if (prog.sound) SFX.pick();
  };
  const peek = (on) => {
    if (on === peekEl.classList.contains('on')) return;
    peekEl.classList.toggle('on', on); $('bPeek').classList.toggle('on', on);
    if (on) SFX.peek();
  };
  $('bPeek').addEventListener('pointerdown', (e) => { e.preventDefault(); audio(); peek(true); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => $('bPeek').addEventListener(ev, () => peek(false)));
  $('bPeek').addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); peek(true); } });
  $('bPeek').addEventListener('keyup', () => peek(false));
  $('bHint').onclick = askHint;
  $('bRetry').onclick = () => { if (phase === 'intro') return; loadLevel(li); };
  $('bAgain').onclick = () => loadLevel(li);
  $('bNext').onclick = () => loadLevel(li + 1 >= TOTAL ? 0 : li + 1);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { $('levelSheet').hidden = true; setSel(null); }
    if (e.key === 'h' && $('levelSheet').hidden && $('endSheet').hidden) askHint();
  });

  function openLevels() {
    const grid = $('levelGrid'); grid.innerHTML = '';
    const all = devAll();
    let total = 0;
    LV.forEach((lv, k) => {
      const n = k + 1, st = prog.stars[n] || 0; total += st;
      const locked = !all && n > prog.unlocked;
      const b = document.createElement('button');
      b.type = 'button'; b.disabled = locked;
      if (locked) b.classList.add('locked');
      if (k === li) b.classList.add('cur');
      b.innerHTML = `<img src="img/${lv.slug}-thumb.webp" alt="" loading="lazy">${locked ? '<svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : ''}<small>${n} · ${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</small>`;
      b.setAttribute('aria-label', locked ? `${lv.title}, locked` : `${lv.title}, ${st} stars`);
      b.onclick = () => { $('levelSheet').hidden = true; loadLevel(k); };
      grid.append(b);
    });
    $('totalStars').textContent = `${total} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => { if (e.target.id === 'levelSheet') $('levelSheet').hidden = true; });

  // clock
  let lastTick = performance.now();
  setInterval(() => {
    const now = performance.now();
    if (phase === 'play' && started && !document.hidden) { secs += (now - lastTick) / 1000; $('time').textContent = fmt(secs); }
    lastTick = now;
  }, 250);

  GS.onResize(() => { if (L) layout(); });
  pinch = GS.pinch(frame, { onCancel: () => finishDrag(null, true), small: () => tw < 44, key: 'tile-tales' });

  syncSound();
  let start = clamp((prog.last || 1) - 1, 0, TOTAL - 1);
  if (!devAll() && start + 1 > prog.unlocked) start = prog.unlocked - 1;
  loadLevel(start);

  window.__tt = { get board() { return board; }, get pos() { return pos; }, get phase() { return phase; }, moveGroup, groupOf, loadLevel, get moves() { return moves; } };
})();
