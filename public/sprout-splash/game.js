/* Sprout Splash: dig tunnels so the water reaches the thirsty sprout. */
{
  const E = window.SproutEngine;
  const LEVELS = window.SPROUT_LEVELS;
  const { W, H, K } = E;
  const $ = (id) => document.getElementById(id);
  const KEY = 'sprout-splash-v1';
  const TOTAL = LEVELS.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let prog = { unlocked: 1, stars: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null, noiseBuf = null;
  function audio() {
    if (!soundOn) return null;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, slide = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, freq, vol, q = 1) {
    const a = audio(); if (!a) return;
    const t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random() * 0.3); s.stop(t + dur);
  }
  let lastDig = 0, lastDrink = 0, lastHiss = 0;
  const sfx = {
    dig: () => { const n = performance.now(); if (n - lastDig < 70) return; lastDig = n; noise(0.07, 500 + Math.random() * 300, 0.12, 0.8); },
    drink: () => { const n = performance.now(); if (n - lastDrink < 90) return; lastDrink = n; tone(700 + Math.random() * 500, 0.08, 'sine', 0.05, 0, 1.6); },
    star: () => { [988, 1319, 1568].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, i * 0.07)); },
    gate: (open) => { tone(open ? 300 : 220, 0.12, 'square', 0.04, 0, open ? 1.5 : 0.7); noise(0.08, 2500, 0.06, 2); },
    hiss: () => { const n = performance.now(); if (n - lastHiss < 160) return; lastHiss = n; noise(0.35, 4000, 0.08, 0.5); },
    win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.45, 'triangle', 0.08, i * 0.09)); },
    lose: () => { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.08, i * 0.14)); },
    tap: () => tone(880, 0.05, 'sine', 0.04),
  };

  // ---------- textures ----------
  const S = 4; // texture pixels per simulation cell
  const TW = W * S, TH = H * S;
  const mk = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
  const terC = mk(), fluC = mk();
  const terX = terC.getContext('2d'), fluX = fluC.getContext('2d');
  const terImg = terX.createImageData(TW, TH), fluImg = fluX.createImageData(TW, TH);
  const ter32 = new Uint32Array(terImg.data.buffer), flu32 = new Uint32Array(fluImg.data.buffer);
  const rgba = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const mix = (c1, c2, t) => [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];

  // streaky value noise for the dirt, soft blotches for the rest
  function valueNoise(cw, ch, seed) {
    const r = E.rng(seed), gw = Math.ceil(TW / cw) + 2, gh = Math.ceil(TH / ch) + 2;
    const g = new Float32Array(gw * gh).map(() => r());
    const out = new Float32Array(TW * TH);
    for (let y = 0; y < TH; y++) {
      const fy = y / ch, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < TW; x++) {
        const fx = x / cw, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
        const a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1];
        out[y * TW + x] = a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy;
      }
    }
    return out;
  }
  const nStreak = valueNoise(46, 9, 3), nBlot = valueNoise(14, 14, 9), nFine = valueNoise(4, 4, 21);

  // blurred per-material fields at cell resolution
  const N = W * H;
  const fD = new Float32Array(N), fR = new Float32Array(N), fM = new Float32Array(N), fS = new Float32Array(N);
  const fW = new Float32Array(N), fP = new Float32Array(N), fL = new Float32Array(N);
  const KER = [1, 2, 1, 2, 4, 2, 1, 2, 1].map((v) => v / 16);

  function blurTerrain(x0, y0, x1, y1) {
    const t = world.ter;
    for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
      let d = 0, r = 0, m = 0, s = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++, k++) {
        const xx = x + dx, yy = y + dy;
        const v = xx < 0 || yy < 0 || xx >= W || yy >= H ? 2 : t[yy * W + xx];
        const kw = KER[k];
        if (v === 1) d += kw; else if (v === 2 || v === 4) r += kw; else if (v === 3) m += kw; else if (v === 5) s += kw;
      }
      const i = y * W + x;
      fD[i] = d; fR[i] = r; fM[i] = m; fS[i] = s;
    }
  }

  const C = {
    tunnel: [30, 86, 106], tunnelDeep: [18, 58, 76],
    dirt: [201, 112, 60], dirtHi: [222, 140, 84], dirtLo: [178, 92, 48], dirtEdge: [96, 46, 22],
    rock: [246, 234, 208], rockShade: [228, 212, 180], rockEdge: [44, 34, 28], rockRim: [255, 255, 255],
    moss: [88, 168, 58], mossHi: [146, 206, 88], mossEdge: [38, 92, 30],
    stone: [112, 106, 122], stoneHi: [142, 136, 152], stoneEdge: [40, 36, 46],
  };
  const bil = (f, i00, tx, ty) => {
    const a = f[i00], b = f[i00 + 1], c = f[i00 + W], d = f[i00 + W + 1];
    return a + (b - a) * tx + (c - a + (a - b - c + d) * tx) * ty;
  };

  function paintTerrain(x0, y0, x1, y1) {
    const px0 = Math.max(0, x0 * S), py0 = Math.max(0, y0 * S), px1 = Math.min(TW - 1, (x1 + 1) * S - 1), py1 = Math.min(TH - 1, (y1 + 1) * S - 1);
    for (let py = py0; py <= py1; py++) {
      let fy = (py + 0.5) / S - 0.5; if (fy < 0) fy = 0; if (fy > H - 1.001) fy = H - 1.001;
      const cy = fy | 0, ty = fy - cy;
      for (let px = px0; px <= px1; px++) {
        let fx = (px + 0.5) / S - 0.5; if (fx < 0) fx = 0; if (fx > W - 1.001) fx = W - 1.001;
        const cx = fx | 0, tx = fx - cx, i00 = cy * W + cx, p = py * TW + px;
        const d = bil(fD, i00, tx, ty), r = bil(fR, i00, tx, ty), m = bil(fM, i00, tx, ty), s = bil(fS, i00, tx, ty);
        let best = d, kind = 1;
        if (r > best) { best = r; kind = 2; }
        if (m > best) { best = m; kind = 3; }
        if (s > best) { best = s; kind = 5; }
        let col;
        if (best < 0.5) {
          const shade = Math.min(1, (best / 0.5) ** 2);
          col = mix(mix(C.tunnel, C.tunnelDeep, py / TH * 0.6), C.tunnelDeep, shade * 0.85);
          const n = nBlot[p] * 10 - 5;
          col = [col[0] + n, col[1] + n, col[2] + n];
        } else if (kind === 1) {
          if (best < 0.56) col = C.dirtEdge;
          else {
            const st = nStreak[p], bl = nBlot[p];
            col = st > 0.72 ? mix(C.dirt, C.dirtHi, Math.min(1, (st - 0.72) * 8)) : bl < 0.22 ? mix(C.dirt, C.dirtLo, Math.min(1, (0.22 - bl) * 8)) : C.dirt;
            const n = (nFine[p] - 0.5) * 10;
            col = [col[0] + n, col[1] + n * 0.7, col[2] + n * 0.5];
          }
        } else if (kind === 2) {
          col = best < 0.555 ? C.rockEdge : best < 0.64 ? C.rockRim : mix(C.rock, C.rockShade, Math.min(1, (best - 0.64) * 2.5) * nBlot[p]);
        } else if (kind === 3) {
          col = best < 0.56 ? C.mossEdge : nFine[p] > 0.68 ? C.mossHi : mix(C.moss, C.mossHi, nBlot[p] * 0.4);
        } else {
          col = best < 0.56 ? C.stoneEdge : nFine[p] > 0.7 ? C.stoneHi : C.stone;
        }
        ter32[p] = rgba(col[0] | 0, col[1] | 0, col[2] | 0);
      }
    }
    terX.putImageData(terImg, 0, 0, px0, py0, px1 - px0 + 1, py1 - py0 + 1);
  }

  let fluBox = null;
  const time0 = performance.now();
  function paintFluids() {
    const f = world.flu;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    // clear what was drawn last frame
    if (fluBox) for (let py = fluBox[1]; py <= fluBox[3]; py++) flu32.fill(0, py * TW + fluBox[0], py * TW + fluBox[2] + 1);
    const prev = fluBox;
    if (x1 < 0) {
      fluBox = null;
      if (prev) fluX.putImageData(fluImg, 0, 0, prev[0], prev[1], prev[2] - prev[0] + 1, prev[3] - prev[1] + 1);
      return;
    }
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let a = 0, b = 0, c = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++, k++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const v = f[yy * W + xx];
        if (v === 1) a += KER[k]; else if (v === 2) b += KER[k]; else if (v === 3) c += KER[k];
      }
      const i = y * W + x;
      fW[i] = a; fP[i] = b; fL[i] = c;
    }
    const t = (performance.now() - time0) / 1000;
    const px0 = x0 * S, py0 = y0 * S, px1 = Math.min(TW - 1, (x1 + 1) * S - 1), py1 = Math.min(TH - 1, (y1 + 1) * S - 1);
    for (let py = py0; py <= py1; py++) {
      let fy = (py + 0.5) / S - 0.5; if (fy < y0) fy = y0; if (fy > Math.min(y1, H - 2) + 0.999) fy = Math.min(y1, H - 2) + 0.999;
      const cy = fy | 0, ty = fy - cy;
      for (let px = px0; px <= px1; px++) {
        let fx = (px + 0.5) / S - 0.5; if (fx < x0) fx = x0; if (fx > Math.min(x1, W - 2) + 0.999) fx = Math.min(x1, W - 2) + 0.999;
        const cx = fx | 0, tx = fx - cx, i00 = cy * W + cx;
        if (!(fW[i00] || fW[i00 + 1] || fW[i00 + W] || fW[i00 + W + 1] || fP[i00] || fP[i00 + 1] || fP[i00 + W] || fP[i00 + W + 1] || fL[i00] || fL[i00 + 1] || fL[i00 + W] || fL[i00 + W + 1])) continue;
        const a = bil(fW, i00, tx, ty), b = bil(fP, i00, tx, ty), c = bil(fL, i00, tx, ty);
        let best = a, kind = 1;
        if (b > best) { best = b; kind = 2; }
        if (c > best) { best = c; kind = 3; }
        if (best < 0.3) continue;
        const p = py * TW + px, rim = best < 0.4;
        let col;
        if (kind === 1) col = rim ? [170, 222, 255] : nBlot[p] > 0.7 ? [88, 176, 255] : [56, 150, 245];
        else if (kind === 2) col = rim ? [214, 160, 255] : nBlot[p] > 0.65 ? [168, 96, 236] : [140, 66, 214];
        else {
          const fl = 0.5 + 0.5 * Math.sin(t * 3 + nBlot[p] * 9);
          col = rim ? [255, 222, 110] : mix([255, 92, 24], [255, 160, 40], fl * nStreak[p]);
        }
        flu32[p] = rgba(col[0] | 0, col[1] | 0, col[2] | 0);
      }
    }
    fluBox = [px0, py0, px1, py1];
    const ux0 = prev ? Math.min(prev[0], px0) : px0, uy0 = prev ? Math.min(prev[1], py0) : py0;
    const ux1 = prev ? Math.max(prev[2], px1) : px1, uy1 = prev ? Math.max(prev[3], py1) : py1;
    fluX.putImageData(fluImg, 0, 0, ux0, uy0, ux1 - ux0 + 1, uy1 - uy0 + 1);
  }

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let world = null, level = null, levelIdx = 0, ended = false, endAt = 0, endKind = '';
  let particles = [], gateAnim = [], starPop = [], acc = 0, last = performance.now(), dpr = 1, scale = 1;
  let pointer = null, happy = 0, shownFlowers = 0;

  function fit() {
    const st = $('stage').getBoundingClientRect();
    const k = Math.min(st.width / W, st.height / H);
    const cw = Math.floor(W * k), ch = Math.floor(H * k);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    view.style.width = cw + 'px'; view.style.height = ch + 'px';
    view.width = Math.round(cw * dpr); view.height = Math.round(ch * dpr);
    scale = (cw * dpr) / W;
  }
  window.addEventListener('resize', fit);
  GS.onResize(() => { if (level) fit(); });

  const HINTS = {
    1: 'Drag to dig a tunnel from the water down to the thirsty sprout.',
    2: 'Water only flows down and sideways. Dig around the rocks.',
    4: 'Empty caves swallow water. Keep your tunnel away from them.',
    5: 'Two pools! Bring water from both to fill the sprout faster.',
    7: 'Green moss soaks up water and grows. Don\'t dig next to it.',
    11: 'Purple ooze poisons the sprout and turns water toxic. Keep it sealed!',
    15: 'Tap a gate to open it. Tap again to close it.',
    19: 'Lava turns water into stone. It can block your tunnel!',
    23: 'Everything at once. Plan your tunnel before you dig.',
  };

  function load(idx) {
    levelIdx = idx;
    level = LEVELS[idx];
    GS.level(level.id);
    world = E.create(level, (Math.random() * 1e9) >>> 0);
    ended = false; endAt = 0; endKind = '';
    particles = []; starPop = []; happy = 0; shownFlowers = 0;
    gateAnim = world.gates.map(() => 0);
    blurTerrain(0, 0, W - 1, H - 1);
    paintTerrain(0, 0, W - 1, H - 1);
    fluBox = null; flu32.fill(0); fluX.clearRect(0, 0, TW, TH);
    GS.head({ eyebrow: `Level ${level.id} of ${LEVELS.length}`, title: level.name, tag: GS.diff(level.id - 1, LEVELS.length), tip: (HINTS[level.id] || 'Dig through the dirt and guide the water to the sprout.').replace(/<[^>]+>/g, '') });
    prog.last = level.id; save();
    renderFlowers();
    updateMeter();
  }

  const FLOWER = (on) => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}">${[0, 1, 2, 3, 4, 5].map((k) => `<ellipse cx="12" cy="6.2" rx="3.2" ry="4.6" transform="rotate(${k * 60} 12 12)" fill="${on ? '#ffd23f' : '#ead8bf'}" stroke="${on ? '#e8a200' : '#d2bb9b'}" stroke-width="1"/>`).join('')}<circle cx="12" cy="12" r="3.6" fill="${on ? '#ff8a3d' : '#d9c3a3'}"/></svg>`;
  function renderFlowers() {
    const n = world.stars.filter((s) => s.got).length;
    shownFlowers = n;
    $('flowers').innerHTML = [0, 1, 2].map((k) => FLOWER(k < n)).join('');
  }
  function updateMeter() {
    const p = Math.min(100, Math.floor((world.fill / world.need) * 100));
    $('bar').style.width = p + '%';
    $('pct').textContent = p + '%';
  }

  let toastT = 0;
  function toast(msg, ms = 2500) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }

  // ---------- input ----------
  const toSim = (e) => {
    const r = view.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const R = 4.6;
  function digAt(x, y) {
    const n = E.dig(world, x, y, R);
    if (n) {
      sfx.dig();
      if (!reduce && Math.random() < 0.6) particles.push({ x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, life: 0, max: 0.5, kind: 'dirt', r: 0.8 + Math.random() });
    }
  }
  view.addEventListener('pointerdown', (e) => {
    if (ended && endKind) return;
    audio();
    view.setPointerCapture(e.pointerId);
    const [x, y] = toSim(e);
    const g = E.gateAt(world, x, y, 3);
    if (g) {
      g.open = !g.open;
      sfx.gate(g.open);
      pointer = { gate: true, x, y };
      return;
    }
    pointer = { x, y };
    digAt(x, y);
  });
  view.addEventListener('pointermove', (e) => {
    const [x, y] = toSim(e);
    if (!pointer) { hover = [x, y]; return; }
    hover = [x, y];
    if (pointer.gate) return;
    const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy), n = Math.ceil(d / 1.2);
    for (let k = 1; k <= n; k++) digAt(pointer.x + (dx * k) / n, pointer.y + (dy * k) / n);
    pointer.x = x; pointer.y = y;
  });
  const up = () => { pointer = null; };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('pointerleave', () => { hover = null; });
  let hover = null;

  // ---------- drawing ----------
  function drawPot() {
    const t = world.target;
    const cx = (t.x0 + t.x1) / 2, top = t.y1 + 0.5;
    const g = Math.min(1, world.fill / world.need);
    happy += ((ended && endKind === 'won' ? 1 : g) - happy) * 0.08;
    const time = (performance.now() - time0) / 1000;
    ctx.save();
    // sprout
    const sway = Math.sin(time * 1.6) * (0.6 + happy) * 0.6;
    const stemH = 3 + happy * 6;
    const droop = (1 - happy) * 0.9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2f8f3a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx, top + 0.5); ctx.quadraticCurveTo(cx + sway, top - stemH * 0.5, cx + sway * 1.5, top - stemH); ctx.stroke();
    const tipX = cx + sway * 1.5, tipY = top - stemH;
    const leaf = (side) => {
      ctx.save(); ctx.translate(tipX, tipY + 1.2); ctx.rotate(side * (0.9 + droop) );
      const L = 3 + happy * 2.2;
      ctx.fillStyle = '#58c24a'; ctx.strokeStyle = '#2a7a2e'; ctx.lineWidth = 0.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(side * L * 0.15, -L * 0.6, 0, -L); ctx.quadraticCurveTo(-side * L * 0.55, -L * 0.5, 0, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    leaf(-1); leaf(1);
    if (happy > 0.97) {
      ctx.save(); ctx.translate(tipX, tipY - 0.5);
      const b = Math.min(1, (happy - 0.97) * 40);
      for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.ellipse(0, -1.6 * b, 1 * b, 1.6 * b, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 0.9 * b, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // pot
    const pw = 13, bw = 9.5, ph = 8.5, rimH = 2.2;
    ctx.fillStyle = '#d96a3d'; ctx.strokeStyle = '#7a3115'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(cx - pw / 2 + 0.8, top + rimH); ctx.lineTo(cx + pw / 2 - 0.8, top + rimH); ctx.lineTo(cx + bw / 2, top + ph); ctx.lineTo(cx - bw / 2, top + ph); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ea8457';
    ctx.beginPath(); ctx.roundRect(cx - pw / 2, top, pw, rimH, 0.8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a26';
    ctx.beginPath(); ctx.ellipse(cx, top + 0.3, pw / 2 - 1, 0.6, 0, 0, Math.PI * 2); ctx.fill();
    // face
    const fy = top + rimH + 2.6;
    const blink = Math.sin(time * 1.3) > 0.985;
    ctx.fillStyle = '#3a1a0c'; ctx.strokeStyle = '#3a1a0c'; ctx.lineWidth = 0.45;
    for (const s of [-1, 1]) {
      if (blink) { ctx.beginPath(); ctx.moveTo(cx + s * 2 - 0.6, fy); ctx.lineTo(cx + s * 2 + 0.6, fy); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(cx + s * 2, fy, 0.65, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + s * 2 + 0.2, fy - 0.25, 0.22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#3a1a0c'; }
      if (happy < 0.35) { ctx.beginPath(); ctx.moveTo(cx + s * 2 - 0.9 * s, fy - 1.6); ctx.lineTo(cx + s * 2 + 0.7 * s, fy - 1.2); ctx.stroke(); }
    }
    ctx.fillStyle = '#ff9a8a';
    ctx.globalAlpha = 0.25 + happy * 0.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 3.4, fy + 1, 0.9, 0.5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    if (endKind === 'poison') { ctx.moveTo(cx - 1.2, fy + 2.2); ctx.quadraticCurveTo(cx, fy + 1.2, cx + 1.2, fy + 2.2); }
    else { const k = (happy - 0.4) * 2.2; ctx.moveTo(cx - 1.3, fy + 1.4); ctx.quadraticCurveTo(cx, fy + 1.4 + k, cx + 1.3, fy + 1.4); }
    ctx.stroke();
    // percentage tag
    const pct = Math.min(100, Math.floor(g * 100)) + '%';
    ctx.font = `800 5px 'Baloo 2', ui-rounded, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lx = cx + (cx > W / 2 ? -15 : 15), ly = top + 4;
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#fff'; ctx.strokeText(pct, lx, ly);
    ctx.fillStyle = '#3a2418'; ctx.fillText(pct, lx, ly);
    ctx.restore();
  }

  function drawGates(dt) {
    world.gates.forEach((g, k) => {
      gateAnim[k] += ((g.open ? 1 : 0) - gateAnim[k]) * Math.min(1, dt * 12);
      const o = gateAnim[k];
      const w = g.x1 - g.x0, h = g.y1 - g.y0;
      const horiz = w >= h;
      ctx.save();
      // frame slot
      ctx.fillStyle = '#00000030';
      ctx.fillRect(g.x0, g.y0, w, h);
      const drawLeaf = (x, y, lw, lh) => {
        if (lw <= 0.2 || lh <= 0.2) return;
        const gr = ctx.createLinearGradient(x, y, x, y + lh);
        gr.addColorStop(0, '#c9d2dc'); gr.addColorStop(1, '#7d8794');
        ctx.fillStyle = gr; ctx.strokeStyle = '#2d333b'; ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.roundRect(x, y, lw, lh, 0.8); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, lw, lh); ctx.clip();
        ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 1.1;
        for (let s = -lh; s < lw + lh; s += 3) { ctx.beginPath(); ctx.moveTo(x + s, y + lh); ctx.lineTo(x + s + lh, y); ctx.stroke(); }
        ctx.restore();
      };
      if (horiz) {
        const half = (w / 2) * (1 - o);
        drawLeaf(g.x0, g.y0 + 0.4, half, h - 0.8);
        drawLeaf(g.x1 - half, g.y0 + 0.4, half, h - 0.8);
      } else {
        const half = (h / 2) * (1 - o);
        drawLeaf(g.x0 + 0.4, g.y0, w - 0.8, half);
        drawLeaf(g.x0 + 0.4, g.y1 - half, w - 0.8, half);
      }
      // knob to tap
      const kx = (g.x0 + g.x1) / 2, ky = horiz ? g.y0 - 3.2 : (g.y0 + g.y1) / 2;
      const pulse = g.open ? 0 : 0.3 + 0.3 * Math.sin(performance.now() / 260);
      ctx.fillStyle = g.open ? '#36c25a' : '#ff5a4f';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.arc(kx, ky, 2.4 + pulse * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.6; ctx.lineCap = 'round';
      ctx.beginPath();
      if (g.open) { ctx.moveTo(kx - 1, ky); ctx.lineTo(kx - 0.2, ky + 0.8); ctx.lineTo(kx + 1.1, ky - 0.8); }
      else { ctx.moveTo(kx - 0.9, ky); ctx.lineTo(kx + 0.9, ky); }
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawStars(time) {
    for (const s of world.stars) {
      if (s.got) continue;
      const bob = reduce ? 0 : Math.sin(time * 2 + s.x) * 0.5;
      ctx.save(); ctx.translate(s.x, s.y + bob); ctx.rotate(reduce ? 0 : Math.sin(time + s.y) * 0.15);
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 6);
      glow.addColorStop(0, '#fff6b080'); glow.addColorStop(1, '#fff6b000');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#c98500'; ctx.lineWidth = 0.35;
      for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, -2, 1.15, 1.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(0, 0, 1.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    starPop = starPop.filter((p) => (p.t += 1 / 60) < 0.7);
    for (const p of starPop) {
      const k = p.t / 0.7;
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(p.x, p.y - k * 10); ctx.scale(1 + k, 1 + k);
      ctx.fillStyle = '#ffd23f';
      for (let j = 0; j < 6; j++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, -2, 1.15, 1.9, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  }

  function drawParticles(dt) {
    particles = particles.filter((p) => (p.life += dt) < p.max);
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.life / p.max;
      if (p.kind === 'steam') { p.vy -= 8 * dt; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + k * 1.5), 0, Math.PI * 2); ctx.fill(); }
      else if (p.kind === 'dirt') { p.vy += 120 * dt; ctx.fillStyle = `rgba(120,60,30,${1 - k})`; ctx.fillRect(p.x, p.y, p.r, p.r); }
      else if (p.kind === 'spark') { p.vy += 60 * dt; ctx.fillStyle = `rgba(255,214,70,${1 - k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill(); }
      else { p.vy += 90 * dt; ctx.fillStyle = p.kind === 'ooze' ? `rgba(170,90,240,${1 - k})` : `rgba(130,200,255,${1 - k})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  function handleEvents() {
    for (const e of world.events) {
      if (e.type === 'drink') {
        sfx.drink();
        if (!reduce) for (let k = 0; k < 2; k++) particles.push({ x: e.x, y: world.target.y1, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 30, life: 0, max: 0.5, kind: 'drop', r: 0.7 });
      } else if (e.type === 'steam') {
        sfx.hiss();
        if (!reduce) particles.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 8, vy: -14 - Math.random() * 10, life: 0, max: 1, kind: 'steam', r: 1.5 + Math.random() });
      } else if (e.type === 'star') {
        sfx.star();
        starPop.push({ x: e.x, y: e.y, t: 0 });
        for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 10, life: 0, max: 0.7, kind: 'spark', r: 0.9 }); }
        renderFlowers();
      } else if (e.type === 'poison') {
        for (let k = 0; k < 10; k++) particles.push({ x: e.x, y: world.target.y1, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, life: 0, max: 0.7, kind: 'ooze', r: 0.9 });
      }
    }
    world.events.length = 0;
  }

  // ---------- loop ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (world) {
      acc += dt * 70;
      let steps = 0;
      while (acc >= 1 && steps < 4) { E.step(world); acc -= 1; steps++; }
      if (acc > 4) acc = 0;
      handleEvents();
      if (world.dirty) {
        const d = world.dirty; world.dirty = null;
        blurTerrain(d.x0 - 2, d.y0 - 2, d.x1 + 2, d.y1 + 2);
        paintTerrain(d.x0 - 2, d.y0 - 2, d.x1 + 2, d.y1 + 2);
      }
      if (steps) { paintFluids(); updateMeter(); }
      checkEnd(now);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(terC, 0, 0, view.width, view.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawPot();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(fluC, 0, 0, view.width, view.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const time = (now - time0) / 1000;
      drawGates(dt);
      drawStars(time);
      drawParticles(dt);
      if (hover && !ended && !E.gateAt(world, hover[0], hover[1], 3)) {
        ctx.strokeStyle = pointer ? '#ffffffcc' : '#ffffff66'; ctx.lineWidth = 0.5; ctx.setLineDash([1.2, 1.2]);
        ctx.beginPath(); ctx.arc(hover[0], hover[1], R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    requestAnimationFrame(frame);
  }

  function checkEnd(now) {
    if (endKind) return;
    const s = E.status(world);
    if (s === 'play') { endAt = 0; return; }
    if (!endAt) { endAt = now + (s === 'won' ? 1600 : s === 'poison' ? 700 : 1400); ended = s === 'won' || s === 'poison'; if (s === 'won') sfx.win(); return; }
    if (now < endAt) return;
    // let 'dry' recover if the player frees more water in time
    endKind = s; ended = true;
    showEnd(s);
  }

  function starRow(n) { return [0, 1, 2].map((k) => FLOWER(k < n).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.15}s" `)).join(''); }

  function showEnd(kind) {
    const stars = world.stars.filter((s) => s.got).length;
    const won = kind === 'won';
    if (!won) GS.fail(kind);
    if (won) {
      prog.stars[level.id] = Math.max(prog.stars[level.id] || 0, stars);
      GS.win(stars);
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, level.id + 1));
      save();
    } else sfx.lose();
    $('endTitle').textContent = won ? (level.id === TOTAL ? 'The garden is in bloom!' : 'The sprout is happy!') : kind === 'poison' ? 'Oh no, toxic ooze!' : 'Out of water';
    $('endStars').innerHTML = won ? starRow(stars) : '';
    $('endNote').textContent = won
      ? stars === 3 ? 'All three flowers collected. Perfect!' : `${stars} of 3 flowers. Lead the water past every flower for a perfect run.`
      : kind === 'poison' ? 'The ooze reached the pot. Keep it sealed away from your tunnel.' : 'Not enough water is left to fill the pot. Try a shorter tunnel with fewer dead ends.';
    $('bAgain').textContent = won ? 'Replay' : 'Try again';
    $('bNext').textContent = won ? (level.id === TOTAL ? 'All levels' : 'Next level') : 'Levels';
    $('bNext').onclick = () => { closeEnd(); if (won && level.id < TOTAL) load(levelIdx + 1); else openLevels(); };
    drawEndArt(won, kind);
    $('endSheet').hidden = false;
  }
  function closeEnd() { $('endSheet').hidden = true; }

  function drawEndArt(won, kind) {
    const c = $('endArt'), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    x.setTransform(9, 0, 0, 9, 120 - 9 * 0, 0);
    // reuse the in-game pot drawing by faking a world target
    const saveW = world, saveCtx = ctx;
    const fake = { target: { x0: -4, x1: 4, y0: 10, y1: 11 }, fill: won ? 1 : 0, need: 1 };
    world = fake;
    const prevHappy = happy; happy = won ? 1 : 0;
    drawPotOn(x, won, kind);
    world = saveW; happy = prevHappy; void saveCtx;
  }
  function drawPotOn(x, won, kind) {
    // a tiny standalone version of drawPot for the end card
    const cx = 0, top = 11.5;
    x.lineCap = 'round';
    x.strokeStyle = '#2f8f3a'; x.lineWidth = 1.2;
    const stemH = won ? 9 : 3;
    x.beginPath(); x.moveTo(cx, top + 0.5); x.lineTo(cx, top - stemH); x.stroke();
    for (const side of [-1, 1]) {
      x.save(); x.translate(cx, top - stemH + 1.2); x.rotate(side * (won ? 0.9 : 1.8));
      const L = won ? 5.2 : 3;
      x.fillStyle = kind === 'poison' ? '#9b7a4a' : '#58c24a'; x.strokeStyle = '#2a7a2e'; x.lineWidth = 0.4;
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(side * L * 0.15, -L * 0.6, 0, -L); x.quadraticCurveTo(-side * L * 0.55, -L * 0.5, 0, 0); x.fill(); x.stroke();
      x.restore();
    }
    if (won) {
      x.save(); x.translate(cx, top - stemH - 0.5);
      for (let k = 0; k < 6; k++) { x.rotate(Math.PI / 3); x.fillStyle = '#ff7eb6'; x.beginPath(); x.ellipse(0, -1.8, 1.1, 1.8, 0, 0, Math.PI * 2); x.fill(); }
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(0, 0, 1, 0, Math.PI * 2); x.fill(); x.restore();
    }
    const pw = 13, bw = 9.5, ph = 8.5, rimH = 2.2;
    x.fillStyle = '#d96a3d'; x.strokeStyle = '#7a3115'; x.lineWidth = 0.6;
    x.beginPath(); x.moveTo(cx - pw / 2 + 0.8, top + rimH); x.lineTo(cx + pw / 2 - 0.8, top + rimH); x.lineTo(cx + bw / 2, top + ph); x.lineTo(cx - bw / 2, top + ph); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#ea8457'; x.beginPath(); x.roundRect(cx - pw / 2, top, pw, rimH, 0.8); x.fill(); x.stroke();
    const fy = top + rimH + 2.6;
    x.fillStyle = '#3a1a0c'; x.strokeStyle = '#3a1a0c'; x.lineWidth = 0.45;
    for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 2, fy, 0.65, 0, Math.PI * 2); x.fill(); }
    x.beginPath();
    if (won) { x.moveTo(cx - 1.3, fy + 1.4); x.quadraticCurveTo(cx, fy + 2.8, cx + 1.3, fy + 1.4); }
    else { x.moveTo(cx - 1.2, fy + 2.2); x.quadraticCurveTo(cx, fy + 1.2, cx + 1.2, fy + 2.2); }
    x.stroke();
  }

  // ---------- level picker ----------
  function openLevels() {
    const grid = $('levelGrid');
    grid.innerHTML = '';
    let total = 0;
    LEVELS.forEach((l, i) => {
      const s = prog.stars[l.id] || 0;
      total += s;
      const b = document.createElement('button');
      b.className = 'cell' + (level && l.id === level.id ? ' cur' : '');
      b.type = 'button';
      b.disabled = l.id > prog.unlocked && !unlockAll();
      b.innerHTML = `<b>${l.id}</b><span class="s">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span>`;
      b.setAttribute('aria-label', `Level ${l.id}, ${l.name}${b.disabled ? ', locked' : `, ${s} flowers`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; closeEnd(); load(i); };
      grid.appendChild(b);
    });
    $('totalStars').textContent = `${total} of ${TOTAL * 3} flowers collected`;
    $('levelSheet').hidden = false;
  }
  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }

  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('bReset').onclick = () => { sfx.tap(); closeEnd(); load(levelIdx); };
  $('bAgain').onclick = () => { closeEnd(); load(levelIdx); };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); sfx.tap(); };
  syncSound();
  window.addEventListener('keydown', (e) => { if (e.key === 'r' || e.key === 'R') load(levelIdx); });

  fit();
  const startIdx = Math.max(0, Math.min(TOTAL - 1, Math.min(prog.last || 1, prog.unlocked) - 1));
  load(startIdx);
  requestAnimationFrame(frame);
}
