{
  const E = window.TumbleEngine, LV = window.TUMBLE_LEVELS, T = window.THREE;
  const $ = (id) => document.getElementById(id);
  if (!T) $('loading').textContent = 'The 3D engine could not load. Check your connection and reload.';
  else start();

  function start() {
    $('loading').remove();
    const TOTAL = LV.length, KEY = 'tumble-brick-v1';
    // developer mode (set on /developer) opens every level in this browser
    const devUnlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
    let prog = { unlocked: 1, stars: {}, last: 0, seen: {} };
    try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
    let soundOn = prog.sound !== false;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- sound ----------
    let ac = null;
    const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
    function tone(f, dur, type = 'sine', vol = 0.1, delay = 0, slide = 0) {
      if (!soundOn) return;
      try {
        const a = ctx(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
      } catch (e) {}
    }
    function noise(dur, freq, vol = 0.2, delay = 0) {
      if (!soundOn) return;
      try {
        const a = ctx(), t = a.currentTime + delay, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
        s.connect(f).connect(g).connect(a.destination); s.start(t);
      } catch (e) {}
    }
    const sfx = {
      roll: () => { noise(0.12, 500, 0.35); tone(95, 0.12, 'sine', 0.12); },
      bump: () => tone(160, 0.1, 'square', 0.04, 0, 0.6),
      sw: () => { tone(900, 0.05, 'square', 0.05); tone(1300, 0.08, 'triangle', 0.06, 0.05); },
      crumble: () => noise(0.35, 1400, 0.18),
      tele: () => { tone(300, 0.35, 'sine', 0.08, 0, 4); tone(1200, 0.3, 'triangle', 0.04, 0.1, 0.5); },
      fall: () => tone(420, 0.6, 'triangle', 0.1, 0, 0.3),
      lava: () => { noise(0.5, 900, 0.3); tone(120, 0.4, 'sawtooth', 0.05, 0, 0.5); },
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.4, 'triangle', 0.09, 0.12 + i * 0.08); tone(f / 2, 0.45, 'sine', 0.05, 0.12 + i * 0.08); }),
    };

    // ---------- three.js scene ----------
    const canvas = $('view');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 200);
    scene.add(new T.HemisphereLight(0xfff2e2, 0x9a7468, 0.6));
    const sun = new T.DirectionalLight(0xffffff, 0.7);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.002;
    scene.add(sun, sun.target);
    scene.add(new T.AmbientLight(0xffffff, 0.08));

    // ---------- textures ----------
    function tex(draw, w = 128, h = 128) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
    }
    const plate = (fill, edge) => (g, w, h) => {
      g.fillStyle = edge; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, fill[0]); gr.addColorStop(1, fill[1]);
      g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(6, 6, w - 12, h - 12, 12) : g.rect(6, 6, w - 12, h - 12); g.fill();
    };
    const floorTop = tex(plate(['#fffaf0', '#f1e4cc'], '#dcc8a6'));
    const fragTop = tex((g, w, h) => {
      plate(['#ffc98d', '#f2a35c'], '#d98a43')(g, w, h);
      g.strokeStyle = '#a4581e'; g.lineWidth = 3; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(20, 30); g.lineTo(50, 55); g.lineTo(45, 80); g.lineTo(70, 100); g.moveTo(50, 55); g.lineTo(90, 45); g.lineTo(108, 70); g.moveTo(45, 80); g.lineTo(22, 98); g.stroke();
    });
    const lavaTex = tex((g, w, h) => {
      g.fillStyle = '#c4260f'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 8 + Math.random() * 18;
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#ffe27a'); gr.addColorStop(0.5, '#ff7a1a'); gr.addColorStop(1, '#ff7a1a00');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    });
    lavaTex.wrapS = lavaTex.wrapT = T.RepeatWrapping;
    const crumTop = tex((g, w, h) => {
      plate(['#f0dcab', '#dcc08a'], '#bfa06a')(g, w, h);
      g.fillStyle = '#a98a55';
      for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(12 + Math.random() * (w - 24), 12 + Math.random() * (h - 24), 1 + Math.random() * 2.4, 0, 7); g.fill(); }
    });
    const arrowTop = tex((g, w, h) => {
      plate(['#6fd6bd', '#3fb497'], '#2d8f77')(g, w, h);
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(64, 20); g.lineTo(100, 60); g.lineTo(76, 60); g.lineTo(76, 106); g.lineTo(52, 106); g.lineTo(52, 60); g.lineTo(28, 60); g.closePath(); g.fill();
    });
    const softTop = tex((g, w, h) => {
      plate(['#fffaf0', '#f1e4cc'], '#dcc8a6')(g, w, h);
      g.fillStyle = '#3fb497'; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill();
      g.fillStyle = '#a6efdd'; g.beginPath(); g.arc(58, 58, 14, 0, 7); g.fill();
    });
    const heavyTop = tex((g, w, h) => {
      plate(['#fffaf0', '#f1e4cc'], '#dcc8a6')(g, w, h);
      g.fillStyle = '#3b3550'; g.fillRect(28, 28, 72, 72);
      g.strokeStyle = '#ffc94a'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath(); g.moveTo(44, 44); g.lineTo(84, 84); g.moveTo(84, 44); g.lineTo(44, 84); g.stroke();
    });
    const plankTop = tex((g, w, h) => {
      g.fillStyle = '#7a4c2a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = ['#b98252', '#a8743f', '#c08d5c', '#ab7746'][i]; g.fillRect(6, 6 + i * 30, w - 12, 26);
        g.fillStyle = '#5b3a1f'; g.beginPath(); g.arc(16, 19 + i * 30, 3, 0, 7); g.arc(w - 16, 19 + i * 30, 3, 0, 7); g.fill();
      }
    });
    const portalTop = tex((g, w, h) => {
      plate(['#fffaf0', '#f1e4cc'], '#dcc8a6')(g, w, h);
      const gr = g.createRadialGradient(64, 64, 4, 64, 64, 46); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#b78cff'); gr.addColorStop(0.75, '#6a3fd6'); gr.addColorStop(1, '#6a3fd600');
      g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.arc(64, 64, 36, 0, 7); g.stroke();
    });
    const goalTop = tex((g, w, h) => {
      g.fillStyle = '#ffd36b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.fillRect(6, 6, w - 12, h - 12);
      const gr = g.createLinearGradient(0, 14, 0, h - 14); gr.addColorStop(0, '#0f0b1e'); gr.addColorStop(1, '#2b2147');
      g.fillStyle = gr; g.fillRect(14, 14, w - 28, h - 28);
    });
    const brickSq = tex((g, w, h) => {
      g.fillStyle = '#1d3c97'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5e86f0'); gr.addColorStop(1, '#2f5bd3');
      g.fillStyle = gr; g.fillRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#ffffff30'; g.fillRect(14, 14, w - 28, 8);
    });
    const brickLong = tex((g, w, h) => {
      g.fillStyle = '#1d3c97'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5179e8'); gr.addColorStop(1, '#2a52c4');
      g.fillStyle = gr; g.fillRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#1d3c97'; g.fillRect(8, h / 2 - 3, w - 16, 6);
      g.fillStyle = '#ffffff28'; g.fillRect(14, 14, 8, h - 28);
    }, 128, 256);

    const mat = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.75, metalness: 0 }, o));
    const side = (c) => mat({ color: c });
    const TILE = {
      '#': [floorTop, '#d8c3a0'], f: [fragTop, '#c9813f'], c: [crumTop, '#b99a62'], o: [softTop, '#d8c3a0'], x: [heavyTop, '#d8c3a0'],
      b: [plankTop, '#6b4325'], B: [plankTop, '#6b4325'], t: [portalTop, '#d8c3a0'], G: [goalTop, '#d9a93f'],
    };
    const matCache = {};
    function tileMats(ch) {
      if (matCache[ch]) return matCache[ch];
      let top, sideC;
      if (ch === 'L') { top = mat({ map: lavaTex, emissive: 0xff5a1a, emissiveMap: lavaTex, emissiveIntensity: 0.9 }); sideC = '#7d1a0c'; }
      else if (E.ARROW[ch]) {
        const t = arrowTop.clone(); t.needsUpdate = true; t.center.set(0.5, 0.5);
        t.rotation = { '^': 0, '>': -Math.PI / 2, 'v': Math.PI, '<': Math.PI / 2 }[ch];
        top = mat({ map: t }); sideC = '#2d8f77';
      } else {
        const [m, s] = TILE[ch] || TILE['#'];
        top = mat(ch === 't' ? { map: m, emissive: 0x6a3fd6, emissiveIntensity: 0.25 } : ch === 'G' ? { map: m, emissive: 0xffc94a, emissiveIntensity: 0.15 } : { map: m });
        sideC = s;
      }
      const sm = side(sideC);
      return (matCache[ch] = [sm, sm, top, sm, sm, sm]);
    }
    const tileGeo = new T.BoxGeometry(0.96, 0.4, 0.96);
    const brickMats = [brickLong, brickLong, brickSq, brickSq, brickLong, brickLong].map((m) => mat({ map: m, roughness: 0.5 }));
    const brick = new T.Mesh(new T.BoxGeometry(0.98, 1.98, 0.98), brickMats);
    brick.castShadow = true;
    scene.add(brick);
    const goalGlow = new T.PointLight(0xffc94a, 0.9, 3.5);
    scene.add(goalGlow);

    // ---------- particles ----------
    const pGeo = new T.BoxGeometry(0.08, 0.08, 0.08), parts = [];
    function burst(x, y, z, color, n, speed = 2, up = 2, life = 0.8) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(pGeo, new T.MeshBasicMaterial({ color, transparent: true }));
        m.position.set(x, y, z);
        const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random());
        parts.push({ m, v: new T.Vector3(Math.cos(a) * s, up * (0.5 + Math.random()), Math.sin(a) * s), life, t: 0 });
        scene.add(m);
      }
    }

    // ---------- level state ----------
    let M, st, hist, moves, falls, won, busy, queued, tiles = [], L, idx;
    const tweens = [];
    const tween = (dur, update, done) => tweens.push({ t: 0, dur, update, done });

    function place(b) {
      brick.rotation.set(0, 0, 0); brick.scale.set(1, 1, 1);
      if (b.o === 'U') brick.position.set(b.x + 0.5, 1, b.y + 0.5);
      else if (b.o === 'X') { brick.position.set(b.x + 1, 0.5, b.y + 0.5); brick.rotation.z = Math.PI / 2; }
      else { brick.position.set(b.x + 0.5, 0.5, b.y + 1); brick.rotation.x = Math.PI / 2; }
      brick.updateMatrixWorld();
    }

    function load(i) {
      idx = Math.max(0, Math.min(TOTAL - 1, i));
      GS.level(idx + 1);
      L = LV[idx];
      M = E.parse(L.map);
      tiles.forEach((t) => scene.remove(t.mesh));
      tiles = [];
      for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
        const ch = M.g[y][x];
        if (ch === '.' || ch === ' ') continue;
        const mesh = new T.Mesh(tileGeo, tileMats(ch));
        mesh.position.set(x + 0.5, -0.2, y + 0.5);
        mesh.receiveShadow = true; mesh.castShadow = ch !== 'G';
        scene.add(mesh);
        tiles.push({ x, y, ch, mesh, cy: -0.2, ty: -0.2, cs: 1, ts: 1, gone: false, broken: false });
      }
      goalGlow.position.set(M.goal.x + 0.5, 0.4, M.goal.y + 0.5);
      st = E.initial(M); hist = []; moves = 0; falls = 0; won = false; busy = false; queued = null;
      tweens.length = 0;
      place(st.b);
      sync(true);
      prog.last = idx; save();
      GS.head({ eyebrow: `Level ${idx + 1} of ${TOTAL}`, title: L.name, tag: GS.diff(idx, TOTAL) });
      $('par').textContent = L.par;
      $('winSheet').hidden = true;
      hud(); fit(); tip();
      // Drop-in intro
      if (!reduce) {
        tiles.forEach((t) => { t.cy = -6 - Math.random() * 4 - (t.x + t.y) * 0.3; t.mesh.position.y = t.cy; });
        const by = brick.position.y; brick.position.y = by + 8;
        busy = true;
        tween(0.7, (k) => { brick.position.y = by + 8 * Math.pow(1 - k, 3); }, () => { busy = false; sfx.roll(); });
      }
    }

    const TOUCH = matchMedia('(pointer: coarse)').matches;
    if (TOUCH) $('gsTip').textContent = 'Swipe or use the pad to roll the brick. Stand it upright on the goal.';
    const TIPS = {
      0: (TOUCH ? 'Roll with a <b>swipe</b> or the pad.' : 'Roll with the <b>arrow keys</b>, a <b>swipe</b> or the pad.') + ' Drop the brick <b>standing up</b> into the glowing hole.',
      1: 'The hole only takes the brick <b>upright</b>. Plan where you stand up.',
      3: '<b>Orange cracked tiles</b> hold the brick lying down, but break if it stands on them.',
      5: '<b>Lava</b> burns on touch. Keep every face of the brick off it.',
      7: '<b>Round switches</b> flip the plank bridges when any part of the brick lands on them.',
      8: '<b>X switches</b> need full weight: stand the brick upright on them.',
      10: '<b>Sandy tiles</b> crumble away once the brick rolls off them. No way back.',
      12: '<b>Arrow tiles</b> only let you roll onto them in the arrow\'s direction.',
      14: 'Stand upright on a <b>portal</b> to jump to its twin.',
      16: 'Some plank bridges start <b>out</b>, and vanish when a switch flips.',
    };
    let toastT = 0;
    function toast(html, ms = 3800) {
      const el = $('toast'); el.innerHTML = html; el.classList.add('show');
      clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
    }
    // A level's tip goes in the header's tip line, where it never covers the board; other levels show the standing rule.
    function tip() {
      const el = $('gsTip');
      if (el.dataset.base === undefined) el.dataset.base = el.innerHTML;
      el.innerHTML = TIPS[idx] || el.dataset.base;
    }

    // Tile targets from the logical state.
    function sync(instant) {
      for (const t of tiles) {
        const solid = E.solid(M, st, t.x, t.y) && !t.broken;
        const wasGone = t.gone;
        t.gone = !solid;
        if (t.ch === 'c' || t.broken) { t.ty = solid ? -0.2 : -12; t.ts = 1; }
        else if (t.ch === 'b' || t.ch === 'B') { t.ty = solid ? -0.2 : -0.9; t.ts = solid ? 1 : 0.02; }
        else { t.ty = -0.2; t.ts = 1; }
        if (instant || (wasGone && solid)) { t.cy = t.ty; t.cs = t.ts; if (solid) t.mesh.rotation.set(0, 0, 0); }
      }
    }

    function hud(bumpIt) {
      $('moves').textContent = moves; $('falls').textContent = falls;
      if (bumpIt) { const m = $('moves'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
      $('bUndo').disabled = !hist.length || won;
    }

    // ---------- moves ----------
    const DV = { N: new T.Vector3(0, 0, -1), E: new T.Vector3(1, 0, 0), S: new T.Vector3(0, 0, 1), W: new T.Vector3(-1, 0, 0) };
    const UP = new T.Vector3(0, 1, 0);
    function pivotFor(b, d) {
      const cs = E.cells(b);
      const x0 = Math.min(...cs.map((c) => c[0])), x1 = Math.max(...cs.map((c) => c[0])) + 1;
      const z0 = Math.min(...cs.map((c) => c[1])), z1 = Math.max(...cs.map((c) => c[1])) + 1;
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      return { N: new T.Vector3(mx, 0, z0), S: new T.Vector3(mx, 0, z1), E: new T.Vector3(x1, 0, mz), W: new T.Vector3(x0, 0, mz) }[d];
    }
    // Rotate the brick about its leading bottom edge.
    function spin(b, d, angle, dur, done, back) {
      const piv = new T.Object3D(); piv.position.copy(pivotFor(b, d)); scene.add(piv); piv.updateMatrixWorld();
      piv.attach(brick);
      const axis = new T.Vector3().crossVectors(UP, DV[d]);
      tween(dur, (k) => {
        const e = back ? Math.sin(k * Math.PI) : 1 - Math.pow(1 - k, 2.2);
        piv.quaternion.setFromAxisAngle(axis, angle * e);
      }, () => { scene.attach(brick); scene.remove(piv); done(); });
    }

    function tryMove(d) {
      if (won || !$('levelSheet').hidden) return;
      if (busy) { queued = d; return; }
      const r = E.step(M, st, d);
      if (r.res === 'blocked') { busy = true; sfx.bump(); spin(st.b, d, 0.25, 0.22, () => { place(st.b); busy = false; }, true); toast('That arrow tile points the other way.', 1800); return; }
      busy = true;
      const prev = st;
      const landed = E.roll(prev.b, d);
      spin(prev.b, d, Math.PI / 2, reduce ? 0.01 : 0.17, () => {
        place(landed);
        sfx.roll();
        for (const [x, y] of E.cells(landed)) burst(x + 0.5, 0.05, y + 0.5, 0xfff1dc, 3, 0.8, 0.8, 0.45);
        for (const e of r.ev) {
          if (e[0] === 'crumble') { sfx.crumble(); burst(e[1] + 0.5, 0, e[2] + 0.5, 0xd9bd85, 10, 1, 1); }
          if (e[0] === 'switch') sfx.sw();
        }
        if (r.res === 'fall' || r.res === 'lava' || r.res === 'break') return fail(r, prev, d);
        hist.push(prev); st = r.st; moves++;
        sync(); hud(true);
        if (r.ev.some((e) => e[0] === 'switch')) toast('Click. The bridges flipped.', 1400);
        const tp = r.ev.find((e) => e[0] === 'teleport');
        const finish = () => { if (r.res === 'win') return win(); busy = false; if (queued) { const q = queued; queued = null; tryMove(q); } };
        if (tp) {
          sfx.tele();
          burst(tp[1] + 0.5, 1, tp[2] + 0.5, 0xb78cff, 14, 1.5, 1.5);
          tween(0.22, (k) => brick.scale.set(1 - k * 0.9, 1 + k * 0.6, 1 - k * 0.9), () => {
            place(st.b);
            burst(tp[3] + 0.5, 1, tp[4] + 0.5, 0xb78cff, 14, 1.5, 1.5);
            tween(0.25, (k) => brick.scale.set(0.1 + k * 0.9, 1.6 - k * 0.6, 0.1 + k * 0.9), finish);
          });
        } else finish();
      });
    }

    function fail(r, prev, d) {
      GS.fail(r.res);
      queued = null;
      const msg = { fall: 'Off the edge!', lava: 'Too hot! Lava burns.', break: 'Crack! Fragile tiles can\'t take a standing brick.' }[r.res];
      st = r.st; sync();
      if (r.res === 'break') {
        const t = tiles.find((t) => t.x === r.st.b.x && t.y === r.st.b.y); t.broken = true; sync();
        noise(0.3, 2000, 0.2);
      }
      if (r.res === 'lava') {
        sfx.lava();
        brickMats.forEach((m) => { m.emissive.set(0xff3a0a); m.emissiveIntensity = 0; });
        const p = brick.position.clone();
        burst(p.x, 0.3, p.z, 0xff7a1a, 26, 1.2, 3, 1);
        tween(0.75, (k) => { brickMats.forEach((m) => (m.emissiveIntensity = k * 0.9)); brick.position.y = p.y - k * 0.7; }, done);
      } else {
        sfx.fall();
        let v = 0;
        const axis = new T.Vector3().crossVectors(UP, DV[d]);
        tween(0.85, (k) => { v += 0.012; brick.position.y -= v; brick.rotateOnWorldAxis(axis, 0.05); }, done);
      }
      toast(msg + ' Back one step.', 2000);
      function done() {
        brickMats.forEach((m) => { m.emissiveIntensity = 0; });
        tiles.forEach((t) => (t.broken = false));
        st = prev; falls++;
        sync(); place(st.b); hud();
        brick.scale.set(1, 0.01, 1);
        tween(0.25, (k) => brick.scale.set(1, Math.max(0.01, k), 1), () => { brick.scale.set(1, 1, 1); busy = false; });
      }
    }

    function undo() {
      if (won || busy || !hist.length) return;
      st = hist.pop(); moves--;
      sync(); place(st.b); hud(true);
      tone(380, 0.08, 'triangle', 0.07, 0, 0.7);
    }

    function stars() { return moves <= L.par ? 3 : moves <= Math.ceil(L.par * 1.5) ? 2 : 1; }

    function win() {
      won = true; hud();
      sfx.win();
      const p = brick.position.clone();
      tween(0.7, (k) => { brick.position.y = p.y - k * k * 2.4; brick.rotation.y = k * 1.2; }, () => {
        burst(M.goal.x + 0.5, 0.2, M.goal.y + 0.5, 0xffc94a, 40, 2.5, 4, 1.3);
        burst(M.goal.x + 0.5, 0.2, M.goal.y + 0.5, 0x5e86f0, 24, 2, 3.5, 1.2);
      });
      const s = stars();
      prog.stars[idx] = Math.max(prog.stars[idx] || 0, s);
      GS.win(s, { moves });
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, idx + 2));
      save();
      setTimeout(() => {
        const last = idx === TOTAL - 1;
        $('winTitle').textContent = last ? 'You beat every level!' : `Level ${idx + 1} cleared`;
        $('winStars').innerHTML = [0, 1, 2].map((k) => `<svg viewBox="0 0 24 24" class="${k < s ? 'got' : ''}" style="animation-delay:${k * 0.15}s"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`).join('');
        $('winNote').textContent = `${moves} moves (par ${L.par}), ${falls} fall${falls === 1 ? '' : 's'}.` + (s < 3 ? ` Finish in ${L.par} moves for three stars.` : ' Perfect route!');
        $('bNext').textContent = last ? 'Back to level 1' : 'Next level';
        $('winSheet').hidden = false;
        $('bNext').focus();
      }, 1300);
    }

    // ---------- camera ----------
    const CAMDIR = new T.Vector3(0.42, 1.35, 1).normalize();
    // The same view turned a quarter round, still facing the sun. On a tall phone screen a wide level is shown this
    // way when it comes out clearly bigger, so its long side runs up the screen. Swipes and the pad follow the camera.
    const CAMDIR_TALL = new T.Vector3(-1, 1.35, 0.42).normalize();
    function fit() {
      if (!M) return;
      const st = GS.stage(), W = Math.max(1, st.w), H = Math.max(1, st.h);
      renderer.setSize(W, H, false);
      const cx = M.w / 2, cz = M.h / 2;
      const top = 4, bot = 4;
      const side = 4;
      // place the camera along `dir` and measure the board on screen: returns its bounds and the scale that fits it
      const view = (dir) => {
        cam.position.set(cx, 0, cz).addScaledVector(dir, 40);
        cam.lookAt(cx, 0, cz);
        cam.updateMatrixWorld();
        const inv = cam.matrixWorldInverse;
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const px of [0, M.w]) for (const pz of [0, M.h]) for (const py of [-0.4, 2]) {
          const v = new T.Vector3(px, py, pz).applyMatrix4(inv);
          x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
        return { x0, x1, y0, y1, s: Math.min((W - side * 2) / (x1 - x0), (H - top - bot) / (y1 - y0), 90) };
      };
      let b = view(CAMDIR);
      if (H > W * 1.15) {
        const t = view(CAMDIR_TALL);
        if (t.s > b.s * 1.15) b = t; else view(CAMDIR);
      }
      const { x0, x1, y0, y1, s } = b;
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, sh = (top - bot) / 2 / s;
      cam.left = mx - W / 2 / s; cam.right = mx + W / 2 / s;
      cam.top = my + H / 2 / s + sh; cam.bottom = my - H / 2 / s + sh;
      cam.updateProjectionMatrix();
      const r = Math.max(M.w, M.h);
      sun.position.set(cx - 4, 14, cz + 6); sun.target.position.set(cx, 0, cz);
      Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 50 });
      sun.shadow.camera.updateProjectionMatrix();
      // Point the pad arrows the way each grid direction looks on screen, and put each button in the pad slot
      // (top, right, bottom, left) nearest that way, so the pad still reads right when the camera is turned.
      const ang = {};
      for (const b of $('pad').children) {
        const v = screenDir(b.dataset.d);
        ang[b.dataset.d] = Math.atan2(v.x, -v.y);
        b.querySelector('svg').style.transform = `rotate(${ang[b.dataset.d]}rad)`;
      }
      const SLOTS = ['1 / 2', '2 / 3', '3 / 2', '2 / 1'];
      const off = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      let bestK = 0, bestErr = Infinity;
      for (let k = 0; k < 4; k++) {
        const err = [...'NESW'].reduce((e, d, i) => e + off(ang[d], ((i + k) % 4) * Math.PI / 2), 0);
        if (err < bestErr) { bestErr = err; bestK = k; }
      }
      for (const b of $('pad').children) b.style.gridArea = SLOTS[('NESW'.indexOf(b.dataset.d) + bestK) % 4];
    }
    function screenDir(d) {
      const c = new T.Vector3(M.w / 2, 0, M.h / 2), a = c.clone().project(cam), b = c.clone().add(DV[d]).project(cam);
      const st = GS.stage();
      return { x: b.x - a.x, y: -(b.y - a.y) * (st.h / Math.max(1, st.w)) };
    }
    GS.onResize(fit);

    // ---------- loop ----------
    let last = performance.now(), clock = 0;
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
      for (let i = 0; i < tweens.length; i++) {
        const tw = tweens[i];
        tw.t += dt;
        const k = Math.min(1, tw.t / tw.dur);
        tw.update(k);
        if (k >= 1) { tweens.splice(i--, 1); tw.done && tw.done(); }
      }
      for (const t of tiles) {
        const sp = t.ty < -5 ? 2.2 : 12;
        t.cy += (t.ty - t.cy) * Math.min(1, dt * sp);
        t.cs += (t.ts - t.cs) * Math.min(1, dt * 12);
        t.mesh.position.y = t.cy;
        t.mesh.scale.set(t.cs, 1, t.cs);
        t.mesh.visible = t.cy > -11 && t.cs > 0.03;
        if (t.ty < -5) { t.mesh.rotation.x += dt * 1.4; t.mesh.rotation.z += dt * 0.9; }
      }
      lavaTex.offset.set(Math.sin(clock * 0.4) * 0.1, clock * 0.05);
      goalGlow.intensity = 0.7 + Math.sin(clock * 3) * 0.3;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.t += dt; p.v.y -= 6 * dt;
        p.m.position.addScaledVector(p.v, dt);
        p.m.material.opacity = Math.max(0, 1 - p.t / p.life);
        if (p.t >= p.life) { scene.remove(p.m); p.m.material.dispose(); parts.splice(i--, 1); }
      }
      renderer.render(scene, cam);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // ---------- level picker ----------
    function openLevels() {
      $('levelGrid').innerHTML = LV.map((l, i) => {
        const s = prog.stars[i] || 0, open = i < prog.unlocked || devUnlockAll();
        return `<button type="button" class="lv${i === idx ? ' cur' : ''}" data-l="${i}" ${open ? '' : 'disabled'} title="${l.name}" aria-label="Level ${i + 1}, ${l.name}${open ? `, ${s} stars` : ', locked'}">${i + 1}<small>${open ? '<b>' + '★'.repeat(s) + '</b>' + '★'.repeat(3 - s) : 'locked'}</small></button>`;
      }).join('');
      const got = Object.values(prog.stars).reduce((a, b) => a + b, 0);
      $('totalStars').textContent = `${got} of ${TOTAL * 3} stars. Clear a level to unlock the next.`;
      $('levelSheet').hidden = false;
      $('levelGrid').querySelector('.cur')?.focus();
    }

    // ---------- input ----------
    const KEYS = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E', w: 'N', s: 'S', a: 'W', d: 'E', W: 'N', S: 'S', A: 'W', D: 'E' };
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { $('levelSheet').hidden = true; return; }
      if (!$('levelSheet').hidden || !$('winSheet').hidden) return;
      if (KEYS[e.key]) { e.preventDefault(); tryMove(KEYS[e.key]); }
      else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') { e.preventDefault(); undo(); }
      else if (e.key === 'r' || e.key === 'R') load(idx);
    });
    let sw = null;
    canvas.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!sw) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
      if (Math.hypot(dx, dy) < 24) return;
      let best = null, bd = -2;
      for (const d of 'NESW') {
        const v = screenDir(d), n = Math.hypot(v.x, v.y);
        const dot = (v.x * dx + v.y * dy) / (n * Math.hypot(dx, dy));
        if (dot > bd) { bd = dot; best = d; }
      }
      tryMove(best);
    });
    $('pad').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) tryMove(b.dataset.d); });
    $('bUndo').onclick = undo;
    $('bReset').onclick = () => load(idx);
    $('bLevels').onclick = openLevels;
    $('bClose').onclick = () => { $('levelSheet').hidden = true; };
    $('levelSheet').addEventListener('click', (e) => {
      if (e.target === $('levelSheet')) { $('levelSheet').hidden = true; return; }
      const b = e.target.closest('.lv');
      if (b && !b.disabled) { $('levelSheet').hidden = true; load(+b.dataset.l); }
    });
    $('bReplay').onclick = () => load(idx);
    $('bNext').onclick = () => load(idx === TOTAL - 1 ? 0 : idx + 1);
    const setSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
    $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); setSound(); };
    setSound();
    window.__tumble = { load, tryMove, get state() { return { st, moves, won, busy, idx }; } };
    load(Math.min(prog.last || 0, prog.unlocked - 1));
  }
}
