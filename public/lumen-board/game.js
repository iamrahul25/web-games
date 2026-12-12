{
  const E = window.LumenEngine;
  const $ = (id) => document.getElementById(id);
  const boardEl = $('board'), pcb = $('pcb');
  const TOTAL = E.LEVELS.length;
  const KEY = 'lumen-board-v1';

  // ---------- progress ----------
  // developer mode (set on /developer) opens every level in this browser
  const devUnlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  let prog = { unlocked: 1, stars: {}, last: 0 };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null;
  function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, slide = 0) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const sfx = {
    turn: () => { tone(520 + Math.random() * 80, 0.06, 'triangle', 0.08); tone(1400, 0.03, 'square', 0.02); },
    lit: (k, d) => { tone(660 * Math.pow(1.122, k), 0.35, 'sine', 0.13, d); tone(1320 * Math.pow(1.122, k), 0.2, 'triangle', 0.04, d); },
    hum: () => tone(110, 0.25, 'sawtooth', 0.025, 0, 1.5),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.45, 'triangle', 0.1, i * 0.09); tone(f / 2, 0.5, 'sine', 0.05, i * 0.09); }),
    undo: () => tone(380, 0.08, 'triangle', 0.07, 0, 0.7),
  };

  // ---------- drawing ----------
  const EDGE = [[50, 0], [100, 50], [50, 100], [0, 50]];
  const pathFor = (m) => EDGE.filter((_, k) => m & (1 << k)).map(([x, y]) => `M50 50L${x} ${y}`).join('');
  const PADS = `<svg class="pads" viewBox="0 0 100 100">${EDGE.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5"/>`).join('')}</svg>`;
  const RAYS = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
    return `<path d="M${50 + c * 27} ${44 + s * 27}L${50 + c * 35} ${44 + s * 35}"/>`;
  }).join('');
  const BULB = `<svg class="bulb" viewBox="0 0 100 100"><circle class="halo" cx="50" cy="44" r="46" fill="url(#gHalo)"/><g class="rays">${RAYS}</g>
    <g class="lamp"><path class="glass" d="M50 24a19 19 0 0 1 11 34.5V62H39v-3.5A19 19 0 0 1 50 24z"/><path class="fil" d="M43 56l2-10 3 6 2-7 2 7 3-6 2 10"/>
    <rect class="cap" x="39" y="62" width="22" height="13" rx="3"/><path class="ridge" d="M39 66.5h22M39 70.5h22"/><rect class="cap" x="45" y="75" width="10" height="4" rx="2"/></g></svg>`;
  const PLUG = `<svg class="plug" viewBox="0 0 100 100"><circle class="ring" cx="50" cy="50" r="24"/>
    <rect x="31" y="31" width="38" height="38" rx="9" fill="#13211c" stroke="#ffd166" stroke-width="3"/>
    <path d="M54 35 41 53h9l-4 13 14-19h-9z" fill="url(#gCell)" stroke="#fff3c4" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

  function tileHTML(t, i) {
    const d = pathFor(t.base);
    const wires = t.base ? `<div class="rot" style="transform:rotate(${t.rot * 90}deg)"><svg viewBox="0 0 100 100">
      <g class="trace"><path class="base" d="${d}"/><path class="cu" d="${d}"/><path class="shine" d="${d}"/><circle class="node" cx="50" cy="50" r="10"/></g>
      <g class="live"><path class="glow" d="${d}"/><path class="core" d="${d}"/><path class="flow" d="${d}"/><circle class="node" cx="50" cy="50" r="6"/></g></svg></div>` : '';
    const top = t.kind === 'bulb' ? BULB : t.kind === 'src' ? PLUG : '';
    const label = t.kind === 'empty' ? 'Empty' : t.kind === 'bulb' ? 'Bulb' : t.kind === 'src' ? 'Power plug' : 'Wire';
    return `<button type="button" class="tile k-${t.kind}" data-i="${i}" aria-label="${label}" ${t.kind === 'empty' ? 'tabindex="-1" disabled' : ''}>${PADS}${wires}${top}</button>`;
  }

  // ---------- state ----------
  let L, moves, hist, hints, won, prevOn, tileEls;

  function load(i) {
    i = Math.max(0, Math.min(TOTAL - 1, i));
  GS.level(i + 1);
    L = E.build(i);
    moves = 0; hist = []; hints = 0; won = false; prevOn = new Uint8Array(L.tiles.length);
    prog.last = i; save();
    boardEl.style.setProperty('--cols', L.cols);
    boardEl.innerHTML = L.tiles.map(tileHTML).join('');
    tileEls = [...boardEl.children];
    pcb.classList.remove('won');
    $('par').textContent = L.par;
    GS.head({ eyebrow: `Level ${i + 1} of ${TOTAL} · ${L.cols}×${L.rows}`, title: `Level ${i + 1}`, tag: GS.diff(i, TOTAL) });
    $('silkL').textContent = 'LB-' + String(i + 1).padStart(2, '0');
    $('silkR').textContent = L.cols + '×' + L.rows + ' · ' + L.bulbs + ' lamp' + (L.bulbs > 1 ? 's' : '');
    $('meterBulbs').innerHTML = '<i></i>'.repeat(L.bulbs);
    $('winSheet').hidden = true;
    fit(); refresh(true); hud();
  }

  function hud() {
    const m = $('moves');
    m.textContent = moves; m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
    $('bUndo').disabled = !hist.length || won;
    $('bHint').disabled = won;
  }

  function refresh(silent) {
    const p = E.power(L);
    let newly = 0, maxD = 0;
    L.tiles.forEach((t, i) => {
      const el = tileEls[i];
      if (p.on[i] && !prevOn[i]) {
        el.style.setProperty('--d', p.depth[i] * 0.045 + 's');
        maxD = Math.max(maxD, p.depth[i]);
        if (t.kind === 'bulb' && !silent) {
          const d = p.depth[i] * 0.045 + 0.1;
          sfx.lit(newly++, d);
          setTimeout(() => sparks(el, 16), d * 1000);
        }
      }
      el.classList.toggle('on', !!p.on[i]);
      if (t.kind === 'bulb') el.setAttribute('aria-label', p.on[i] ? 'Bulb, lit' : 'Bulb, dark');
    });
    prevOn = p.on;
    [...$('meterBulbs').children].forEach((b, k) => b.classList.toggle('lit', k < p.lit));
    $('meterText').textContent = `${p.lit} of ${p.total} lit`;
    if (p.won && !won) {
      won = true; hud();
      const delay = maxD * 45 + 350;
      setTimeout(celebrate, delay);
    }
  }

  function turn(i, dir = 1, record = true) {
    if (won) return;
    const t = L.tiles[i];
    if (!t.base) return;
    t.rot += dir;
    const el = tileEls[i];
    el.querySelector('.rot').style.transform = `rotate(${t.rot * 90}deg)`;
    el.classList.add('press'); setTimeout(() => el.classList.remove('press'), 120);
    if (record) { hist.push([i, dir]); moves++; }
    sfx.turn();
    hud();
    setTimeout(refresh, 140);
  }

  function stars() {
    let s = moves <= L.par ? 3 : moves <= Math.ceil(L.par * 1.5) ? 2 : 1;
    if (hints) s = Math.min(s, 2);
    return s;
  }

  function celebrate() {
    pcb.classList.add('won');
    sfx.win();
    const r = pcb.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    const s = stars(), i = L.index;
    prog.stars[i] = Math.max(prog.stars[i] || 0, s);
    GS.win(s, { moves });
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, i + 2));
    save();
    setTimeout(() => {
      const last = i === TOTAL - 1;
      $('winTitle').textContent = last ? 'Every board is lit' : `Level ${i + 1} lit`;
      $('winStars').innerHTML = [0, 1, 2].map((k) => `<svg viewBox="0 0 24 24" class="${k < s ? 'got' : ''}" style="animation-delay:${k * 0.15}s"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`).join('');
      $('winNote').textContent = `${moves} moves, par ${L.par}` + (hints ? `, ${hints} hint${hints > 1 ? 's' : ''} used` : '') + (s < 3 ? '. Match par without hints for three stars.' : '. Perfect wiring.');
      $('bNext').textContent = last ? 'Back to level 1' : 'Next level';
      $('winSheet').hidden = false;
      $('bNext').focus();
    }, 900);
  }

  function hint() {
    if (won) return;
    const p = E.power(L);
    const cand = L.tiles.map((t, i) => i).filter((i) => {
      const t = L.tiles[i];
      return t.kind !== 'decoy' && t.base && E.turnsToSolve(t.base, t.rot) > 0;
    });
    if (!cand.length) return;
    // Prefer a tile next to the powered network so the hint extends the current.
    const near = cand.filter((i) => {
      const x = i % L.cols, y = Math.floor(i / L.cols);
      return p.on[i] || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < L.cols && ny < L.rows && p.on[ny * L.cols + nx];
      });
    });
    const pool = near.length ? near : cand;
    const i = pool[Math.floor(Math.random() * pool.length)];
    const t = L.tiles[i], k = E.turnsToSolve(t.base, t.rot);
    GS.hint(); hints++;
    t.rot += k; hist.push([i, k]); moves++;
    const el = tileEls[i];
    el.querySelector('.rot').style.transform = `rotate(${t.rot * 90}deg)`;
    el.classList.remove('hinted'); void el.offsetWidth; el.classList.add('hinted');
    tone(880, 0.2, 'sine', 0.08); tone(1320, 0.25, 'sine', 0.05, 0.08);
    hud(); setTimeout(refresh, 200);
  }

  function undo() {
    if (won || !hist.length) return;
    const [i, d] = hist.pop();
    L.tiles[i].rot -= d; moves--;
    tileEls[i].querySelector('.rot').style.transform = `rotate(${L.tiles[i].rot * 90}deg)`;
    sfx.undo(); hud(); setTimeout(refresh, 140);
  }

  // ---------- layout ----------
  function fit() {
    if (!L) return;
    const cs = getComputedStyle(pcb);
    const pad = parseFloat(cs.paddingLeft) * 2;
    const st = GS.stage();
    const tile = Math.max(20, Math.floor(Math.min((st.w - pad - 10) / L.cols, (st.h - pad - 10) / L.rows, 86)));
    boardEl.style.setProperty('--bw', tile * L.cols + 'px');
    zoom.reset();
  }
  GS.onResize(fit);
  // big boards get small tiles on a phone: two fingers zoom and pan, one finger still turns tiles
  const zoom = GS.pinch(pcb, { small: () => boardEl.offsetWidth / L.cols < 36, key: 'lumen-board' });

  // ---------- effects ----------
  const fx = $('fx'), ctx = fx.getContext('2d');
  let parts = [], running = false;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sparks(el, n) {
    if (reduce) return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.44;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3.5;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 0.12, life: 40 + Math.random() * 25, t: 0, s: 1.5 + Math.random() * 2, c: Math.random() < 0.5 ? '#fff3c4' : '#ffc94a', spark: true });
    }
    run();
  }
  function confetti(cx, cy) {
    if (reduce) return;
    const cols = ['#ffd166', '#fff3c4', '#c98a55', '#3ccf91', '#ff8f6b', '#ffffff'];
    for (let k = 0; k < 140; k++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 6 + Math.random() * 9;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.22, life: 90 + Math.random() * 60, t: 0, s: 4 + Math.random() * 5, c: cols[k % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 });
    }
    run();
  }
  function run() { if (!running) { running = true; requestAnimationFrame(step); } }
  function step() {
    const dpr = window.devicePixelRatio || 1;
    if (fx.width !== innerWidth * dpr) { fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.t < p.life);
    for (const p of parts) {
      p.t++; p.vy += p.g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy;
      const a = 1 - p.t / p.life;
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = p.c;
      if (p.spark) {
        ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * a + 0.5, 0, 7); ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(step); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  // ---------- level picker ----------
  function openLevels() {
    const cur = L.index;
    $('levelGrid').innerHTML = E.LEVELS.map((_, i) => {
      const s = prog.stars[i] || 0, open = i < prog.unlocked || devUnlockAll();
      return `<button type="button" class="lv${i === cur ? ' cur' : ''}" data-l="${i}" ${open ? '' : 'disabled'} aria-label="Level ${i + 1}${open ? `, ${s} stars` : ', locked'}">${i + 1}<small>${open ? '<b>' + '★'.repeat(s) + '</b>' + '★'.repeat(3 - s) : 'locked'}</small></button>`;
    }).join('');
    const got = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars collected. Finish a level to unlock the next.`;
    $('levelSheet').hidden = false;
    $('levelGrid').querySelector('.cur')?.focus();
  }

  // ---------- events ----------
  boardEl.addEventListener('click', (e) => {
    const b = e.target.closest('.tile');
    if (b && !b.disabled) turn(+b.dataset.i, 1);
  });
  boardEl.addEventListener('contextmenu', (e) => {
    const b = e.target.closest('.tile');
    if (!b) return;
    e.preventDefault();
    if (!b.disabled) turn(+b.dataset.i, -1);
  });
  boardEl.addEventListener('keydown', (e) => {
    const b = e.target.closest('.tile');
    if (!b) return;
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!mv) return;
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
  $('bReset').onclick = () => { load(L.index); sfx.hum(); };
  $('bHint').onclick = hint;
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => {
    if (e.target === $('levelSheet')) { $('levelSheet').hidden = true; return; }
    const b = e.target.closest('.lv');
    if (b && !b.disabled) { $('levelSheet').hidden = true; load(+b.dataset.l); sfx.hum(); }
  });
  $('bReplay').onclick = () => load(L.index);
  $('bNext').onclick = () => load(L.index === TOTAL - 1 ? 0 : L.index + 1);
  const setSound = () => {
    $('bSound').setAttribute('aria-pressed', String(soundOn));
    $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off');
    $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted';
  };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); setSound(); if (soundOn) sfx.turn(); };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { $('levelSheet').hidden = true; }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
  });

  setSound();
  load(Math.min(prog.last || 0, prog.unlocked - 1));
}
