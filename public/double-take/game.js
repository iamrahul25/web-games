/* Double Take: find every difference between the two pictures. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { SCENES, ZONES, paint } = window.DT_SCENES;
  const KEY = 'double-take-v1';
  const TOTAL = 40;

  let prog = { unlocked: 1, stars: {}, last: 1, sound: true, best: {} };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- soft sound ----------
  let ac = null, master = null;
  function A() {
    if (!soundOn) return null;
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  // a mellow marimba-like note: sine + soft overtone with a gentle decay
  function note(f, delay = 0, vol = 0.09, dur = 0.9) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay;
    for (const [mul, v] of [[1, 1], [4, 0.12], [2.01, 0.25]]) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (mul > 1 ? 0.35 : 1));
      o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
  const sfx = {
    found: (i) => { note(SCALE[i % SCALE.length]); note(SCALE[(i + 2) % SCALE.length], 0.07, 0.05); },
    miss: () => { const a = A(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.18); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(g).connect(master); o.start(t); o.stop(t + 0.3); },
    hint: () => [1318.51, 1567.98, 2093].forEach((f, i) => note(f, i * 0.06, 0.04, 0.6)),
    win: () => [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093].forEach((f, i) => note(f, i * 0.09, 0.07, 1.2)),
    tap: () => note(880, 0, 0.04, 0.25),
  };

  // ---------- level generation ----------
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // 14 scenes: easy ones first, then busier medium ones, then the two hard ones; each comes back with more differences
  const ORDER = [
    'park', 'kitchen', 'candy', 'beach', 'space', 'farm', 'picnic', 'sea',
    'bedroom', 'street', 'desk', 'station', 'toyshop',
    'market', 'park', 'kitchen', 'candy', 'beach',
    'space', 'farm', 'picnic', 'sea', 'bedroom', 'street',
    'desk', 'station', 'toyshop', 'market', 'park', 'kitchen',
    'candy', 'sea', 'desk', 'farm', 'picnic',
    'bedroom', 'street', 'station', 'toyshop', 'market',
  ];
  const diffCount = (L) => (L <= 4 ? 3 : L <= 8 ? 4 : L <= 13 ? 5 : L <= 18 ? 6 : L <= 24 ? 7 : L <= 30 ? 8 : L <= 35 ? 9 : 10);
  const MIXED = 9;   // from this level on, a change can be on either picture

  const levels = {};
  // A level is the same every time it is played: its scene, which changes it uses and which picture each lands on.
  function makeLevel(L) {
    if (levels[L]) return levels[L];
    const sc = SCENES[ORDER[L - 1]], n = diffCount(L);
    const all = sc.changes.map(([id, set]) => { const [x, y, rx, ry] = ZONES[sc.id][id]; return { id, set, x, y, rx, ry }; });
    const before = L > 1 ? ORDER.lastIndexOf(sc.id, L - 2) + 1 : 0;   // the last level with this scene, or 0
    const seen = new Set(before ? makeLevel(before).diffs.map((d) => d.id) : []);
    for (let attempt = 0; attempt < 400; attempt++) {
      const seed = L * 7919 + attempt * 31337 + 7, r = rng(seed), out = [];
      const clash = (c) => out.some((d) => d.id === c.id || (Math.abs(d.x - c.x) < d.rx + c.rx && Math.abs(d.y - c.y) < d.ry + c.ry));
      // a scene's first level starts with its hand-picked changes
      if (!before) for (const id of sc.first) { const c = all.find((q) => q.id === id); if (out.length < n && c && !clash(c)) out.push(c); }
      const pool = all.slice();
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      // changes the last visit used go to the back, so a scene feels new when it comes round again
      pool.sort((a, b) => seen.has(a.id) - seen.has(b.id));
      for (const c of pool) if (out.length < n && !clash(c)) out.push(c);
      if (out.length < n) continue;
      const diffs = out.map((c) => ({ ...c, side: L >= MIXED && r() < 0.5 ? 0 : 1, found: false }));
      return (levels[L] = { L, sc, diffs, seed });
    }
    throw new Error('level ' + L);
  }
  // the two pictures: each holds the changes that landed on it
  const sides = (lv) => { const o = [{}, {}]; for (const d of lv.diffs) Object.assign(o[d.side], d.set); return o; };
  const n1 = (v) => Math.round(v * 10) / 10;
  // a slightly wobbly loop, as if drawn with a marker
  function loop(d, k = 1) { let s = ''; for (let i = 0; i <= 40; i++) { const t = i / 40, a = -2 + t * 6.75, q = k * (1.02 + Math.sin(a * 2 + d.x) * 0.035 + t * 0.05); s += (i ? 'L' : 'M') + n1(d.x + Math.cos(a) * q * d.rx) + ' ' + n1(d.y + Math.sin(a) * q * d.ry); } return s; }
  const ringSVG = (d) => `<path class="ring2" pathLength="100" d="${loop(d)}"/><path class="ring" pathLength="100" d="${loop(d)}"/>`;

  // ---------- state ----------
  let lv = null, levelId = 1, mistakes = 0, hints = 3, foundN = 0, t0 = 0, done = false, timer = 0;
  const pics = [$('picA'), $('picB')], twins = [$('twinA'), $('twinB')];

  function layout() {
    const box = $('pics').getBoundingClientRect(), gap = 10;
    const side = box.width > box.height * 1.25;
    $('pics').classList.toggle('side', side);
    let w;
    if (side) w = Math.min((box.width - gap) / 2, box.height * 4 / 3);
    else w = Math.min(box.width, ((box.height - gap) / 2) * 4 / 3);
    for (const id of ['wrapA', 'wrapB']) { const el = $(id); el.style.width = w + 'px'; el.style.height = (w * 3) / 4 + 'px'; }
  }
  window.addEventListener('resize', layout);
  GS.onResize(() => { if (lv) layout(); });

  function load(id) {
    levelId = id; lv = makeLevel(id);
    GS.level(id);
    mistakes = 0; hints = 3; foundN = 0; done = false; t0 = performance.now();
    const two = sides(lv);
    pics.forEach((p, i) => { p.innerHTML = paint(lv.sc, two[i]) + '<g class="marks"></g>'; });
    for (const w of ['wrapA', 'wrapB']) { const el = $(w); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
    GS.head({ eyebrow: `Level ${id} of ${TOTAL} · ${lv.diffs.length} differences`, title: lv.sc.title, tag: GS.diff(id - 1, TOTAL) });
    $('endSheet').hidden = true;
    prog.last = id; save();
    layout(); hud(); showTip();
  }

  function hud() {
    $('found').innerHTML = lv.diffs.map((d, i) => `<i class="${i < foundN ? 'on' : ''}"></i>`).join('');
    $('nHint').textContent = hints;
    $('bHint').disabled = !hints || done;
  }
  setInterval(() => { if (!lv || done) return; const s = Math.floor((performance.now() - t0) / 1000); $('time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 250);

  const TIPS = {
    1: ['Spot 3 differences', 'The two pictures look the same, but 3 things have changed. Tap them on either picture!'],
    5: ['Four differences', 'Look for things that are missing, things that are new and colours that have changed.'],
    9: ['Either picture', 'From now on a change can be in either picture: something extra on the left counts too.'],
    13: ['A hard one', 'The Toy Shop is packed with tiny details. Try going shelf by shelf.'],
    36: ['Ten differences', 'The final pictures hide 10 differences each. Take your time.'],
  };
  let tipTimer = 0;
  function showTip() {
    clearTimeout(tipTimer);
    const t = TIPS[levelId];
    // the tutorial goes in the header's tip line, where it never covers the pictures
    $('tip').hidden = true;
    if (t) GS.note(t[0], t[1]); else GS.note();
  }
  let toastTimer = 0;
  function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 1400); }

  // ---------- tapping ----------
  const NS = 'http://www.w3.org/2000/svg';
  function svgPoint(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function onTap(svg, e) {
    A(); $('tip').hidden = true;
    if (done) return;
    const p = svgPoint(svg, e);
    // a little extra room around each change, more on small screens
    const tol = Math.max(8, 8.4 * 800 / svg.getBoundingClientRect().width);
    const hit = (d) => Math.hypot((p.x - d.x) / (d.rx + tol), (p.y - d.y) / (d.ry + tol)) <= 1;
    const best = lv.diffs.filter((d) => !d.found && hit(d)).sort((a, b) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(p.x - b.x, p.y - b.y))[0];
    if (best) return found(best);
    // already found? ignore quietly
    if (lv.diffs.some((d) => d.found && hit(d))) return;
    miss(svg, p);
  }
  pics.forEach((s, i) => {
    s.addEventListener('pointerdown', (e) => onTap(s, e));
    // on a mouse, a ring on the other picture shows the same spot
    const other = twins[1 - i];
    s.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const b = s.getBoundingClientRect(); other.style.transform = `translate(${e.clientX - b.left}px, ${e.clientY - b.top}px)`; other.classList.add('on'); });
    s.addEventListener('pointerleave', () => other.classList.remove('on'));
  });

  function found(d) {
    d.found = true; foundN++;
    for (const s of pics) {
      s.querySelector('.marks').insertAdjacentHTML('beforeend', ringSVG(d));
      const b = s.getBoundingClientRect(), k = b.width / 800;
      sparkle(b.left + d.x * k, b.top + d.y * k, Math.min(d.rx, d.ry) * k);
    }
    sfx.found(foundN - 1);
    if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(15);
    hud();
    const left = lv.diffs.length - foundN;
    if (!left) return win();
    if (left === 1) toast('Just one more!');
  }
  function miss(svg, p) {
    mistakes++; sfx.miss();
    const g = svg.querySelector('.marks');
    const x = document.createElementNS(NS, 'path');
    x.setAttribute('d', `M${p.x - 16} ${p.y - 16}L${p.x + 16} ${p.y + 16}M${p.x + 16} ${p.y - 16}L${p.x - 16} ${p.y + 16}`);
    x.setAttribute('class', 'miss'); x.style.transformOrigin = `${p.x}px ${p.y}px`;
    g.appendChild(x); setTimeout(() => x.remove(), 950);
    const w = svg.parentElement; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake');
    if (mistakes === 4 && hints) toast('Stuck? Try the magnifier.');
  }
  $('bHint').onclick = () => {
    A();
    if (done || !hints) return;
    const d = lv.diffs.find((q) => !q.found); if (!d) return;
    hints--; sfx.hint(); hud();
    // dim the pictures everywhere but around the change
    const rx = d.rx + 30, ry = d.ry + 30, hole = `M0 0H800V600H0ZM${d.x - rx} ${d.y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
    for (const s of pics) {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'spot');
      g.innerHTML = `<path d="${hole}" fill="#1a1030" fill-opacity=".62" fill-rule="evenodd"/><ellipse class="hintRing" cx="${d.x}" cy="${d.y}" rx="${rx}" ry="${ry}"/>`;
      s.querySelector('.marks').appendChild(g); setTimeout(() => g.remove(), 2900);
    }
    prog.hintUsed = true;
    GS.hint(); lv.usedHints = (lv.usedHints || 0) + 1;
  };

  function win() {
    done = true;
    const secs = Math.round((performance.now() - t0) / 1000);
    const used = lv.usedHints || 0;
    const stars = !used && mistakes <= 2 ? 3 : used <= 1 && mistakes <= 5 ? 2 : 1;
    prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
    GS.win(stars, { ms: performance.now() - t0 });
    prog.best[levelId] = Math.min(prog.best[levelId] || 1e9, secs);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
    save(); hud();
    setTimeout(() => {
      sfx.win();
      for (const id of ['wrapA', 'wrapB']) { const el = $(id); el.classList.remove('shine'); void el.offsetWidth; el.classList.add('shine'); }
      confetti();
    }, 450);
    setTimeout(() => showEnd(stars, secs, used), 1700);
  }

  // ---------- effects ----------
  const fx = $('fx'), fc = fx.getContext('2d');
  let parts = [], running = false;
  function sizeFx() { const d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; fc.setTransform(d, 0, 0, d, 0, 0); }
  sizeFx(); window.addEventListener('resize', sizeFx);
  const COLS = ['#2fbf71', '#ffd43b', '#ff8fab', '#74c0fc', '#b197fc', '#ffa94d'];
  function sparkle(x, y, r) {
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, v = 60 + Math.random() * 80; parts.push({ k: 'star', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.7, s: 3 + Math.random() * 3, c: COLS[k % 6] }); }
    run();
  }
  function confetti() { for (let k = 0; k < 130; k++) parts.push({ k: 'conf', x: innerWidth * Math.random(), y: -20 - Math.random() * 220, vx: (Math.random() - 0.5) * 80, vy: 90 + Math.random() * 140, t: 0, life: 3.4, s: 6 + Math.random() * 6, c: COLS[k % 6], rot: Math.random() * 6 }); run(); }
  function run() { if (running) return; running = true; let last = performance.now(); const step = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; tick(dt); if (parts.length) requestAnimationFrame(step); else { running = false; fc.clearRect(0, 0, innerWidth, innerHeight); } }; requestAnimationFrame(step); }
  function tick(dt) {
    fc.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => (p.t += dt) < p.life);
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      fc.save(); fc.globalAlpha = Math.min(1, a * 1.6);
      if (p.k === 'star') {
        p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * dt; p.y += p.vy * dt;
        fc.translate(p.x, p.y); fc.rotate(p.t * 4); fc.fillStyle = p.c; fc.beginPath();
        for (let i = 0; i < 8; i++) { const rr = i % 2 ? p.s * 0.4 : p.s; const an = (i / 8) * Math.PI * 2; fc.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
        fc.fill();
      } else { p.vy += 30 * dt; p.x += (p.vx + Math.sin(p.t * 3 + p.rot) * 40) * dt; p.y += p.vy * dt; fc.translate(p.x, p.y); fc.rotate(p.rot + p.t * 4); fc.scale(Math.cos(p.t * 6), 1); fc.fillStyle = p.c; fc.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      fc.restore();
    }
  }

  // ---------- end + levels ----------
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffc93c' : '#e8dfcc'}" stroke="${on ? '#e09400' : '#d4c7ab'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function showEnd(stars, secs, used) {
    $('endKicker').textContent = `Level ${levelId} complete`;
    $('endTitle').textContent = levelId === TOTAL ? 'You found them all!' : lv.sc.win;
    $('endStars').innerHTML = [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.18}s" `)).join('');
    $('endStats').innerHTML = `<span><b>${fmt(secs)}</b>time</span><span><b>${mistakes}</b>misses</span><span><b>${used}</b>hints</span>`;
    $('endNote').textContent = stars === 3 ? `All ${lv.diffs.length} differences found.` : 'For 3 stars: no hints and at most 2 misses.';
    $('bNext').textContent = levelId === TOTAL ? 'All levels' : 'Next level';
    $('endSheet').hidden = false;
  }
  $('bNext').onclick = () => { sfx.tap(); $('endSheet').hidden = true; if (levelId < TOTAL) load(levelId + 1); else openLevels(); };
  $('bAgain').onclick = () => { sfx.tap(); load(levelId); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); };
  syncSound();
  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  const thumbs = {};
  function openLevels() {
    const g = $('levelGrid'); g.innerHTML = '';
    let got = 0;
    for (let id = 1; id <= TOTAL; id++) {
      const st = prog.stars[id] || 0; got += st;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cell' + (id === levelId ? ' cur' : '');
      b.disabled = id > prog.unlocked && !unlockAll();
      const sc = SCENES[ORDER[id - 1]];
      if (!b.disabled && !thumbs[sc.id]) thumbs[sc.id] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${paint(sc, {})}</svg>`);
      b.innerHTML = `${b.disabled ? '<div class="lock">🔒</div>' : `<img alt="" src="${thumbs[sc.id]}">`}<b>${id}</b><small>${diffCount(id)} differences</small><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
      b.setAttribute('aria-label', `Level ${id}, ${sc.title}, ${diffCount(id)} differences${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; hideStart(); load(id); };
      g.appendChild(b);
    }
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
    const cur = g.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
  }

  window.__dt = { level: () => levelId, scene: () => lv.sc.id, diffs: () => lv.diffs.map((d) => ({ id: d.id, x: d.x, y: d.y, rx: d.rx, ry: d.ry, side: d.side, found: d.found })), done: () => done, make: (i) => makeLevel(i).diffs.length };
  // ---------- start screen ----------
  const startId = () => Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked)));
  let demoTimer = 0;
  function hideStart() {
    clearInterval(demoTimer);
    const st = $('start');
    if (st.hidden || st.classList.contains('out')) return;
    st.classList.add('out');
    setTimeout(() => { st.hidden = true; st.classList.remove('out'); }, 340);
  }
  function showStart() {
    const id = startId();
    const stars = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('sLevel').textContent = id;
    $('sStars').textContent = stars;
    $('sDone').textContent = Object.keys(prog.stars).length;
    $('playLabel').textContent = Object.keys(prog.stars).length ? `Continue level ${id}` : 'Play';
    // A live demo built from the real level art: the magnifier visits each difference and it gets circled.
    const demo = makeLevel(1);
    const two = sides(demo);
    $('demoA').innerHTML = paint(demo.sc, two[0]);
    $('demoB').innerHTML = paint(demo.sc, two[1]) + '<g class="marks"></g>';
    const glass = document.querySelector('.dpic .glass'), marks = $('demoB').querySelector('.marks');
    let k = 0;
    const step = () => {
      if (k === demo.diffs.length) { k++; return; } // hold with every difference circled
      if (k > demo.diffs.length) { marks.innerHTML = ''; k = 0; glass.style.left = '50%'; glass.style.top = '50%'; return; }
      const d = demo.diffs[k++];
      glass.style.left = `${(d.x / 800) * 100}%`; glass.style.top = `${(d.y / 600) * 100}%`;
      setTimeout(() => {
        glass.classList.remove('hit'); void glass.offsetWidth; glass.classList.add('hit');
        marks.insertAdjacentHTML('beforeend', ringSVG(d));
      }, 900);
    };
    glass.style.left = '50%'; glass.style.top = '50%';
    clearInterval(demoTimer);
    demoTimer = setInterval(step, 1600);
    $('start').hidden = false;
  }
  $('bPlay').onclick = () => { A(); sfx.tap(); hideStart(); load(startId()); };
  $('bStartLevels').onclick = () => { A(); sfx.tap(); openLevels(); };

  // Open straight into the next level; levels are picked from the popup.
  load(startId());
}
