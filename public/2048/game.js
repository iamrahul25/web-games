(function () {
  const E = window.Engine2048, S = window.Sound2048, Fx = window.Fx2048, Climb = window.Climb2048, GS = window.GS;
  const $ = (id) => document.getElementById(id);
  const all = (q) => [...document.querySelectorAll(q)];
  /** Each look has its own score, best and so on: writes to all of them. */
  const write = (key, text) => { for (const el of all(`[data-v="${key}"]`)) el.textContent = text; };
  const KEY = '2048-v1';
  const SLIDE = 120; // ms, the same as --slide in style.css
  const UNDOS = 3;
  const GOAL = 2048;
  const exp = (v) => Math.round(Math.log2(v));
  const fmt = (n) => n.toLocaleString('en-US');

  // ---------- saved progress: best score, highest tile and the running game ----------
  const prog = { best: 0, top: 0, sound: true, look: 'climb', run: null };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  if (prog.look !== 'classic') prog.look = 'climb';
  const climbing = () => prog.look === 'climb';
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };

  let ids = 0;
  const nextId = () => ++ids;
  const values = (cells) => cells.map((t) => (t ? t.v : 0));
  const tilesOf = (vals) => vals.map((v) => (v ? { id: nextId(), v } : null));

  /**
   * The running game. past: up to three earlier boards for Undo, each { v: values, to: where each tile then went,
   * score }. won: 2048 was celebrated. over: no moves left. sent: the final score was reported.
   */
  let run = null;
  const board = $('board'), tilesEl = $('tiles');
  const els = new Map(); // tile id -> element
  let landing = null; // what happens when the current slide ends
  let locked = false; // between the last move and the popup it leads to
  let popupTimer = 0;

  function save() {
    prog.best = Math.max(prog.best || 0, run.score);
    prog.top = Math.max(prog.top || 0, E.highest(run.cells));
    prog.run = { v: values(run.cells), score: run.score, undos: run.undos, won: run.won, past: run.past };
    store();
  }

  function restore() {
    const r = prog.run;
    const okBoard = (v) => Array.isArray(v) && v.length === 16 && v.every((n) => n === 0 || (n >= 2 && n <= 131072 && Number.isInteger(Math.log2(n))));
    if (!r || !okBoard(r.v) || !r.v.some(Boolean)) return false;
    const num = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
    run = {
      cells: tilesOf(r.v), score: num(r.score), undos: Math.min(UNDOS, num(r.undos)), won: !!r.won,
      past: (Array.isArray(r.past) ? r.past : []).filter((p) => p && okBoard(p.v) && Array.isArray(p.to)).slice(-UNDOS),
    };
    run.over = run.sent = !E.canMove(run.cells);
    return true;
  }

  // ---------- drawing ----------
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('i');
    place(c, i);
    $('cells').append(c);
  }

  let size = 0, gap = 0, cell = 0;
  const stage = () => board.parentElement;
  function fit() {
    const { w, h } = GS.stage();
    const s = climbing() ? Climb.fit() : Math.floor(Math.min(w, h, 620));
    if (s > 40) {
      size = s;
      gap = Math.max(6, Math.round(s * 0.024));
      cell = (s - gap * 5) / 4;
      board.classList.add('still');
      const root = document.documentElement.style;
      root.setProperty('--s', s + 'px');
      root.setProperty('--g', gap + 'px');
      root.setProperty('--c', cell + 'px');
      void board.offsetWidth;
      board.classList.remove('still');
    }
    Fx.fit();
  }
  /** Middle of a cell, on the page. The board sits in the middle of its stage. */
  function centre(at) {
    const r = stage().getBoundingClientRect();
    const along = (k) => gap + cell / 2 + k * (cell + gap);
    return [r.left + (r.width - size) / 2 + along(at % 4), r.top + (r.height - size) / 2 + along(Math.floor(at / 4))];
  }

  const DIGITS = [0, 0.5, 0.46, 0.38, 0.31, 0.26, 0.215]; // text size by number of digits, as a part of the tile
  /** The picture that the climb puts on tile 2^e; 4096 and up share one. */
  const picture = (e, box) => `<svg viewBox="${box}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><use href="#p${Math.min(12, e)}" width="100" height="100"/></svg>`;
  function face(v) {
    const f = document.createElement('div');
    f.className = 'face';
    f.innerHTML = `${picture(exp(v), '0 0 100 100')}<b>${v}</b>`;
    f.style.setProperty('--f', DIGITS[String(v).length]);
    return f;
  }
  function place(el, at) {
    el.style.setProperty('--x', at % 4);
    el.style.setProperty('--y', Math.floor(at / 4));
  }
  function addTile(t, at) {
    const el = document.createElement('div');
    el.className = 'tile';
    el.dataset.e = exp(t.v);
    place(el, at);
    el.append(face(t.v));
    tilesEl.append(el);
    els.set(t.id, el);
    return el;
  }
  function drawAll() {
    tilesEl.textContent = '';
    els.clear();
    run.cells.forEach((t, i) => t && addTile(t, i));
  }
  function appear(el, delay = 0) {
    el.firstChild.animate(
      Fx.calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.05, offset: 0.7 }, { opacity: 1, scale: 1 }],
      { duration: 200, delay, easing: 'ease-out', fill: 'backwards' }
    );
  }

  function drawUndo() {
    write('undos', run.undos);
    all('.pips i').forEach((dot, i) => dot.classList.toggle('on', i < run.undos));
    for (const b of all('[data-do="undo"]')) {
      b.disabled = !run.undos || !run.past.length;
      b.setAttribute('aria-label', `Undo, ${run.undos} left`);
    }
  }

  /** The strip beside the board: the eleven tiles up to 2048, or up to the highest one past it. The scene climbs with it. */
  function drawLadder(jump) {
    const now = exp(E.highest(run.cells));
    const top = Math.max(11, now);
    for (const box of all('[data-ladder]')) {
      if (Number(box.lastElementChild?.dataset.e) !== top) {
        box.textContent = '';
        for (let e = top - 10; e <= top; e++) {
          const s = document.createElement('span');
          s.dataset.e = e;
          s.innerHTML = `${picture(e, '0 50 100 50')}<b>${e < 14 ? 2 ** e : 2 ** (e - 10) + 'K'}</b>`;
          box.append(s);
        }
      }
      for (const s of box.children) {
        s.classList.toggle('got', Number(s.dataset.e) <= now);
        s.classList.toggle('now', Number(s.dataset.e) === now);
      }
      box.setAttribute('aria-label', `Highest tile: ${2 ** now}`);
    }
    if (Number($('nextPic').dataset.e) !== now + 1) medal($('nextPic'), 2 ** (now + 1));
    $('nextName').textContent = Climb.PLACES[now + 1] || 'Beyond the sun';
    Climb.to(now, jump);
    GS.head({ game: '2048', eyebrow: `Best tile ${Math.max(prog.top || 0, 2 ** now)}`, title: `Reach ${run.won ? 2 ** Math.max(12, now + 1) : GOAL}` });
  }

  // the score counts up to its new value
  let shown = 0, counting = 0;
  function drawScore(jump) {
    cancelAnimationFrame(counting);
    const from = shown, to = run.score, t0 = performance.now();
    const put = (n) => {
      shown = n;
      write('score', fmt(n));
      write('best', fmt(prog.best || 0));
    };
    if (jump || Fx.calm || to < from) return put(to);
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 350));
      put(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) counting = requestAnimationFrame(tick);
    };
    counting = requestAnimationFrame(tick);
  }
  function floatGain(n) {
    if (Fx.calm) return;
    const el = document.createElement('em');
    el.className = 'gain';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = '+' + fmt(n);
    document.querySelector(`${climbing() ? '.climb' : '.gs'} .score`).append(el);
    const a = el.animate([{ opacity: 0, translate: '-50% 6px' }, { opacity: 1, translate: '-50% -12px', offset: 0.25 }, { opacity: 0, translate: '-50% -34px' }], { duration: 850, easing: 'ease-out' });
    a.onfinish = () => el.remove();
  }

  // ---------- merge effect ----------
  /** The board is a little like water: a merge pushes the tiles around it outwards, the near ones first and most. */
  function ripple(at, e) {
    const x = at % 4, y = Math.floor(at / 4);
    const push = cell * (0.025 + Math.min(11, e) * 0.006);
    run.cells.forEach((t, i) => {
      if (!t || i === at) return;
      const dx = (i % 4) - x, dy = Math.floor(i / 4) - y;
      const d = Math.hypot(dx, dy);
      if (d > 2.3) return;
      const k = push / (d * d);
      els.get(t.id)?.firstChild.animate(
        [{ translate: '0px 0px' }, { translate: `${(dx * k).toFixed(2)}px ${(dy * k).toFixed(2)}px`, offset: 0.35 }, { translate: '0px 0px' }],
        { duration: 380, delay: d * 28, easing: 'ease-in-out', composite: 'add' }
      );
    });
  }
  function pop(el, e) {
    const s = 1.1 + Math.min(11, e) * 0.012;
    el.firstChild.animate([{ scale: 0.9 }, { scale: s, offset: 0.4 }, { scale: 0.975, offset: 0.72 }, { scale: 1 }], { duration: 300, easing: 'ease-out' });
  }
  /** The whole board leans a little the way the tiles went. */
  function lean(dir, px) {
    if (Fx.calm) return;
    const [dx, dy] = E.DIRS[dir];
    board.animate([{ translate: '0px 0px' }, { translate: `${dx * px}px ${dy * px}px`, offset: 0.4 }, { translate: '0px 0px' }], { duration: 220, easing: 'ease-out' });
  }

  // ---------- playing ----------
  function land() {
    if (!landing) return;
    clearTimeout(landing.timer);
    const { go } = landing;
    landing = null;
    go();
  }

  function step(dir) {
    if (locked || run.over || popupOpen()) return;
    S.wake();
    land(); // a fast player never waits for the last move to finish
    const r = E.move(run.cells, dir, nextId);
    if (!r) {
      lean(dir, 5);
      S.stuck();
      return;
    }
    const before = exp(E.highest(run.cells));
    const to = Array(16).fill(-1);
    for (const s of r.slides) to[s.from] = s.to;
    run.past.push({ v: values(run.cells), to, score: run.score });
    if (run.past.length > UNDOS) run.past.shift();

    run.cells = r.cells;
    run.score += r.gained;
    const fresh = E.spawn(run.cells, nextId);
    const after = exp(E.highest(run.cells));
    const goal = run.won ? null : r.merges.find((m) => m.v === GOAL);
    if (goal) run.won = true;
    run.over = !E.canMove(run.cells);
    locked = !!goal || run.over;
    const record = run.score > (prog.best || 0);
    save();

    for (const s of r.slides) if (s.from !== s.to) place(els.get(s.id), s.to);
    lean(dir, 2.5);
    S.slide();

    const go = () => {
      for (const m of r.merges) {
        for (const id of m.from) { els.get(id)?.remove(); els.delete(id); }
        addTile(m, m.at).classList.add('top');
      }
      const born = addTile(fresh.tile, fresh.at);
      for (const m of r.merges) {
        const e = exp(m.v), [x, y] = centre(m.at);
        if (!Fx.calm) { pop(els.get(m.id), e); ripple(m.at, e); }
        Fx.merge(x, y, cell, e);
      }
      appear(born, r.merges.length ? 50 : 0);
      if (r.merges.length) {
        S.merge(r.merges.map((m) => ({ e: exp(m.v), x: m.at % 4 })));
        floatGain(r.gained);
        if (after > before && after >= 7 && !goal) S.rise(after);
        if (record) all('[data-v="best"]').forEach(GS.bump);
      }
      drawScore();
      drawLadder();
      drawUndo();
      $('say').textContent = `${r.merges.length ? `Made ${r.merges.map((m) => m.v).join(', ')}. ` : ''}Score ${run.score}.`;
      if (goal) {
        const [x, y] = centre(goal.at);
        Fx.sunrise(x, y, cell);
        S.win();
        popupTimer = setTimeout(openWin, Fx.calm ? 500 : 1700);
      } else if (run.over) finish();
    };
    landing = { go, timer: setTimeout(land, Fx.calm ? 60 : SLIDE) };
  }

  /** Reports the score of this game, once. */
  function report() {
    if (run.sent || !run.score) return;
    run.sent = true;
    GS.score(run.score);
  }

  function finish() {
    locked = true;
    board.classList.add('over');
    S.over();
    report();
    popupTimer = setTimeout(openOver, 1100);
  }

  function undo() {
    if (!run.undos || !run.past.length || (locked && !run.over)) return;
    S.wake();
    land();
    clearTimeout(popupTimer);
    closePopups();
    const p = run.past.pop();
    run.cells = tilesOf(p.v);
    run.score = p.score;
    run.undos--;
    run.over = false;
    locked = false;
    board.classList.remove('over');
    // each tile starts where the move had taken it and slides home
    tilesEl.textContent = '';
    els.clear();
    Fx.clear();
    const back = [];
    run.cells.forEach((t, i) => t && back.push([addTile(t, p.to[i] >= 0 && p.to[i] < 16 ? p.to[i] : i), i]));
    void board.offsetWidth;
    for (const [el, i] of back) place(el, i);
    S.undo();
    if (run.sent) { run.sent = false; GS.level(1); } // a finished game goes on
    GS.hint();
    save();
    drawScore();
    drawLadder();
    drawUndo();
    $('say').textContent = `Move undone. Score ${run.score}.`;
  }

  function newGame(quiet) {
    clearTimeout(popupTimer);
    if (landing) { clearTimeout(landing.timer); landing = null; }
    if (run) report(); // a game given up half way still counts
    closePopups();
    locked = false;
    board.classList.remove('over');
    Fx.clear();
    run = { cells: E.empty(), score: 0, undos: UNDOS, won: false, over: false, sent: false, past: [] };
    E.spawn(run.cells, nextId);
    E.spawn(run.cells, nextId);
    save();
    drawAll();
    [...els.values()].forEach((el, i) => appear(el, 60 + i * 90));
    drawScore(true);
    drawLadder();
    drawUndo();
    GS.level(1);
    if (quiet) return;
    S.wake();
    S.fresh();
    $('say').textContent = 'New game.';
  }

  // ---------- popups ----------
  const sheets = ['newSheet', 'lookSheet', 'winSheet', 'overSheet'].map($);
  const popupOpen = () => sheets.some((s) => !s.hidden);
  let focusBack = null;
  function closePopups() {
    if (!popupOpen()) return;
    for (const s of sheets) s.hidden = true;
    focusBack?.focus?.({ preventScroll: true });
    focusBack = null;
  }
  function openPopup(sheet, focus) {
    focusBack = document.activeElement;
    sheet.hidden = false;
    focus.focus({ preventScroll: true });
  }
  function medal(box, v) {
    box.textContent = '';
    box.dataset.e = exp(v);
    box.append(face(v));
  }
  function openWin() {
    locked = false;
    medal($('winMedal'), GOAL);
    $('winTitle').textContent = climbing() ? 'You reached the sun' : 'You made 2048';
    $('winNote').textContent = `Score ${fmt(run.score)}. The tiles don't stop here: next up is 4096.`;
    // the winning move can also be the last one
    $('bOn').textContent = run.over ? 'See result' : 'Keep going';
    openPopup($('winSheet'), $('bOn'));
  }
  function openOver() {
    medal($('overMedal'), E.highest(run.cells));
    $('overScore').textContent = fmt(run.score);
    $('overNote').textContent = run.score >= prog.best ? 'That is your best score yet.' : `Your best is ${fmt(prog.best)}.`;
    $('bBack').hidden = !run.undos || !run.past.length;
    $('bBack').textContent = `Undo (${run.undos})`;
    openPopup($('overSheet'), $('bAgain'));
  }

  const onDo = (what, fn) => { for (const b of all(`[data-do="${what}"]`)) b.onclick = fn; };
  onDo('new', () => {
    if (locked) return;
    land();
    if (locked) return;
    if (run.score < 100) newGame();
    else openPopup($('newSheet'), $('bKeep'));
  });
  $('bKeep').onclick = closePopups;
  for (const id of ['newSheet', 'lookSheet']) $(id).onclick = (e) => { if (e.target === $(id)) closePopups(); };
  for (const id of ['bFresh', 'bWinNew', 'bAgain']) $(id).onclick = () => newGame();
  $('bOn').onclick = () => { closePopups(); if (run.over) finish(); };
  $('bBack').onclick = undo;
  onDo('undo', undo);

  // ---------- the two looks ----------
  // The climb (climb.js, climb.css) and the classic one (style.css) have their own page around the same board and run.
  const CLIMB_FX = {
    tint: ['#ffffff', '#f6e2b0', '#ffb9ab', '#ffa760', '#25c4bd', '#4aa3f0', '#5fc463', '#9b84f0', '#ff6a5e', '#ff6fb5', '#8f7df0', '#ffc52e', '#8ff5e0', '#ffb5da', '#a9d0ff', '#ffffff'],
    sunrise: ['#0f9d98', '#2185d8', '#7a5be0', '#e04694', '#e5413a', '#ffc52e', '#ffe694'],
    wet: Climb.wet,
  };
  function drawLook() {
    document.documentElement.dataset.look = prog.look;
    document.querySelector(`[data-stage="${prog.look}"]`).append(board);
    for (const b of all('[data-set]')) b.setAttribute('aria-pressed', String(b.dataset.set === prog.look));
    Fx.look(climbing() ? CLIMB_FX : undefined);
    Climb.show(climbing());
    fit();
  }
  for (const b of all('[data-set]')) b.onclick = () => {
    if (b.dataset.set === prog.look) return;
    Fx.clear();
    prog.look = b.dataset.set;
    store();
    drawLook();
    focusBack = document.querySelector(`${climbing() ? '.climb' : '.gs'} [data-do="look"]`);
  };
  onDo('look', () => {
    if (locked) return;
    land();
    if (!locked) openPopup($('lookSheet'), $('bDone'));
  });
  $('bDone').onclick = closePopups;

  // ---------- sound button ----------
  function drawSound() {
    for (const b of all('[data-do="sound"]')) b.setAttribute('aria-pressed', String(S.on));
    write('sound', S.on ? 'Sound' : 'Muted');
  }
  S.on = prog.sound !== false;
  drawSound();
  onDo('sound', () => {
    S.on = prog.sound = !S.on;
    store();
    drawSound();
    if (S.on) { S.wake(); S.fresh(); }
  });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));

  // ---------- input ----------
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' };
  let lastKey = 0;
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !($('newSheet').hidden && $('lookSheet').hidden)) return closePopups();
    if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey) && !popupOpen()) {
      e.preventDefault();
      return undo();
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const dir = KEYS[e.code];
    if (!dir) return;
    e.preventDefault();
    // a held key repeats at a pace the tiles can follow
    const now = performance.now();
    if (e.repeat && now - lastKey < SLIDE + 60) return;
    lastKey = now;
    step(dir);
  });

  // A swipe counts as soon as its direction is clear, without waiting for the finger to lift: one move per swipe.
  let swipe = null;
  for (const el of all('[data-stage]')) {
    el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button) return;
      swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      const long = Math.max(Math.abs(dx), Math.abs(dy)), short = Math.min(Math.abs(dx), Math.abs(dy));
      if (long < 22 || long < short * 1.25) return;
      swipe = null;
      step(long === Math.abs(dx) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    });
    // on a touch screen sound may only start once the finger lifts
    el.addEventListener('pointerup', () => { swipe = null; S.wake(); });
    el.addEventListener('pointercancel', () => { swipe = null; });
  }

  // ---------- start ----------
  drawLook();
  GS.onResize(() => climbing() || fit());
  addEventListener('resize', () => climbing() && fit());
  if (restore()) {
    drawAll();
    drawScore(true);
    drawLadder(true);
    drawUndo();
    GS.level(1);
    if (run.over) {
      board.classList.add('over');
      openOver();
    }
  } else newGame(true);
  // the arrow keys should work without clicking the board first
  window.focus();
})();
