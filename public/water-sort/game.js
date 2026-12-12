(() => {
  const E = window.WaterEngine, LV = window.WATER_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const cv = $('view'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const backOut = (t) => { t = clamp(t, 0, 1) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; };
  const bounceOut = (t) => {
    t = clamp(t, 0, 1);
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ======================= progress =======================
  const KEY = 'water-sort-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };

  // ======================= colours & theme =======================
  const COLORS = ['#e8384f', '#f7862a', '#f9d12a', '#93d64f', '#1e9e57', '#1fc8b3', '#4cc3ff', '#3359e6', '#8e4bd8', '#ff7eb6', '#8b5a3c', '#eef2f7'];
  const NAMES = ['red', 'orange', 'yellow', 'lime', 'green', 'teal', 'sky blue', 'blue', 'purple', 'pink', 'brown', 'white'];
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function shade(h, amt) {
    const [r, g, b] = hexRgb(h);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  const PAL = COLORS.map((c) => ({ base: c, light: shade(c, 0.42), lite: shade(c, 0.22), dark: shade(c, -0.28), deep: shade(c, -0.45) }));
  const HID = { base: '#3a3f4e', light: '#596074', lite: '#4a5062', dark: '#2a2e3a', deep: '#1e212b' };

  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : mq.matches; };
  let dark = isDark();
  const onTheme = () => { dark = isDark(); };
  mq.addEventListener?.('change', onTheme);
  new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--g-accent').trim() || '#2563eb';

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
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function nbuf(a) {
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    return noiseBuf;
  }
  function noise(d = 0.12, g = 0.05, freq = 3000, when = 0, q = 0.8, freqTo) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nbuf(a); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  const SFX = {
    lift() { tone(1568, 0.14, 'sine', 0.05); tone(2349, 0.1, 'sine', 0.025, 0.012); buzz(6); },
    drop() { tone(1175, 0.1, 'sine', 0.035, 0, 900); },
    nope() { tone(196, 0.12, 'triangle', 0.08, 0, 150); tone(165, 0.16, 'triangle', 0.07, 0.09, 120); buzz([10, 40, 10]); },
    // a filling bottle: hiss whose pitch climbs with the level, plus glugs
    pour(dur, lv0, lv1, when) {
      noise(dur + 0.08, 0.045, 600 + 1500 * lv0, when, 2.5, 600 + 1500 * lv1);
      const n = Math.max(3, Math.round(dur / 0.055));
      for (let k = 0; k < n; k++) {
        const lv = lerp(lv0, lv1, k / n), f = (260 + 620 * lv) * rnd(0.85, 1.15);
        tone(f, 0.055, 'sine', 0.045, when + k * 0.055 + rnd(0, 0.02), f * 1.9);
      }
    },
    splash() { noise(0.09, 0.03, 2600, 0, 1); },
    cork() {
      tone(620, 0.08, 'sine', 0.13, 0, 170); noise(0.04, 0.05, 3500, 0, 1.5);
      [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.35, 'sine', 0.045, 0.06 + i * 0.06));
      buzz(14);
    },
    reveal() { tone(1760, 0.12, 'sine', 0.035); tone(2637, 0.16, 'sine', 0.03, 0.05); },
    undo() { tone(880, 0.16, 'sine', 0.04, 0, 440); noise(0.18, 0.025, 1800, 0, 1, 700); },
    hint() { tone(988, 0.18, 'sine', 0.05); tone(1319, 0.24, 'sine', 0.045, 0.09); },
    tube() { tone(1319, 0.2, 'sine', 0.05); tone(1976, 0.25, 'sine', 0.035, 0.05); noise(0.25, 0.02, 900, 0, 1, 3000); },
    land(i) { tone(1400 + i * 40, 0.06, 'sine', 0.018); },
    win() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.45, 'triangle', 0.06, i * 0.09); tone(f * 2, 0.3, 'sine', 0.02, i * 0.09); });
      [1047, 1319, 1568].forEach((f) => tone(f, 0.9, 'sine', 0.035, 0.5));
      buzz([20, 60, 30]);
    },
  };

  // ======================= solver worker =======================
  let worker = null, wid = 0;
  const waiting = new Map();
  try {
    worker = new Worker('worker.js');
    worker.onmessage = (e) => { const cb = waiting.get(e.data.id); waiting.delete(e.data.id); cb && cb(e.data); };
    worker.onerror = () => { worker = null; };
  } catch (e) { worker = null; }
  function solveAsync(tubes, cap, limit, cb) {
    if (worker) { const id = ++wid; waiting.set(id, cb); worker.postMessage({ id, tubes, cap, limit }); return; }
    setTimeout(() => { const r = E.solve(tubes, cap, limit); cb({ path: r.path, done: r.done }); }, 20);
  }

  // ======================= tube geometry =======================
  // Local tube coordinates: x across (-r..r), y down from the mouth (0) to the bottom (H). Volumes are areas, so the
  // rounded bottom holds less height per unit, like real glass.
  let G = null;
  function geom(w, cap) {
    const r = w / 2, unitH = 0.9 * w, U = unitH * w;
    const fillH = r + (cap * U - (Math.PI * r * r) / 2) / w;
    const H = fillH + 0.5 * w;
    const poly = [[-r, 0], [r, 0], [r, H - r]];
    const N = 16;
    for (let k = 1; k < N; k++) { const a = (Math.PI * k) / N; poly.push([r * Math.cos(a), H - r + r * Math.sin(a)]); }
    poly.push([-r, H - r]);
    return { w, r, H, U, cap, poly, gw: Math.max(1.6, w * 0.065), lip: new Map() };
  }
  /** Area of a convex polygon below (y >= c) a horizontal line. */
  function areaBelow(P, c) {
    let area = 0, fx = 0, fy = 0, px = 0, py = 0, first = true;
    const add = (x, y) => { if (first) { fx = x; fy = y; first = false; } else area += px * y - x * py; px = x; py = y; };
    const n = P.length;
    for (let i = 0; i < n; i++) {
      const A = P[(i + n - 1) % n], B = P[i];
      const ai = A[1] >= c, bi = B[1] >= c;
      if (ai !== bi) { const u = (c - A[1]) / (B[1] - A[1]); add(A[0] + u * (B[0] - A[0]), c); }
      if (bi) add(B[0], B[1]);
    }
    if (first) return 0;
    area += px * fy - fx * py;
    return Math.abs(area) / 2;
  }
  function levelY(P, A, minY, maxY) {
    let lo = minY, hi = maxY;
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (areaBelow(P, m) > A) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  /** Tilt (radians) at which `v` units just reach the lip, for a tube turning about its lip corner. */
  function lipAngle(v) {
    const k = Math.round(v * 400);
    if (G.lip.has(k)) return G.lip.get(k);
    const A = v * G.U, r = G.r;
    const g = (th) => {
      const c = Math.cos(th), s = Math.sin(th);
      return areaBelow(G.poly.map(([x, y]) => [c * (x - r) - s * y, s * (x - r) + c * y]), 0) - A;
    };
    let lo = 0, hi = 1.62;
    if (g(hi) > 0) { G.lip.set(k, hi); return hi; }
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
    G.lip.set(k, hi);
    return hi;
  }

  // ======================= state =======================
  let li = 0, L = null, model = null, hist = [], tubes = [], anims = [], parts = [], sel = -1;
  let hint = null, hintsLeft = 3, extraLeft = 1, extraUsed = false, phase = 'play', ver = 0, colorsIn = [];
  let W = 300, Hc = 300, DPR = 1, time = 0, bannerT = 0;

  const dec = (str) => [...str].map((ch) => ch.charCodeAt(0) - 65);
  const clone = (m) => ({ t: m.t.map((x) => x.slice()), h: m.h.map((x) => x.slice()) });

  function mkTube(i) {
    return { i, rx: 0, ry: 0, x: 0, y: 0, vx: 0, vy: 0, delay: 0, shake: 0, hop: -1, wob: 0, wph: rnd(0, 6), segs: [], cork: null, done: false, bubbles: [], surfY: 0, busy: false, glow: 0 };
  }
  function syncDisp(i) {
    const t = tubes[i], col = model.t[i], hid = model.h[i];
    const segs = [];
    for (let k = 0; k < col.length; k++) {
      const last = segs[segs.length - 1];
      if (last && !hid[k] && !last.hid && last.c === col[k]) last.v += 1;
      else segs.push({ c: col[k], v: 1, hid: hid[k] ? 1 : 0 });
    }
    t.segs = segs;
  }

  function loadLevel(i, { again = false } = {}) {
    li = clamp(i, 0, TOTAL - 1);
    L = LV[li];
    GS.level(li + 1);
    model = { t: L.tubes.map(dec), h: L.hidden.map((m) => [...m].map((ch) => ch === '1')) };
    hist = []; anims = []; parts = []; sel = -1; hint = null; phase = 'play'; ver++;
    if (!again) hintsLeft = 3;
    extraLeft = 1; extraUsed = false;
    colorsIn = [...new Set(model.t.flat())].sort((a, b) => a - b);
    tubes = model.t.map((_, k) => mkTube(k));
    tubes.forEach((_, k) => syncDisp(k));
    prog.last = li + 1; save();
    GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL}`, title: L.name, tag: GS.diff(li, TOTAL) });
    const firstHidden = LV.findIndex((x) => x.hidden.some((m) => m.includes('1')));
    const firstTight = LV.findIndex((x) => x.tubes.filter((s) => !s).length === 1);
    if (li === 0) GS.note('How to play:', 'tap a tube, then tap another to pour. Liquid only lands on the same colour or in an empty tube.');
    else if (li === firstHidden) GS.note('Mystery layers!', 'a "?" layer shows its colour once it reaches the top of its tube.');
    else if (li === firstTight) GS.note('Only one spare tube.', 'Plan every pour: an empty tube is precious now.');
    else GS.note();
    hideBanner();
    layout(true);
    // tubes drop in from above, one after another
    tubes.forEach((t, k) => { t.y = t.ry - Hc - G.H; t.delay = reduced ? 0 : 0.05 + k * 0.045; t.vy = 0; t.wob = 0.8; });
    if (reduced) tubes.forEach((t) => { t.y = t.ry; });
    buildDots(); hud();
    $('endSheet').hidden = true;
  }

  // ======================= layout =======================
  function layout(snap) {
    const S = GS.stage();
    W = Math.max(200, S.w); Hc = Math.max(200, S.h);
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(Hc * DPR);
    const n = tubes.length, cap = L.cap;
    const hpw = geom(1, cap).H;
    let best = null;
    for (let rows = 1; rows <= 3; rows++) {
      const per = Math.ceil(n / rows);
      if (rows > 1 && Math.ceil(n / (rows - 1)) <= 3) break;
      const ww = (W / per) * 0.58;
      const totalPerW = 2.6 + rows * hpw + (rows - 1) * 1.1 + 0.7;
      const wh = Hc / totalPerW;
      const w = Math.min(ww, wh, 66);
      if (!best || w > best.w * 1.04) best = { rows, per, w };
    }
    const { rows, w } = best;
    G = geom(w, cap);
    const total = (2.6 + rows * G.H / w + (rows - 1) * 1.1 + 0.7) * w;
    const oy = Math.max(0, (Hc - total) / 2);
    const base = Math.floor(n / rows), extra = n % rows;
    let k = 0;
    rowsInfo = [];
    for (let j = 0; j < rows; j++) {
      const cnt = base + (j < extra ? 1 : 0);
      const sx = Math.min(W / Math.max(cnt, best.per), w * 2.3);
      const y = oy + 2.6 * w + j * (G.H + 1.1 * w);
      rowsInfo.push({ y, x0: W / 2 - ((cnt - 1) / 2) * sx - sx * 0.42, x1: W / 2 + ((cnt - 1) / 2) * sx + sx * 0.42, sx });
      for (let c = 0; c < cnt; c++, k++) {
        const t = tubes[k];
        t.rx = W / 2 + (c - (cnt - 1) / 2) * sx; t.ry = y; t.sx = sx;
        if (snap) { t.x = t.rx; t.y = t.ry; t.vx = t.vy = 0; }
      }
    }
  }
  let rowsInfo = [];

  // ======================= HUD =======================
  function hud() {
    $('moves').textContent = hist.length;
    $('par').textContent = L.par;
    $('hintN').textContent = hintsLeft; $('hintN').dataset.n = hintsLeft;
    $('tubeN').textContent = extraLeft; $('tubeN').dataset.n = extraLeft;
    $('bUndo').disabled = !hist.length || phase !== 'play';
    $('bHint').disabled = phase !== 'play';
    $('bTube').disabled = phase !== 'play' || !extraLeft;
    $('bRetry').disabled = phase === 'won';
  }
  function buildDots() {
    const d = $('dots'); d.innerHTML = '';
    colorsIn.forEach((c) => { const i = document.createElement('i'); i.style.setProperty('--dot', COLORS[c]); i.dataset.c = c; i.title = NAMES[c]; d.append(i); });
    dotsSync();
  }
  function dotsSync() {
    const doneC = new Set(tubes.filter((t) => t.done).map((t) => model.t[t.i][0]));
    let n = 0;
    $('dots').querySelectorAll('i').forEach((el) => {
      const on = doneC.has(+el.dataset.c);
      if (on) n++;
      el.classList.toggle('on', on);
    });
    $('sortedText').textContent = `${n}/${colorsIn.length}`;
  }
  function banner(text, secs = 2.6) { const b = $('banner'); b.textContent = text; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; bannerT = secs; }
  function hideBanner() { $('banner').hidden = true; bannerT = 0; }

  // ======================= moves =======================
  const busy = (i) => tubes[i].busy;
  const anyBusy = () => anims.length > 0;
  const selectable = (i) => model.t[i].length > 0 && !E.complete(model.t[i], L.cap);

  function tap(i) {
    if (phase !== 'play') return;
    audio();
    hint = null;
    if (busy(i)) { tubes[i].shake = 0.35; return; }
    if (sel < 0) {
      if (!selectable(i)) { tubes[i].shake = 0.4; SFX.nope(); return; }
      sel = i; SFX.lift(); return;
    }
    if (sel === i) { sel = -1; SFX.drop(); return; }
    if (E.canPour(model.t, sel, i, L.cap)) { startPour(sel, i); sel = -1; return; }
    // not allowed: shake the target, and pick it up instead if it has liquid
    tubes[i].shake = 0.4; SFX.nope();
    if (model.t[i].length && E.top(model.t[i]) !== E.top(model.t[sel]) && selectable(i)) { sel = i; }
    else sel = -1;
  }

  function startPour(a, b) {
    hideBanner();
    const amt = E.amount(model.t, a, b, L.cap);
    const color = E.top(model.t[a]);
    const lv0 = model.t[b].length / L.cap, lv1 = (model.t[b].length + amt) / L.cap;
    hist.push(clone(model));
    // the rules
    const nt = E.pour(model.t, a, b, L.cap);
    model.t = nt;
    model.h[b] = model.h[b].concat(Array(amt).fill(false));
    model.h[a] = model.h[a].slice(0, model.t[a].length);
    let reveal = false;
    if (model.h[a].length && model.h[a][model.h[a].length - 1]) { model.h[a][model.h[a].length - 1] = false; reveal = true; }
    ver++;
    // the show
    const S = tubes[a], T = tubes[b];
    const dir = S.rx <= T.rx ? 1 : -1;
    const V0 = S.segs.reduce((s, g) => s + g.v, 0);
    const srcSeg = S.segs[S.segs.length - 1];
    let tgtSeg = T.segs[T.segs.length - 1];
    if (!tgtSeg || tgtSeg.c !== color || tgtSeg.hid) { tgtSeg = { c: color, v: 0, hid: 0 }; T.segs.push(tgtSeg); }
    const pourDur = 0.22 + 0.11 * amt;
    const an = {
      a, b, color, amt, dir, t: 0, V0, srcSeg, srcV0: srcSeg.v, tgtSeg, tgtV0: tgtSeg.v, reveal,
      moveDur: 0.3, pourDur, backDur: 0.32,
      from: [S.x + dir * G.r, S.y],
      to: [T.rx - dir * G.w * 0.12, T.ry - G.w * 1.5],
      th0: lipAngle(V0), thEnd: lipAngle(V0 - amt), pv: [0, 0], th: 0, fall: 0, splashT: 0,
    };
    const dist = Math.max(10, T.surfY - an.to[1]);
    an.g = 5200 * (G.w / 44);
    an.fall = Math.sqrt((2 * dist) / an.g);
    an.pv = an.from.slice();
    S.busy = T.busy = true;
    anims.push(an);
    SFX.pour(pourDur, lv0, lv1, an.moveDur + an.fall);
    hud();
  }

  function stepAnim(an, dt) {
    an.t += dt;
    const S = tubes[an.a], T = tubes[an.b], t = an.t;
    const tm = an.moveDur, tp = tm + an.pourDur, tb = tp + an.backDur;
    if (t < tm) {
      const u = easeIO(t / tm);
      an.pv = [lerp(an.from[0], an.to[0], u), lerp(an.from[1], an.to[1], u)];
      an.th = an.dir * an.th0 * u;
    } else if (t < tp) {
      const f = smooth((t - tm) / an.pourDur);
      an.pv = an.to.slice();
      an.srcSeg.v = Math.max(0, an.srcV0 - an.amt * f);
      an.th = an.dir * lipAngle(an.V0 - an.amt * f);
    } else {
      an.srcSeg.v = Math.max(0, an.srcV0 - an.amt);
      const u = clamp((t - tp) / an.backDur, 0, 1);
      const home = [S.rx + an.dir * G.r, S.ry];
      const e = easeOut(u);
      an.pv = [lerp(an.to[0], home[0], e), lerp(an.to[1], home[1], e)];
      an.th = an.dir * an.thEnd * (1 - backOut(u));
    }
    // the target fills as the stream lands
    const ft = smooth((t - tm - an.fall) / an.pourDur);
    an.tgtSeg.v = an.tgtV0 + an.amt * ft;
    const receiving = t > tm + an.fall && t < tp + an.fall;
    if (receiving) {
      T.wob = Math.max(T.wob, 0.55);
      const k = G.w / 44;
      if (!reduced && Math.random() < 0.7) {
        parts.push({ kind: 'drop', x: an.pv[0] + an.dir * G.w * 0.03 + rnd(-3, 3) * k, y: T.surfY - 2, vx: rnd(-70, 70) * k, vy: rnd(-200, -80) * k, life: 0.4, max: 0.4, col: COLORS[an.color], sz: rnd(1.2, 2.6) * k, g: 900 * k });
      }
      if (Math.random() < 0.5) T.bubbles.push({ ox: rnd(-0.32, 0.32) * G.w, oy: G.H - G.r * 0.6, r: rnd(0.8, 2.2) * k, vy: rnd(-90, -50) * k, wx: rnd(0, 6) });
      an.splashT -= dt;
      if (an.splashT <= 0) { an.splashT = 0.16; }
    }
    if (t >= Math.max(tb, tp + an.fall + 0.03)) finishAnim(an);
  }

  function finishAnim(an) {
    anims.splice(anims.indexOf(an), 1);
    const S = tubes[an.a], T = tubes[an.b];
    S.busy = T.busy = false;
    S.x = S.rx; S.y = S.ry; S.vx = S.vy = 0;
    syncDisp(an.a); syncDisp(an.b);
    T.wob = 0.9; S.wob = 0.5;
    if (an.reveal) {
      const top = S.segs[S.segs.length - 1];
      if (top) { top.hid = 1; top.rev = 0; SFX.reveal(); sparkle(S.x, S.y + G.H * 0.3, '#ffffff', 8); }
    }
    checkDone(an.b);
    afterSettle();
  }

  function checkDone(i) {
    const t = tubes[i];
    const full = E.complete(model.t[i], L.cap);
    if (full && !t.done) {
      t.done = true; t.cork = { t: 0, landed: false };
    } else if (!full && t.done) { t.done = false; t.cork = null; }
  }

  function afterSettle() {
    hud();
    if (anyBusy() || phase !== 'play') return;
    if (E.won(model.t, L.cap)) {
      phase = 'won'; hud();
      setTimeout(winShow, 700);
      return;
    }
    if (!E.anyMove(model.t, L.cap)) { banner('No pours left. Undo or restart.', 4); return; }
    // quietly check for a dead end
    const v = ver;
    solveAsync(model.t, L.cap, 60000, (r) => {
      if (v !== ver || phase !== 'play' || anyBusy()) return;
      if (!r.path && r.done) banner('Dead end: no way to finish from here. Undo or restart.', 4.5);
    });
  }

  function undo() {
    if (!hist.length || anyBusy() || phase !== 'play') return;
    const prev = hist.pop();
    const cur = model;
    // revealed layers stay revealed
    prev.h = prev.h.map((hs, i) => hs.map((h, k) => h && (k < cur.h[i].length ? cur.h[i][k] : true)));
    model = prev;
    ver++; sel = -1; hint = null; hideBanner();
    tubes.forEach((t, i) => { syncDisp(i); checkDone(i); t.wob = Math.max(t.wob, 0.5); if (t.cork) { t.cork.t = 1; t.cork.landed = true; } });
    SFX.undo(); dotsSync(); hud();
  }

  function addTube() {
    if (!extraLeft || anyBusy() || phase !== 'play') return;
    extraLeft = 0; extraUsed = true; sel = -1; hint = null;
    model.t.push([]); model.h.push([]);
    hist.forEach((h) => { h.t.push([]); h.h.push([]); });
    const t = mkTube(tubes.length);
    tubes.push(t);
    ver++;
    layout(false);
    t.x = t.rx; t.y = t.ry - Hc; t.delay = 0.05;
    SFX.tube(); hideBanner();
    banner('Extra tube added. Best result now 2 stars.', 2.4);
    hud();
  }

  function askHint() {
    if (phase !== 'play') return;
    if (!hintsLeft) { banner('No hints left on this level.'); return; }
    if (anyBusy()) return;
    const v = ver;
    let shown = false;
    const tmo = setTimeout(() => { if (!shown) banner('Thinking...', 3); }, 160);
    solveAsync(model.t, L.cap, 300000, (r) => {
      shown = true; clearTimeout(tmo);
      if (v !== ver || phase !== 'play') return;
      if (r.path && r.path.length) {
        GS.hint(); hintsLeft--; hideBanner();
        sel = -1;
        hint = { a: r.path[0][0], b: r.path[0][1], t: 0 };
        SFX.hint(); hud();
      } else if (r.done) banner('No way to finish from here. Undo a few pours.', 3.5);
      else banner('Too tangled to see a way. Try undoing a few pours.', 3.5);
    });
  }

  // ======================= win =======================
  function starsFor(moves) {
    let s = moves <= L.par ? 3 : moves <= Math.ceil(L.par * 1.3) ? 2 : 1;
    if (extraUsed) s = Math.min(s, 2);
    return s;
  }
  function winShow() {
    tubes.forEach((t) => { if (t.cork) t.cork.landed = true; });
    dotsSync();
    SFX.win();
    tubes.forEach((t, k) => { t.hop = -k * 0.06; });
    confetti();
    const moves = hist.length, stars = starsFor(moves), n = li + 1;
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    GS.win(stars, { moves });
    prog.best[n] = Math.min(prog.best[n] || Infinity, moves);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    save();
    setTimeout(() => {
      $('endKicker').textContent = `Level ${n} complete`;
      const titles = stars === 3 ? ['Perfectly sorted!', 'Crystal clear!', 'Flawless pour!'] : stars === 2 ? ['Nicely sorted!', 'Smooth pouring!'] : ['Sorted!', 'You did it!'];
      $('endTitle').textContent = n === TOTAL ? 'Grand Alchemist!' : titles[Math.floor(Math.random() * titles.length)];
      const st = $('endStars'); st.innerHTML = '';
      for (let k = 0; k < 3; k++) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/>';
        if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.15 + k * 0.18}s`; setTimeout(() => tone(880 + k * 220, 0.25, 'sine', 0.05), 150 + k * 180); }
        st.append(s);
      }
      let note = `${moves} pours · par ${L.par}.`;
      if (stars < 3) note += extraUsed ? ' Solve it without the extra tube, in par or fewer, for 3 stars.' : ` Finish in ${L.par} pours or fewer for 3 stars.`;
      if (n === TOTAL) note += ' You finished every level!';
      $('endNote').textContent = note;
      $('bNext').textContent = n === TOTAL ? 'Back to level 1' : 'Next level';
      $('endSheet').hidden = false;
    }, 1300);
  }

  // ======================= particles =======================
  function sparkle(x, y, col, n = 10) {
    if (reduced) return;
    const k = G.w / 44;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(60, 190) * k;
      parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(0.4, 0.75), max: 0.75, col, sz: rnd(2, 4.5) * k, g: 0 });
    }
  }
  function confetti() {
    if (reduced) return;
    const cols = colorsIn.map((c) => COLORS[c]);
    for (let i = 0; i < 140; i++) {
      parts.push({ kind: 'conf', x: rnd(0, W), y: rnd(-Hc * 0.5, -10), vx: rnd(-40, 40), vy: rnd(80, 260), life: 3.2, max: 3.2, col: cols[i % cols.length], sz: rnd(5, 9), rot: rnd(0, 6), vr: rnd(-8, 8), g: 120 });
    }
  }

  // ======================= drawing =======================
  function setLocal(pv, th, lx, ly) {
    const c = Math.cos(th), s = Math.sin(th);
    ctx.setTransform(DPR * c, DPR * s, -DPR * s, DPR * c, DPR * (pv[0] - c * lx + s * ly), DPR * (pv[1] - s * lx - c * ly));
  }
  const world = () => ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  function tubePath(e) {
    const { r, H } = G;
    ctx.beginPath();
    ctx.moveTo(-r - e, 0);
    ctx.lineTo(-r - e, H - r);
    ctx.arc(0, H - r, r + e, Math.PI, 0, true);
    ctx.lineTo(r + e, 0);
  }

  function drawTube(t, pv, th, lx, ly, opts = {}) {
    const { r, H, w, gw } = G;
    const c = Math.cos(th), s = Math.sin(th);
    const toW = (x, y) => [pv[0] + c * (x - lx) - s * (y - ly), pv[1] + s * (x - lx) + c * (y - ly)];

    // glass back
    setLocal(pv, th, lx, ly);
    tubePath(0); ctx.closePath();
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.55)';
    ctx.fill();

    // liquid, level with the world even when tilted
    ctx.save();
    tubePath(0); ctx.closePath(); ctx.clip();
    world();
    drawLiquid(t, toW, th);
    ctx.restore();

    // glass wall, rim and shine
    setLocal(pv, th, lx, ly);
    if (opts.glow > 0) {
      ctx.save();
      ctx.shadowColor = opts.glowCol; ctx.shadowBlur = 16 * opts.glow;
      ctx.strokeStyle = opts.glowCol; ctx.globalAlpha = 0.9 * opts.glow; ctx.lineWidth = gw * 1.6;
      tubePath(gw * 0.6); ctx.stroke();
      ctx.restore();
    }
    ctx.lineWidth = gw;
    ctx.strokeStyle = dark ? 'rgba(214,226,245,0.42)' : 'rgba(40,52,78,0.32)';
    tubePath(gw * 0.5); ctx.stroke();
    // rim
    const rw = r + gw * 1.7;
    ctx.fillStyle = dark ? 'rgba(220,232,250,0.5)' : 'rgba(60,74,104,0.38)';
    rrect(-rw, -gw * 1.1, rw * 2, gw * 2.1, gw);
    ctx.fill();
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.8)';
    rrect(-rw + gw * 0.6, -gw * 0.75, rw * 2 - gw * 1.2, gw * 0.55, gw * 0.3);
    ctx.fill();
    // shine strips
    ctx.lineCap = 'round';
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(1.5, r * 0.2);
    ctx.beginPath(); ctx.moveTo(-r * 0.55, r * 0.55); ctx.lineTo(-r * 0.55, H - r * 1.15); ctx.stroke();
    ctx.lineWidth = Math.max(1, r * 0.1);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(r * 0.58, r * 0.7); ctx.lineTo(r * 0.58, r * 1.8); ctx.stroke();

    // cork on a finished tube
    if (t.cork) drawCork(t.cork);
    world();
  }

  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }

  function drawCork(ck) {
    const { w } = G;
    const u = clamp(ck.t / 0.55, 0, 1);
    const y = lerp(-1.9 * w, 0, bounceOut(u));
    ctx.globalAlpha = clamp(ck.t / 0.08, 0, 1);
    const gr = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    gr.addColorStop(0, '#7a4a22'); gr.addColorStop(0.35, '#d39a5e'); gr.addColorStop(0.6, '#b97a42'); gr.addColorStop(1, '#6d3f1b');
    ctx.fillStyle = gr;
    rrect(-w * 0.38, y - w * 0.12, w * 0.76, w * 0.42, w * 0.06); ctx.fill();
    rrect(-w * 0.5, y - w * 0.36, w * 1.0, w * 0.28, w * 0.1); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    rrect(-w * 0.42, y - w * 0.33, w * 0.84, w * 0.07, w * 0.04); ctx.fill();
    ctx.fillStyle = 'rgba(60,30,10,0.35)';
    for (const [dx, dy] of [[-0.2, -0.22], [0.12, -0.18], [0.28, -0.26], [-0.05, 0.05], [0.18, 0.14]]) { ctx.beginPath(); ctx.arc(dx * w, y + dy * w, w * 0.025, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  function drawLiquid(t, toW, th) {
    const { r, H, U, w } = G;
    const P = G.poly.map(([x, y]) => toW(x, y));
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of P) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    const segs = t.segs;
    const tops = [];
    let cum = 0;
    for (const g of segs) { cum += g.v; tops.push(cum > 0.0005 ? levelY(P, cum * U, minY, maxY) : maxY); }
    if (Math.abs(th) < 0.001) t.surfY = tops.length ? tops[tops.length - 1] : maxY;
    if (!segs.length || cum <= 0.0005) { drawBubbles(t, maxY); return; }
    const g0 = toW(-r, H * 0.5), g1 = toW(r, H * 0.5);
    const amp = t.wob * w * 0.085;
    let lastIdx = segs.length - 1;
    while (lastIdx > 0 && segs[lastIdx].v <= 0.0005) lastIdx--;
    for (let k = lastIdx; k >= 0; k--) {
      const g = segs[k];
      if (g.v <= 0.0005) continue;
      const y = tops[k];
      const pal = PAL[g.c];
      const grad = (p) => {
        const gr = ctx.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
        gr.addColorStop(0, p.dark); gr.addColorStop(0.22, p.lite); gr.addColorStop(0.32, p.light); gr.addColorStop(0.55, p.base); gr.addColorStop(1, p.deep);
        return gr;
      };
      ctx.beginPath();
      const top = k === lastIdx;
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const x = lerp(minX - 2, maxX + 2, i / steps);
        const yy = top ? y + amp * Math.sin(x * 0.22 + t.wph) + amp * 0.4 * Math.sin(x * 0.5 - t.wph * 1.7) : y;
        i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      // each layer is its own band, so the colours above never fringe the glass edge
      const bandBot = k ? Math.min(maxY + 2, tops[k - 1] + 0.75) : maxY + 2;
      ctx.lineTo(maxX + 2, bandBot); ctx.lineTo(minX - 2, bandBot); ctx.closePath();
      if (g.hid < 1) { ctx.fillStyle = grad(pal); ctx.fill(); }
      if (g.hid > 0) {
        ctx.globalAlpha = g.hid;
        ctx.fillStyle = grad(HID); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // surface sheen
      ctx.save();
      ctx.strokeStyle = g.hid > 0.5 ? 'rgba(255,255,255,0.18)' : pal.light;
      ctx.globalAlpha = top ? 0.95 : 0.55;
      ctx.lineWidth = Math.max(1, w * (top ? 0.07 : 0.035));
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = lerp(minX - 2, maxX + 2, i / steps);
        const yy = (top ? y + amp * Math.sin(x * 0.22 + t.wph) + amp * 0.4 * Math.sin(x * 0.5 - t.wph * 1.7) : y) + ctx.lineWidth / 2;
        i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      ctx.stroke();
      ctx.restore();
      // "?" on a hidden layer
      if (g.hid > 0) {
        const bot = k ? tops[k - 1] : maxY;
        const mid = (y + bot) / 2;
        const A = toW(0, 0), B = toW(0, H);
        const u = Math.abs(B[1] - A[1]) > 1 ? clamp((mid - A[1]) / (B[1] - A[1]), 0, 1) : 0.5;
        const cx = lerp(A[0], B[0], u);
        const sc = g.rev !== undefined ? 1 + (1 - g.hid) * 0.8 : 1;
        ctx.globalAlpha = g.hid;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = `700 ${Math.round(w * 0.5 * sc)}px Fredoka, Geist, system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', cx, mid + w * 0.02);
        ctx.globalAlpha = 1;
      }
    }
    drawBubbles(t, t.surfY);
  }

  function drawBubbles(t, surf) {
    if (!t.bubbles.length) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    for (const b of t.bubbles) {
      const x = t.x + b.ox + Math.sin(time * 8 + b.wx) * 1.2, y = t.y + b.oy;
      if (y < surf + b.r) continue;
      ctx.beginPath(); ctx.arc(x, y, b.r, 0, 7); ctx.fill(); ctx.stroke();
    }
  }

  function drawStream(an) {
    const t = an.t, tm = an.moveDur, tp = tm + an.pourDur;
    if (t < tm) return;
    const T = tubes[an.b];
    const x0 = an.pv[0] + an.dir * G.w * 0.035, lipY = an.pv[1];
    const impact = T.surfY;
    const head = 0.5 * an.g * (t - tm) ** 2;
    const tail = t > tp ? 0.5 * an.g * (t - tp) ** 2 : 0;
    const y0 = lipY + tail, y1 = Math.min(lipY + head, impact);
    if (y1 <= y0 + 0.5) return;
    const p = PAL[an.color];
    const w0 = G.w * 0.17, w1 = G.w * 0.11;
    const L2 = [], R2 = [];
    const n = 10;
    for (let i = 0; i <= n; i++) {
      const u = i / n, y = lerp(y0, y1, u);
      const d = (y - lipY) / Math.max(1, impact - lipY);
      const ww = lerp(w0, w1, Math.sqrt(clamp(d, 0, 1))) * (1 + 0.07 * Math.sin(time * 40 + i * 1.7)) * (tail > 0 ? 0.85 : 1);
      const x = x0 + an.dir * G.w * 0.05 * Math.sqrt(clamp(d, 0, 1)) * (1 - d) + Math.sin(time * 25 + i) * 0.4;
      L2.push([x - ww / 2, y]); R2.push([x + ww / 2, y]);
    }
    ctx.beginPath();
    L2.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (let i = R2.length - 1; i >= 0; i--) ctx.lineTo(R2[i][0], R2[i][1]);
    ctx.closePath();
    const gr = ctx.createLinearGradient(x0 - w0 / 2, 0, x0 + w0 / 2, 0);
    gr.addColorStop(0, p.dark); gr.addColorStop(0.35, p.light); gr.addColorStop(0.6, p.base); gr.addColorStop(1, p.dark);
    ctx.fillStyle = gr; ctx.fill();
    // a lip blob where it leaves the glass and a ripple where it lands
    if (!tail) { ctx.fillStyle = p.base; ctx.beginPath(); ctx.arc(x0, lipY + w0 * 0.15, w0 * 0.55, 0, 7); ctx.fill(); }
    if (y1 >= impact - 1) {
      ctx.save();
      ctx.strokeStyle = p.light; ctx.globalAlpha = 0.7; ctx.lineWidth = Math.max(1, G.w * 0.04);
      const rr = G.w * (0.18 + 0.06 * Math.sin(time * 30));
      ctx.beginPath(); ctx.ellipse(x0, impact + 1, rr, rr * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  function drawShelves() {
    const { w } = G;
    for (const row of rowsInfo) {
      const y = row.y + G.H + w * 0.22;
      const gr = ctx.createLinearGradient(0, y - w * 0.1, 0, y + w * 0.3);
      gr.addColorStop(0, dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.95)');
      gr.addColorStop(1, dark ? 'rgba(255,255,255,0.03)' : 'rgba(20,30,60,0.08)');
      ctx.fillStyle = gr;
      rrect(row.x0, y - w * 0.08, row.x1 - row.x0, w * 0.26, w * 0.13); ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(20,30,60,0.08)'; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  function drawShadow(t) {
    const y = t.ry + G.H + G.w * 0.12;
    const lift = clamp((t.ry - t.y) / (G.w * 2), 0, 1);
    ctx.fillStyle = dark ? `rgba(0,0,0,${0.45 - lift * 0.3})` : `rgba(20,30,60,${0.16 - lift * 0.1})`;
    ctx.beginPath(); ctx.ellipse(t.x, y, G.r * (1.15 - lift * 0.3), G.w * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawHint() {
    if (!hint) return;
    hint.t += 1 / 60;
    const A = tubes[hint.a], B = tubes[hint.b];
    const col = accent();
    const bob = Math.sin(time * 6) * G.w * 0.12;
    // arrow over the tube to pick
    const ax = A.x, ay = A.y - G.w * 0.75 + bob;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(ax, ay + G.w * 0.32); ctx.lineTo(ax - G.w * 0.3, ay); ctx.lineTo(ax - G.w * 0.11, ay); ctx.lineTo(ax - G.w * 0.11, ay - G.w * 0.32);
    ctx.lineTo(ax + G.w * 0.11, ay - G.w * 0.32); ctx.lineTo(ax + G.w * 0.11, ay); ctx.lineTo(ax + G.w * 0.3, ay); ctx.closePath(); ctx.fill();
    // a ring on where it goes
    ctx.save();
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -time * 30;
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 6);
    ctx.beginPath(); ctx.ellipse(B.x, B.y + G.H / 2, G.w * 0.95, G.H / 2 + G.w * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = clamp(p.life / p.max, 0, 1);
      if (p.kind === 'drop') {
        ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, 7); ctx.fill();
      } else if (p.kind === 'spark') {
        p.vx *= 0.92; p.vy *= 0.92;
        ctx.globalAlpha = a; ctx.fillStyle = p.col;
        const s = p.sz * (0.4 + a);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) { const ang = (k * Math.PI) / 4 + time * 3, rr = k % 2 ? s * 0.35 : s; ctx.lineTo(p.x + Math.cos(ang) * rr, p.y + Math.sin(ang) * rr); }
        ctx.closePath(); ctx.fill();
      } else {
        p.vx *= 0.99; p.rot += p.vr * dt;
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.save(); ctx.translate(p.x + Math.sin(time * 3 + p.rot) * 6, p.y); ctx.rotate(p.rot);
        ctx.scale(1, Math.abs(Math.cos(p.rot * 1.7)) + 0.15);
        ctx.fillStyle = p.col; ctx.fillRect(-p.sz / 2, -p.sz / 3, p.sz, p.sz * 0.66);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ======================= frame =======================
  let lastT = performance.now();
  const accentCache = { v: '#2563eb', t: 0 };
  function frame(now, noLoop) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; time += dt;
    if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) hideBanner(); }
    if (time - accentCache.t > 1) { accentCache.v = accent(); accentCache.t = time; }

    // physics of resting tubes: springs toward their place, lifted when picked
    tubes.forEach((t, i) => {
      if (t.busy && anims.some((a) => a.a === i)) return;
      if (t.delay > 0) { t.delay -= dt; return; }
      let tx = t.rx, ty = t.ry;
      if (i === sel) ty -= G.w * 0.55;
      if (t.hop > -10 && t.hop < 0.6 && phase === 'won') {
        t.hop += dt;
        if (t.hop > 0) ty -= G.w * 0.9 * Math.sin(Math.PI * clamp(t.hop / 0.45, 0, 1));
      }
      const k = 380, c = 22;
      const wasAbove = t.y < ty - 1;
      t.vx += ((tx - t.x) * k - t.vx * c) * dt; t.vy += ((ty - t.y) * k - t.vy * c) * dt;
      t.x += t.vx * dt; t.y += t.vy * dt;
      if (wasAbove && t.y >= ty - 1 && t.vy > 300) { t.wob = Math.max(t.wob, 0.9); SFX.land(i); }
      if (t.shake > 0) t.shake = Math.max(0, t.shake - dt);
    });
    tubes.forEach((t) => {
      t.wob *= Math.exp(-dt * 3.2); t.wph += dt * (8 + t.wob * 6);
      for (let k = t.bubbles.length - 1; k >= 0; k--) { const b = t.bubbles[k]; b.oy += b.vy * dt; if (t.y + b.oy < t.surfY - 2 || b.oy < 0) t.bubbles.splice(k, 1); }
      for (const g of t.segs) if (g.rev !== undefined) { g.rev += dt; g.hid = Math.max(0, 1 - g.rev / 0.45); if (g.rev > 0.45) { delete g.rev; g.hid = 0; } }
      if (t.cork) {
        t.cork.t += dt;
        if (!t.cork.landed && t.cork.t > 0.2) {
          t.cork.landed = true; SFX.cork();
          sparkle(t.x, t.y - G.w * 0.2, '#ffd76a', 12);
          sparkle(t.x, t.y + G.H * 0.4, COLORS[model.t[t.i][0]] || '#fff', 8);
          t.glow = 1; dotsSync();
        }
      }
      t.glow = Math.max(0, t.glow - dt * 1.4);
    });
    [...anims].forEach((an) => stepAnim(an, dt));

    // draw
    world();
    ctx.clearRect(0, 0, W, Hc);
    if (!G) { if (!noLoop) requestAnimationFrame(frame); return; }
    drawShelves();
    const sources = new Set(anims.map((a) => a.a));
    tubes.forEach((t) => { if (!sources.has(t.i)) drawShadow(t); });
    tubes.forEach((t, i) => {
      if (sources.has(i)) return;
      const sx = t.shake > 0 ? Math.sin(t.shake * 55) * G.w * 0.09 * (t.shake / 0.4) : 0;
      let glow = 0, glowCol = accentCache.v;
      if (i === sel) glow = 1;
      if (t.glow > 0) { glow = Math.max(glow, t.glow); glowCol = COLORS[model.t[i][0]] || glowCol; }
      drawTube(t, [t.x + sx, t.y], 0, 0, 0, { glow, glowCol });
    });
    anims.forEach((an) => drawStream(an));
    anims.forEach((an) => {
      const S = tubes[an.a];
      drawTube(S, an.pv, an.th, an.dir * G.r, 0, {});
    });
    drawHint();
    drawParts(dt);
    if (!noLoop) requestAnimationFrame(frame);
  }

  // ======================= input =======================
  function hitTube(px, py) {
    let best = -1, bd = Infinity;
    tubes.forEach((t, i) => {
      const half = Math.max(G.w * 0.9, (t.sx || G.w * 2) / 2);
      if (px < t.rx - half || px > t.rx + half) return;
      if (py < t.ry - G.w * 1.3 || py > t.ry + G.H + G.w * 0.5) return;
      const d = Math.abs(px - t.rx);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }
  cv.addEventListener('pointerdown', (e) => {
    if (!G) return;
    const r = cv.getBoundingClientRect();
    const i = hitTube(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * Hc);
    if (i >= 0) tap(i);
    else if (sel >= 0) { sel = -1; SFX.drop(); }
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (!$('levelSheet').hidden || !$('endSheet').hidden) { if (e.key === 'Escape') { $('levelSheet').hidden = true; } return; }
    if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || e.key === 'u') { undo(); e.preventDefault(); }
    else if (e.key === 'r') loadLevel(li, { again: true });
    else if (e.key === 'h') askHint();
    else if (/^[1-9]$/.test(e.key) && +e.key <= tubes.length) tap(+e.key - 1);
    else if (e.key === '0' && tubes.length >= 10) tap(9);
    else if (e.key === 'Escape' && sel >= 0) { sel = -1; SFX.drop(); }
  });

  // ======================= buttons & sheets =======================
  const syncSound = () => {
    $('bSound').setAttribute('aria-pressed', String(prog.sound));
    $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
  };
  $('bSound').onclick = () => {
    prog.sound = !prog.sound; save(); syncSound();
    try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
    if (prog.sound) SFX.lift();
  };
  $('bUndo').onclick = undo;
  $('bRetry').onclick = () => { if (phase === 'won') return; SFX.undo(); loadLevel(li, { again: true }); };
  $('bHint').onclick = askHint;
  $('bTube').onclick = addTube;
  $('bAgain').onclick = () => loadLevel(li, { again: true });
  $('bNext').onclick = () => loadLevel(li + 1 >= TOTAL ? 0 : li + 1);

  function openLevels() {
    const grid = $('levelGrid'); grid.innerHTML = '';
    const all = devAll();
    let total = 0;
    for (let n = 1; n <= TOTAL; n++) {
      const b = document.createElement('button');
      b.type = 'button';
      const st = prog.stars[n] || 0; total += st;
      const locked = !all && n > prog.unlocked;
      b.disabled = locked;
      if (n === li + 1) b.classList.add('cur');
      b.innerHTML = locked
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
        : `${n}<small>${'<b>★</b>'.repeat(st)}${'★'.repeat(3 - st)}</small>`;
      b.setAttribute('aria-label', locked ? `Level ${n}, locked` : `Level ${n}, ${st} stars`);
      b.onclick = () => { $('levelSheet').hidden = true; loadLevel(n - 1); };
      grid.append(b);
    }
    $('totalStars').textContent = `${total} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => { if (e.target.id === 'levelSheet') $('levelSheet').hidden = true; });

  GS.onResize(() => { if (L) layout(true); });

  // ======================= start =======================
  syncSound();
  let start = clamp((prog.last || 1) - 1, 0, TOTAL - 1);
  if (!devAll() && start + 1 > prog.unlocked) start = prog.unlocked - 1;
  loadLevel(start);
  requestAnimationFrame(frame);

  // for tests
  window.__ws = { advance(sec) { for (let k = 0; k < sec * 60; k++) frame(lastT + 1000 / 60, true); }, get model() { return model; }, tap, undo, loadLevel, get anims() { return anims; }, get tubes() { return tubes; }, get phase() { return phase; } };
})();
