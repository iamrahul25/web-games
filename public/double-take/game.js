/* Double Take: find every difference between the two pictures. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { OBJ, BG, THEMES } = window.DT_ART;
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
  const ORDER = [
    'park', 'kitchen', 'candy', 'beach', 'space', 'farm', 'picnic', 'sea', 'bedroom', 'street', 'desk', 'station',
    'park', 'kitchen', 'candy', 'beach', 'space', 'farm', 'picnic', 'sea', 'bedroom', 'street', 'desk', 'station',
    'picnic', 'sea', 'bedroom', 'street', 'desk', 'station', 'candy', 'space', 'park', 'kitchen', 'beach', 'farm',
    'park', 'kitchen', 'beach', 'farm',
  ];
  const diffCount = (L) => (L <= 4 ? 3 : L <= 8 ? 4 : L <= 13 ? 5 : L <= 18 ? 6 : L <= 24 ? 7 : L <= 30 ? 8 : L <= 35 ? 9 : 10);
  const BIG = new Set(['tree', 'barn', 'umbrella', 'rocket', 'lampPost', 'bench', 'fence']);

  function makeLevel(L) {
    const theme = THEMES[ORDER[L - 1]], n = diffCount(L);
    for (let attempt = 0; attempt < 400; attempt++) {
      const r = rng(L * 7919 + attempt * 31337 + 7);
      const pick = (a) => a[Math.floor(r() * a.length)];
      const flip = !theme.noFlip && r() < 0.5;
      const objs = theme.slots.map(([x, y, s, pool], i) => {
        const type = pick(pool), d = OBJ[type];
        const f = {};
        for (const [k, v] of Object.entries(d.flags)) f[k] = r() < 0.8 ? v : !v;
        const sc = Math.min(1.25, s * 1.55) * (0.93 + r() * 0.14);
        return { i, type, x: flip ? 400 - x : x, y, s: sc, c: pick(d.cs), c2: d.c2s ? pick(d.c2s) : null, f, fx: d.asym ? (r() < 0.5) !== flip : false, top: true, bot: true };
      });
      // pick differences
      const kinds = (o) => {
        const d = OBJ[o.type], k = ['hide', 'add', 'color', 'color'];
        if (L > 5) for (const f of Object.keys(d.flags)) k.push('flag:' + f, 'flag:' + f);
        if (L > 9 && d.asym) k.push('flip');
        if (L > 14 && d.c2s) k.push('color2');
        if (L > 18) k.push('flag:' + (Object.keys(d.flags)[0] || 'x'));
        return k.filter((x) => x !== 'flag:x');
      };
      let cand = objs.map((o) => ({ o, w: r() + (L > 16 ? (BIG.has(o.type) ? 0.6 : 0) + o.s * (L / 40) : 0) }));
      cand.sort((a, b) => a.w - b.w);
      const diffs = [];
      for (const { o } of cand) {
        if (diffs.length >= n) break;
        const rad = Math.max(15, 50 * o.s * 0.82);
        if (diffs.some((d) => Math.hypot(d.x - o.x, d.y - o.y) < (d.r + rad) * 0.78)) continue;
        let ks = kinds(o);
        if (L > 20) ks = ks.filter((k) => k !== 'hide' && k !== 'add' || r() < 0.5);
        const kind = pick(ks);
        const m = { kind };
        const d = OBJ[o.type];
        if (kind === 'color' || kind === 'color2') {
          const pal = kind === 'color' ? d.cs : d.c2s, cur = pal.indexOf(kind === 'color' ? o.c : o.c2);
          if (pal.length < 2) continue;
          let j;
          if (L > 22 && pal.length > 2) j = (cur + (r() < 0.5 ? 1 : pal.length - 1)) % pal.length; // a close shade
          else { const far = pal.map((_, q) => q).filter((q) => Math.abs(q - cur) >= Math.min(2, pal.length - 1)); j = pick(far.length ? far : pal.map((_, q) => q).filter((q) => q !== cur)); }
          m.val = pal[j];
        } else if (kind.startsWith('flag:')) m.flag = kind.slice(5);
        if (kind === 'add') o.top = false;
        if (kind === 'hide') o.bot = false;
        o.mut = m;
        diffs.push({ x: o.x, y: o.y, r: rad, o, found: false });
      }
      if (diffs.length < n) continue;
      return { L, theme: ORDER[L - 1], flip, objs, diffs, seed: L * 7919 + attempt * 31337 };
    }
    throw new Error('level ' + L);
  }

  let uid = 0;
  // ---------- shading helpers ----------
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mixC = (c, t, k) => { const a = hx(c), b = hx(t); return toHex(a.map((v, i) => v + (b[i] - v) * k)); };
  const FLY = new Set(['cloud', 'sun', 'bird', 'balloon', 'kite', 'star', 'planet', 'moon', 'ufo', 'rocket', 'fish', 'lamp', 'clock', 'frame']);
  const FLAT = new Set(['candy', 'picnic', 'desk']);
  function shade(svg, u, grads) {
    return svg.replace(/fill="(#[0-9a-fA-F]{6})"/g, (m, c) => {
      const k = c.slice(1).toLowerCase();
      if (k === '3b2f2f') return m;
      if (!grads.has(k)) grads.set(k, `<linearGradient id="g${u}-${k}" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${mixC(c, '#ffffff', 0.32)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mixC(c, '#1a1030', 0.24)}"/></linearGradient>`);
      return `fill="url(#g${u}-${k})"`;
    });
  }

  function sceneSVG(lv, bottom) {
    const u = ++uid;
    const r = rng(lv.seed + 99);
    const th = THEMES[lv.theme];
    const flat = FLAT.has(lv.theme), noGround = lv.theme === 'space' || lv.theme === 'sea';
    const grads = new Map();
    let s = `<g${lv.flip ? ' transform="translate(400 0) scale(-1 1)"' : ''}>${BG[th.bg](r, u)}</g>`;
    let objs = '';
    for (const o of lv.objs) {
      if (bottom ? !o.bot : !o.top) continue;
      const p = { c: o.c, c2: o.c2, f: { ...o.f } };
      let fx = o.fx;
      if (bottom && o.mut) {
        const m = o.mut;
        if (m.kind === 'color') p.c = m.val;
        if (m.kind === 'color2') p.c2 = m.val;
        if (m.flag) p.f[m.flag] = !p.f[m.flag];
        if (m.kind === 'flip') fx = !fx;
      }
      if (!flat && !noGround && !FLY.has(o.type)) objs += `<ellipse cx="${o.x.toFixed(1)}" cy="${(o.y + 45 * o.s).toFixed(1)}" rx="${(36 * o.s).toFixed(1)}" ry="${(7.5 * o.s).toFixed(1)}" fill="url(#gs${u})"/>`;
      objs += `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) scale(${(fx ? -o.s : o.s).toFixed(3)} ${o.s.toFixed(3)})">${shade(OBJ[o.type].draw(p), u, grads)}</g>`;
    }
    const defs = `<defs>${[...grads.values()].join('')}<radialGradient id="gs${u}"><stop offset="0" stop-color="#1a1030" stop-opacity=".32"/><stop offset=".6" stop-color="#1a1030" stop-opacity=".16"/><stop offset="1" stop-color="#1a1030" stop-opacity="0"/></radialGradient><filter id="ds${u}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2.5" dy="4" stdDeviation="2.5" flood-color="#1a1030" flood-opacity=".28"/></filter><filter id="gn${u}x" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${lv.seed % 97}"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .22  0 0 0 .55 0"/></filter><radialGradient id="vg${u}" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#1a1030" stop-opacity="0"/><stop offset="1" stop-color="#1a1030" stop-opacity=".28"/></radialGradient><linearGradient id="lt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".22"/><stop offset=".5" stop-color="#fff6d8" stop-opacity="0"/></linearGradient></defs>`;
    s += flat ? `<g filter="url(#ds${u})">${objs}</g>` : objs;
    s += `<g pointer-events="none"><rect width="400" height="300" fill="url(#lt${u})"/><rect width="400" height="300" filter="url(#gn${u}x)" opacity=".16"/><rect width="400" height="300" fill="url(#vg${u})"/></g>`;
    return defs + s;
  }

  // ---------- state ----------
  let lv = null, levelId = 1, mistakes = 0, hints = 3, foundN = 0, t0 = 0, done = false, timer = 0;
  const pics = [$('picA'), $('picB')];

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
    pics[0].innerHTML = sceneSVG(lv, false) + '<g class="marks"></g>';
    pics[1].innerHTML = sceneSVG(lv, true) + '<g class="marks"></g>';
    for (const w of ['wrapA', 'wrapB']) { const el = $(w); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
    GS.head({ eyebrow: `Level ${id} of ${TOTAL} · ${lv.diffs.length} differences`, title: `Level ${id}`, tag: GS.diff(id - 1, TOTAL) });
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
    6: ['Little details', 'From now on a tiny detail can change too: a missing leaf, a stripe, a handle.'],
    10: ['Mirror, mirror', 'Watch out: some things are flipped the other way round.'],
    23: ['Shades', 'Colours can change to a very similar shade now. Look closely!'],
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
    const tol = 10 + 8 * Math.max(0, 1 - svg.getBoundingClientRect().width / 400);
    let best = null, bd = 1e9;
    for (const d of lv.diffs) { if (d.found) continue; const dist = Math.hypot(p.x - d.x, p.y - d.y); if (dist <= d.r + tol && dist < bd) { best = d; bd = dist; } }
    if (best) return found(best);
    // already found? ignore quietly
    if (lv.diffs.some((d) => d.found && Math.hypot(p.x - d.x, p.y - d.y) <= d.r + tol)) return;
    miss(svg, p);
  }
  for (const s of pics) s.addEventListener('pointerdown', (e) => onTap(s, e));

  function found(d) {
    d.found = true; foundN++;
    for (const s of pics) {
      const g = s.querySelector('.marks');
      const c2 = document.createElementNS(NS, 'circle'); c2.setAttribute('class', 'ring2'); c2.setAttribute('cx', d.x); c2.setAttribute('cy', d.y); c2.setAttribute('r', d.r);
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'ring'); c.setAttribute('cx', d.x); c.setAttribute('cy', d.y); c.setAttribute('r', d.r);
      c.setAttribute('transform', `rotate(-90 ${d.x} ${d.y})`);
      g.append(c2, c);
      const b = s.getBoundingClientRect(), k = b.width / 400;
      sparkle(b.left + d.x * k, b.top + d.y * k, d.r * k);
    }
    sfx.found(foundN - 1);
    if (navigator.vibrate) navigator.vibrate(15);
    hud();
    const left = lv.diffs.length - foundN;
    if (!left) return win();
    if (left === 1) toast('Just one more!');
  }
  function miss(svg, p) {
    mistakes++; sfx.miss();
    const g = svg.querySelector('.marks');
    const x = document.createElementNS(NS, 'path');
    x.setAttribute('d', `M${p.x - 9} ${p.y - 9}L${p.x + 9} ${p.y + 9}M${p.x + 9} ${p.y - 9}L${p.x - 9} ${p.y + 9}`);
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
    for (const s of pics) {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'hintRing'); c.setAttribute('cx', d.x); c.setAttribute('cy', d.y); c.setAttribute('r', d.r + 6);
      s.querySelector('.marks').appendChild(c); setTimeout(() => c.remove(), 3100);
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
  const WINS = ['Sharp eyes!', 'Eagle eyes!', 'Nothing gets past you!', 'Spot on!', 'Well spotted!', 'Detective mode!'];
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function showEnd(stars, secs, used) {
    $('endKicker').textContent = `Level ${levelId} complete`;
    $('endTitle').textContent = levelId === TOTAL ? 'You found them all!' : WINS[levelId % WINS.length];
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
      if (!b.disabled && !thumbs[id]) thumbs[id] = sceneSVG(makeLevel(id), false);
      b.innerHTML = `${b.disabled ? '<div class="lock">🔒</div>' : `<svg viewBox="0 0 400 300">${thumbs[id]}</svg>`}<b>${id}</b><small>${diffCount(id)} differences</small><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
      b.setAttribute('aria-label', `Level ${id}, ${diffCount(id)} differences${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; hideStart(); load(id); };
      g.appendChild(b);
    }
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
    const cur = g.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
  }

  window.__dt = { level: () => levelId, diffs: () => lv.diffs.map((d) => ({ x: d.x, y: d.y, r: d.r, kind: d.o.mut.kind, type: d.o.type, found: d.found })), done: () => done, make: (i) => { const l = makeLevel(i); return l.diffs.length; } };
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
    $('demoA').innerHTML = sceneSVG(demo, false);
    $('demoB').innerHTML = sceneSVG(demo, true) + '<g class="marks"></g>';
    const glass = document.querySelector('.dpic .glass'), marks = $('demoB').querySelector('.marks');
    let k = 0;
    const step = () => {
      if (k === demo.diffs.length) { k++; return; } // hold with every difference circled
      if (k > demo.diffs.length) { marks.innerHTML = ''; k = 0; glass.style.left = '50%'; glass.style.top = '50%'; return; }
      const d = demo.diffs[k++];
      glass.style.left = `${(d.x / 400) * 100}%`; glass.style.top = `${(d.y / 300) * 100}%`;
      setTimeout(() => {
        glass.classList.remove('hit'); void glass.offsetWidth; glass.classList.add('hit');
        marks.insertAdjacentHTML('beforeend', `<circle class="ring" cx="${d.x}" cy="${d.y}" r="${Math.max(24, d.r)}"/>`);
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
