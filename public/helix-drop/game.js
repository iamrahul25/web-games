/* Helix Drop: spin the tower, drop the ball. Rendering (three.js), physics, input, sound, menus and saved progress.
   Levels come from gen.js (a classic script that sets window.HD before this module runs). */
import * as THREE from './three.min.js';

{
  const HD = window.HD;
  const $ = (id) => document.getElementById(id);
  const KEY = 'helix-drop-v1';
  const N = HD.LEVELS, SLICES = HD.SLICES, SA = (Math.PI * 2) / SLICES;

  // tower geometry (world units)
  const R_POLE = 0.95, R_IN = 1.0, R_OUT = 3.05, THICK = 0.38, GAP_Y = 3.4;
  const BALL_R = 0.3, BALL_D = 2.05, BALL_ANG = Math.PI / 2;
  const G = 32, BOUNCE = 11.2, JELLY = 1.32, MAXV = 26;
  const BLADE_DROP = THICK + 0.6; // the blade sweeps just under its floor, above the bounce of the floor below
  const FIRE_AT = 3; // floors fallen in a row before the ball turns into a fireball
  const PULSE = 1.8, GHOST = 2.6;

  const THEMES = [
    { bg: ['#8b7bff', '#2b1d63'], safe: ['#ffd23f', '#ffc21a'], pole: '#f6f2ff', accent: '#ffd23f' },
    { bg: ['#4fe0cf', '#0c4a59'], safe: ['#ffffff', '#e3f7ff'], pole: '#ffe36e', accent: '#ffe36e' },
    { bg: ['#ffb36b', '#a82259'], safe: ['#4b3bd6', '#3e2fc0'], pole: '#fff1e0', accent: '#ffe08a' },
    { bg: ['#9ef0b8', '#1e6b52'], safe: ['#b9a8ff', '#a693ff'], pole: '#ffffff', accent: '#fff3a6' },
    { bg: ['#6cc8ff', '#123b8c'], safe: ['#ffe066', '#ffd43b'], pole: '#e8f6ff', accent: '#ffe066' },
    { bg: ['#d38bff', '#43126b'], safe: ['#7cf0c6', '#5ee6b4'], pole: '#ffffff', accent: '#7cf0c6' },
    { bg: ['#ff7a45', '#3a0d12'], safe: ['#3b3b52', '#30304a'], pole: '#ffd1a6', accent: '#ffb37a' },
    { bg: ['#c9f1ff', '#3d6fb0'], safe: ['#3d5af1', '#2f49d6'], pole: '#ffffff', accent: '#ffffff' },
    { bg: ['#4a4fa8', '#0a0b24'], safe: ['#ff9f43', '#ff8a1f'], pole: '#c9c9ff', accent: '#ffb86b' },
    { bg: ['#ffe7a3', '#8a5a00'], safe: ['#2a2a33', '#1f1f27'], pole: '#fff3c4', accent: '#ffd23f' },
  ];
  const DANGER = '#ff2d55';
  const SKINS = [
    { id: 'cherry', name: 'Cherry', color: '#ff4757', price: 0 },
    { id: 'lime', name: 'Lime', color: '#7bed6f', price: 30 },
    { id: 'sky', name: 'Sky', color: '#3ec1ff', price: 40 },
    { id: 'grape', name: 'Grape', color: '#a66bff', price: 60 },
    { id: 'sunny', name: 'Sunny', color: '#ffd23f', price: 80 },
    { id: 'snow', name: 'Snowball', color: '#ffffff', price: 100 },
    { id: 'coal', name: 'Coal', color: '#33333f', price: 120 },
    { id: 'magma', name: 'Magma', color: '#ff6a00', price: 160, glow: true },
    { id: 'galaxy', name: 'Galaxy', color: '#6a4cff', price: 220, glow: true },
    { id: 'disco', name: 'Disco', color: 'rainbow', price: 300, glow: true },
  ];

  /* ---------- saved progress ---------- */
  let prog = { unlocked: 1, stars: {}, best: {}, gems: 0, skin: 'cherry', owned: ['cherry'], sound: true, vibe: true, endless: 0, seen: [] };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const unlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const isOpen = (n) => n <= prog.unlocked || unlockAll();
  const skin = () => SKINS.find((s) => s.id === prog.skin) || SKINS[0];

  /* ---------- sound ---------- */
  let ac = null, master = null, noiseBuf = null;
  const audio = () => {
    if (!prog.sound) return null;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination); } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const tone = (f, d, type = 'sine', v = 0.15, f2 = 0, delay = 0) => {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
  };
  const noise = (d, v = 0.15, freq = 1500, delay = 0, type = 'lowpass') => {
    const a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 0.8, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + 0.03);
  };
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const note = (i) => 392 * Math.pow(2, SCALE[Math.min(SCALE.length - 1, i)] / 12);
  const sfx = {
    bounce: () => { tone(300, 0.12, 'sine', 0.22, 170); noise(0.04, 0.05, 900); },
    pass: (k) => tone(note(k), 0.12, 'triangle', 0.09),
    smash: () => { noise(0.4, 0.32, 2200); tone(150, 0.35, 'sawtooth', 0.12, 45); },
    crack: () => { noise(0.14, 0.14, 5000, 0, 'highpass'); tone(1900, 0.05, 'square', 0.04); },
    jelly: () => tone(150, 0.32, 'sine', 0.26, 620),
    die: () => { noise(0.45, 0.3, 1400); tone(420, 0.5, 'sawtooth', 0.1, 55); },
    gem: () => { tone(1320, 0.09, 'triangle', 0.1); tone(1760, 0.16, 'triangle', 0.1, 0, 0.06); },
    power: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, 0, i * 0.05)),
    shield: () => { tone(980, 0.3, 'triangle', 0.14, 320); noise(0.2, 0.12, 3000); },
    fire: () => noise(0.5, 0.18, 700, 0, 'bandpass'),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, 0, i * 0.08)),
    click: () => tone(720, 0.05, 'triangle', 0.07),
    buy: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.12, 'triangle', 0.1, 0, i * 0.06)),
  };
  const buzz = (ms) => { if (prog.vibe && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* not allowed */ } };

  /* ---------- three.js setup ---------- */
  const stage = $('stage'), canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6a5a9a, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(4, 10, 8);
  scene.add(sun);
  scene.add(sun.target);
  let camDist = 11;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camDist = Math.max(10.5, Math.min(18, 7.9 / camera.aspect));
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);

  // shared geometry
  const sliceGeo = (() => {
    const seam = 0.012, s = new THREE.Shape();
    s.moveTo(R_OUT * Math.cos(seam), R_OUT * Math.sin(seam));
    s.absarc(0, 0, R_OUT, seam, SA - seam, false);
    s.lineTo(R_IN * Math.cos(SA - seam), R_IN * Math.sin(SA - seam));
    s.absarc(0, 0, R_IN, SA - seam, seam, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: THICK - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2, curveSegments: 10 });
    g.rotateX(Math.PI / 2);
    g.translate(0, -0.04, 0);
    return g;
  })();
  const spikeGeo = new THREE.ConeGeometry(0.2, 0.55, 10); spikeGeo.translate(0, 0.275, 0);
  const ballGeo = new THREE.SphereGeometry(BALL_R, 32, 20);
  const splatGeo = new THREE.CircleGeometry(1, 18); splatGeo.rotateX(-Math.PI / 2);
  const gemGeo = new THREE.OctahedronGeometry(0.26, 0);
  const shieldGeo = new THREE.IcosahedronGeometry(0.3, 1);
  const drillGeo = new THREE.ConeGeometry(0.22, 0.6, 6); drillGeo.rotateX(Math.PI);
  const bladeGeo = new THREE.BoxGeometry(R_OUT - R_IN + 0.2, 0.12, 0.2); bladeGeo.translate((R_OUT + R_IN) / 2, 0, 0);
  const puffGeo = new THREE.SphereGeometry(1, 8, 6);
  const crackTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 3;
    const crack = (x0, y0, a, len, depth) => {
      let px = x0, py = y0;
      x.beginPath(); x.moveTo(px, py);
      for (let i = 0; i < 5; i++) { a += (Math.random() - 0.5) * 0.9; px += Math.cos(a) * len / 5; py += Math.sin(a) * len / 5; x.lineTo(px, py); }
      x.stroke();
      if (depth > 0) crack(px, py, a + 0.8, len * 0.6, depth - 1);
    };
    for (let i = 0; i < 5; i++) crack(64, 64, i * 1.3, 70, 1);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.35, 0.35);
    return t;
  })();

  // theme materials
  let theme = THEMES[0], mats = null;
  function makeMats(t) {
    const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.42, metalness: 0.05 }, o));
    return {
      safe: [std(t.safe[0]), std(t.safe[1])],
      danger: std(DANGER, { emissive: new THREE.Color(DANGER), emissiveIntensity: 0.35, roughness: 0.3 }),
      fragile: std(new THREE.Color(t.safe[0]).lerp(new THREE.Color('#ffffff'), 0.35), { map: crackTex }),
      jelly: std('#3df5c8', { transparent: true, opacity: 0.82, roughness: 0.12, emissive: new THREE.Color('#13b38a'), emissiveIntensity: 0.25 }),
      pulseBase: std(new THREE.Color(t.safe[1]).multiplyScalar(0.82)),
      spike: std('#e9e9f2', { metalness: 0.6, roughness: 0.25, emissive: new THREE.Color(DANGER), emissiveIntensity: 0 }),
      finish: std(t.accent, { emissive: new THREE.Color(t.accent), emissiveIntensity: 0.35, metalness: 0.3, roughness: 0.25 }),
      pole: std(t.pole, { roughness: 0.6 }),
      blade: std('#2a2a35', { metalness: 0.7, roughness: 0.25, emissive: new THREE.Color(DANGER), emissiveIntensity: 0.25 }),
      gem: std('#5fe8ff', { emissive: new THREE.Color('#2fb7ff'), emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.15 }),
      shield: std('#4fd8ff', { transparent: true, opacity: 0.75, emissive: new THREE.Color('#1aa7ff'), emissiveIntensity: 0.6 }),
      drill: std('#ffcf3a', { emissive: new THREE.Color('#ff9d00'), emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.3 }),
      shadow: new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
    };
  }
  function applyTheme(i) {
    theme = THEMES[i % THEMES.length];
    if (mats) for (const k in mats) { const m = mats[k]; if (Array.isArray(m)) m.forEach((x) => x.dispose()); else m.dispose(); }
    mats = makeMats(theme);
    const r = document.documentElement.style;
    r.setProperty('--bg1', theme.bg[0]); r.setProperty('--bg2', theme.bg[1]); r.setProperty('--accent', theme.accent);
    document.querySelector('meta[name="theme-color"]').content = theme.bg[1];
    pole.material = mats.pole;
    shadow.material = mats.shadow;
  }

  /* ---------- world objects ---------- */
  const tower = new THREE.Group();
  scene.add(tower);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(R_POLE, R_POLE, 1, 32), null);
  tower.add(pole);
  const ballMat = new THREE.MeshStandardMaterial({ color: '#ff4757', roughness: 0.25, metalness: 0.1 });
  const ball = new THREE.Mesh(ballGeo, ballMat);
  ball.position.set(0, 0, BALL_D);
  scene.add(ball);
  const shieldBubble = new THREE.Mesh(new THREE.SphereGeometry(BALL_R * 1.6, 24, 16), new THREE.MeshStandardMaterial({ color: '#7fe3ff', transparent: true, opacity: 0.3, emissive: new THREE.Color('#2fb7ff'), emissiveIntensity: 0.5, depthWrite: false }));
  ball.add(shieldBubble);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(BALL_R * 1.1, 20), null);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  const trail = [];
  const trailMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(ballGeo, trailMat.clone()); m.visible = false; scene.add(m); trail.push(m); }

  function applySkin() {
    const s = skin();
    const c = s.color === 'rainbow' ? '#ff4fd8' : s.color;
    ballMat.color.set(c);
    ballMat.emissive.set(s.glow ? c : '#000000');
    ballMat.emissiveIntensity = s.glow ? 0.45 : 0;
    document.documentElement.style.setProperty('--ball', c);
  }
  const ballColor = (t) => {
    const s = skin();
    if (s.color === 'rainbow') return new THREE.Color().setHSL((t * 0.25) % 1, 0.85, 0.6);
    return new THREE.Color(s.color);
  };

  /* ---------- run state ---------- */
  let run = null;
  let mode = 'menu'; // menu | play | dead | won | paused
  let towerRot = 0, camY = 0;
  const fx = []; // flying shards, puffs, splats fading
  let splats = [];

  function buildRing(data, i) {
    const group = new THREE.Group();
    const y = -i * GAP_Y;
    group.position.y = y;
    tower.add(group);
    const r = { data, i, y, rot: 0, group, meshes: [], alive: [], spikes: [], passed: false, smashed: false, ghostMat: null, blade: null, slider: null, gem: null, power: null };
    const ghostMat = data.slices.includes('ghost') ? mats.safe[0].clone() : null;
    if (ghostMat) { ghostMat.transparent = true; r.ghostMat = ghostMat; }
    data.slices.forEach((kind, k) => {
      if (kind === 'gap') { r.meshes.push(null); r.alive.push(false); return; }
      let m;
      if (kind === 'safe') m = mats.safe[k % 2];
      else if (kind === 'danger') m = mats.danger;
      else if (kind === 'fragile') m = mats.fragile;
      else if (kind === 'jelly') m = mats.jelly;
      else if (kind === 'pulse') m = mats.pulseBase;
      else if (kind === 'ghost') m = ghostMat;
      else m = mats.finish;
      const mesh = new THREE.Mesh(sliceGeo, m);
      mesh.rotation.y = -k * SA;
      if (kind === 'danger') mesh.scale.y = 1.12;
      group.add(mesh);
      r.meshes.push(mesh); r.alive.push(true);
      if (kind === 'pulse') {
        for (let s = 0; s < 3; s++) {
          const a = (k + 0.2 + s * 0.3) * SA, rad = 1.55 + (s % 2) * 0.85;
          const sp = new THREE.Mesh(spikeGeo, mats.spike);
          sp.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
          sp.scale.set(1, 0.05, 1);
          group.add(sp);
          r.spikes.push({ mesh: sp, slice: k });
        }
      }
    });
    if (data.blade) {
      const pivot = new THREE.Group();
      pivot.position.y = -BLADE_DROP;
      const bar = new THREE.Mesh(bladeGeo, mats.blade);
      pivot.add(bar);
      group.add(pivot);
      r.blade = { pivot, ang: data.blade.at, speed: data.blade.speed, y: y - BLADE_DROP };
    }
    if (data.slider) {
      const mesh = new THREE.Mesh(sliceGeo, mats.danger);
      mesh.scale.set(1.01, 1.35, 1.01);
      mesh.position.y = 0.06;
      group.add(mesh);
      r.slider = { mesh, ang: data.slider.at, speed: data.slider.speed };
    }
    const above = (slice, h) => { const a = (slice + 0.5) * SA; return new THREE.Vector3(Math.cos(a) * BALL_D, h, Math.sin(a) * BALL_D); };
    if (data.gem) {
      const mesh = new THREE.Mesh(gemGeo, mats.gem);
      mesh.position.copy(above(data.gem.slice, 1.1));
      group.add(mesh);
      r.gem = { mesh, slice: data.gem.slice, taken: false };
    }
    if (data.power) {
      const mesh = new THREE.Mesh(data.power.kind === 'shield' ? shieldGeo : drillGeo, data.power.kind === 'shield' ? mats.shield : mats.drill);
      mesh.position.copy(above(data.power.slice, 1.2));
      group.add(mesh);
      r.power = { mesh, kind: data.power.kind, taken: false };
    }
    return r;
  }

  function clearTower() {
    if (run) for (const r of run.rings) tower.remove(r.group);
    for (const f of fx) scene.remove(f.mesh);
    fx.length = 0;
    for (const s of splats) s.parent && s.parent.remove(s);
    splats = [];
  }

  function newRun(kind, n) {
    clearTower();
    const lv = kind === 'level' ? HD.level(n) : null;
    applyTheme(kind === 'level' ? lv.theme : 0);
    applySkin();
    run = {
      kind, n, lv, rings: [], seed: Math.floor(Math.random() * 1e6), total: lv ? lv.rings.length - 1 : Infinity,
      score: 0, streak: 0, passed: 0, gems: 0, gemsTotal: 0, shield: false, drill: 0, revives: 0, t: 0, started: performance.now(),
      ball: { y: 2.3, vy: 0, squash: 0 }, lastHit: 0, finished: false,
    };
    if (lv) {
      lv.rings.forEach((d, i) => run.rings.push(buildRing(d, i)));
      run.gemsTotal = lv.rings.filter((d) => d.gem).length;
    } else {
      for (let i = 0; i < 14; i++) run.rings.push(buildRing(HD.endlessRing(run.seed, i), i));
    }
    towerRot = SA / 2; tower.rotation.y = towerRot; // ball starts over the middle of slice 3
    camY = run.ball.y;
    const depth = (run.rings.length + 4) * GAP_Y;
    pole.scale.y = depth + 20;
    pole.position.y = -depth / 2 + 6;
  }

  /* ---------- helpers ---------- */
  const TAU = Math.PI * 2;
  const norm = (a) => ((a % TAU) + TAU) % TAU;
  const angDiff = (a, b) => { const d = norm(a - b); return d > Math.PI ? TAU - d : d; };
  const localAng = (r) => norm(BALL_ANG + towerRot + r.rot);
  const ringAt = (i) => (i >= 0 && i < run.rings.length ? run.rings[i] : null);
  const pulseUp = (r) => ((run.t + r.data.phase) % PULSE) / PULSE < 0.45;
  const ghostAlpha = (r) => 0.55 + 0.45 * Math.cos(((run.t + r.data.phase) / GHOST) * TAU);
  function kindAt(r, a) {
    if (r.data.finish) return 'finish';
    if (r.slider && angDiff(a, r.slider.ang + SA / 2) < SA * 0.5) return 'danger';
    const k = Math.floor(a / SA) % SLICES;
    if (!r.alive[k]) return 'gap';
    const kind = r.data.slices[k];
    if (kind === 'ghost') return ghostAlpha(r) < 0.35 ? 'gap' : 'safe';
    if (kind === 'pulse') return pulseUp(r) ? 'danger' : 'safe';
    return kind;
  }

  /* ---------- effects ---------- */
  function shard(mesh, r, k) {
    // free a slab from its ring and send it flying outward
    const wp = new THREE.Vector3(), wq = new THREE.Quaternion();
    mesh.getWorldPosition(wp); mesh.getWorldQuaternion(wq);
    scene.add(mesh);
    mesh.position.copy(wp); mesh.quaternion.copy(wq);
    const a = (k + 0.5) * SA - r.rot - towerRot;
    const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    fx.push({ mesh, v: out.multiplyScalar(5 + Math.random() * 4).add(new THREE.Vector3(0, 3 + Math.random() * 4, 0)), spin: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), life: 1.1, t: 0, kind: 'shard' });
  }
  function breakSlice(r, k) {
    if (!r.alive[k]) return;
    r.alive[k] = false;
    const m = r.meshes[k];
    if (m) shard(m, r, k);
    for (const sp of r.spikes) if (sp.slice === k) sp.mesh.visible = false;
  }
  function smash(r) {
    if (r.smashed || r.data.finish) return;
    r.smashed = true;
    for (let k = 0; k < SLICES; k++) breakSlice(r, k);
    if (r.slider) r.slider.mesh.visible = false;
    if (r.blade) r.blade.pivot.visible = false;
    sfx.smash(); buzz(25);
  }
  function puff(pos, color, n = 8, speed = 3, size = 0.08) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }));
      m.position.copy(pos);
      m.scale.setScalar(size * (0.6 + Math.random() * 0.8));
      scene.add(m);
      const a = Math.random() * TAU;
      fx.push({ mesh: m, v: new THREE.Vector3(Math.cos(a) * speed * Math.random(), speed * (0.4 + Math.random()), Math.sin(a) * speed * Math.random()), life: 0.5 + Math.random() * 0.3, t: 0, kind: 'puff' });
    }
  }
  function splat(r) {
    const a = localAng(r);
    const m = new THREE.Mesh(splatGeo, new THREE.MeshBasicMaterial({ color: ballColor(run.t), transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(Math.cos(a) * BALL_D, 0.015, Math.sin(a) * BALL_D);
    m.rotation.y = Math.random() * TAU;
    m.scale.setScalar(0.32 + Math.random() * 0.14);
    r.group.add(m);
    splats.push(m);
    if (splats.length > 50) { const o = splats.shift(); o.parent && o.parent.remove(o); o.material.dispose(); }
  }

  /* ---------- HUD ---------- */
  function pop(text, color) {
    const b = document.createElement('b');
    b.textContent = text;
    if (color) b.style.setProperty('--c', color);
    $('pops').append(b);
    setTimeout(() => b.remove(), 950);
  }
  let toastTimer = 0;
  function toast(title, text, ms = 3200) {
    const el = $('toast');
    el.className = 'toast';
    el.innerHTML = '';
    const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    b.textContent = title; s.textContent = text; d.append(b, s); el.append(d);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.add('out'); toastTimer = setTimeout(() => { el.innerHTML = ''; }, 360); }, ms);
  }
  function hud() {
    $('score').textContent = run.score;
    if (run.kind === 'level') {
      $('barFill').style.width = `${Math.min(100, (run.passed / run.total) * 100)}%`;
    } else {
      $('lvCur').textContent = `${run.passed} m`;
      $('barFill').style.width = `${Math.min(100, (run.passed / Math.max(10, prog.endless)) * 100)}%`;
    }
    $('gemN').textContent = prog.gems;
    const ch = $('chips');
    const want = [];
    if (run.shield) want.push(['shield', 'Shield']);
    if (run.drill > 0) want.push(['drill', `Drill ×${run.drill}`]);
    if (run.streak >= FIRE_AT) want.push(['fire', 'Fireball!']);
    const sig = want.map((w) => w[1]).join('|');
    if (ch.dataset.sig !== sig) {
      ch.dataset.sig = sig; ch.innerHTML = '';
      for (const [c, t] of want) { const s = document.createElement('span'); s.className = c; s.textContent = t; ch.append(s); }
    }
  }
  const bumpScore = () => { const s = $('score'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); };

  /* ---------- game flow ---------- */
  function startLevel(n) {
    newRun('level', n);
    mode = 'play';
    showPlayUI();
    $('prog').classList.remove('endless');
    $('lvCur').textContent = n; $('lvNext').textContent = n < N ? n + 1 : '★';
    $('subline').textContent = `${run.lv.tier}${run.lv.boss ? ' · Boss tower' : ''}`;
    prog.last = n; save();
    hud();
    if (n === 1 && !prog.seen.includes('drag')) { $('hint').hidden = false; }
    const intro = run.lv.intro;
    if (intro) setTimeout(() => { if (run && run.n === n && mode === 'play') toast(`New: ${intro.title}`, intro.text, 3800); }, 500);
    else if (run.lv.boss) toast('Boss tower', 'Longer and meaner. Good luck!', 2600);
    GS.level(n);
  }
  function startEndless() {
    newRun('endless', 0);
    mode = 'play';
    showPlayUI();
    $('prog').classList.add('endless');
    $('lvCur').textContent = '0 m'; $('lvNext').textContent = `${prog.endless}`;
    $('subline').textContent = 'Endless · best ' + prog.endless;
    hud();
  }
  function showPlayUI() {
    for (const id of ['menu', 'levelSheet', 'skinSheet', 'pauseSheet', 'failSheet', 'winSheet']) $(id).hidden = true;
    $('hud').hidden = false;
    last = performance.now();
  }

  function bounce(mult = 1) {
    run.ball.vy = BOUNCE * mult;
    run.ball.squash = 1;
    run.streak = 0;
  }
  function die() {
    mode = 'dead';
    sfx.die(); buzz([40, 30, 60]);
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    puff(ball.position.clone(), ballColor(run.t), 22, 6, 0.12);
    ball.visible = false;
    if (run.kind === 'level') GS.fail('splat');
    setTimeout(showFail, 750);
  }
  function showFail() {
    if (mode !== 'dead') return;
    const lvl = run.kind === 'level';
    $('failKick').textContent = lvl ? `Level ${run.n} · ${run.lv.tier}` : 'Endless';
    const pct = lvl ? Math.floor((run.passed / run.total) * 100) : 0;
    $('failTitle').textContent = lvl ? (pct >= 80 ? 'So close!' : 'Splat!') : `${run.passed} floors`;
    $('failPct').textContent = lvl ? `${pct}%` : run.passed;
    $('failArc').style.strokeDashoffset = String(314.16 * (1 - (lvl ? pct / 100 : Math.min(1, run.passed / Math.max(1, prog.endless)))));
    if (!lvl) {
      const best = run.passed > prog.endless;
      GS.score(run.passed);
      if (best) { prog.endless = run.passed; save(); }
      $('failNote').textContent = best ? 'New best depth!' : `Best: ${prog.endless} floors · score ${run.score}`;
    } else $('failNote').textContent = `Score ${run.score}`;
    const cost = reviveCost();
    const rb = $('bRevive');
    rb.hidden = run.revives >= 2;
    rb.disabled = prog.gems < cost;
    $('reviveCost').textContent = prog.gems < cost ? `Needs ${cost} gems (you have ${prog.gems})` : `${cost} gems · keeps your progress`;
    $('failSheet').hidden = false;
  }
  const reviveCost = () => (run.revives === 0 ? 15 : 35);
  function revive() {
    const cost = reviveCost();
    if (mode !== 'dead' || prog.gems < cost || run.revives >= 2) return;
    prog.gems -= cost; save();
    run.revives++;
    run.shield = true;
    run.ball.y += 1.6; run.ball.vy = 4;
    ball.visible = true;
    $('failSheet').hidden = true;
    mode = 'play'; last = performance.now();
    sfx.power();
    pop('Revived!', '#7fe3ff');
    hud();
  }
  function win() {
    mode = 'won';
    run.finished = true;
    sfx.win(); buzz([20, 40, 20]);
    for (let i = 0; i < 4; i++) setTimeout(() => puff(ball.position.clone().add(new THREE.Vector3(0, 0.4, 0)), new THREE.Color().setHSL(Math.random(), 0.9, 0.6), 14, 7, 0.1), i * 120);
    pop('Complete!', theme.accent);
    const n = run.n;
    const stars = 1 + (run.revives === 0 ? 1 : 0) + (run.gems >= run.gemsTotal ? 1 : 0);
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    prog.best[n] = Math.max(prog.best[n] || 0, run.score);
    if (n >= prog.unlocked) prog.unlocked = Math.min(N, n + 1);
    const reward = 5 + Math.floor(n / 5) + (run.lv.boss ? 15 : 0);
    prog.gems += reward;
    save();
    GS.win(stars, { ms: Math.round(performance.now() - run.started) });
    setTimeout(() => showWin(stars, reward), 1000);
  }
  function showWin(stars, reward) {
    const n = run.n;
    $('winKick').textContent = `${run.lv.tier}${run.lv.boss ? ' · Boss' : ''}`;
    $('winTitle').textContent = n === N ? 'You beat all 100!' : `Level ${n} complete!`;
    const st = $('winStars'); st.innerHTML = '';
    for (let i = 0; i < 3; i++) { const s = document.createElement('i'); if (i < stars) s.className = 'on'; st.append(s); }
    const box = $('winStats'); box.innerHTML = '';
    for (const [v, l] of [[run.score, 'score'], [`${run.gems}/${run.gemsTotal}`, 'gems found'], [`+${reward}`, 'gem reward']]) {
      const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small');
      b.textContent = v; s.textContent = l; d.append(b, s); box.append(d);
    }
    const tips = [];
    if (run.revives) tips.push('Finish without a revive for a star.');
    if (run.gems < run.gemsTotal) tips.push('Collect every gem for a star.');
    $('winNote').textContent = stars === 3 ? 'Perfect run!' : tips.join(' ');
    $('bNext').hidden = n >= N;
    $('winSheet').hidden = false;
  }

  function pause() {
    if (mode !== 'play') return;
    mode = 'paused';
    $('pauseKick').textContent = run.kind === 'level' ? `Level ${run.n} · ${run.lv.tier}` : `Endless · ${run.passed} floors`;
    $('pauseSheet').hidden = false;
  }
  function resume() { $('pauseSheet').hidden = true; mode = 'play'; last = performance.now(); }

  /* ---------- physics ---------- */
  function physics(dt) {
    run.t += dt;
    const b = run.ball;
    for (const r of run.rings) {
      if (r.data.spin) r.rot += r.data.spin * dt;
      if (r.slider) r.slider.ang = norm(r.slider.ang + r.slider.speed * dt);
      if (r.blade) r.blade.ang = norm(r.blade.ang + r.blade.speed * dt);
    }
    const prevBottom = b.y - BALL_R, prevY = b.y;
    b.vy = Math.max(b.vy - G * dt, -MAXV);
    b.y += b.vy * dt;
    // a big jelly bounce bumps its head on the floor above instead of passing back up through it
    if (b.vy > 0) {
      const above = ringAt(Math.floor(-(b.y - BALL_R) / GAP_Y));
      if (above && above.y - THICK < b.y + BALL_R && above.y - THICK > prevY + BALL_R - 0.001 && !above.smashed) {
        b.y = above.y - THICK - BALL_R; b.vy = -1;
      }
    }
    const bottom = b.y - BALL_R;
    const i0 = Math.max(0, Math.floor(-prevBottom / GAP_Y) - 1);
    for (let i = i0; i <= i0 + 2; i++) {
      const r = ringAt(i);
      if (!r) continue;
      // blade sweeping below the ring
      if (r.blade && r.blade.pivot.visible && b.vy < 0 && prevY >= r.blade.y && b.y < r.blade.y) {
        if (angDiff(localAng(r), r.blade.ang) < 0.24 && run.streak < FIRE_AT && run.drill <= 0) {
          if (run.shield) { run.shield = false; r.blade.pivot.visible = false; sfx.shield(); pop('Saved!', '#7fe3ff'); }
          else return die();
        }
      }
      if (b.vy >= 0) continue;
      if (!(prevBottom >= r.y && bottom < r.y)) continue;
      const a = localAng(r), kind = kindAt(r, a);
      if (kind === 'finish') { b.y = r.y + BALL_R; bounce(0.6); return win(); }
      if (kind === 'gap') continue;
      if (run.drill > 0) { run.drill--; smash(r); run.score += 3; pop('Drill!', '#ffcf3a'); continue; }
      if (run.streak >= FIRE_AT) {
        smash(r); b.y = r.y + BALL_R; bounce();
        run.score += 10; pop('SMASH!', '#ff6a3a'); bumpScore();
        return;
      }
      if (kind === 'danger') {
        if (run.shield) {
          run.shield = false; breakSlice(r, Math.floor(a / SA) % SLICES);
          if (r.slider && angDiff(a, r.slider.ang + SA / 2) < SA * 0.5) r.slider.mesh.visible = false, r.slider = null;
          b.y = r.y + BALL_R; bounce(); sfx.shield(); buzz(30); pop('Saved!', '#7fe3ff');
          return;
        }
        b.y = r.y + BALL_R;
        return die();
      }
      b.y = r.y + BALL_R;
      const k = Math.floor(a / SA) % SLICES;
      if (kind === 'jelly') { bounce(JELLY); sfx.jelly(); r.meshes[k] && (r.meshes[k].userData.wob = 1); }
      else { bounce(); sfx.bounce(); }
      buzz(8);
      splat(r);
      if (kind === 'fragile') { breakSlice(r, k); sfx.crack(); }
      if (r.data.glass && !r.smashed) { r.smashed = true; for (let q = 0; q < SLICES; q++) breakSlice(r, q); sfx.crack(); pop('Shatter!', '#bfefff'); }
      return;
    }
    // floors passed
    for (let i = i0; i <= i0 + 2; i++) {
      const r = ringAt(i);
      if (!r || r.passed || r.data.finish) continue;
      if (b.y + BALL_R < r.y - THICK) {
        r.passed = true;
        run.passed++;
        run.streak++;
        run.score += run.streak;
        sfx.pass(run.streak);
        if (run.streak === FIRE_AT) { sfx.fire(); pop('Fireball!', '#ff6a3a'); }
        else if (run.streak >= 2) pop(`+${run.streak}`, theme.accent);
        bumpScore();
        if (!prog.seen.includes('drag')) { prog.seen.push('drag'); save(); $('hint').hidden = true; }
        if (run.kind === 'endless') extendEndless();
      }
    }
    // pickups
    for (let i = i0; i <= i0 + 2; i++) {
      const r = ringAt(i);
      if (!r) continue;
      const near = (o, slice, h) => !o.taken && Math.abs(b.y - (r.y + h)) < 0.65 && angDiff(localAng(r), (slice + 0.5) * SA) < 0.3;
      if (r.gem && near(r.gem, r.gem.slice, 1.1)) {
        r.gem.taken = true; r.gem.mesh.visible = false; run.gems++; prog.gems++; save();
        sfx.gem(); puff(ball.position.clone(), '#5fe8ff', 8, 3, 0.07);
        const g = $('gemN'); g.textContent = prog.gems; g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop');
      }
      if (r.power && near(r.power, r.data.power.slice, 1.2)) {
        r.power.taken = true; r.power.mesh.visible = false; sfx.power(); buzz(20);
        if (r.power.kind === 'shield') { run.shield = true; pop('Shield!', '#7fe3ff'); }
        else { run.drill = 4; pop('Drill ×4!', '#ffcf3a'); }
      }
    }
  }

  function extendEndless() {
    // keep about 14 floors below the ball and drop the ones far above
    while (run.rings.length < run.passed + 14) run.rings.push(buildRing(HD.endlessRing(run.seed, run.rings.length), run.rings.length));
    for (const r of run.rings) if (r.group.parent && r.i < run.passed - 4) { tower.remove(r.group); }
    const depth = (run.rings.length + 4) * GAP_Y;
    pole.scale.y = depth + 20; pole.position.y = -depth / 2 + 6;
    if (run.passed > prog.endless) $('lvNext').textContent = run.passed;
  }

  /* ---------- input ---------- */
  const keys = { l: false, r: false };
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    audio();
    drag = { id: e.pointerId, x: e.clientX };
    try { stage.setPointerCapture(e.pointerId); } catch (er) { /* fine */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag.x = e.clientX;
    if (mode === 'play') towerRot += dx * (5.2 / Math.max(320, Math.min(stage.clientWidth, 900)));
  });
  const endDrag = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.l = true; e.preventDefault(); audio(); }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.r = true; e.preventDefault(); audio(); }
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      if (mode === 'play') pause(); else if (mode === 'paused') resume();
      else if (!$('winSheet').hidden && !$('bNext').hidden && e.code === 'Space') $('bNext').click();
      else if (!$('failSheet').hidden && e.code === 'Space') $('bRetry').click();
    }
    if (e.code === 'KeyR' && (mode === 'play' || mode === 'dead')) retry();
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.l = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.r = false;
  });
  addEventListener('blur', () => { keys.l = keys.r = false; drag = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

  function retry() {
    if (!run) return;
    for (const id of ['failSheet', 'winSheet', 'pauseSheet']) $(id).hidden = true;
    ball.visible = true;
    if (run.kind === 'level') startLevel(run.n); else startEndless();
  }

  /* ---------- menus ---------- */
  function toMenu() {
    mode = 'menu';
    for (const id of ['hud', 'levelSheet', 'skinSheet', 'pauseSheet', 'failSheet', 'winSheet', 'hint']) $(id).hidden = true;
    $('toast').innerHTML = '';
    const next = Math.min(prog.unlocked, N);
    $('playLbl').textContent = prog.unlocked > 1 ? 'Continue' : 'Play';
    $('playSub').textContent = `Level ${next} · ${HD.tierOf(next).name}`;
    $('endlessSub').textContent = `Best: ${prog.endless} floors`;
    $('levelsSub').textContent = `${Object.keys(prog.stars).length} / ${N} cleared`;
    $('skinsSub').textContent = `${prog.owned.length} of ${SKINS.length} unlocked`;
    $('menuGems').textContent = prog.gems;
    $('menu').hidden = false;
    // a calm demo tower behind the menu
    newRun('level', next);
    ball.visible = true;
  }
  $('bPlay').onclick = () => { audio(); sfx.click(); startLevel(Math.min(prog.unlocked, N)); };
  $('bEndless').onclick = () => { audio(); sfx.click(); startEndless(); };
  $('bLevels').onclick = () => { audio(); sfx.click(); openLevels(HD.tierOf(Math.min(prog.unlocked, N)).name); };
  $('bSkins').onclick = () => { audio(); sfx.click(); openSkins(); };
  $('bPause').onclick = pause;
  $('bResume').onclick = resume;
  $('bRestart').onclick = retry;
  $('bQuit').onclick = toMenu;
  $('bRetry').onclick = () => { sfx.click(); retry(); };
  $('bRevive').onclick = revive;
  $('bFailMenu').onclick = toMenu;
  $('bWinMenu').onclick = toMenu;
  $('bWinAgain').onclick = () => { sfx.click(); startLevel(run.n); };
  $('bNext').onclick = () => { sfx.click(); startLevel(Math.min(N, run.n + 1)); };
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => { b.closest('.sheet').hidden = true; sfx.click(); };
  const setToggle = (id, on, label) => { const b = $(id); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${label} ${on ? 'on' : 'off'}`); };
  $('bSound').onclick = () => { prog.sound = !prog.sound; save(); setToggle('bSound', prog.sound, 'Sound'); if (prog.sound) sfx.click(); };
  $('bBuzz').onclick = () => { prog.vibe = !prog.vibe; save(); setToggle('bBuzz', prog.vibe, 'Vibration'); buzz(30); };
  setToggle('bSound', prog.sound, 'Sound');
  setToggle('bBuzz', prog.vibe, 'Vibration');

  function openLevels(tierName) {
    const tabs = $('tierTabs'); tabs.innerHTML = '';
    for (const t of HD.TIERS) {
      const b = document.createElement('button');
      b.type = 'button'; b.role = 'tab'; b.textContent = t.name;
      b.setAttribute('aria-selected', String(t.name === tierName));
      b.onclick = () => { sfx.click(); openLevels(t.name); };
      tabs.append(b);
    }
    const t = HD.TIERS.find((x) => x.name === tierName);
    const grid = $('levelGrid'); grid.innerHTML = '';
    for (let n = t.from; n <= t.to; n++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lvb' + (n % 10 === 0 ? ' boss' : '');
      b.textContent = n;
      b.title = n % 10 === 0 ? `Level ${n} · Boss tower` : `Level ${n}`;
      const st = prog.stars[n] || 0;
      if (st) { const s = document.createElement('small'); s.textContent = '★'.repeat(st); b.append(s); }
      if (n === Math.min(prog.unlocked, N)) b.classList.add('cur');
      b.disabled = !isOpen(n);
      b.onclick = () => { sfx.click(); startLevel(n); };
      grid.append(b);
    }
    const total = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('levelSum').textContent = `★ ${total} / ${N * 3}`;
    $('levelSheet').hidden = false;
  }

  function openSkins() {
    const grid = $('skinGrid'); grid.innerHTML = '';
    $('skinGems').textContent = prog.gems;
    for (const s of SKINS) {
      const owned = prog.owned.includes(s.id);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sk' + (prog.skin === s.id ? ' on' : '') + (owned ? '' : ' locked');
      const orb = document.createElement('i'); orb.className = 'orb';
      orb.style.background = s.color === 'rainbow' ? 'conic-gradient(#ff4fd8, #ffd23f, #5fe8ff, #7bed6f, #a66bff, #ff4fd8)' : `radial-gradient(circle at 35% 30%, #fff, ${s.color} 45%, ${s.color})`;
      if (s.glow) orb.style.boxShadow = `0 0 18px ${s.color === 'rainbow' ? '#ff4fd8' : s.color}`;
      const name = document.createElement('span'); name.textContent = s.name;
      const sm = document.createElement('small');
      if (prog.skin === s.id) sm.textContent = 'In use';
      else if (owned) sm.textContent = 'Tap to use';
      else { const g = document.createElement('i'); g.className = 'gem'; sm.append(g, String(s.price)); }
      b.append(orb, name, sm);
      b.onclick = () => {
        if (owned) { prog.skin = s.id; save(); applySkin(); sfx.click(); openSkins(); return; }
        if (prog.gems < s.price) { sfx.click(); toast('Not enough gems', `You need ${s.price - prog.gems} more. Find them above the gaps.`, 2200); return; }
        prog.gems -= s.price; prog.owned.push(s.id); prog.skin = s.id; save(); applySkin(); sfx.buy(); openSkins();
        $('menuGems').textContent = prog.gems; $('skinsSub').textContent = `${prog.owned.length} of ${SKINS.length} unlocked`;
      };
      grid.append(b);
    }
    $('skinSheet').hidden = false;
  }

  /* ---------- frame ---------- */
  let last = performance.now();
  const tmp = new THREE.Vector3();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (run) {
      if (mode === 'play') {
        if (keys.l) towerRot -= 3.4 * dt;
        if (keys.r) towerRot += 3.4 * dt;
        const steps = Math.ceil(dt / (1 / 240));
        for (let s = 0; s < steps && mode === 'play'; s++) physics(dt / steps);
        hud();
      } else if (mode === 'menu') {
        // demo: the ball bounces on the top floor while the tower turns slowly
        run.t += dt;
        towerRot += dt * 0.35;
        const b = run.ball;
        b.vy -= G * dt; b.y += b.vy * dt;
        if (b.y - BALL_R < run.rings[0].y && b.vy < 0) {
          const a = localAng(run.rings[0]);
          if (kindAt(run.rings[0], a) === 'gap') towerRot += 0.6;
          b.y = run.rings[0].y + BALL_R; b.vy = BOUNCE; b.squash = 1;
        }
      } else if (mode === 'won' || mode === 'dead') run.t += dt;
      tower.rotation.y = towerRot;
      // ring animation
      for (const r of run.rings) {
        if (!r.group.parent) continue;
        r.group.rotation.y = r.rot;
        if (r.spikes.length) { const up = pulseUp(r); for (const sp of r.spikes) { const target = up ? 1 : 0.05; sp.mesh.scale.y += (target - sp.mesh.scale.y) * Math.min(1, dt * 18); } }
        if (r.ghostMat) r.ghostMat.opacity = Math.max(0.08, ghostAlpha(r) * 0.95);
        if (r.blade) r.blade.pivot.rotation.y = -r.blade.ang;
        if (r.slider) r.slider.mesh.rotation.y = -r.slider.ang;
        if (r.gem && !r.gem.taken) { r.gem.mesh.rotation.y += dt * 2.5; r.gem.mesh.position.y = 1.1 + Math.sin(run.t * 3 + r.i) * 0.08; }
        if (r.power && !r.power.taken) { r.power.mesh.rotation.y += dt * 3; r.power.mesh.position.y = 1.2 + Math.sin(run.t * 3 + r.i) * 0.1; }
        for (const m of r.meshes) if (m && m.userData.wob) { m.userData.wob = Math.max(0, m.userData.wob - dt * 3); const w = 1 + Math.sin(m.userData.wob * 18) * 0.12 * m.userData.wob; m.scale.set(w, 2 - w, w); }
      }
      mats.danger.emissiveIntensity = 0.3 + 0.15 * Math.sin(run.t * 5);
      mats.spike.emissiveIntensity = 0.2 + 0.2 * Math.sin(run.t * 8);
      // ball
      const b = run.ball;
      b.squash = Math.max(0, b.squash - dt * 5);
      const sq = b.squash * 0.32;
      ball.position.set(0, b.y, BALL_D);
      ball.scale.set(1 + sq, 1 - sq, 1 + sq);
      if (skin().color === 'rainbow') { const c = ballColor(run.t); ballMat.color.copy(c); ballMat.emissive.copy(c); }
      shieldBubble.visible = run.shield;
      shieldBubble.rotation.y += dt * 2;
      const fire = run.streak >= FIRE_AT || run.drill > 0;
      // trail
      for (let i = trail.length - 1; i > 0; i--) { trail[i].position.copy(trail[i - 1].position); }
      trail[0].position.copy(ball.position);
      trail.forEach((m, i) => {
        const on = mode === 'play' && b.vy < -4 && ball.visible;
        m.visible = on && i > 0;
        const k = 1 - i / trail.length;
        m.scale.setScalar((fire ? 1.15 : 0.85) * k);
        m.material.opacity = (fire ? 0.7 : 0.32) * k;
        m.material.color.copy(fire ? new THREE.Color().setHSL(0.06 - i * 0.008, 1, 0.55) : ballColor(run.t));
      });
      if (fire && mode === 'play' && Math.random() < 0.5) puff(ball.position.clone(), run.drill > 0 ? '#ffd23f' : '#ff7a2a', 1, 1.5, 0.09);
      // shadow on the next floor down
      let below = null;
      for (let i = Math.max(0, Math.floor(-(b.y - BALL_R) / GAP_Y) - 1); i < run.rings.length; i++) { const r = run.rings[i]; if (r.y < b.y - BALL_R + 0.01 && !r.smashed) { below = r; break; } }
      shadow.visible = !!below && ball.visible;
      if (below) {
        const h = b.y - below.y;
        shadow.position.set(0, below.y + 0.02, BALL_D);
        const k = Math.max(0.3, 1 - h / 6);
        shadow.scale.setScalar(k);
        mats.shadow.opacity = 0.28 * k;
      }
      // camera follows the ball down, never up
      if (mode === 'menu') camY = run.rings[0].y + 1.2;
      else camY = Math.min(camY, b.y);
      const cy = camY + 4.4, ty = camY - 1.2;
      camera.position.y += (cy - camera.position.y) * Math.min(1, dt * 7);
      if (Math.abs(camera.position.y - cy) > 30) camera.position.y = cy;
      camera.position.x = 0; camera.position.z = camDist;
      tmp.set(0, camera.position.y - (cy - ty), 0);
      camera.lookAt(tmp);
      sun.position.set(4, camera.position.y + 8, 8);
      sun.target.position.set(0, camera.position.y - 4, 0);
    }
    // effects
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      f.v.y -= (f.kind === 'shard' ? 18 : 6) * dt;
      f.mesh.position.addScaledVector(f.v, dt);
      if (f.spin) { f.mesh.rotation.x += f.spin.x * dt; f.mesh.rotation.y += f.spin.y * dt; f.mesh.rotation.z += f.spin.z * dt; }
      const k = 1 - f.t / f.life;
      if (f.kind === 'puff') { f.mesh.material.opacity = Math.max(0, k * 0.9); }
      else if (f.kind === 'shard') f.mesh.scale.setScalar(Math.max(0.01, k));
      if (f.t >= f.life) { scene.remove(f.mesh); if (f.kind === 'puff') f.mesh.material.dispose(); fx.splice(i, 1); }
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  /* ---------- go ---------- */
  resize();
  mats = makeMats(theme);
  pole.material = mats.pole; shadow.material = mats.shadow;
  toMenu();
  requestAnimationFrame(frame);
}
