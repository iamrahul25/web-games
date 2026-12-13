/* Broadside: screens and game flow. Menu -> deploy (each human player) -> battle -> result.
   Rules live in engine.js, drawing in render.js, sound in audio.js. */
(() => {
  'use strict';
  const E = window.BSE, R = window.BSR, A = window.BSA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const GSx = window.GS || { level() {}, score() {}, fail() {}, win() {} };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = () => performance.now() / 1000;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------------------------------------------------------------- save
  const KEY = 'broadside-v1';
  const DEFAULTS = { opp: 'bot', level: 'captain', size: 10, mode: 'tactical', bonus: true, touch: false, sfx: true, amb: true };
  function loadSave() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { s = {}; }
    const settings = { ...DEFAULTS, ...(s.settings || {}) };
    if (!E.SIZES.includes(settings.size)) settings.size = 10;
    if (!E.LEVELS.includes(settings.level)) settings.level = 'captain';
    return { settings, best: Number(s.best) || 0, record: s.record || {}, played: Number(s.played) || 0 };
  }
  const save = loadSave();
  const cfg = save.settings;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  A.setSfx(cfg.sfx);
  A.setAmbience(cfg.amb);
  addEventListener('pointerdown', () => A.unlock(), { capture: true });
  addEventListener('keydown', () => A.unlock(), { capture: true });

  // ---------------------------------------------------------------- icons
  const svg = (d, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    mark: svg('<rect x="3" y="3" width="18" height="18" rx="1.5"/><circle cx="12" cy="12" r="4.2"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>'),
    back: svg('<path d="M15 5l-7 7 7 7"/>'),
    soundOn: svg('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M18 7a7 7 0 0 1 0 10"/>', 'ico on'),
    soundOff: svg('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 10l4 4M20 10l-4 4"/>', 'ico off'),
    waveOn: svg('<path d="M3 9c1.5-1.6 3-1.6 4.5 0S10.5 10.6 12 9s3-1.6 4.5 0 3 1.6 4.5 0"/><path d="M3 15c1.5-1.6 3-1.6 4.5 0s3 1.6 4.5 0 3-1.6 4.5 0 3 1.6 4.5 0"/>', 'ico on'),
    waveOff: svg('<path d="M3 9c1.5-1.6 3-1.6 4.5 0S10.5 10.6 12 9s3-1.6 4.5 0 3 1.6 4.5 0"/><path d="M3 15c1.5-1.6 3-1.6 4.5 0s3 1.6 4.5 0 3-1.6 4.5 0 3 1.6 4.5 0"/><path d="M4 4l16 16"/>', 'ico off'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .8-1 1.6"/><path d="M12 16.8v.2"/>'),
    rotate: svg('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/>'),
    shuffle: svg('<path d="M3 7h3.5L16 17h4.5"/><path d="M3 17h3.5l3-3.2"/><path d="M13.5 10.2L16.5 7h4"/><path d="M18 4.5L20.5 7 18 9.5"/><path d="M18 14.5l2.5 2.5-2.5 2.5"/>'),
    clear: svg('<path d="M5 7h14"/><path d="M10 7V5h4v2"/><path d="M7 7l1 12h8l1-12"/>'),
    sonar: svg('<circle cx="12" cy="12" r="1.8"/><path d="M8.3 8.3a5.2 5.2 0 0 0 0 7.4M15.7 8.3a5.2 5.2 0 0 1 0 7.4"/><path d="M5.2 5.2a9.6 9.6 0 0 0 0 13.6M18.8 5.2a9.6 9.6 0 0 1 0 13.6"/>'),
    torpedo: svg('<path d="M4 12h1.5"/><rect x="6.5" y="9.6" width="11" height="4.8" rx="2.4"/><path d="M17.5 12h1.2l2.3-2.6v5.2L18.7 12"/><path d="M2.5 9.5h2M2.5 14.5h2"/>'),
    artillery: svg('<rect x="9.5" y="2.5" width="5" height="5"/><rect x="9.5" y="16.5" width="5" height="5"/><rect x="2.5" y="9.5" width="5" height="5"/><rect x="16.5" y="9.5" width="5" height="5"/><rect x="9.5" y="9.5" width="5" height="5" fill="currentColor"/>'),
    flag: svg('<path d="M5.5 21V4h11l-2.2 4 2.2 4h-11"/>'),
    bolt: svg('<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>'),
  };
  const RANK_ICON = {
    recruit: '<path d="M9 15l11 8 11-8"/>',
    officer: '<path d="M9 11l11 8 11-8"/><path d="M9 19l11 8 11-8"/>',
    captain: '<path d="M9 8l11 8 11-8"/><path d="M9 15l11 8 11-8"/><path d="M9 22l11 8 11-8"/>',
    admiral: '<path d="M20 6l3.9 8.3 9.1 1.1-6.7 6.2 1.8 9L20 26.1l-8.1 4.5 1.8-9L7 15.4l9.1-1.1z"/>',
  };
  const RANKS = [
    { id: 'recruit', name: 'Recruit', line: 'Fires at random and only sometimes follows up a hit.' },
    { id: 'officer', name: 'Officer', line: 'Sweeps a checkerboard pattern and finishes the ships it finds.' },
    { id: 'captain', name: 'Captain', line: 'Plots every place your ships could still be, and mostly trusts the plot.' },
    { id: 'admiral', name: 'Admiral', line: 'Full probability plot, reads its sonar, times its heavy weapons. Hides its fleet well.' },
  ];
  const rankOf = (id) => RANKS.find((r) => r.id === id) || RANKS[2];
  const WEAPON_INFO = {
    sonar: { icon: I.sonar, line: 'Reads a 3x3 block and counts undamaged hull squares in it.' },
    torpedo: { icon: I.torpedo, line: 'Runs along a row from the left edge (or a column from the top) and strikes the first hull it meets. The water it crosses is marked.' },
    artillery: { icon: I.artillery, line: 'Five shells in a plus shape.' },
  };

  // ---------------------------------------------------------------- render loop
  const overlay = new R.Overlay($('#fx'));
  const views = new Set();
  let shake = 0, shakeEl = null, lastT = performance.now();
  function frame(ms) {
    const t = ms / 1000, dt = Math.min(0.05, (ms - lastT) / 1000);
    lastT = ms;
    // one bad frame must never stop the loop
    for (const v of views) { try { v.draw(t, dt); } catch (e) { console.error(e); } }
    try { overlay.draw(t, dt); } catch (e) { overlay.shells.forEach((s) => s.resolve()); overlay.shells = []; console.error(e); }
    if (shakeEl) {
      if (shake > 0.3) {
        shakeEl.style.transform = `translate(${(Math.random() - 0.5) * shake}px, ${(Math.random() - 0.5) * shake}px)`;
        shake *= Math.exp(-dt * 8);
      } else if (shake) { shake = 0; shakeEl.style.transform = ''; }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const bump = (amount) => { if (!reduced) shake = Math.min(26, shake + amount); };

  /** Keep a board canvas square and as large as its box allows. */
  function fit(wrap, view) {
    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      const size = Math.floor(Math.min(r.width, r.height));
      if (size > 40 && size !== view.size) view.layout(size);
    });
    ro.observe(wrap);
    return ro;
  }

  // ---------------------------------------------------------------- screens
  let screenToken = 0;
  let observers = [];
  let keyHandler = null;
  function setScreen(name) {
    screenToken++;
    views.clear();
    observers.forEach((o) => o.disconnect());
    observers = [];
    keyHandler = null;
    shake = 0;
    if (shakeEl) shakeEl.style.transform = '';
    shakeEl = null;
    $$('.modal, .curtain, .float-btn, .drag-ship').forEach((m) => m.remove());
    document.body.dataset.screen = name;
    return screenToken;
  }
  addEventListener('keydown', (e) => { if (keyHandler && !e.repeat || (keyHandler && e.key.startsWith('Arrow'))) keyHandler(e); });

  function topbar({ back, title, center = '' }) {
    return `<header class="topbar">
      ${back ? `<button class="icon-btn" data-act="back" aria-label="${back}" title="${back}">${I.back}</button>` : ''}
      <div class="brand">${I.mark}<span>Broadside</span></div>
      ${title ? `<div class="tb-title">${title}</div>` : ''}
      <div class="tb-center">${center}</div>
      <div class="tb-right">
        <button class="icon-btn" data-act="help" aria-label="How to play" title="How to play">${I.help}</button>
        <button class="icon-btn" data-act="amb" aria-pressed="${cfg.amb}" aria-label="Ambience" title="Ambience">${I.waveOn}${I.waveOff}</button>
        <button class="icon-btn" data-act="sfx" aria-pressed="${cfg.sfx}" aria-label="Sound effects" title="Sound effects">${I.soundOn}${I.soundOff}</button>
      </div>
    </header>`;
  }
  let onBack = null;
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'sfx') { cfg.sfx = !cfg.sfx; A.setSfx(cfg.sfx); b.setAttribute('aria-pressed', cfg.sfx); persist(); A.play('click'); }
    else if (act === 'amb') { cfg.amb = !cfg.amb; A.unlock(); A.setAmbience(cfg.amb); b.setAttribute('aria-pressed', cfg.amb); persist(); A.play('click'); }
    else if (act === 'help') { A.play('click'); showHelp(); }
    else if (act === 'back' && onBack) { A.play('click'); onBack(); }
  });

  function toast(text, icon = I.bolt) {
    const t = $('#toast');
    t.innerHTML = `${icon}<span></span>`;
    t.querySelector('span').textContent = text;
    t.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
  }
  function banner(text, tone = '') {
    const b = $('#banner');
    b.className = 'banner ' + tone;
    b.innerHTML = '<i></i><span></span><i></i>';
    b.querySelector('span').textContent = text;
    void b.offsetWidth;
    b.classList.add('show');
  }
  function say(text) { $('#live').textContent = text; }
  function stampOn(wrap, title, sub) {
    const s = document.createElement('div');
    s.className = 'stamp';
    s.innerHTML = '<b></b><small></small>';
    s.querySelector('b').textContent = title;
    s.querySelector('small').textContent = sub || '';
    wrap.append(s);
    setTimeout(() => s.remove(), 2000);
  }
  function modal(html, cls = '') {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.append(m);
    return m;
  }

  function showHelp() {
    if ($('.modal.help-modal')) return;
    const m = modal(`<h2>How to play</h2>
      <h3>The battle</h3>
      <ul>
        <li>Each side hides a fleet on its own grid. Ships lie straight, across or down${cfg.touch ? '' : ', and by default may not touch, not even at the corners'}.</li>
        <li>Take turns firing at a square of the enemy grid. A white peg is a miss, a red ring is a hit.</li>
        <li>When every square of a ship is hit, it sinks and its outline shows. Sink the whole fleet to win.</li>
        <li>With <b>Extra shot after a hit</b> on, a hit lets you fire again straight away.</li>
      </ul>
      <h3>Tactical mode</h3>
      <ul>
        <li>Hits and sinks fill your charge, and so does a run of three misses. Spend it on a weapon in place of a shot.</li>
        <li><b>Sonar</b> (35): ${WEAPON_INFO.sonar.line}</li>
        <li><b>Torpedo</b> (60): ${WEAPON_INFO.torpedo.line}</li>
        <li><b>Artillery</b> (100): ${WEAPON_INFO.artillery.line}</li>
      </ul>
      <h3>Keys</h3>
      <ul>
        <li><b>Arrows</b> move the sight, <b>Enter</b> or <b>Space</b> fires.</li>
        <li><b>1</b> <b>2</b> <b>3</b> arm sonar, torpedo, artillery. <b>R</b> turns a torpedo or a ship. <b>Esc</b> cancels.</li>
      </ul>
      <div class="actions"><button class="btn primary" data-close>Got it</button></div>`, 'help');
    m.classList.add('help-modal');
    const close = () => { m.remove(); };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) close(); });
    const prev = keyHandler;
    keyHandler = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); keyHandler = prev; } };
    m.querySelector('[data-close]').addEventListener('click', () => { keyHandler = prev; });
    m.addEventListener('click', (e) => { if (e.target === m) keyHandler = prev; });
    m.querySelector('[data-close]').focus();
  }

  // ================================================================ MENU
  function menu() {
    const token = setScreen('menu');
    onBack = null;
    const opt = (k, v, title, sub, extra = '') => `<button class="opt ${extra}" role="radio" data-k="${k}" data-v="${v}" aria-checked="${String(cfg[k]) === String(v)}"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
    const rec = (id) => save.record[id] || { w: 0, l: 0 };
    app.innerHTML = `<div class="screen menu">
      ${topbar({})}
      <div class="menu-grid">
        <section class="setup">
          <p class="eyebrow">Naval combat &middot; one on one</p>
          <h1 class="title">Broadside</h1>
          <p class="lede">Hide your fleet. Find theirs. Sink every ship before they sink yours.</p>
          <div class="field"><div class="label">Opponent</div>
            <div class="seg" role="radiogroup">${opt('opp', 'bot', 'Computer', 'Four ranks to beat')}${opt('opp', 'local', 'Two players', 'Pass and play, one device')}</div>
          </div>
          <div class="field" id="rankField" ${cfg.opp === 'bot' ? '' : 'hidden'}><div class="label">Computer rank</div>
            <div class="ranks" role="radiogroup">${RANKS.map((r) => `<button class="opt rank" role="radio" data-k="level" data-v="${r.id}" aria-checked="${cfg.level === r.id}"><svg viewBox="0 0 40 36" aria-hidden="true">${RANK_ICON[r.id]}</svg><b>${r.name}</b></button>`).join('')}</div>
            <p class="rank-line" id="rankLine">${rankOf(cfg.level).line}</p>
          </div>
          <div class="field"><div class="label">Grid</div>
            <div class="seg four" role="radiogroup">${E.SIZES.map((n) => opt('size', n, `${n} &times; ${n}`, `${E.fleetFor(n).length} ships`)).join('')}</div>
          </div>
          <div class="field"><div class="label">Mode</div>
            <div class="seg" role="radiogroup">${opt('mode', 'classic', 'Classic', 'Shots only')}${opt('mode', 'tactical', 'Tactical', 'Sonar, torpedo, artillery')}</div>
          </div>
          <div class="field"><div class="label">Rules</div>
            <div class="switches">
              <button class="switch" role="switch" data-sw="bonus" aria-checked="${cfg.bonus}"><span>Extra shot after a hit</span><span class="track"></span></button>
              <button class="switch" role="switch" data-sw="touch" aria-checked="${cfg.touch}"><span>Ships may touch</span><span class="track"></span></button>
            </div>
          </div>
          <div class="go-row"><button class="btn primary xl" id="go">Deploy fleet <span class="kbd">Enter</span></button></div>
        </section>
        <section class="showcase">
          <div class="show-head"><span class="tag live">Live exercise</span><span class="mono dim" id="demoInfo">Captain on patrol</span></div>
          <div class="board-wrap" id="demoWrap"><canvas id="demoCv" aria-hidden="true"></canvas></div>
          <div class="record">
            <table><thead><tr><th>Service record</th><th>Won</th><th>Lost</th></tr></thead>
            <tbody>${RANKS.map((r) => `<tr><td>${r.name}</td><td>${rec(r.id).w}</td><td>${rec(r.id).l}</td></tr>`).join('')}</tbody></table>
            <div class="best"><span>Best score</span><b>${save.best ? save.best.toLocaleString() : '&mdash;'}</b></div>
          </div>
        </section>
      </div>
    </div>`;

    app.querySelectorAll('.opt[data-k]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      let v = b.dataset.v;
      if (k === 'size') v = Number(v);
      cfg[k] = v;
      persist();
      A.play('click');
      $$(`.opt[data-k="${k}"]`).forEach((o) => o.setAttribute('aria-checked', String(o.dataset.v) === String(v)));
      if (k === 'opp') $('#rankField').hidden = v !== 'bot';
      if (k === 'level') $('#rankLine').textContent = rankOf(v).line;
    }));
    app.querySelectorAll('.switch').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.sw;
      cfg[k] = !cfg[k];
      persist();
      A.play('click');
      b.setAttribute('aria-checked', cfg[k]);
    }));
    $('#go').addEventListener('click', () => { A.play('click'); newGame(); });
    keyHandler = (e) => { if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); newGame(); } };
    if (getComputedStyle($('#demoWrap')).display !== 'none') runDemo(token);
  }

  /** The menu's live board: a Captain works through a fleet, silently. */
  async function runDemo(token) {
    const wrap = $('#demoWrap'), cv = $('#demoCv');
    const v = new R.BoardView(cv, { role: 'own' });
    let b = new E.Board(10, E.fleetFor(10), false);
    b.randomize();
    v.setBoard(b);
    views.add(v);
    observers.push(fit(wrap, v));
    let bot = new E.Bot('captain');
    await wait(900);
    while (token === screenToken) {
      if (b.allSunk()) {
        await wait(2600);
        if (token !== screenToken) return;
        b = new E.Board(10, E.fleetFor(10), false);
        b.randomize();
        v.setBoard(b);
        bot = new E.Bot('captain');
        await wait(800);
        continue;
      }
      const a = bot.choose({ board: b, mode: 'classic', charge: 0, uses: {} });
      const res = b.fire(a.x, a.y);
      const r = cv.getBoundingClientRect();
      if (!r.width || !v.size) { await wait(500); continue; }
      const to = v.toClient(a.x, a.y);
      await overlay.shell({ x: r.left + r.width * (0.3 + Math.random() * 0.4), y: r.top - 30 }, to, 0.55, 0.8);
      if (token !== screenToken) return;
      const t = now();
      if (res.result === 'miss') { v.show(a.x, a.y, 1, t); v.splash(a.x, a.y); }
      else {
        v.show(a.x, a.y, 2, t);
        v.explode(a.x, a.y, res.result === 'sunk');
        if (res.result === 'sunk') {
          v.showSunk(res.ship, t);
          res.marked.forEach(([mx, my], k) => v.show(mx, my, 4, t + 0.3 + k * 0.02));
          $('#demoInfo').textContent = `${res.ship.name} sunk`;
        }
      }
      await wait(res.result === 'miss' ? 700 : 950);
    }
  }

  // ================================================================ GAME SETUP
  let G = null;
  function newGame() {
    const n = cfg.size, fleet = E.fleetFor(n);
    G = {
      n, fleet, opp: cfg.opp, level: cfg.level, mode: cfg.mode, bonus: cfg.bonus, touch: cfg.touch,
      players: [], turn: 0, viewer: 0, phase: 'deploy', busy: false, turns: 0, t0: 0, log: [], token: {},
    };
    for (let i = 0; i < 2; i++) {
      const isBot = G.opp === 'bot' && i === 1;
      G.players.push({
        i, isBot,
        name: G.opp === 'bot' ? (i ? rankOf(G.level).name : 'You') : `Player ${i + 1}`,
        board: new E.Board(n, fleet, G.touch),
        bot: isBot ? new E.Bot(G.level) : null,
        charge: 0, uses: E.usesFor(n), missRun: 0,
        stats: { shots: 0, hits: 0, streak: 0, best: 0, weapons: 0 },
      });
    }
    if (G.opp === 'bot') G.players[1].board.randomize(G.level === 'admiral' ? 'spread' : 'random');
    deploy(0);
  }

  // ================================================================ DEPLOY
  function deploy(pi) {
    const token = setScreen('deploy');
    const p = G.players[pi], b = p.board;
    onBack = () => menu();
    const title = G.opp === 'local' ? `${p.name} &middot; deploy` : 'Deploy your fleet';
    app.innerHTML = `<div class="screen deploy">
      ${topbar({ back: 'Back to setup', title })}
      <div class="deploy-grid">
        <div class="deploy-board"><div class="board-wrap" id="dWrap"><canvas id="dCv"></canvas></div></div>
        <aside class="tray panel">
          <div class="panel-head"><h2>Fleet</h2><span class="mono dim" id="placed"></span></div>
          <ul class="ship-list" id="shipList">${b.ships.map((s) => `<li class="ship-item" data-id="${s.id}"><canvas></canvas><div><b>${s.name}</b><span class="mono dim">${s.len} squares</span></div><span class="si-state"></span></li>`).join('')}</ul>
          <div class="tray-actions">
            <button class="btn" id="rot" aria-pressed="false">${I.rotate}<span>Turn</span></button>
            <button class="btn" id="rnd">${I.shuffle}<span>Random</span></button>
            <button class="btn ghost" id="clr">${I.clear}<span>Clear</span></button>
          </div>
          <p class="hint">Drag a ship onto the grid, or tap it and then tap a square. Tap a placed ship to turn it, drag it to move it. While dragging, press R or right-click to turn it.</p>
          <button class="btn primary xl" id="ready" disabled>Ready for battle</button>
        </aside>
      </div>
    </div>`;
    const cv = $('#dCv'), wrap = $('#dWrap');
    const v = new R.BoardView(cv, { role: 'own' });
    v.setBoard(b);
    views.add(v);
    observers.push(fit(wrap, v));
    $$('.ship-item canvas').forEach((c, i) => R.shipIcon(c, b.ships[i]));

    let trayV = false;      // orientation for ships taken from the tray
    let armed = -1;         // tray ship waiting for a tap on the grid
    let sel = -1;           // last ship touched, for the Turn button
    let drag = null;
    const floatCv = document.createElement('canvas');
    floatCv.className = 'drag-ship';
    floatCv.hidden = true;
    document.body.append(floatCv);

    const refresh = () => {
      const placed = b.ships.filter((s) => s.placed).length;
      $('#placed').textContent = `${placed} / ${b.ships.length} placed`;
      $$('.ship-item').forEach((li) => {
        const id = +li.dataset.id;
        li.classList.toggle('placed', b.ships[id].placed);
        li.classList.toggle('armed', id === armed);
      });
      $('#ready').disabled = !b.allPlaced();
      $('#rot').setAttribute('aria-pressed', String(trayV));
    };
    refresh();

    const drawFloat = () => {
      if (!drag) return;
      const s = b.ships[drag.id];
      const c = Math.max(18, v.cell || 30);
      floatCv.style.width = s.len * c + 'px';
      floatCv.style.height = c + 'px';
      R.shipIcon(floatCv, s, { w: s.len * c, h: c });
    };
    const moveFloat = (x, y) => {
      if (!drag) return;
      const c = Math.max(18, v.cell || 30);
      const gx = (drag.grab + 0.5) * c, gy = c / 2;
      floatCv.style.transform = drag.v ? `translate(${x + gy}px, ${y - gx}px) rotate(90deg)` : `translate(${x - gx}px, ${y - gy}px)`;
    };
    const updateGhost = (cx, cy) => {
      const raw = v.rawCell(cx, cy);
      if (!raw.inside) { v.ghost = null; floatCv.hidden = false; moveFloat(cx, cy); return; }
      floatCv.hidden = true;
      const s = b.ships[drag.id];
      const fx = Math.floor(raw.fx), fy = Math.floor(raw.fy);
      const x = drag.v ? fx : fx - drag.grab, y = drag.v ? fy - drag.grab : fy;
      const ok = b.canPlace(s.id, x, y, drag.v);
      if (v.ghost && (v.ghost.x !== x || v.ghost.y !== y)) A.play('tick');
      v.ghost = { ship: s, x, y, v: drag.v, ok, cells: b.previewCells(s.id, x, y, drag.v) };
    };
    const startDrag = (id, e, from) => {
      const s = b.ships[id];
      let grab = 0;
      if (from === 'board') {
        const cell = v.cellAt(e.clientX, e.clientY);
        grab = s.v ? cell.y - s.y : cell.x - s.x;
      } else grab = Math.floor(s.len / 2);
      drag = { id, from, v: s.placed ? s.v : trayV, grab, prev: s.placed ? { x: s.x, y: s.y, v: s.v } : null, sx: e.clientX, sy: e.clientY, moved: false, pid: e.pointerId };
      sel = id;
      if (from === 'board') v.lifted = id;
      drawFloat();
      const li = $(`.ship-item[data-id="${id}"]`);
      if (li) li.classList.add('dragging');
    };
    const endDrag = (e) => {
      const d = drag;
      drag = null;
      floatCv.hidden = true;
      v.lifted = -1;
      $$('.ship-item.dragging').forEach((li) => li.classList.remove('dragging'));
      const g = v.ghost;
      v.ghost = null;
      const s = b.ships[d.id];
      if (!d.moved) {
        if (d.from === 'board') {
          // a tap turns the ship around the square that was tapped
          turnShip(d.id, d.prev, d.grab);
        } else if (d.prev) {
          b.place(d.id, d.prev.x, d.prev.y, d.prev.v);
          A.play('click');
        } else {
          armed = armed === d.id ? -1 : d.id;
          A.play('click');
        }
        refresh();
        return;
      }
      if (g && g.ok) {
        b.place(d.id, g.x, g.y, g.v);
        armed = -1;
        A.play('drop');
        const c = v.center(g.x + (g.v ? 0 : (s.len - 1) / 2), g.y + (g.v ? (s.len - 1) / 2 : 0));
        v.particles.push(...ripple(c, v.cell));
      } else {
        if (d.prev) b.place(d.id, d.prev.x, d.prev.y, d.prev.v);
        if (g) { A.play('invalid'); shakeWrap(); }
      }
      refresh();
    };
    /** Turn a ship a quarter turn about one of its squares; if that doesn't fit, try the other ways it could pivot. */
    const turnShip = (id, p0, grab) => {
      const s = b.ships[id], nv = !p0.v;
      const gx = p0.x + (p0.v ? 0 : grab), gy = p0.y + (p0.v ? grab : 0);
      const order = [grab, 0, ...Array.from({ length: s.len }, (_, k) => k)];
      b.unplace(id);
      const k = order.find((k2) => b.canPlace(id, nv ? gx : gx - k2, nv ? gy - k2 : gy, nv));
      if (k !== undefined) { b.place(id, nv ? gx : gx - k, nv ? gy - k : gy, nv); A.play('rotate'); }
      else { b.place(id, p0.x, p0.y, p0.v); A.play('invalid'); shakeWrap(); }
      sel = id;
      refresh();
    };
    const shakeWrap = () => { if (!reduced) wrap.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 260 }); };
    const ripple = (c, cell) => [0, 0.1].map((d) => ({ type: 'ring', x: c.x, y: c.y, r0: cell * 0.4, r1: cell * 2, life: 0.7, col: '220,240,255', a: 0.5, w: cell * 0.05, delay: d, age: 0, vx: 0, vy: 0, drag: 1, rot: 0 }));

    $('#shipList').addEventListener('pointerdown', (e) => {
      const li = e.target.closest('.ship-item');
      if (!li || e.button > 0) return;
      e.preventDefault();
      const id = +li.dataset.id;
      if (b.ships[id].placed) {
        // pick it back up off the grid
        startDrag(id, e, 'tray');
        b.unplace(id);
        v.lifted = -1;
      } else startDrag(id, e, 'tray');
      A.play('pick');
    });
    cv.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const cell = v.cellAt(e.clientX, e.clientY);
      if (!cell) return;
      e.preventDefault();
      const id = b.occ[b.idx(cell.x, cell.y)];
      if (id >= 0) { startDrag(id, e, 'board'); b.unplace(id); A.play('pick'); return; }
      if (armed >= 0) {
        const s = b.ships[armed];
        const x = trayV ? cell.x : cell.x - Math.floor(s.len / 2), y = trayV ? cell.y - Math.floor(s.len / 2) : cell.y;
        const fx = Math.max(0, Math.min(b.n - (trayV ? 1 : s.len), x)), fy = Math.max(0, Math.min(b.n - (trayV ? s.len : 1), y));
        if (b.place(armed, fx, fy, trayV)) { sel = armed; armed = -1; A.play('drop'); v.particles.push(...ripple(v.center(cell.x, cell.y), v.cell)); }
        else { A.play('invalid'); shakeWrap(); }
        refresh();
      }
    });
    const onMove = (e) => {
      if (drag) {
        if (e.pointerId !== drag.pid) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) { drag.moved = true; if (drag.from === 'tray') armed = -1; }
        if (drag.moved) updateGhost(e.clientX, e.clientY);
        return;
      }
      const cell = v.cellAt(e.clientX, e.clientY);
      if (cell && armed >= 0) {
        const s = b.ships[armed];
        const x = Math.max(0, Math.min(b.n - (trayV ? 1 : s.len), trayV ? cell.x : cell.x - Math.floor(s.len / 2)));
        const y = Math.max(0, Math.min(b.n - (trayV ? s.len : 1), trayV ? cell.y - Math.floor(s.len / 2) : cell.y));
        v.ghost = { ship: s, x, y, v: trayV, ok: b.canPlace(armed, x, y, trayV), cells: b.previewCells(armed, x, y, trayV) };
      } else if (!drag) v.ghost = null;
    };
    const onUp = (e) => { if (drag && e.pointerId === drag.pid) endDrag(e); };
    const turnDrag = () => {
      if (!drag) return false;
      drag.v = !drag.v;
      drag.moved = true;
      A.play('rotate');
      if (v.ghost) updateGhost(lastPointer.x, lastPointer.y);
      else moveFloat(lastPointer.x, lastPointer.y);
      return true;
    };
    const lastPointer = { x: 0, y: 0 };
    const track = (e) => { lastPointer.x = e.clientX; lastPointer.y = e.clientY; };
    addEventListener('pointermove', track);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    const ctxMenu = (e) => {
      if (!drag && e.target !== cv) return;
      e.preventDefault();
      if (turnDrag()) return;
      const cell = v.cellAt(e.clientX, e.clientY);
      const id = cell ? b.occ[b.idx(cell.x, cell.y)] : -1;
      if (id >= 0) { const s = b.ships[id]; turnShip(id, { x: s.x, y: s.y, v: s.v }, s.v ? cell.y - s.y : cell.x - s.x); }
    };
    addEventListener('contextmenu', ctxMenu);
    cv.addEventListener('pointerleave', () => { if (!drag) v.ghost = null; });

    const rotateSel = () => {
      if (turnDrag()) return;
      if (armed >= 0 || sel < 0 || !b.ships[sel].placed) { trayV = !trayV; A.play('rotate'); refresh(); return; }
      const s = b.ships[sel];
      turnShip(sel, { x: s.x, y: s.y, v: s.v }, Math.floor(s.len / 2));
    };
    $('#rot').addEventListener('click', rotateSel);
    $('#rnd').addEventListener('click', () => {
      b.randomize();
      armed = -1;
      A.play('drop');
      for (const s of b.ships) {
        const c = v.center(s.x + (s.v ? 0 : (s.len - 1) / 2), s.y + (s.v ? (s.len - 1) / 2 : 0));
        v.particles.push(...ripple(c, v.cell));
      }
      refresh();
    });
    $('#clr').addEventListener('click', () => { b.clear(); armed = -1; sel = -1; A.play('click'); refresh(); });
    $('#ready').addEventListener('click', () => {
      if (!b.allPlaced()) return;
      cleanup();
      A.play('horn');
      if (G.opp === 'local' && pi === 0) curtain(`${G.players[1].name}`, 'Deploy your fleet. Player 1, look away.', 'Start deploying', () => deploy(1));
      else beginBattle();
    });
    keyHandler = (e) => {
      if (e.key === 'r' || e.key === 'R') { e.preventDefault(); rotateSel(); }
      else if (e.key === 'Enter' && b.allPlaced() && !e.target.closest('button')) $('#ready').click();
    };
    const cleanup = () => {
      removeEventListener('pointermove', track);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      removeEventListener('contextmenu', ctxMenu);
      floatCv.remove();
    };
    const prevBack = onBack;
    onBack = () => { cleanup(); prevBack(); };
    void token;
  }

  function curtain(who, text, button, go) {
    const c = document.createElement('div');
    c.className = 'curtain';
    c.innerHTML = `<div><div class="over">Pass the device to</div><h2></h2><p></p><button class="btn primary xl"></button></div>`;
    c.querySelector('h2').textContent = who;
    c.querySelector('p').textContent = text;
    c.querySelector('button').textContent = button;
    document.body.append(c);
    const btn = c.querySelector('button');
    btn.focus();
    const prev = keyHandler;
    keyHandler = (e) => { if (e.key === 'Enter') { e.preventDefault(); btn.click(); } };
    btn.addEventListener('click', () => { A.play('click'); c.remove(); keyHandler = prev; go(); });
  }

  // ================================================================ BATTLE
  let own = null, foe = null; // BoardViews: viewer's fleet, viewer's target
  let weapon = null, torpDir = 'h', hoverCell = null;

  function beginBattle() {
    G.phase = 'battle';
    G.turn = Math.random() < 0.5 ? 0 : 1;
    G.t0 = Date.now();
    GSx.level(1);
    save.played++;
    persist();
    const start = () => {
      G.viewer = G.opp === 'local' ? G.turn : 0;
      renderBattle();
      const first = G.players[G.turn];
      const mine = !first.isBot;
      setTimeout(() => {
        if (G.opp === 'bot') banner(mine ? 'You fire first' : `${first.name} fires first`, mine ? '' : 'foe');
        else banner(`${first.name} fires first`);
        A.play('turn', mine);
      }, 350);
      setTimeout(nextTurn, 1500);
    };
    if (G.opp === 'local') curtain(G.players[G.turn].name, 'The coin says you fire first. Your opponent should look away.', 'Take command', start);
    else start();
  }

  function renderBattle() {
    const token = setScreen('battle');
    G.screen = token;
    const me = G.players[G.viewer], them = G.players[1 - G.viewer];
    const tactical = G.mode === 'tactical';
    onBack = () => confirmLeave();
    const foeLabel = G.opp === 'bot' ? `<b>${them.name}</b>` : `<b>${them.name}</b>`;
    app.innerHTML = `<div class="screen battle">
      ${topbar({ back: 'Leave battle', center: '<div class="turn" id="turn"><i></i><span></span></div>' })}
      <div class="theater" id="theater">
        <section class="side own">
          <div class="side-head"><span class="tag">${G.opp === 'local' ? `${me.name}&rsquo;s fleet` : 'Your fleet'}</span><span class="mono dim" id="ownMeta"></span></div>
          <div class="board-wrap own-board" id="ownWrap"><canvas id="ownCv" aria-label="Your fleet"></canvas></div>
          <ul class="fleet own-fleet" id="ownFleet"></ul>
        </section>
        <section class="side foe">
          <div class="side-head"><span class="tag">Enemy waters &middot; ${foeLabel}</span><span class="mono dim" id="foeMeta"></span></div>
          <div class="board-wrap foe-board" id="foeWrap"><canvas id="foeCv" aria-label="Enemy waters: choose a square to fire at"></canvas></div>
          <ul class="fleet foe-fleet" id="foeFleet"></ul>
        </section>
      </div>
      <footer class="dock">
        <div class="stats">
          <div class="stat"><small>Shots</small><b id="sShots">0</b></div>
          <div class="stat"><small>Hits</small><b id="sHits">0</b></div>
          <div class="stat"><small>Accuracy</small><b id="sAcc">&mdash;</b></div>
        </div>
        <div class="log" id="log"><p>Waiting for orders.</p></div>
        ${tactical ? `<div class="arsenal">
          <div class="charge"><div class="charge-top"><span>Charge</span><b id="chargeVal">0</b></div><div class="charge-bar"><i id="chargeBar"></i>${[35, 60].map((k) => `<u style="left:${k}%"></u>`).join('')}</div></div>
          ${['sonar', 'torpedo', 'artillery'].map((w) => `<button class="weapon" data-w="${w}" aria-pressed="false">${WEAPON_INFO[w].icon}<span><b>${E.WEAPONS[w].name}</b><small id="wInfo-${w}"></small></span><span class="kbd">${E.WEAPONS[w].key}</span></button>`).join('')}
        </div>` : ''}
      </footer>
    </div>`;
    shakeEl = $('#theater');
    own = new R.BoardView($('#ownCv'), { role: 'own' });
    foe = new R.BoardView($('#foeCv'), { role: 'enemy' });
    own.syncFrom(me.board);
    foe.syncFrom(them.board);
    views.add(own); views.add(foe);
    observers.push(fit($('#ownWrap'), own), fit($('#foeWrap'), foe));
    weapon = null;
    hoverCell = null;
    buildFleets();
    updateHud();
    renderLog();

    const cv = $('#foeCv');
    cv.addEventListener('pointermove', (e) => setHover(foe.cellAt(e.clientX, e.clientY)));
    cv.addEventListener('pointerleave', () => { if (!keyAim) setHover(null); });
    cv.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      const c = foe.cellAt(e.clientX, e.clientY);
      if (!c) return;
      e.preventDefault();
      keyAim = false;
      setHover(c);
      if (e.pointerType === 'mouse') fireAt(c.x, c.y);
      else pendingTap = c;
    });
    let pendingTap = null;
    cv.addEventListener('pointerup', (e) => {
      if (!pendingTap) return;
      const c = foe.cellAt(e.clientX, e.clientY);
      if (c && c.x === pendingTap.x && c.y === pendingTap.y) fireAt(c.x, c.y);
      pendingTap = null;
    });
    cv.addEventListener('contextmenu', (e) => { e.preventDefault(); if (weapon === 'torpedo') { torpDir = torpDir === 'h' ? 'v' : 'h'; A.play('rotate'); refreshAim(); } });
    $$('.weapon').forEach((b) => b.addEventListener('click', () => toggleWeapon(b.dataset.w)));

    let keyAim = false;
    keyHandler = (e) => {
      const k = e.key;
      if (G.phase !== 'battle') return;
      if (k.startsWith('Arrow')) {
        e.preventDefault();
        keyAim = true;
        const c = hoverCell || { x: Math.floor(G.n / 2), y: Math.floor(G.n / 2) };
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
        setHover({ x: Math.max(0, Math.min(G.n - 1, c.x + d[0])), y: Math.max(0, Math.min(G.n - 1, c.y + d[1])) });
      } else if ((k === 'Enter' || k === ' ') && hoverCell && !e.target.closest('button')) {
        e.preventDefault();
        fireAt(hoverCell.x, hoverCell.y);
      } else if (k === '1' || k === '2' || k === '3') toggleWeapon(['sonar', 'torpedo', 'artillery'][+k - 1]);
      else if (k === 'Escape') { if (weapon) toggleWeapon(weapon); }
      else if ((k === 'r' || k === 'R') && weapon === 'torpedo') { torpDir = torpDir === 'h' ? 'v' : 'h'; A.play('rotate'); refreshAim(); }
    };
    void token;
  }

  function buildFleets() {
    const me = G.players[G.viewer], them = G.players[1 - G.viewer];
    $('#ownFleet').innerHTML = me.board.ships.map((s) => `<li data-id="${s.id}"><canvas></canvas><span>${s.name}</span></li>`).join('');
    $('#foeFleet').innerHTML = them.board.ships.map((s) => `<li data-id="${s.id}"><span class="pips">${'<i></i>'.repeat(s.len)}</span><span>${s.name}</span></li>`).join('');
    refreshFleets();
  }
  function refreshFleets() {
    const me = G.players[G.viewer], them = G.players[1 - G.viewer];
    $$('#ownFleet li').forEach((li) => {
      const s = me.board.ships[+li.dataset.id];
      const shownHits = s.hits.map((h, k) => h && own.vis[(s.v ? s.y + k : s.y) * G.n + (s.v ? s.x : s.x + k)] === 2);
      const sunk = own.sunkShown.has(s.id);
      li.classList.toggle('sunk', sunk);
      R.shipIcon(li.querySelector('canvas'), s, { hits: shownHits, state: sunk ? 'sunk' : 'afloat' });
    });
    $$('#foeFleet li').forEach((li) => li.classList.toggle('sunk', foe.sunkShown.has(+li.dataset.id)));
    const ownAfloat = me.board.ships.filter((s) => !own.sunkShown.has(s.id)).length;
    const foeAfloat = them.board.ships.filter((s) => !foe.sunkShown.has(s.id)).length;
    $('#ownMeta').textContent = `${ownAfloat} of ${me.board.ships.length} afloat`;
    $('#foeMeta').textContent = `${foeAfloat} of ${them.board.ships.length} afloat`;
    A.setTension(G.phase === 'battle' && (ownAfloat === 1 || foeAfloat === 1) ? 1 : 0);
  }

  function updateHud() {
    if (!$('#turn')) return;
    const p = G.players[G.turn], me = G.players[G.viewer];
    const mine = G.turn === G.viewer && G.phase === 'battle';
    const turn = $('#turn');
    turn.className = 'turn ' + (G.phase !== 'battle' ? '' : mine ? 'mine' : 'foe');
    turn.querySelector('span').textContent = G.phase !== 'battle' ? 'Ceasefire' : mine ? (G.opp === 'local' ? `${p.name} firing` : 'Your shot') : `${p.name} firing`;
    foe.highlight = mine ? 'target' : 'none';
    own.highlight = !mine && G.phase === 'battle' ? 'incoming' : 'none';
    foe.dim = mine || G.phase !== 'battle' ? 0 : 0.18;
    const st = me.stats;
    const set = (id, v) => { const el = $('#' + id); if (el.textContent !== String(v)) { el.textContent = v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } };
    set('sShots', st.shots);
    set('sHits', st.hits);
    set('sAcc', st.shots ? Math.round((st.hits / st.shots) * 100) + '%' : '—');
    if (G.mode === 'tactical') {
      $('#chargeVal').textContent = me.charge;
      $('#chargeBar').style.width = me.charge + '%';
      for (const w of ['sonar', 'torpedo', 'artillery']) {
        const b = $(`.weapon[data-w="${w}"]`), W = E.WEAPONS[w];
        const left = me.uses[w];
        const can = me.charge >= W.cost && (left === undefined || left > 0);
        b.disabled = !mine || G.busy || !can;
        b.classList.toggle('ready', can);
        b.setAttribute('aria-pressed', String(weapon === w));
        $('#wInfo-' + w).innerHTML = `${W.cost}<span class="w-unit"> charge</span>${left === undefined ? '' : ` · ${left} left`}`;
      }
    }
  }

  function setHover(c) {
    const changed = (c && (!hoverCell || c.x !== hoverCell.x || c.y !== hoverCell.y)) || (!c && hoverCell);
    hoverCell = c;
    if (changed && c && canAct()) A.play('tick');
    refreshAim();
  }
  function refreshAim() {
    if (!foe) return;
    const c = hoverCell;
    if (!c || G.phase !== 'battle' || G.turn !== G.viewer || G.busy) { foe.hover = null; foe.aim = null; return; }
    const b = G.players[1 - G.viewer].board;
    if (!weapon) { foe.aim = null; foe.hover = { ...c, bad: !b.canFire(c.x, c.y) }; return; }
    foe.hover = { ...c, bad: false };
    if (weapon === 'sonar') foe.aim = { kind: 'sonar', cells: b.sonarBox(c.x, c.y).cells, ok: true };
    else if (weapon === 'artillery') {
      const cells = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => [c.x + dx, c.y + dy]).filter(([x, y]) => b.inside(x, y));
      foe.aim = { kind: 'artillery', cells, ok: b.artilleryCells(c.x, c.y).length > 0 };
    } else {
      const cells = [];
      for (let k = 0; k < G.n; k++) cells.push(torpDir === 'h' ? [k, c.y] : [c.x, k]);
      foe.aim = { kind: 'torpedo', cells, dir: torpDir, ok: b.torpedoUseful(c.x, c.y, torpDir) };
    }
  }
  function toggleWeapon(w) {
    if (G.mode !== 'tactical' || !canAct()) return;
    const me = G.players[G.viewer], W = E.WEAPONS[w];
    if (weapon !== w && (me.charge < W.cost || me.uses[w] === 0)) { A.play('invalid'); return; }
    weapon = weapon === w ? null : w;
    A.play(weapon ? 'arm' : 'click');
    if (weapon === 'torpedo') toast('Torpedo armed. Right-click or press R to run it down a column.', I.torpedo);
    updateHud();
    refreshAim();
  }

  const canAct = () => G && G.phase === 'battle' && !G.busy && G.turn === G.viewer && !G.players[G.turn].isBot;

  function fireAt(x, y) {
    if (!canAct()) return;
    const b = G.players[1 - G.viewer].board;
    let a;
    if (!weapon) {
      if (!b.canFire(x, y)) { A.play('invalid'); return; }
      a = { kind: 'shot', x, y };
    } else if (weapon === 'artillery') {
      if (!b.artilleryCells(x, y).length) { A.play('invalid'); return; }
      a = { kind: 'artillery', x, y };
    } else if (weapon === 'torpedo') {
      if (!b.torpedoUseful(x, y, torpDir)) { A.play('invalid'); return; }
      a = { kind: 'torpedo', x: torpDir === 'v' ? x : 0, y: torpDir === 'h' ? y : 0, dir: torpDir };
    } else a = { kind: 'sonar', x, y };
    weapon = null;
    perform(G.turn, a);
  }

  // ---------------------------------------------------------------- resolving a turn
  const viewOfBoard = (b) => (own && own.board === b ? own : foe && foe.board === b ? foe : null);
  const wrapOf = (view) => (view === own ? $('#ownWrap') : $('#foeWrap'));

  function originFor(att) {
    const v = viewOfBoard(att.board);
    const r = (v ? v.cv : $('#ownCv')).getBoundingClientRect();
    return { x: r.left + r.width * (0.3 + Math.random() * 0.4), y: r.top + r.height * (0.35 + Math.random() * 0.3) };
  }
  function flightTime(from, to) { return Math.max(0.45, Math.min(0.85, 0.36 + Math.hypot(to.x - from.x, to.y - from.y) / 1500)); }

  function addLog(pi, text, kind) {
    G.log.unshift({ pi, text, kind });
    G.log.length = Math.min(G.log.length, 30);
    renderLog();
  }
  function renderLog() {
    const el = $('#log');
    if (!el || !G.log.length) return;
    el.innerHTML = '';
    for (const l of G.log.slice(0, 2)) {
      const p = document.createElement('p');
      const who = document.createElement('em');
      who.className = l.pi === G.viewer ? 'you' : 'foe';
      who.textContent = (G.players[l.pi].name + ' ').toUpperCase();
      const tag = document.createElement('em');
      tag.className = l.kind;
      tag.textContent = { hit: 'HIT', miss: 'MISS', sunk: 'SUNK', scan: 'SONAR' }[l.kind] || '';
      p.append(who, tag, document.createTextNode(l.text));
      el.append(p);
    }
  }

  function gain(p, amount) {
    if (G.mode !== 'tactical' || !amount) return;
    const before = p.charge;
    p.charge = Math.min(E.CHARGE.max, p.charge + amount);
    if (p.i !== G.viewer || p.isBot) return;
    for (const w of ['sonar', 'torpedo', 'artillery']) {
      const W = E.WEAPONS[w];
      if (before < W.cost && p.charge >= W.cost && p.uses[w] !== 0) { A.play('charge'); toast(`${W.name} ready`, WEAPON_INFO[w].icon); }
    }
  }

  /** Show a shot's result on the target board: splash, explosion or a sinking. */
  async function impact(view, res, att, opts = {}) {
    const t = now();
    const { x, y } = res;
    if (res.result === 'miss') {
      view.show(x, y, 1, t);
      view.splash(x, y);
      A.play('splash');
      bump(2.5);
      return;
    }
    view.show(x, y, 2, t);
    view.explode(x, y, false);
    A.play('explosion', false);
    bump(opts.light ? 6 : 9);
    if (res.result !== 'sunk') { refreshFleets(); return; }
    // a sinking: a chain of blasts along the hull, then the wreck shows
    const s = res.ship;
    const cells = view.board.shipCells(s);
    view.showSunk(s, t + 0.25);
    A.play('explosion', true);
    A.play('sink');
    bump(18);
    cells.forEach(([cx, cy], k) => setTimeout(() => { view.explode(cx, cy, true); bump(6); }, 90 + k * 110));
    (res.marked || []).forEach(([mx, my], k) => view.show(mx, my, 4, t + 0.5 + k * 0.025));
    const mine = att.i === G.viewer;
    stampOn(wrapOf(view), 'Sunk', G.opp === 'local' ? s.name : mine ? `Enemy ${s.name}` : `Your ${s.name}`);
    refreshFleets();
    await wait(300 + cells.length * 110);
  }

  function tally(att, res, fromShot) {
    const st = att.stats;
    st.shots++;
    if (res.result === 'miss') {
      st.streak = 0;
      if (fromShot && ++att.missRun >= 3) { att.missRun = 0; gain(att, E.CHARGE.missRun); }
    } else {
      st.hits++;
      st.streak++;
      st.best = Math.max(st.best, st.streak);
      att.missRun = 0;
      if (fromShot) gain(att, E.CHARGE.hit + (res.result === 'sunk' ? E.CHARGE.sunk : 0));
    }
    const verb = { miss: 'miss', hit: 'hit', sunk: 'sunk' }[res.result];
    addLog(att.i, ` ${E.coord(res.x, res.y)}${res.result === 'sunk' ? ` · ${res.ship.name} down` : ''}`, verb);
    say(`${att.name}: ${E.coord(res.x, res.y)} ${res.result}${res.result === 'sunk' ? ', ' + res.ship.name : ''}`);
  }

  async function perform(pi, a) {
    G.busy = true;
    const token = G.screen;
    const att = G.players[pi], def = G.players[1 - pi], tb = def.board;
    const tv = viewOfBoard(tb);
    let keep = false;
    weapon = null;
    if (foe) { foe.aim = null; foe.hover = null; }
    updateHud();

    if (a.kind === 'shot') {
      const res = tb.fire(a.x, a.y);
      const from = originFor(att), to = tv.toClient(a.x, a.y), dur = flightTime(from, to);
      A.play('fire'); A.play('whistle', dur);
      bump(1.5);
      await overlay.shell(from, to, dur);
      if (token !== G.screen) return;
      tally(att, res, true);
      await impact(tv, res, att);
      keep = G.bonus && res.result !== 'miss';
    } else {
      att.charge -= E.WEAPONS[a.kind].cost;
      if (att.uses[a.kind] !== undefined) att.uses[a.kind]--;
      att.stats.weapons++;
      if (att.i !== G.viewer || att.isBot) {
        banner({ sonar: 'Enemy sonar', torpedo: 'Torpedo in the water', artillery: 'Artillery inbound' }[a.kind], a.kind === 'sonar' ? 'green' : 'foe');
        await wait(700);
      }
      updateHud();
      if (a.kind === 'artillery') {
        const cells = tb.artilleryCells(a.x, a.y);
        const results = cells.map(([x, y]) => tb.fire(x, y));
        A.play('fire');
        setTimeout(() => A.play('fire'), 120);
        A.play('whistle', 0.8);
        bump(4);
        const from = originFor(att);
        const flights = results.map((res, k) => wait(k * 90).then(() => overlay.shell({ x: from.x + (Math.random() - 0.5) * 40, y: from.y + (Math.random() - 0.5) * 30 }, tv.toClient(res.x, res.y), 0.75, 1.15)).then(async () => {
          if (token !== G.screen) return;
          tally(att, res, false);
          await impact(tv, res, att, { light: true });
        }));
        await Promise.all(flights);
        bump(14);
      } else if (a.kind === 'torpedo') {
        const run = tb.torpedoRun(a.x, a.y, a.dir);
        const passed = [];
        for (const [x, y] of run.path) {
          if (run.impact && x === run.impact[0] && y === run.impact[1]) continue;
          if (tb.canFire(x, y) && tb.occ[tb.idx(x, y)] < 0) { tb.shot[tb.idx(x, y)] = 1; passed.push(`${x},${y}`); }
        }
        const res = run.impact ? tb.fire(run.impact[0], run.impact[1]) : null;
        const dur = 0.35 + run.path.length * 0.11;
        A.play('torpedo', dur);
        await tv.torpedo(run.path, a.dir, dur, ([x, y]) => { if (passed.includes(`${x},${y}`)) tv.show(x, y, 1, now()); });
        if (token !== G.screen) return;
        if (res) { tally(att, res, false); await impact(tv, res, att); }
        else { addLog(att.i, ' torpedo ran clear', 'miss'); A.play('splash'); }
      } else if (a.kind === 'sonar') {
        const r = tb.sonarRead(a.x, a.y);
        A.play('sonar');
        tv.ping(r.x, r.y);
        await wait(700);
        if (token !== G.screen) return;
        tv.addSonar(r, now());
        addLog(att.i, ` ${E.coord(r.x - 1, r.y - 1)}–${E.coord(r.x + 1, r.y + 1)} · ${r.count} contact${r.count === 1 ? '' : 's'}`, 'scan');
        say(`Sonar reads ${r.count} hull squares.`);
        await wait(400);
      }
    }
    if (token !== G.screen) return;
    updateHud();
    if (tb.allSunk()) { finish(pi); return; }
    await wait(keep ? 260 : 520);
    if (token !== G.screen) return;
    G.busy = false;
    if (keep) { nextTurn(); return; }
    switchTurn();
  }

  function switchTurn() {
    G.turn = 1 - G.turn;
    G.turns++;
    const p = G.players[G.turn];
    if (G.opp === 'local') {
      updateHud();
      G.busy = true;
      setTimeout(() => {
        curtain(p.name, 'Your turn to fire. Your opponent should look away.', 'Take command', () => {
          G.viewer = G.turn;
          G.busy = false;
          renderBattle();
          banner(`${p.name} firing`);
          A.play('turn', true);
          setTimeout(nextTurn, 300);
        });
      }, 700);
      return;
    }
    const mine = !p.isBot;
    banner(mine ? 'Your turn' : 'Enemy turn', mine ? '' : 'foe');
    A.play('turn', mine);
    nextTurn();
  }

  async function nextTurn() {
    if (G.phase !== 'battle') return;
    const p = G.players[G.turn];
    updateHud();
    refreshAim();
    if (!p.isBot) return;
    G.busy = true;
    updateHud();
    const token = G.screen;
    await wait(650 + Math.random() * 600);
    if (token !== G.screen || G.phase !== 'battle') return;
    const a = p.bot.choose({ board: G.players[0].board, mode: G.mode, charge: p.charge, uses: p.uses });
    perform(G.turn, a);
  }

  // ---------------------------------------------------------------- end of battle
  const BASE = { recruit: 200, officer: 400, captain: 700, admiral: 1000 };
  async function finish(winner) {
    G.phase = 'over';
    G.busy = false;
    const token = G.screen;
    const w = G.players[winner], l = G.players[1 - winner];
    const viewerWon = winner === G.viewer;
    updateHud();
    A.setTension(0);
    // show what the loser never found
    foe.reveal = true;
    await wait(1100);
    if (token !== G.screen) return;
    const humanWin = G.opp === 'local' || !w.isBot;
    const me = G.opp === 'bot' ? G.players[0] : w;
    const secs = Math.round((Date.now() - G.t0) / 1000);
    const acc = me.stats.shots ? me.stats.hits / me.stats.shots : 0;
    const afloat = me.board.afloat();
    let score = 0, newBest = false;
    if (G.opp === 'bot') {
      const rec = save.record[G.level] || { w: 0, l: 0 };
      if (humanWin) {
        rec.w++;
        score = Math.round((BASE[G.level] * (0.5 + acc) * (1 + (afloat / me.board.ships.length) * 0.6)) / 10) * 10;
        if (score > save.best) { save.best = score; newBest = true; }
        GSx.score(score);
      } else {
        rec.l++;
        GSx.fail('sunk');
      }
      save.record[G.level] = rec;
      persist();
    }
    if (humanWin) { A.play('victory'); celebrate(); } else { A.play('defeat'); $('#theater').classList.add('lost'); }
    const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
    const title = G.opp === 'local' ? `${w.name} wins` : humanWin ? 'Victory' : 'Defeat';
    const sub = G.opp === 'local'
      ? `${l.name}&rsquo;s fleet went down after ${w.stats.shots} shots.`
      : humanWin ? `The enemy fleet is gone. You needed ${me.stats.shots} shots.` : `Your fleet is gone. The ${w.name} needed ${w.stats.shots} shots.`;
    const tiles = [
      ['Shots fired', me.stats.shots],
      ['Accuracy', Math.round(acc * 100) + '%'],
      ['Best streak', me.stats.best],
      ['Ships afloat', `${afloat} / ${me.board.ships.length}`],
      ['Time', `${mm}:${ss}`],
      G.opp === 'bot' ? ['Score', humanWin ? score.toLocaleString() : '—', 'score'] : ['Weapons used', me.stats.weapons],
    ];
    const m = modal(`<div class="result-head ${humanWin ? 'win' : 'lose'}">
        <div class="over">${G.opp === 'bot' ? `Battle report &middot; ${rankOf(G.level).name} &middot; ${G.n}&times;${G.n}` : `Battle report &middot; ${G.n}&times;${G.n}`}</div>
        <h2>${title}</h2>
        <p>${sub}</p>
        ${newBest ? '<span class="newbest">New best score</span>' : ''}
      </div>
      <div class="tiles">${tiles.map(([k, v, c], i) => `<div class="tile ${c || ''}" style="animation-delay:${0.35 + i * 0.07}s"><small>${k}</small><b>${v}</b></div>`).join('')}</div>
      <div class="actions">
        <button class="btn" data-r="board">Inspect board</button>
        <button class="btn" data-r="menu">Change setup</button>
        <button class="btn primary" data-r="again">${humanWin ? 'Play again' : 'Rematch'}</button>
      </div>`, 'result');
    m.querySelector('[data-r="again"]').focus();
    m.addEventListener('click', (e) => {
      const r = e.target.closest('[data-r]');
      if (!r) return;
      A.play('click');
      if (r.dataset.r === 'again') newGame();
      else if (r.dataset.r === 'menu') menu();
      else {
        m.hidden = true;
        const fb = document.createElement('button');
        fb.className = 'btn primary float-btn';
        fb.textContent = 'Battle report';
        fb.addEventListener('click', () => { A.play('click'); m.hidden = false; fb.remove(); });
        document.body.append(fb);
      }
    });
    keyHandler = (e) => { if (e.key === 'Enter' && !m.hidden && !e.target.closest('button')) { e.preventDefault(); newGame(); } };
    onBack = () => menu();
  }

  /** Victory flares over the enemy board. */
  function celebrate() {
    const r = $('#foeCv').getBoundingClientRect();
    for (let k = 0; k < 9; k++) {
      setTimeout(() => {
        const x = r.left + r.width * (0.15 + Math.random() * 0.7), y = r.top + r.height * (0.1 + Math.random() * 0.6);
        const from = { x: r.left + r.width * Math.random(), y: r.bottom + 20 };
        overlay.shell(from, { x, y }, 0.6, 0.7).then(() => {
          const cols = ['255,200,90', '255,240,210', '120,230,190'];
          const col = cols[k % cols.length];
          overlay.particles.push({ type: 'flash', x, y, r0: 6, r1: 70, life: 0.35, age: 0, delay: 0, vx: 0, vy: 0, drag: 1, a: 0.9, col, col2: col });
          for (let i = 0; i < 28; i++) {
            const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 200;
            overlay.particles.push({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, wy: 1.2, drag: 0.94, life: 0.7 + Math.random() * 0.6, age: 0, delay: 0, a: 1, rot: 0 });
          }
          A.play('explosion', false);
        });
      }, k * 260);
    }
  }

  function confirmLeave() {
    if (G.phase !== 'battle') { menu(); return; }
    const m = modal(`<h2>Leave the battle?</h2><p>${G.opp === 'bot' ? 'Leaving now counts as a loss against the ' + rankOf(G.level).name + '.' : 'This battle will end and nobody wins.'}</p>
      <div class="actions"><button class="btn" data-x="stay">Keep fighting</button><button class="btn primary" data-x="leave">${I.flag}<span>Leave</span></button></div>`);
    const prev = keyHandler;
    keyHandler = (e) => { if (e.key === 'Escape') { m.remove(); keyHandler = prev; } };
    m.querySelector('[data-x="stay"]').focus();
    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-x]');
      if (!b && e.target !== m) return;
      A.play('click');
      if (b && b.dataset.x === 'leave') {
        if (G.opp === 'bot') {
          const rec = save.record[G.level] || { w: 0, l: 0 };
          rec.l++;
          save.record[G.level] = rec;
          persist();
          GSx.fail('resign');
        }
        G.phase = 'over';
        A.setTension(0);
        menu();
      } else { m.remove(); keyHandler = prev; }
    });
  }

  // test hook for automated play-throughs: /broadside/index.html?debug
  if (/[?&]debug\b/.test(location.search)) window.__bs = { get G() { return G; }, fireAt, toggleWeapon };

  menu();
})();
