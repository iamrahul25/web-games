/* Stack Tower: tap to drop the sliding slab; any overhang is sliced off. Rendering (three.js), slab physics, input,
   sound, menus, shop and saved progress. Levels and slab motion come from gen.js (a classic script that sets window.ST
   before this module runs). */
import * as THREE from './three.min.js';

{
  const ST = window.ST;
  const $ = (id) => document.getElementById(id);
  const KEY = 'stack-tower-v1';
  const N = ST.LEVELS, H = ST.H, TAU = Math.PI * 2, R2 = Math.SQRT2;
  const GROW = 0.12; // a perfect streak of 3+ grows the slab by this much
  const CRUMBLE = 0.11; // a crumbling slab loses this much off each end unless perfect
  const MIN_SIZE = 0.08; // a slab thinner than this is a miss
  const ENDLESS_BASE = ST.baseSize(0);
  const PED = 2.4; // the pedestal under floor 0
  const COOLDOWN = 0.16; // seconds after a slab appears before it can be dropped (stops double taps)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const BLOCKS = [
    { id: 'sorbet', name: 'Sorbet', price: 0, pal: ['#ff8fa3', '#ffb86b', '#ffe07a', '#8fe3b0', '#7cc8ff', '#b79cff'] },
    { id: 'lagoon', name: 'Lagoon', price: 40, pal: ['#2ec4b6', '#3aa7ff', '#5e7bff', '#46d9c4'] },
    { id: 'ember', name: 'Ember', price: 60, pal: ['#ff5e3a', '#ff9f1c', '#ffd166', '#e63946'] },
    { id: 'meadow', name: 'Meadow', price: 80, pal: ['#7bd389', '#b5e48c', '#52b788', '#d8f3a2'] },
    { id: 'candy', name: 'Candy', price: 100, pal: ['#ff99c8', '#fcf6bd', '#d0f4de', '#a9def9', '#e4c1f9'], tex: 'stripe' },
    { id: 'marble', name: 'Marble', price: 140, pal: ['#f6f3ee', '#e0dbd2', '#f2eee8', '#d9d4ea'], tex: 'marble', rough: 0.22 },
    { id: 'neon', name: 'Neon', price: 180, pal: ['#ff2fb3', '#2ff3ff', '#b4ff2f', '#9b5cff'], glow: 0.55, rough: 0.3 },
    { id: 'jade', name: 'Jade', price: 220, pal: ['#00a878', '#3ddc97', '#0b7a5a', '#6ee7b7'], rough: 0.14, metal: 0.15 },
    { id: 'gilded', name: 'Gilded', price: 300, pal: ['#ffd166', '#f4b942', '#e6a817', '#ffe29a'], rough: 0.26, metal: 0.85 },
    { id: 'prism', name: 'Prism', price: 400, rainbow: true, glow: 0.15 },
  ];
  // sky gradients [top, bottom] at four heights (in floors): the island, the clouds, high up, the edge of space
  const SKY_AT = [0, 18, 40, 75];
  const SKIES = [
    { id: 'auto', name: 'Level skies', price: 0 },
    { id: 'noon', name: 'Noon', price: 30, g: [['#5fb4ff', '#d6f0ff'], ['#3a8eea', '#b4e1ff'], ['#1f5bc0', '#6fb0f0'], ['#07163f', '#1d3f8a']] },
    { id: 'dawn', name: 'Dawn', price: 30, g: [['#8ec5ff', '#ffd8b8'], ['#a99cff', '#ffc2d1'], ['#5b4fc4', '#c88ee8'], ['#120f3a', '#3b2c85']] },
    { id: 'mint', name: 'Mint', price: 50, g: [['#55d6be', '#e3fff4'], ['#2fb8b0', '#b8f5df'], ['#1b7f9c', '#5fd4c0'], ['#06203a', '#0f5068']] },
    { id: 'sunset', name: 'Sunset', price: 60, g: [['#ff8a5b', '#ffd28a'], ['#e0507a', '#ff9f6b'], ['#6a2c8f', '#d0507a'], ['#160a2e', '#4a1d5e']] },
    { id: 'lilac', name: 'Lilac', price: 70, g: [['#b79bff', '#ffe3f6'], ['#9d7bff', '#f5c4ec'], ['#5e43c9', '#b07be8'], ['#140b3d', '#3a2382']] },
    { id: 'candy', name: 'Candy Floss', price: 90, g: [['#ff9ad5', '#fff1b8'], ['#ff7bc4', '#ffd6a5'], ['#b56bff', '#ff9ad5'], ['#2b0f4f', '#7a2f8f']] },
    { id: 'amber', name: 'Amber', price: 110, g: [['#ffb347', '#fff0c9'], ['#f58f4b', '#ffd89a'], ['#b45a7a', '#f0a070'], ['#2a1030', '#6b2f4f']] },
    { id: 'aurora', name: 'Aurora', price: 150, g: [['#1d4e6b', '#7fd8be'], ['#16325c', '#3ddc97'], ['#0d1b3e', '#2a7f9e'], ['#030814', '#123a5c']], stars: 0.55 },
    { id: 'night', name: 'Starry Night', price: 180, g: [['#1b2559', '#5263b8'], ['#121a45', '#36458f'], ['#0a0f2e', '#232f6b'], ['#03061a', '#111842']], stars: 0.85 },
  ];
  const STORM = { id: 'storm', g: [['#3f4a63', '#8a94a6'], ['#2d3748', '#66728a'], ['#1a202c', '#3d4656'], ['#0b0e14', '#1f2633']], stars: 0.2 };
  const AUTO = ['noon', 'dawn', 'mint', 'sunset', 'lilac', 'candy', 'amber', 'aurora', 'night', 'noon'];
  const ICONS = { grow: '↑', gem: '◆', rush: '»', diag: '⤢', golden: '★', ice: '❄', pulse: '∿', power: '●', wind: '≋', crumble: '✷', heavy: '▮', drone: '⊕', breath: '↔', blink: '◐', fickle: '⇄', twin: '⊕' };
  const POWERS = {
    slow: { name: 'Slow-mo', color: '#5ab8ff', text: 'The next 5 slabs move slowly.' },
    auto: { name: 'Auto-perfect', color: '#ffc43d', text: 'The next 2 drops are perfect.' },
    widen: { name: 'Widen', color: '#ff6bd6', text: 'Your slab is back to full size.' },
  };
  const TIER_NOTES = [
    'Wide slabs, gentle speeds. New tricks arrive every few levels.',
    'Faster slabs, wind and crumbling edges. Power orbs help out.',
    'Drones, stretchy and blinking slabs, and a smaller base.',
    'Everything at once, at full speed. Twin drones. Good luck.',
  ];

  /* ---------- saved progress ---------- */
  let prog = {
    unlocked: 1, stars: {}, best: {}, gems: 0, block: 'sorbet', sky: 'auto', blocks: ['sorbet'], skies: ['auto'],
    sound: true, vibe: true, endless: 0, daily: { key: 0, best: 0, done: false }, seen: [],
  };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const unlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const isOpen = (n) => n <= prog.unlocked || unlockAll();
  const skin = () => BLOCKS.find((s) => s.id === prog.block) || BLOCKS[0];
  const todayKey = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

  /* ---------- sound (all synthesised) ---------- */
  let ac = null, master = null, noiseBuf = null;
  let demoMute = false; // the menu's self-stacking tower plays silently
  const quiet = () => !prog.sound || demoMute;
  const audio = () => {
    if (!prog.sound) return null;
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.5;
        const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const tone = (f, d, type = 'sine', v = 0.15, f2 = 0, delay = 0) => {
    if (quiet()) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
  };
  const noise = (d, v = 0.15, freq = 1500, delay = 0, type = 'lowpass', q = 1) => {
    if (quiet()) return;
    const a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.03);
  };
  const PENTA = [0, 2, 4, 7, 9];
  const ladder = (i) => { i = clamp(i, 0, 14); return 440 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12); };
  const sfx = {
    place: () => { noise(0.08, 0.28, 700); tone(170, 0.12, 'sine', 0.26, 90); },
    perfect: (c) => { const f = ladder(c - 1); tone(f, 0.55, 'triangle', 0.17); tone(f * 2, 0.4, 'sine', 0.06, 0, 0.012); tone(f * 3, 0.25, 'sine', 0.025, 0, 0.03); noise(0.05, 0.1, 600); },
    slice: () => { noise(0.2, 0.18, 2400, 0, 'highpass'); tone(620, 0.15, 'sawtooth', 0.03, 200); },
    grow: () => [0, 4, 7, 12].forEach((s, i) => tone(988 * Math.pow(2, s / 12), 0.2, 'triangle', 0.07, 0, 0.09 + i * 0.05)),
    gem: () => { tone(1568, 0.1, 'triangle', 0.1); tone(2093, 0.2, 'triangle', 0.1, 0, 0.07); },
    power: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, 0, i * 0.045)),
    miss: () => { tone(360, 0.7, 'sawtooth', 0.09, 60); noise(0.5, 0.22, 500); },
    zap: () => { tone(1500, 0.3, 'square', 0.06, 160); noise(0.25, 0.14, 4200, 0, 'highpass'); },
    heavy: () => { tone(95, 0.4, 'sine', 0.38, 42); noise(0.3, 0.32, 380); },
    ice: () => { tone(1900, 0.24, 'sine', 0.05, 2600); noise(0.3, 0.07, 3200, 0, 'bandpass', 2); },
    crumble: () => { for (let i = 0; i < 5; i++) noise(0.05, 0.12, 1600 + i * 300, i * 0.035, 'bandpass', 3); },
    whoosh: () => noise(0.4, 0.07, 900, 0, 'bandpass', 1.5),
    thunder: () => { noise(1.6, 0.3, 160); noise(0.4, 0.15, 900, 0.05); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.12, 0, i * 0.09)); [1047, 1319, 1568].forEach((f) => tone(f, 0.9, 'sine', 0.05, 0, 0.42)); },
    revive: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, 0, i * 0.06)),
    click: () => tone(760, 0.05, 'triangle', 0.07),
    buy: () => [784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, 0, i * 0.06)),
  };
  const canBuzz = () => !!navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive);
  const buzz = (ms) => { if (prog.vibe && run && run.kind !== 'demo' && canBuzz()) try { navigator.vibrate(ms); } catch (e) { /* not allowed */ } };

  /* ---------- three.js setup ---------- */
  const stage = $('stage'), canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9a8fc0, 1.35);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 50 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  let baseDist = 14;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    baseDist = clamp(5.9 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), 19, 36);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);

  /* ---------- textures ---------- */
  const canvasTex = (w, h, draw, repeat = 1, srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const TEX = {
    stripe: canvasTex(128, 128, (x, w) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(255,255,255,0.0)'; x.strokeStyle = 'rgba(0,0,0,0.13)'; x.lineWidth = 22; for (let i = -2; i < 5; i++) { x.beginPath(); x.moveTo(i * 48, 0); x.lineTo(i * 48 + 128, 128); x.stroke(); } }, 0.9),
    marble: canvasTex(256, 256, (x, w) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, w);
      for (let k = 0; k < 9; k++) {
        x.strokeStyle = `rgba(90,80,110,${0.08 + Math.random() * 0.16})`; x.lineWidth = 0.8 + Math.random() * 2.2;
        x.beginPath(); let px = Math.random() * w, py = 0; x.moveTo(px, py);
        while (py < w) { px += (Math.random() - 0.5) * 40; py += 12 + Math.random() * 20; x.lineTo(px, py); }
        x.stroke();
      }
    }, 0.4),
    chevron: canvasTex(128, 128, (x, w) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(255,255,255,1)';
      x.strokeStyle = 'rgba(120,0,0,0.42)'; x.lineWidth = 16; x.lineJoin = 'miter';
      for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(i * 44 + 6, 14); x.lineTo(i * 44 + 34, 64); x.lineTo(i * 44 + 6, 114); x.stroke(); }
    }, 1.1),
    cracks: canvasTex(128, 128, (x, w) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(60,30,10,0.55)'; x.lineWidth = 2.2;
      const crack = (px, py, a, len, depth) => {
        x.beginPath(); x.moveTo(px, py);
        for (let i = 0; i < 5; i++) { a += (Math.random() - 0.5) * 0.9; px += Math.cos(a) * len / 5; py += Math.sin(a) * len / 5; x.lineTo(px, py); }
        x.stroke(); if (depth > 0) crack(px, py, a + 0.8, len * 0.6, depth - 1);
      };
      for (let i = 0; i < 5; i++) crack(64, 64, i * 1.3, 64, 1);
    }, 0.6),
    rivets: canvasTex(128, 128, (x, w) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3; x.strokeRect(4, 4, w - 8, w - 8);
      for (const [px, py] of [[16, 16], [112, 16], [16, 112], [112, 112], [64, 16], [64, 112], [16, 64], [112, 64]]) {
        const g = x.createRadialGradient(px - 2, py - 2, 1, px, py, 7); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(0,0,0,0.45)');
        x.fillStyle = g; x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fill();
      }
    }, 0.7),
    frost: canvasTex(128, 128, (x, w) => {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, w);
      for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(160,210,255,${Math.random() * 0.35})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * w, Math.random() * 6, 0, TAU); x.fill(); }
    }, 0.5),
    cloud: canvasTex(256, 128, (x) => {
      for (let i = 0; i < 9; i++) {
        const cx = 50 + Math.random() * 156, cy = 64 + (Math.random() - 0.3) * 30, r = 26 + Math.random() * 26;
        const g = x.createRadialGradient(cx, cy, r * 0.2, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
      }
    }),
    balloon: canvasTex(128, 64, (x, w, h) => { const cs = ['#ff6b5a', '#ffc43d', '#ffffff', '#3aa7ff']; for (let i = 0; i < 8; i++) { x.fillStyle = cs[i % 4]; x.fillRect((i * w) / 8, 0, w / 8 + 1, h); } }),
  };
  TEX.cloud.wrapS = TEX.cloud.wrapT = THREE.ClampToEdgeWrapping;
  TEX.balloon.repeat.set(1, 1);
  const textTex = (text, color = '#ffffff') => canvasTex(256, 64, (x, w, h) => {
    x.font = '700 40px Fredoka, "Baloo 2", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 8; x.strokeStyle = 'rgba(20,26,70,0.55)'; x.strokeText(text, w / 2, h / 2 + 2);
    x.fillStyle = color; x.fillText(text, w / 2, h / 2 + 2);
  });

  /* ---------- geometry ---------- */
  // a slab with softly bevelled edges, bottom at y = 0, centred on x and z
  function slabGeo(w, d, h) {
    const b = Math.min(0.035, w * 0.2, d * 0.2, h * 0.2);
    const s = new THREE.Shape();
    const x0 = -w / 2 + b, x1 = w / 2 - b, y0 = -d / 2 + b, y1 = d / 2 - b;
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.lineTo(x0, y0);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, b, 0);
    return g;
  }
  // a flat rectangular outline (ripple rings and the goal frame)
  function outlineGeo(w, d, t) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 - t, -d / 2 - t); s.lineTo(w / 2 + t, -d / 2 - t); s.lineTo(w / 2 + t, d / 2 + t); s.lineTo(-w / 2 - t, d / 2 + t); s.lineTo(-w / 2 - t, -d / 2 - t);
    const hole = new THREE.Path();
    hole.moveTo(-w / 2, -d / 2); hole.lineTo(-w / 2, d / 2); hole.lineTo(w / 2, d / 2); hole.lineTo(w / 2, -d / 2); hole.lineTo(-w / 2, -d / 2);
    s.holes.push(hole);
    const g = new THREE.ShapeGeometry(s);
    g.rotateX(-Math.PI / 2);
    return g;
  }
  const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
  const gemGeo = new THREE.OctahedronGeometry(0.2, 0);
  const orbGeo = new THREE.IcosahedronGeometry(0.22, 1);
  const orbRingGeo = new THREE.TorusGeometry(0.34, 0.03, 8, 32);
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.04 }, o));
  const gemMat = std('#3ddc97', { emissive: new THREE.Color('#14a877'), emissiveIntensity: 0.55, metalness: 0.3, roughness: 0.15 });

  /* ---------- the world: island, clouds, balloons, stars ---------- */
  const world = new THREE.Group();
  scene.add(world);
  (function buildIsland() {
    const top = -PED;
    const flat = { flatShading: true };
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.3, 0.6, 16), std('#79d45a', flat));
    grass.position.y = top - 0.3; grass.receiveShadow = true;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 4.4, 1.3, 16), std('#b27a50', flat));
    soil.position.y = top - 1.25;
    const rockGeo = new THREE.ConeGeometry(4.45, 7.5, 16, 4);
    const pos = rockGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < 3.7 && y > -3.7) { const k = 1 + (Math.sin(i * 12.9898) * 0.5) * 0.22; pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k); }
    }
    rockGeo.computeVertexNormals();
    const rock = new THREE.Mesh(rockGeo, std('#8a6a5c', flat));
    rock.rotation.x = Math.PI; rock.position.y = top - 1.9 - 3.75;
    world.add(grass, soil, rock);
    const trunkMat = std('#8a5a3c', flat), leafMats = ['#4fbf5a', '#3da64e', '#6fd36a'].map((c) => std(c, flat));
    const trunkGeo = new THREE.CylinderGeometry(0.09, 0.13, 0.7, 6), leafGeo = new THREE.IcosahedronGeometry(0.5, 0), pineGeo = new THREE.ConeGeometry(0.48, 1.3, 7);
    const spots = [[0.5, 4.3], [1.1, 4.7], [1.9, 4.2], [2.6, 4.8], [3.3, 4.4], [4.0, 4.9], [4.6, 4.3], [5.3, 4.7], [5.9, 4.4]];
    spots.forEach(([a, r], i) => {
      const t = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat); trunk.position.y = 0.35; trunk.castShadow = true;
      const leaf = new THREE.Mesh(i % 3 === 1 ? pineGeo : leafGeo, leafMats[i % 3]); leaf.position.y = i % 3 === 1 ? 1.15 : 0.95; leaf.castShadow = true;
      const s = 0.75 + ((i * 37) % 10) / 20;
      t.add(trunk, leaf); t.scale.setScalar(s);
      t.position.set(Math.cos(a) * r, top, Math.sin(a) * r);
      world.add(t);
    });
    const stoneGeo = new THREE.DodecahedronGeometry(0.22, 0), stoneMat = std('#c9c3d6', flat);
    for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(stoneGeo, stoneMat); const a = i * 0.71 + 0.3, r = 3.2 + (i % 3) * 0.6; s.position.set(Math.cos(a) * r, top + 0.05, Math.sin(a) * r); s.scale.setScalar(0.6 + (i % 4) * 0.25); s.castShadow = true; world.add(s); }
    const flowerGeo = new THREE.SphereGeometry(0.07, 6, 4), fm = ['#ff6b8a', '#ffe066', '#ffffff', '#b28cff'].map((c) => std(c));
    for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(flowerGeo, fm[i % 4]); const a = i * 2.39, r = 2.5 + ((i * 53) % 25) / 10; f.position.set(Math.cos(a) * r, top + 0.05, Math.sin(a) * r); world.add(f); }
  })();
  const clouds = [];
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.cloud, transparent: true, opacity: 0.9, depthWrite: false }));
    const low = i < 12; // a sea of clouds under the island
    const a = low ? (i / 12) * TAU : Math.PI * (0.45 + Math.random() * 1.1) + Math.PI / 4; // behind the tower
    const r = low ? 7 + Math.random() * 10 : 11 + Math.random() * 14;
    const y = low ? -PED - 9 - Math.random() * 4 : 1 + Math.random() * 70;
    const s = low ? 12 + Math.random() * 6 : 6 + Math.random() * 6;
    m.scale.set(s, s / 2, 1);
    m.userData = { a, r, y, low, w: (Math.random() < 0.5 ? -1 : 1) * (0.008 + Math.random() * 0.012) };
    world.add(m); clouds.push(m);
  }
  const balloons = [];
  [[5, 10, 3.2], [13, 12.5, 4.6], [24, 11, 3.6], [38, 13, 4.3]].forEach(([y, r, a], i) => {
    const g = new THREE.Group();
    const env = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), std('#ffffff', { map: TEX.balloon, roughness: 0.6 }));
    env.scale.set(1, 1.2, 1);
    const neck = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 12), std(['#ff6b5a', '#3aa7ff', '#ffc43d', '#3ddc97'][i]));
    neck.rotation.x = Math.PI; neck.position.y = -1.15;
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.34), std('#a0703f'));
    basket.position.y = -1.75;
    g.add(env, neck, basket);
    g.userData = { y, r, a, ph: i * 1.7 };
    world.add(g); balloons.push(g);
  });
  const starGeo = new THREE.BufferGeometry();
  {
    const p = [];
    for (let i = 0; i < 700; i++) {
      const u = Math.random() * TAU, v = Math.acos(1 - Math.random() * 1.15), r = 160;
      p.push(Math.cos(u) * Math.sin(v) * r, Math.cos(v) * r * 0.8, Math.sin(u) * Math.sin(v) * r);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  }
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0 }));
  scene.add(moon);

  // drones and wind streaks
  function makeDrone() {
    const g = new THREE.Group();
    const dark = std('#2b2f45', { metalness: 0.5, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), dark); body.scale.set(1, 0.5, 1); body.castShadow = true;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff3355' })); eye.position.y = -0.14;
    g.add(body, eye);
    const rotors = [];
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + Math.PI / 4;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.07), dark); arm.position.set(Math.cos(a) * 0.3, 0.02, Math.sin(a) * 0.3); arm.rotation.y = -a; g.add(arm);
      const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 14), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false }));
      rot.position.set(Math.cos(a) * 0.55, 0.09, Math.sin(a) * 0.55); g.add(rot); rotors.push(rot);
    }
    const beamGeo = new THREE.ConeGeometry(DRONE_BEAM, 1, 24, 1, true); beamGeo.translate(0, -0.5, 0);
    const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#ff3355', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    g.add(beam);
    const spot = new THREE.Mesh(new THREE.CircleGeometry(DRONE_BEAM, 24), new THREE.MeshBasicMaterial({ color: '#ff3355', transparent: true, opacity: 0.5, depthWrite: false }));
    spot.rotation.x = -Math.PI / 2; g.add(spot);
    g.visible = false;
    scene.add(g);
    return { g, rotors, beam, spot, eye };
  }
  const DRONE_BEAM = ST.DRONE_HIT + 0.08;
  const drones = [makeDrone(), makeDrone()];
  const streaks = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    m.userData = { p: Math.random(), y: Math.random(), o: Math.random() * 2 - 1 };
    scene.add(m); streaks.push(m);
  }
  const goal = new THREE.Group();
  const goalMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  let goalFrame = null;
  const goalLabel = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
  goalLabel.scale.set(2.4, 0.6, 1);
  goal.add(goalLabel);
  scene.add(goal);

  /* ---------- colours and materials ---------- */
  const tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
  function blockColor(i) {
    const s = skin();
    if (s.rainbow) return new THREE.Color().setHSL(((i * 0.037) % 1 + 1) % 1, 0.78, 0.62);
    const steps = 3, k = i / steps, a = Math.floor(k), f = k - a, p = s.pal;
    const c = new THREE.Color(p[((a % p.length) + p.length) % p.length]).lerp(tmpC.set(p[(((a + 1) % p.length) + p.length) % p.length]), f);
    return c.offsetHSL(0, 0, i % 2 ? 0.025 : -0.015); // neighbouring floors read as separate slabs
  }
  function slabMat(kind, i) {
    if (kind === 'golden') return std('#ffc94a', { metalness: 0.9, roughness: 0.22, emissive: new THREE.Color('#8a5200'), emissiveIntensity: 0.3 });
    if (kind === 'ice') return std('#c4ecff', { map: TEX.frost, transparent: true, opacity: 0.82, roughness: 0.06, metalness: 0.1, emissive: new THREE.Color('#3f9fff'), emissiveIntensity: 0.18 });
    if (kind === 'heavy') return std('#646b80', { map: TEX.rivets, metalness: 0.65, roughness: 0.42 });
    const s = skin(), c = blockColor(i);
    const m = std(c, { roughness: s.rough ?? 0.55, metalness: s.metal ?? 0.04 });
    if (s.glow) { m.emissive = c.clone(); m.emissiveIntensity = s.glow; }
    if (kind === 'crumble') m.map = TEX.cracks;
    else if (kind === 'rush') m.map = TEX.chevron;
    else if (s.tex) m.map = TEX[s.tex];
    return m;
  }

  /* ---------- run state ---------- */
  let run = null;
  let mode = 'menu'; // menu | play | paused | over | won
  let sky = SKIES[1];
  const debris = [], parts = [], rings = [];
  let shake = 0, camTop = 0, lookX = 0, lookZ = 0, zoomK = 0, flashT = 8;
  const topBlock = () => run.blocks[run.blocks.length - 1];
  const topY = () => { const b = topBlock(); return b.y + b.h; };
  const target = () => (run.lv ? run.lv.target : Infinity);
  const floorAt = (i) => (run.lv ? run.lv.floors[i] : ST.endlessFloor(run.seed, run.kind === 'demo' ? i + 24 : i));
  const tolAt = (i) => (run.lv ? run.lv.tol : ST.endlessTol(run.kind === 'demo' ? i + 24 : i));
  const perpHalf = (top, f) => (f.axis === 'x' ? top.d / 2 : top.w / 2);

  function skyFor(r) {
    if (r.lv && r.lv.boss) return STORM;
    if (prog.sky !== 'auto') return SKIES.find((s) => s.id === prog.sky) || SKIES[1];
    if (r.lv) return SKIES.find((s) => s.id === AUTO[r.lv.sky % AUTO.length]);
    return SKIES.find((s) => s.id === (r.kind === 'endless' ? 'dawn' : 'noon'));
  }

  function addBlock(cx, cz, w, d, y, h, mat) {
    const mesh = new THREE.Mesh(slabGeo(w, d, h), mat);
    mesh.position.set(cx, y, cz);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    const b = { cx, cz, w, d, y, h, mesh, kind: 'plain' };
    run.blocks.push(b);
    return b;
  }
  function resizeBlock(b, w, d) {
    const ow = b.w, od = b.d;
    b.mesh.geometry.dispose();
    b.mesh.geometry = slabGeo(w, d, b.h);
    b.w = w; b.d = d;
    b.mesh.scale.set(ow / w, 1, od / d);
    b.grow = 1; // animate back to scale 1
  }

  function clearRun() {
    if (run) {
      for (const b of run.blocks) { scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.material.dispose(); }
      if (run.slab) { scene.remove(run.slab.group); run.slab.mesh.geometry.dispose(); }
    }
    for (const arr of [debris, parts, rings]) { for (const f of arr) { scene.remove(f.mesh); if (f.own) { f.mesh.geometry.dispose(); } if (f.ownMat) f.mesh.material.dispose(); } arr.length = 0; }
    for (const dr of drones) dr.g.visible = false;
  }

  function newRun(kind, arg) {
    clearRun();
    const lv = kind === 'level' ? ST.level(arg) : kind === 'daily' ? ST.daily(arg) : null;
    run = {
      kind, n: kind === 'level' ? arg : 0, lv, base: lv ? lv.base : ENDLESS_BASE, seed: kind === 'demo' ? 5 + Math.floor(Math.random() * 50) : Math.floor(Math.random() * 1e6) + 1,
      blocks: [], height: 0, idx: 0, drops: 0, perfects: 0, combo: 0, bestCombo: 0, gems: 0, revives: 0, slowLeft: 0, autoLeft: 0,
      t: 0, started: performance.now(), f: null, st: null, slab: null, sliding: null, spawnT: 0, reviveSlow: false,
      colorOff: kind === 'level' ? arg * 3 : Math.floor(Math.random() * 30), aiErr: 0, prevBest: prog.endless,
    };
    sky = skyFor(run);
    const ped = addBlock(0, 0, run.base, run.base, -PED, PED, std('#f3eff8', { map: TEX.marble, roughness: 0.35 })); // a stone plinth
    ped.ped = true;
    camTop = 0; lookX = 0; lookZ = 0; zoomK = kind === 'demo' ? 0 : zoomK;
    // goal frame (levels) or best-height frame (endless)
    if (goalFrame) { goal.remove(goalFrame); goalFrame.geometry.dispose(); goalFrame = null; }
    const gh = lv ? lv.target : kind === 'endless' && prog.endless > 0 ? prog.endless : 0;
    goal.visible = gh > 0;
    if (gh) {
      goalFrame = new THREE.Mesh(outlineGeo(run.base + 0.5, run.base + 0.5, 0.09), goalMat);
      goal.add(goalFrame);
      goal.position.set(0, gh * H, 0);
      goalMat.color.set(lv ? '#ffd23f' : '#ffffff');
      goalLabel.material.map && goalLabel.material.map.dispose();
      goalLabel.material.map = textTex(lv ? 'GOAL' : `BEST ${gh}`, lv ? '#ffe27a' : '#ffffff');
      goalLabel.material.needsUpdate = true;
      goalLabel.position.set(-(run.base / 2 + 0.5), 0.45, -(run.base / 2 + 0.5)); // behind the tower, seen over it
    }
    spawn();
  }

  /* ---------- the moving slab ---------- */
  function slabXZ(top, f, u) {
    if (f.axis === 'x') return [top.cx + u, top.cz];
    if (f.axis === 'z') return [top.cx, top.cz + u];
    return [top.cx + u / R2, top.cz - u / R2];
  }
  function spawn() {
    const top = topBlock();
    const f = floorAt(run.idx);
    if (!f) return;
    run.f = f;
    run.tol = tolAt(run.idx);
    const half = f.axis === 'x' ? top.w / 2 : f.axis === 'z' ? top.d / 2 : (top.w + top.d) / (2 * R2);
    run.st = ST.startMotion(f, half);
    run.st.slow = run.slowLeft > 0 ? 0.55 : run.reviveSlow ? 0.7 : 1;
    run.reviveSlow = false;
    const group = new THREE.Group();
    const mat = slabMat(f.kind, run.blocks.length + run.colorOff);
    if (f.blink) { mat.transparent = true; }
    const mesh = new THREE.Mesh(slabGeo(top.w, top.d, f.h * H), mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    group.add(mesh);
    let gem = null, orb = null;
    if (f.gem) { gem = new THREE.Mesh(gemGeo, gemMat); gem.castShadow = true; group.add(gem); }
    if (f.power) {
      const c = POWERS[f.power].color;
      orb = new THREE.Group();
      const core = new THREE.Mesh(orbGeo, std(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.7, roughness: 0.2 }));
      const ring = new THREE.Mesh(orbRingGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      orb.add(core, ring);
      orb.position.y = f.h * H + 0.36;
      group.add(orb);
    }
    group.position.y = topY();
    scene.add(group);
    run.slab = { group, mesh, gem, orb, top };
    run.spawnT = run.t;
    placeSlab();
    if (f.kind === 'rush' || f.wind) sfx.whoosh();
    chips();
  }
  function placeSlab() {
    const s = run.slab, f = run.f, st = run.st, top = s.top;
    const u = run.sliding ? run.sliding.u : st.u;
    const [x, z] = slabXZ(top, f, u);
    s.group.position.x = x; s.group.position.z = z;
    const L = run.sliding ? run.sliding.L : ST.stretch(f, st);
    s.mesh.scale.set(f.axis !== 'z' ? L : 1, 1, f.axis !== 'x' ? L : 1);
    if (s.gem) s.gem.position.set(f.gem[0] * top.w * (f.axis !== 'z' ? L : 1), f.h * H + 0.3 + Math.sin(run.t * 4) * 0.05, f.gem[1] * top.d * (f.axis !== 'x' ? L : 1));
    if (s.gem) s.gem.rotation.y = run.t * 2.4;
    if (s.orb) { s.orb.rotation.y = run.t * 2; s.orb.children[1].rotation.x = run.t * 3; }
    if (f.blink) { const a = ST.blinkAlpha(f, st.t); s.mesh.material.opacity = a; s.mesh.castShadow = a > 0.5; if (s.gem) s.gem.visible = a > 0.3; }
  }

  function drop() {
    if (mode !== 'play' || !run.f || run.sliding || run.t - run.spawnT < COOLDOWN) return;
    if (run.kind !== 'demo' && !prog.seen.includes('tap')) { prog.seen.push('tap'); save(); $('hint').hidden = true; }
    const f = run.f, st = run.st, top = run.slab.top;
    const auto = run.autoLeft > 0;
    if (!auto && ST.droneOn(f, st.t, perpHalf(top, f))) return zap();
    if (f.ice && !auto) {
      run.sliding = { u0: st.u, u1: st.u + f.ice * st.dir, u: st.u, t: 0, L: ST.stretch(f, st) };
      sfx.ice();
      return;
    }
    resolve(st.u, ST.stretch(f, st), auto);
  }

  function resolve(u, L, auto) {
    const f = run.f, top = run.slab.top, slab = run.slab;
    let [cx, cz] = slabXZ(top, f, u);
    let w = top.w * (f.axis !== 'z' ? L : 1), d = top.d * (f.axis !== 'x' ? L : 1);
    const perfect = auto || (Math.abs(cx - top.cx) <= run.tol && Math.abs(cz - top.cz) <= run.tol && L >= 0.95);
    if (perfect) { cx = top.cx; cz = top.cz; w = top.w; d = top.d; }
    if (auto) run.autoLeft--;
    let x0 = Math.max(cx - w / 2, top.cx - top.w / 2), x1 = Math.min(cx + w / 2, top.cx + top.w / 2);
    let z0 = Math.max(cz - d / 2, top.cz - top.d / 2), z1 = Math.min(cz + d / 2, top.cz + top.d / 2);
    const y = topY(), h = f.h * H, mat = slab.mesh.material;
    mat.opacity = f.kind === 'ice' ? 0.82 : 1;
    if (mat.transparent !== (f.kind === 'ice')) { mat.transparent = f.kind === 'ice'; mat.needsUpdate = true; }
    if (x1 - x0 < MIN_SIZE || z1 - z0 < MIN_SIZE) return miss(cx, cz, w, d);
    // sliced-off overhangs
    const pieces = [];
    if (cx - w / 2 < x0 - 1e-4) pieces.push([cx - w / 2, x0, cz - d / 2, cz + d / 2, -1, 0]);
    if (cx + w / 2 > x1 + 1e-4) pieces.push([x1, cx + w / 2, cz - d / 2, cz + d / 2, 1, 0]);
    if (cz - d / 2 < z0 - 1e-4) pieces.push([x0, x1, cz - d / 2, z0, 0, -1]);
    if (cz + d / 2 > z1 + 1e-4) pieces.push([x0, x1, z1, cz + d / 2, 0, 1]);
    // crumbling edges
    let crumbled = false;
    if (f.kind === 'crumble' && !perfect) {
      const cut = (lo, hi, isX) => {
        if (isX) { pieces.push([lo, lo + CRUMBLE, z0, z1, -1, 0, true]); pieces.push([hi - CRUMBLE, hi, z0, z1, 1, 0, true]); }
        else { pieces.push([x0, x1, lo, lo + CRUMBLE, 0, -1, true]); pieces.push([x0, x1, hi - CRUMBLE, hi, 0, 1, true]); }
      };
      if (f.axis !== 'z') { cut(x0, x1, true); x0 += CRUMBLE; x1 -= CRUMBLE; }
      if (f.axis !== 'x') { cut(z0, z1, false); z0 += CRUMBLE; z1 -= CRUMBLE; }
      crumbled = true;
      if (x1 - x0 < MIN_SIZE || z1 - z0 < MIN_SIZE) {
        // the whole slab crumbled away
        scene.remove(slab.group); slab.mesh.geometry.dispose();
        for (const p of pieces) chunk(p, y, h, mat, true);
        sfx.crumble();
        return fail('crumble');
      }
    }
    // the slab becomes a block
    scene.remove(slab.group); slab.mesh.geometry.dispose();
    const ncx = (x0 + x1) / 2, ncz = (z0 + z1) / 2;
    const b = addBlock(ncx, ncz, x1 - x0, z1 - z0, y, h, mat);
    b.kind = f.kind;
    b.mesh.position.y = y + 0.18; b.land = 1; // a little settle
    for (const p of pieces) chunk(p, y, h, mat, p[6]);
    // pickups
    if (f.gem && slab.gem) {
      const gx = cx + f.gem[0] * w * 1, gz = cz + f.gem[1] * d;
      const gpos = new THREE.Vector3(gx, y + h + 0.3, gz);
      if (gx > x0 && gx < x1 && gz > z0 && gz < z1) gainGems(1, gpos, '+1');
      else { const g = new THREE.Mesh(gemGeo, gemMat); g.position.copy(gpos); scene.add(g); debris.push({ mesh: g, v: new THREE.Vector3((gx - ncx) * 0.8, 2, (gz - ncz) * 0.8), w: new THREE.Vector3(3, 4, 0), life: 2.5, t: 0 }); }
    }
    if (f.power) power(f.power, new THREE.Vector3(ncx, y + h + 0.4, ncz));
    // scoring
    run.height += f.h; run.idx++; run.drops++;
    if (run.slowLeft > 0) run.slowLeft--;
    const travel = { x: f.axis !== 'z', z: f.axis !== 'x' };
    if (perfect) {
      run.perfects++; run.combo++; run.bestCombo = Math.max(run.bestCombo, run.combo);
      sfx.perfect(run.combo); buzz(14);
      ripple(b, Math.min(3, 1 + Math.floor(run.combo / 3)));
      sparkle(new THREE.Vector3(ncx, y + h, ncz), b.w, b.d, '#ffffff', 10 + Math.min(20, run.combo * 2));
      if (f.kind === 'golden') {
        gainGems(3, new THREE.Vector3(ncx, y + h + 0.4, ncz), '+3');
        resizeBlock(b, Math.max(b.w, run.base), Math.max(b.d, run.base));
        pop('Golden!', '#ffd23f');
        sfx.grow();
      } else if (run.combo >= 3 && (b.w < run.base - 1e-3 || b.d < run.base - 1e-3)) {
        resizeBlock(b, travel.x ? Math.min(run.base, b.w + GROW) : b.w, travel.z ? Math.min(run.base, b.d + GROW) : b.d);
        sfx.grow();
        pop('Grow!', '#7dffb5');
      } else pop(run.combo >= 2 ? `Perfect ×${run.combo}` : 'Perfect!', '#ffffff');
      if (run.kind !== 'level' && run.combo % 5 === 0) gainGems(1, new THREE.Vector3(ncx, y + h + 0.5, ncz), 'Streak +1');
    } else {
      run.combo = 0;
      if (pieces.length) sfx.slice(); else sfx.place();
      dust(b);
      buzz(8);
    }
    if (crumbled) { sfx.crumble(); sparkle(new THREE.Vector3(ncx, y + h * 0.5, ncz), b.w, b.d, '#b0783f', 14); }
    if (f.kind === 'heavy') { sfx.heavy(); shake = Math.max(shake, 0.35); buzz(30); dust(b, 18); }
    if (f.kind === 'ice' && !perfect) sfx.place();
    if (run.kind === 'endless' && run.height > prog.endless) { prog.endless = run.height; save(); }
    bumpHeight();
    run.f = null; run.slab = null; run.sliding = null;
    if (run.kind === 'demo' && run.height >= 22) { const r = run; setTimeout(() => { if (mode === 'menu' && run === r) startDemo(); }, 1400); return; }
    if (run.height >= target()) return win();
    spawn();
    hud();
  }

  /* a sliced-off piece (x0, x1, z0, z1, push x, push z, crumb) */
  function chunk(p, y, h, mat, crumb) {
    const [x0, x1, z0, z1, px, pz] = p;
    const w = x1 - x0, d = z1 - z0;
    if (w < 0.004 || d < 0.004) return;
    const parts_ = crumb ? Math.max(1, Math.round(Math.max(w, d) / 0.45)) : 1;
    for (let k = 0; k < parts_; k++) {
      // crumbs split the strip along its long side
      const along = w > d;
      const cw = along ? w / parts_ : w, cd = along ? d : d / parts_;
      const cx = along ? x0 + cw * (k + 0.5) : (x0 + x1) / 2, cz = along ? (z0 + z1) / 2 : z0 + cd * (k + 0.5);
      const mesh = new THREE.Mesh(slabGeo(cw, cd, h), mat);
      mesh.geometry.translate(0, -h / 2, 0); // spin round its middle
      mesh.position.set(cx, y + h / 2, cz);
      mesh.castShadow = true;
      scene.add(mesh);
      const push = crumb ? 0.6 + Math.random() * 0.8 : 1.2 + Math.random() * 0.4;
      debris.push({
        mesh, own: true, t: 0, life: crumb ? 2.2 : 4,
        v: new THREE.Vector3(px * push + (Math.random() - 0.5) * 0.3, crumb ? 1 + Math.random() : 0.4, pz * push + (Math.random() - 0.5) * 0.3),
        w: new THREE.Vector3(pz * (2.5 + Math.random() * 2), (Math.random() - 0.5) * 1.2, -px * (2.5 + Math.random() * 2)),
      });
    }
  }

  function miss(cx, cz, w, d) {
    const slab = run.slab, y = topY(), h = run.f.h * H;
    scene.remove(slab.group); slab.mesh.geometry.dispose();
    const top = slab.top;
    const px = Math.sign(cx - top.cx) || 0, pz = Math.sign(cz - top.cz) || 0;
    chunk([cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, px, pz], y, h, slab.mesh.material, false);
    sfx.miss();
    fail('miss');
  }
  function zap() {
    const slab = run.slab, y = topY(), f = run.f;
    const [cx, cz] = slabXZ(slab.top, f, run.st.u);
    scene.remove(slab.group); slab.mesh.geometry.dispose();
    sparkle(new THREE.Vector3(cx, y + 0.2, cz), slab.top.w, slab.top.d, '#ff3355', 40);
    sparkle(new THREE.Vector3(cx, y + 0.2, cz), slab.top.w, slab.top.d, '#ffffff', 16);
    sfx.zap();
    $('flash').style.background = '#ff3355';
    flash();
    fail('zap');
  }
  function fail(reason) {
    mode = 'over';
    run.f = null; run.slab = null; run.sliding = null; run.combo = 0;
    run.failReason = reason;
    shake = Math.max(shake, 0.5);
    buzz([40, 30, 60]);
    pop(reason === 'zap' ? 'Zapped!' : reason === 'crumble' ? 'Crumbled!' : 'Missed!', '#ff6b5a');
    chips(); hud();
    if (run.kind === 'level') GS.fail(reason);
    if (run.kind === 'demo') { const r = run; setTimeout(() => { if (mode === 'over' && run === r) { mode = 'menu'; startDemo(); } }, 1200); return; }
    setTimeout(showFail, 1300);
  }

  /* ---------- effects ---------- */
  function ripple(b, count) {
    for (let k = 0; k < count; k++) {
      const mesh = new THREE.Mesh(outlineGeo(b.w, b.d, 0.07), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
      mesh.position.set(b.cx, b.y + b.h + 0.01, b.cz);
      scene.add(mesh);
      rings.push({ mesh, own: true, ownMat: true, t: -k * 0.11, life: 0.65 });
    }
  }
  function sparkle(pos, w, d, color, n) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(cubeGeo, mat);
      const side = Math.random() < 0.5;
      const ex = side ? (Math.random() < 0.5 ? -1 : 1) * w / 2 : (Math.random() - 0.5) * w;
      const ez = side ? (Math.random() - 0.5) * d : (Math.random() < 0.5 ? -1 : 1) * d / 2;
      mesh.position.set(pos.x + ex, pos.y, pos.z + ez);
      const s = 0.05 + Math.random() * 0.07; mesh.scale.setScalar(s);
      scene.add(mesh);
      parts.push({ mesh, s, t: 0, life: 0.5 + Math.random() * 0.4, g: 7, v: new THREE.Vector3(ex * 1.2 + (Math.random() - 0.5), 2 + Math.random() * 3, ez * 1.2 + (Math.random() - 0.5)) });
    }
    parts.length && (parts[parts.length - 1].ownMat = true);
  }
  function dust(b, n = 10) {
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false });
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(gemGeo, mat);
      const a = Math.random() * TAU;
      mesh.position.set(b.cx + Math.cos(a) * b.w * 0.55, b.y + 0.05, b.cz + Math.sin(a) * b.d * 0.55);
      const s = 0.25 + Math.random() * 0.3; mesh.scale.setScalar(s);
      scene.add(mesh);
      parts.push({ mesh, s, t: 0, life: 0.45, g: -1, fade: true, v: new THREE.Vector3(Math.cos(a) * 1.5, 0.3, Math.sin(a) * 1.5) });
    }
    parts.length && (parts[parts.length - 1].ownMat = true);
  }
  function confetti(pos, n = 70) {
    const cols = ['#ff6b5a', '#ffc43d', '#3ddc97', '#5ab8ff', '#b28cff', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(cubeGeo, new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
      mesh.position.copy(pos);
      mesh.scale.set(0.12, 0.02, 0.07);
      scene.add(mesh);
      const a = Math.random() * TAU, sp = 2 + Math.random() * 4;
      parts.push({ mesh, s: 0, keep: true, ownMat: true, spin: true, t: 0, life: 1.8 + Math.random(), g: 4, v: new THREE.Vector3(Math.cos(a) * sp, 4 + Math.random() * 5, Math.sin(a) * sp) });
    }
  }
  function flash() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  function gainGems(k, pos, label) {
    if (run.kind === 'demo') return;
    run.gems += k; prog.gems += k; save();
    sfx.gem();
    sparkle(pos, 0.3, 0.3, '#3ddc97', 10);
    pop(`${label} ◆`, '#3ddc97');
    const g = $('gemN'); g.textContent = prog.gems; g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop');
  }
  function power(kind, pos) {
    if (run.kind === 'demo') return;
    sfx.power(); buzz(20);
    sparkle(pos, 0.4, 0.4, POWERS[kind].color, 18);
    if (kind === 'slow') run.slowLeft = 5;
    if (kind === 'auto') run.autoLeft = 2;
    if (kind === 'widen') { const b = topBlock(); resizeBlock(b, Math.max(b.w, run.base), Math.max(b.d, run.base)); }
    pop(POWERS[kind].name + '!', POWERS[kind].color);
  }

  /* ---------- HUD ---------- */
  function pop(text, color) {
    if (run && run.kind === 'demo') return;
    const b = document.createElement('b');
    b.textContent = text;
    if (color) b.style.setProperty('--c', color);
    const host = $('pops');
    while (host.children.length > 2) host.firstChild.remove();
    host.append(b);
    setTimeout(() => b.remove(), 1000);
  }
  let toastTimer = 0;
  function toast(title, text, icon = '!', ms = 3400) {
    const el = $('toast');
    el.className = 'toast'; el.innerHTML = '';
    const d = document.createElement('div'), ic = document.createElement('i'), tx = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    ic.className = 'ti'; ic.textContent = icon;
    b.textContent = title; s.textContent = text; tx.append(b, s); d.append(ic, tx); el.append(d);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.add('out'); toastTimer = setTimeout(() => { el.innerHTML = ''; }, 360); }, ms);
  }
  function hud() {
    if (!run || run.kind === 'demo') return;
    $('hNow').textContent = run.height;
    const lvl = !!run.lv;
    $('hGoal').textContent = lvl ? `/ ${run.lv.target}` : prog.endless > 0 ? `best ${Math.max(prog.endless, run.height)}` : '';
    $('barFill').style.width = `${Math.min(100, (run.height / (lvl ? run.lv.target : Math.max(10, run.prevBest))) * 100)}%`;
    $('gemN').textContent = prog.gems;
    const c = $('combo');
    const sig = run.combo >= 2 ? `×${run.combo}` : '';
    if (c.dataset.sig !== sig) {
      c.dataset.sig = sig; c.innerHTML = '';
      if (sig) { const s = document.createElement('span'); s.textContent = `Perfect streak ×${run.combo}`; if (run.combo >= 3) s.className = 'hot'; c.append(s); }
    }
  }
  function chips() {
    const want = [];
    const f = run && run.f;
    if (f && run.kind !== 'demo') {
      if (f.kind === 'rush') want.push(['rush', '» Rush']);
      if (f.kind === 'golden') want.push(['golden', '★ Golden']);
      if (f.kind === 'ice') want.push(['ice', '❄ Ice']);
      if (f.kind === 'heavy') want.push(['heavy', '▮ Heavy ×2']);
      if (f.kind === 'crumble') want.push(['crumble', '✷ Crumbly']);
      if (f.axis === 'd') want.push(['', '⤢ Diagonal']);
      if (f.pulse) want.push(['', '∿ Surging']);
      if (f.wind) want.push(['', '≋ Windy']);
      if (f.breath) want.push(['', '↔ Stretchy']);
      if (f.blink) want.push(['', '◐ Blink']);
      if (f.fickle) want.push(['', '⇄ Fickle']);
      if (f.drones) want.push(['drone', f.drones.length > 1 ? '⊕ 2 drones' : '⊕ Drone']);
      if (f.gem) want.push(['', '◆ Gem']);
      if (f.power) want.push(['power', `● ${POWERS[f.power].name}`]);
    }
    if (run && run.slowLeft > 0) want.push(['power', `Slow-mo ×${run.slowLeft}`]);
    if (run && run.autoLeft > 0) want.push(['power', `Auto-perfect ×${run.autoLeft}`]);
    const ch = $('chips');
    const sig = want.map((w) => w[1]).join('|');
    if (ch.dataset.sig === sig) return;
    ch.dataset.sig = sig; ch.innerHTML = '';
    for (const [cl, t] of want) { const s = document.createElement('span'); if (cl) s.className = cl; s.textContent = t; ch.append(s); }
  }
  const bumpHeight = () => { const s = $('hNow'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); };

  /* ---------- game flow ---------- */
  function showPlayUI() {
    for (const id of ['menu', 'levelSheet', 'shopSheet', 'pauseSheet', 'failSheet', 'winSheet']) $(id).hidden = true;
    $('hud').hidden = false;
    $('toast').innerHTML = '';
    $('pops').innerHTML = '';
    mode = 'play';
    zoomK = 0;
    last = performance.now();
  }
  function startLevel(n) {
    newRun('level', n);
    showPlayUI();
    const lv = run.lv;
    $('hudKick').textContent = lv.boss ? `Boss · ${lv.bossName}` : `Level ${n} · ${lv.tier}`;
    $('hud').querySelector('.meter').classList.remove('endless');
    prog.last = n; save();
    hud(); chips();
    $('hint').hidden = prog.seen.includes('tap');
    if (lv.intro) setTimeout(() => { if (run && run.n === n && mode === 'play') toast(`New: ${lv.intro.title}`, lv.intro.text, ICONS[lv.intro.k] || '!', 4200); }, 400);
    else if (lv.boss) toast(`Boss tower: ${lv.bossName}`, `Reach ${lv.target} floors through the storm.`, '♛', 3000);
    else if (n === 1) toast('Build to the goal', `Stack ${lv.target} floors to clear the level.`, '▲', 3200);
    GS.level(n);
  }
  function startEndless() {
    newRun('endless');
    showPlayUI();
    $('hudKick').textContent = 'Endless climb';
    $('hud').querySelector('.meter').classList.add('endless');
    hud(); chips();
    $('hint').hidden = prog.seen.includes('tap');
  }
  function startDaily() {
    const key = todayKey();
    newRun('daily', key);
    showPlayUI();
    $('hudKick').textContent = `Daily tower · ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
    $('hud').querySelector('.meter').classList.remove('endless');
    hud(); chips();
    toast('Daily tower', `The same ${run.lv.target}-floor tower for everyone today. First clear: +25 gems.`, '☀', 3200);
  }
  function retry() {
    if (!run) return;
    if (run.kind === 'level') startLevel(run.n); else if (run.kind === 'daily') startDaily(); else startEndless();
  }

  const reviveCost = () => (run.revives === 0 ? 15 : 35);
  function showFail() {
    if (mode !== 'over' || !run || run.kind === 'demo') return;
    const lvl = !!run.lv;
    $('failKick').textContent = run.kind === 'level' ? `Level ${run.n} · ${run.lv.tier}` : run.kind === 'daily' ? 'Daily tower' : 'Endless climb';
    const titles = { zap: 'Zapped!', crumble: 'Crumbled!', miss: 'Toppled!' };
    $('failTitle').textContent = lvl && run.height >= run.lv.target * 0.8 ? 'So close!' : titles[run.failReason] || 'Toppled!';
    $('failNum').textContent = run.height;
    $('failOf').textContent = lvl ? `of ${run.lv.target} floors` : 'floors';
    $('failArc').style.strokeDashoffset = String(314.16 * (1 - Math.min(1, run.height / (lvl ? run.lv.target : Math.max(10, prog.endless, run.height)))));
    let note = '';
    if (run.kind === 'endless') {
      const best = run.height > run.prevBest && run.prevBest > 0;
      if (run.height > prog.endless) { prog.endless = run.height; save(); }
      GS.score(run.height);
      note = best ? `New best height! ${run.perfects} perfect drops.` : `Best: ${prog.endless} floors · ${run.perfects} perfect drops`;
    } else if (run.kind === 'daily') {
      if (run.height > (prog.daily.key === run.lv.daily ? prog.daily.best : 0)) { prog.daily = { key: run.lv.daily, best: run.height, done: prog.daily.key === run.lv.daily && prog.daily.done }; save(); }
      note = `Today's best: ${prog.daily.best} of ${run.lv.target}`;
    } else {
      note = run.failReason === 'zap' ? 'Wait for the drone\'s beam to leave the tower before you tap.' : run.failReason === 'crumble' ? 'Crumbling slabs lose their ends unless dropped perfectly.' : `${run.perfects} perfect drops · ${run.lv.target - run.height} floors to go`;
    }
    $('failNote').textContent = note;
    const cost = reviveCost(), rb = $('bRevive');
    rb.hidden = run.revives >= 2;
    rb.disabled = prog.gems < cost;
    $('reviveCost').textContent = prog.gems < cost ? `Needs ${cost} gems (you have ${prog.gems})` : `${cost} gems · keep your tower`;
    $('hud').hidden = true;
    $('failSheet').hidden = false;
  }
  function revive() {
    const cost = reviveCost();
    if (mode !== 'over' || prog.gems < cost || run.revives >= 2) return;
    prog.gems -= cost; save();
    run.revives++;
    $('failSheet').hidden = true;
    $('hud').hidden = false;
    const b = topBlock();
    const want = run.base * 0.8;
    if (!b.ped && (b.w < want || b.d < want)) resizeBlock(b, Math.max(b.w, want), Math.max(b.d, want));
    run.reviveSlow = true;
    mode = 'play'; zoomK = 0; last = performance.now();
    sfx.revive();
    sparkle(new THREE.Vector3(b.cx, b.y + b.h, b.cz), b.w, b.d, '#ffc43d', 24);
    pop('Revived!', '#ffc43d');
    spawn();
    hud();
  }
  function win() {
    mode = 'won';
    run.f = null;
    sfx.win(); buzz([20, 40, 20]);
    const b = topBlock();
    confetti(new THREE.Vector3(b.cx, b.y + b.h + 0.3, b.cz));
    ripple(b, 3);
    pop(run.kind === 'daily' ? 'Daily cleared!' : 'Goal!', '#ffd23f');
    chips(); hud();
    let stars = 1, reward;
    if (run.kind === 'level') {
      const n = run.n, lv = run.lv;
      stars = 1 + (run.perfects >= lv.stars[0] ? 1 : 0) + (run.perfects >= lv.stars[1] && run.revives === 0 ? 1 : 0);
      prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
      prog.best[n] = Math.max(prog.best[n] || 0, run.perfects);
      if (n >= prog.unlocked) prog.unlocked = Math.min(N, n + 1);
      reward = 4 + Math.floor(n / 5) + stars * 2 + (lv.boss ? 15 : 0);
      GS.win(stars, { ms: Math.round(performance.now() - run.started) });
    } else {
      const first = !(prog.daily.key === run.lv.daily && prog.daily.done);
      reward = first ? 25 : 3;
      prog.daily = { key: run.lv.daily, best: run.lv.target, done: true };
    }
    prog.gems += reward;
    save();
    setTimeout(() => showWin(stars, reward), 1500);
  }
  function showWin(stars, reward) {
    if (mode !== 'won') return;
    const lv = run.lv, daily = run.kind === 'daily';
    $('winKick').textContent = daily ? 'Daily tower' : `${lv.tier}${lv.boss ? ' · Boss' : ''}`;
    $('winTitle').textContent = daily ? 'Daily tower cleared!' : run.n === N ? 'You reached The Summit!' : lv.boss ? `${lv.bossName} conquered!` : `Level ${run.n} complete!`;
    const st = $('winStars'); st.innerHTML = '';
    st.hidden = daily;
    for (let i = 0; i < 3; i++) { const s = document.createElement('i'); if (i < stars) s.className = 'on'; st.append(s); }
    const box = $('winStats'); box.innerHTML = '';
    for (const [v, l] of [[`${run.perfects}/${run.drops}`, 'perfect drops'], [`×${run.bestCombo}`, 'best streak'], [`+${reward}`, 'gems']]) {
      const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small');
      b.textContent = v; s.textContent = l; d.append(b, s); box.append(d);
    }
    let note = '';
    if (!daily) {
      if (stars === 3) note = 'Flawless stacking!';
      else if (stars === 2) note = `★★★ needs ${lv.stars[1]} perfect drops${run.revives ? ' and no revive' : ''}.`;
      else note = `★★ at ${lv.stars[0]} perfect drops, ★★★ at ${lv.stars[1]} with no revive.`;
    } else note = 'Come back tomorrow for a new tower.';
    $('winNote').textContent = note;
    $('bNext').hidden = daily || run.n >= N;
    $('bWinAgain').textContent = daily ? 'Play again' : 'Replay';
    $('hud').hidden = true;
    $('winSheet').hidden = false;
  }

  function pause() {
    if (mode !== 'play') return;
    mode = 'paused';
    $('pauseKick').textContent = run.kind === 'level' ? `Level ${run.n} · ${run.lv.tier}` : run.kind === 'daily' ? 'Daily tower' : 'Endless climb';
    const box = $('pauseStats'); box.innerHTML = '';
    for (const [v, l] of [[run.lv ? `${run.height}/${run.lv.target}` : run.height, 'height'], [run.perfects, 'perfects'], [`×${run.bestCombo}`, 'best streak']]) {
      const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small');
      b.textContent = v; s.textContent = l; d.append(b, s); box.append(d);
    }
    syncToggles();
    $('pauseSheet').hidden = false;
  }
  function resume() { $('pauseSheet').hidden = true; mode = 'play'; last = performance.now(); }

  /* ---------- input ---------- */
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (e.button !== undefined && e.button > 0) return;
    audio();
    if (mode === 'play') { e.preventDefault(); drop(); }
  });
  addEventListener('keydown', (e) => {
    const sheetOpen = (id) => !$(id).hidden;
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
      if (e.target.closest && e.target.closest('button') && mode !== 'play') return; // let the focused button work
      e.preventDefault();
      if (e.repeat) return;
      audio();
      if (mode === 'play') drop();
      else if (mode === 'paused') resume();
      else if (sheetOpen('winSheet')) (!$('bNext').hidden ? $('bNext') : $('bWinAgain')).click();
      else if (sheetOpen('failSheet')) $('bRetry').click();
      return;
    }
    if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      if (mode === 'play') pause();
      else if (mode === 'paused') resume();
      else for (const id of ['levelSheet', 'shopSheet']) if (sheetOpen(id)) $(id).hidden = true;
    }
    if (e.code === 'KeyR' && (mode === 'play' || mode === 'over')) retry();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

  /* ---------- menus ---------- */
  function iso(cx, cy, w, d, h, color, cls = '') {
    const p = (x, z, y) => `${(cx + (x - z) * 0.866).toFixed(1)},${(cy + (x + z) * 0.5 - y).toFixed(1)}`;
    const a = w / 2, b = d / 2, c = new THREE.Color(color);
    const sh = (k) => `#${c.clone().multiplyScalar(k).getHexString()}`;
    return `<g class="${cls}"><polygon points="${p(a, -b, h)} ${p(a, b, h)} ${p(a, b, 0)} ${p(a, -b, 0)}" fill="${sh(0.78)}"/>` +
      `<polygon points="${p(-a, b, h)} ${p(a, b, h)} ${p(a, b, 0)} ${p(-a, b, 0)}" fill="${sh(0.9)}"/>` +
      `<polygon points="${p(-a, -b, h)} ${p(a, -b, h)} ${p(a, b, h)} ${p(-a, b, h)}" fill="${sh(1)}"/></g>`;
  }
  // an isometric stack of slabs, bottom up; with slide the top one glides back and forth
  function stackSVG(colors, cx, cy, size, th, slide) {
    let s = '';
    colors.forEach((c, i) => { s += iso(cx, cy - i * th, size, size, th, c, slide && i === colors.length - 1 ? 'slide' : ''); });
    return s;
  }
  function drawLogo() {
    const s = skin();
    const cols = [0, 1, 2, 3, 4, 5].map((i) => `#${blockColor(i * 5 + 2).getHexString()}`);
    if (s.rainbow) cols.forEach((_, i) => { cols[i] = `#${new THREE.Color().setHSL(i * 0.15, 0.78, 0.62).getHexString()}`; });
    $('logo').innerHTML = stackSVG(cols, 100, 118, 74, 13, true);
  }
  function syncToggles() {
    const set = (id, on, label) => { const b = $(id); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${label} ${on ? 'on' : 'off'}`); };
    set('bSound', prog.sound, 'Sound'); set('bBuzz', prog.vibe, 'Vibration');
    set('pSound', prog.sound, 'Sound'); set('pBuzz', prog.vibe, 'Vibration');
  }
  function toggleSound() { prog.sound = !prog.sound; save(); syncToggles(); if (prog.sound) { audio(); sfx.click(); } }
  function toggleBuzz() { prog.vibe = !prog.vibe; save(); syncToggles(); if (prog.vibe && canBuzz()) try { navigator.vibrate(30); } catch (e) { /* no */ } }

  function toMenu() {
    mode = 'menu';
    for (const id of ['hud', 'levelSheet', 'shopSheet', 'pauseSheet', 'failSheet', 'winSheet', 'hint']) $(id).hidden = true;
    $('toast').innerHTML = ''; $('pops').innerHTML = '';
    refreshMenu();
    $('menu').hidden = false;
    startDemo();
  }
  function startDemo() { demoMute = true; newRun('demo'); demoMute = false; }
  function refreshMenu() {
    const next = Math.min(prog.unlocked, N);
    $('playLbl').textContent = prog.unlocked > 1 ? 'Continue' : 'Play';
    $('playSub').textContent = `Level ${next} · ${ST.tierOf(next).name}${next % 10 === 0 ? ' · Boss' : ''}`;
    $('endlessSub').textContent = prog.endless ? `Best: ${prog.endless} floors` : 'How high can you go?';
    const k = todayKey(), dd = prog.daily.key === k;
    $('dailySub').textContent = dd && prog.daily.done ? 'Cleared today' : dd && prog.daily.best ? `Best today: ${prog.daily.best}/30` : 'New tower today';
    $('bDaily').classList.toggle('done', dd && prog.daily.done);
    $('levelsSub').textContent = `${Object.keys(prog.stars).length} / ${N} cleared`;
    $('shopSub').textContent = `${prog.blocks.length + prog.skies.length - 1} of ${BLOCKS.length + SKIES.length - 1} owned`;
    $('menuGems').textContent = prog.gems;
    drawLogo();
  }
  const click = (fn) => () => { audio(); sfx.click(); fn(); };
  $('bPlay').onclick = click(() => startLevel(Math.min(prog.unlocked, N)));
  $('bEndless').onclick = click(startEndless);
  $('bDaily').onclick = click(startDaily);
  $('bLevels').onclick = click(() => openLevels(ST.tierOf(Math.min(prog.unlocked, N)).name));
  $('bShop').onclick = click(() => openShop('blocks'));
  $('bPause').onclick = () => { sfx.click(); pause(); };
  $('bResume').onclick = click(resume);
  $('bRestart').onclick = click(retry);
  $('bQuit').onclick = click(toMenu);
  $('bRetry').onclick = click(retry);
  $('bRevive').onclick = revive;
  $('bFailMenu').onclick = click(toMenu);
  $('bWinMenu').onclick = click(toMenu);
  $('bWinAgain').onclick = click(retry);
  $('bNext').onclick = click(() => startLevel(Math.min(N, run.n + 1)));
  $('bSound').onclick = toggleSound; $('pSound').onclick = toggleSound;
  $('bBuzz').onclick = toggleBuzz; $('pBuzz').onclick = toggleBuzz;
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => { b.closest('.sheet').hidden = true; sfx.click(); refreshMenu(); };
  for (const s of document.querySelectorAll('.sheet')) s.addEventListener('pointerdown', (e) => { if (e.target === s && (s.id === 'levelSheet' || s.id === 'shopSheet')) { s.hidden = true; refreshMenu(); } });
  for (const b of document.querySelectorAll('#shopTabs button')) b.onclick = click(() => openShop(b.dataset.tab));

  function openLevels(tierName) {
    const tabs = $('tierTabs'); tabs.innerHTML = '';
    ST.TIERS.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = t.name;
      b.setAttribute('aria-selected', String(t.name === tierName));
      b.onclick = click(() => openLevels(t.name));
      tabs.append(b);
    });
    const ti = ST.TIERS.findIndex((x) => x.name === tierName), t = ST.TIERS[ti];
    $('tierNote').textContent = TIER_NOTES[ti];
    const grid = $('levelGrid'); grid.innerHTML = '';
    for (let n = t.from; n <= t.to; n++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `lvb t${ti}` + (n % 10 === 0 ? ' boss' : '');
      b.textContent = n;
      const lvName = n % 10 === 0 ? `Level ${n} · Boss: ${ST.BOSSES[n / 10 - 1]}` : `Level ${n}`;
      b.title = lvName; b.setAttribute('aria-label', lvName + (prog.stars[n] ? `, ${prog.stars[n]} stars` : ''));
      const st = prog.stars[n] || 0;
      if (st) { const s = document.createElement('small'); s.textContent = '★'.repeat(st); b.append(s); }
      if (n === Math.min(prog.unlocked, N)) b.classList.add('cur');
      b.disabled = !isOpen(n);
      b.onclick = click(() => startLevel(n));
      grid.append(b);
    }
    const total = Object.values(prog.stars).reduce((a, x) => a + x, 0);
    $('levelSum').textContent = `★ ${total} / ${N * 3}`;
    $('levelSheet').hidden = false;
  }

  function openShop(tab) {
    for (const b of document.querySelectorAll('#shopTabs button')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    $('shopGems').textContent = prog.gems;
    const grid = $('shopGrid'); grid.innerHTML = '';
    const items = tab === 'blocks' ? BLOCKS : SKIES;
    for (const it of items) {
      const ownedList = tab === 'blocks' ? prog.blocks : prog.skies;
      const owned = ownedList.includes(it.id) || it.price === 0;
      const on = (tab === 'blocks' ? prog.block : prog.sky) === it.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sk' + (on ? ' on' : '') + (owned ? '' : ' locked') + (!owned && prog.gems < it.price ? ' poor' : '');
      const sw = document.createElement('i'); sw.className = 'sw';
      if (tab === 'blocks') {
        const cols = it.rainbow ? [0, 1, 2, 3].map((i) => `#${new THREE.Color().setHSL(i * 0.2, 0.78, 0.62).getHexString()}`) : [0, 1, 2, 3].map((i) => it.pal[i % it.pal.length]);
        sw.style.background = 'linear-gradient(180deg, #e9f2ff, #cfe2ff)';
        sw.innerHTML = `<svg viewBox="0 0 74 58">${stackSVG(cols, 37, 44, 30, 8, false)}</svg>`;
      } else if (it.g) {
        sw.style.background = `linear-gradient(180deg, ${it.g[2][0]}, ${it.g[1][1]} 70%, ${it.g[0][1]})`;
        sw.innerHTML = '<svg viewBox="0 0 74 58"><ellipse cx="37" cy="47" rx="20" ry="5" fill="#79d45a"/><path d="M17 47 L37 58 L57 47 Z" fill="#8a6a5c"/><rect x="32" y="22" width="10" height="25" rx="1.5" fill="#fff" opacity="0.92"/></svg>';
      } else {
        sw.style.background = 'conic-gradient(from 200deg, #5fb4ff, #ffd8b8, #55d6be, #ff8a5b, #b79bff, #5fb4ff)';
        sw.innerHTML = '<svg viewBox="0 0 74 58"><text x="37" y="36" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Fredoka, sans-serif">AUTO</text></svg>';
      }
      const name = document.createElement('span'); name.textContent = it.name;
      const sm = document.createElement('small');
      if (on) sm.textContent = 'In use';
      else if (owned) sm.textContent = 'Tap to use';
      else { const g = document.createElement('i'); g.className = 'gem'; sm.append(g, String(it.price)); }
      b.append(sw, name, sm);
      b.setAttribute('aria-label', `${it.name}${on ? ', in use' : owned ? ', owned' : `, costs ${it.price} gems`}`);
      b.onclick = () => {
        audio();
        if (!owned) {
          if (prog.gems < it.price) { sfx.click(); toast('Not enough gems', `You need ${it.price - prog.gems} more. Clear levels and grab gem slabs.`, '◆', 2400); return; }
          prog.gems -= it.price; ownedList.push(it.id); sfx.buy();
        } else sfx.click();
        if (tab === 'blocks') prog.block = it.id; else prog.sky = it.id;
        save();
        if (run && run.kind === 'demo') { if (tab === 'skies') sky = skyFor(run); else startDemo(); }
        refreshMenu();
        openShop(tab);
      };
      grid.append(b);
    }
    $('shopSheet').hidden = false;
  }

  /* ---------- frame ---------- */
  let last = performance.now();
  const look = new THREE.Vector3();
  let skySig = '';
  function updateSky(floors) {
    const g = sky.g;
    let k = 0;
    while (k < SKY_AT.length - 2 && floors > SKY_AT[k + 1]) k++;
    const f = clamp((floors - SKY_AT[k]) / (SKY_AT[k + 1] - SKY_AT[k]), 0, 1);
    const top = tmpC.set(g[k][0]).lerp(tmpC2.set(g[k + 1][0]), f).getStyle();
    const bot = tmpC.set(g[k][1]).lerp(tmpC2.set(g[k + 1][1]), f).getStyle();
    const sig = top + bot;
    if (sig !== skySig) {
      skySig = sig;
      const r = document.documentElement.style;
      r.setProperty('--sky1', top); r.setProperty('--sky2', bot);
    }
    const sk = clamp((floors - 34) / 36, 0, 1);
    starMat.opacity = Math.max(sk, sky.stars || 0);
    moon.material.opacity = Math.min(1, clamp((floors - 45) / 30, 0, 1) * 0.95 + (sky.stars || 0) * 0.3);
    hemi.groundColor.set(g[Math.min(k + 1, 3)][1]);
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (run) {
      demoMute = run.kind === 'demo';
      const playing = mode === 'play' || mode === 'menu';
      if (playing) run.t += dt;
      // the slab moves
      if (playing && run.f) {
        if (run.sliding) {
          const s = run.sliding;
          s.t += dt;
          const k = Math.min(1, s.t / 0.3), e = 1 - Math.pow(1 - k, 3);
          s.u = s.u0 + (s.u1 - s.u0) * e;
          placeSlab();
          if (k >= 1) resolve(s.u1, s.L, false);
        } else {
          const steps = Math.ceil(dt / (1 / 240));
          for (let i = 0; i < steps; i++) ST.step(run.st, run.f, dt / steps);
          placeSlab();
          if (mode === 'menu') demoAI();
        }
      }
      // drones
      const f = run.f && (mode === 'play' || mode === 'menu') ? run.f : null;
      const top = topBlock();
      drones.forEach((dr, j) => {
        const on = !!(f && f.drones && f.drones[j]);
        dr.g.visible = on;
        if (!on) return;
        const half = perpHalf(top, f), q = ST.droneAt(f, j, run.st.t, half);
        const y = topY() + f.h * H + 1.35 + j * 0.35;
        if (f.axis === 'x') dr.g.position.set(top.cx, y, top.cz + q); else dr.g.position.set(top.cx + q, y, top.cz);
        const hit = Math.abs(q) < half + ST.DRONE_HIT;
        const len = y - topY() - 0.01;
        dr.beam.scale.set(1, len, 1);
        dr.spot.position.y = -len;
        dr.beam.material.opacity = hit ? 0.42 : 0.14;
        dr.spot.material.opacity = hit ? 0.75 : 0.25;
        dr.eye.material.color.set(hit ? '#ff1f4b' : '#ffb3c0');
        for (const r of dr.rotors) r.rotation.y += dt * 40;
        dr.g.rotation.z = Math.cos(run.st.t * f.drones[j].w + f.drones[j].ph) * 0.18 * (f.axis === 'x' ? 0 : 1);
        dr.g.rotation.x = Math.cos(run.st.t * f.drones[j].w + f.drones[j].ph) * -0.18 * (f.axis === 'x' ? 1 : 0);
      });
      // wind streaks
      const windOn = f && f.wind;
      for (const m of streaks) {
        const u = m.userData;
        if (!windOn) { m.material.opacity = Math.max(0, m.material.opacity - dt * 3); continue; }
        u.p += dt * (0.5 + Math.abs(f.wind) * 1.2) * 0.8;
        if (u.p > 1) { u.p -= 1; u.y = Math.random(); u.o = Math.random() * 2 - 1; }
        const dir = Math.sign(f.wind), span = 14, p = (u.p - 0.5) * span * dir;
        const along = f.axis === 'x' ? [1, 0] : f.axis === 'z' ? [0, 1] : [1 / R2, -1 / R2];
        const side = [-along[1], along[0]];
        m.position.set(top.cx + along[0] * p + side[0] * u.o * 3.2, topY() + 0.2 + u.y * 1.8, top.cz + along[1] * p + side[1] * u.o * 3.2);
        m.rotation.y = -Math.atan2(along[1], along[0]);
        m.scale.x = 0.8 + Math.abs(f.wind) * 2.4;
        m.material.opacity = Math.sin(u.p * Math.PI) * 0.55;
      }
      // blocks settle and grow
      for (const b of run.blocks) {
        if (b.land) { b.land = Math.max(0, b.land - dt * 9); b.mesh.position.y = b.y + 0.18 * b.land * b.land; }
        if (b.grow) {
          b.grow = Math.max(0, b.grow - dt * 5);
          const k = b.grow * b.grow;
          b.mesh.scale.x += (1 - b.mesh.scale.x) * (1 - k);
          b.mesh.scale.z += (1 - b.mesh.scale.z) * (1 - k);
          if (!b.grow) b.mesh.scale.set(1, 1, 1);
        }
      }
      // camera: follows the top; pulls back to show the whole tower after a fall or a win
      const ty = topY();
      camTop += (ty - camTop) * Math.min(1, dt * 4);
      lookX += (top.cx - lookX) * Math.min(1, dt * 3);
      lookZ += (top.cz - lookZ) * Math.min(1, dt * 3);
      const wantZoom = mode === 'over' || mode === 'won' ? 1 : 0;
      zoomK += (wantZoom - zoomK) * Math.min(1, dt * 1.6);
      const tall = ty + PED;
      const D = baseDist + zoomK * Math.max(0, tall * 1.45 + 6 - baseDist) * (mode === 'menu' ? 0 : 1);
      const ly = camTop + 1.5 + ((ty - PED) / 2 - 1.5 - camTop) * zoomK;
      const theta = mode === 'menu' ? Math.PI / 4 + run.t * 0.12 : Math.PI / 4 + Math.sin(run.t * 0.23) * 0.05;
      const elev = 0.52;
      const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0, sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      shake = Math.max(0, shake - dt * 1.6);
      look.set(lookX * (1 - zoomK) + sx * 0.3, ly + sy * 0.3, lookZ * (1 - zoomK));
      camera.position.set(look.x + Math.cos(theta) * Math.cos(elev) * D + sx, look.y + Math.sin(elev) * D + sy, look.z + Math.sin(theta) * Math.cos(elev) * D);
      camera.lookAt(look);
      sun.position.set(look.x - 6, look.y + 14, look.z + 8);
      sun.target.position.copy(look);
      const sc = sun.shadow.camera, ext = 7 + zoomK * tall * 0.6;
      if (Math.abs(sc.right - ext) > 0.2) { sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.updateProjectionMatrix(); }
      stars.position.set(camera.position.x, camera.position.y, camera.position.z);
      moon.position.set(camera.position.x - 70, camera.position.y + 40, camera.position.z - 90);
      updateSky(camTop / H);
      // only draw what is near the camera
      const cull = zoomK < 0.05;
      for (const b of run.blocks) b.mesh.visible = !cull || b.y + b.h > camTop - 30;
      // boss storm
      if (run.lv && run.lv.boss && mode === 'play') {
        flashT -= dt;
        if (flashT < 0) { flashT = 6 + Math.random() * 7; $('flash').style.background = '#ffffff'; flash(); sfx.thunder(); }
      }
      demoMute = false;
    }
    // scenery drifts
    const tt = now / 1000;
    for (const c of clouds) {
      const u = c.userData;
      if (u.low) u.a += u.w * dt; // the cloud sea turns; the high clouds sway but stay behind the tower
      const a = u.low ? u.a : u.a + Math.sin(tt * Math.abs(u.w) * 4 + u.r) * 0.25;
      c.position.set(Math.cos(a) * u.r, u.y + Math.sin(tt * 0.3 + u.r) * 0.2, Math.sin(a) * u.r);
    }
    for (const b of balloons) { const u = b.userData, a = u.a + Math.sin(tt * 0.05 + u.ph) * 0.45; b.position.set(Math.cos(a) * u.r, u.y + Math.sin(tt * 0.6 + u.ph) * 0.35, Math.sin(a) * u.r); b.rotation.y = tt * 0.1; }
    if (goal.visible) {
      // the goal frame fades in as the tower gets near it (far above it would only sit behind the HUD)
      const near = mode === 'won' || mode === 'over' ? 1 : clamp(1 - (goal.position.y - camTop - 2.4) / 1.6, 0, 1);
      goalMat.opacity = near * (0.55 + 0.3 * Math.sin(tt * 3));
      goalLabel.material.opacity = near;
    }
    // effects
    for (let i = debris.length - 1; i >= 0; i--) {
      const f = debris[i];
      f.t += dt;
      f.v.y -= 22 * dt;
      f.mesh.position.addScaledVector(f.v, dt);
      f.mesh.rotation.x += f.w.x * dt; f.mesh.rotation.y += f.w.y * dt; f.mesh.rotation.z += f.w.z * dt;
      const p = f.mesh.position;
      if (p.y < -PED + 0.15 && p.y > -PED - 1 && Math.hypot(p.x, p.z) < 5.4 && f.v.y < 0) { p.y = -PED + 0.15; f.v.y *= -0.3; f.v.x *= 0.5; f.v.z *= 0.5; f.w.multiplyScalar(0.4); }
      if (f.t > f.life - 0.5) f.mesh.scale.setScalar(Math.max(0.001, (f.life - f.t) / 0.5));
      if (f.t >= f.life) { scene.remove(f.mesh); if (f.own) f.mesh.geometry.dispose(); debris.splice(i, 1); }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const f = parts[i];
      f.t += dt;
      f.v.y -= f.g * dt;
      if (f.spin) { f.v.multiplyScalar(1 - dt * 1.2); f.mesh.rotation.x += dt * 7; f.mesh.rotation.z += dt * 5; }
      f.mesh.position.addScaledVector(f.v, dt);
      const k = 1 - f.t / f.life;
      if (f.fade) f.mesh.material.opacity = Math.max(0, k * 0.8);
      else if (!f.keep) f.mesh.scale.setScalar(Math.max(0.001, f.s * k));
      if (f.t >= f.life) { scene.remove(f.mesh); if (f.ownMat) f.mesh.material.dispose(); parts.splice(i, 1); }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const f = rings[i];
      f.t += dt;
      if (f.t < 0) continue;
      const k = f.t / f.life;
      f.mesh.scale.set(1 + k * 0.45, 1, 1 + k * 0.45);
      f.mesh.material.opacity = Math.max(0, 0.95 * (1 - k));
      if (f.t >= f.life) { scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); rings.splice(i, 1); }
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  /* the menu's background tower stacks itself */
  function demoAI() {
    const f = run.f, st = run.st;
    if (!f || run.t - run.spawnT < 0.3) return;
    if (run.aiFor !== run.idx) { run.aiFor = run.idx; run.aiErr = Math.random() < 0.7 ? 0 : (Math.random() - 0.5) * 0.7; }
    const land = st.u + (f.ice ? f.ice * st.dir : 0);
    const off = f.axis === 'd' ? land / R2 : land;
    if (Math.abs(off - run.aiErr) > 0.05) return;
    if (ST.stretch(f, st) < 0.95 || ST.droneOn(f, st.t, perpHalf(run.slab.top, f))) return;
    const keep = mode; mode = 'play'; drop(); if (mode === 'play') mode = keep;
  }

  /* read-only state for automated play-testing; only with #qa in the URL */
  if (location.hash === '#qa') {
    window.stackTowerQA = () => run && {
      mode, kind: run.kind, height: run.height, perfects: run.perfects, combo: run.combo, gems: prog.gems, revives: run.revives,
      f: run.f, u: run.st && run.st.u, dir: run.st && run.st.dir, t: run.st && run.st.t, tol: run.tol, sliding: !!run.sliding,
      top: run.blocks.length && (({ cx, cz, w, d }) => ({ cx, cz, w, d }))(topBlock()),
      droneOn: !!(run.f && run.st && ST.droneOn(run.f, run.st.t, perpHalf(topBlock(), run.f))), stretch: run.f && run.st ? ST.stretch(run.f, run.st) : 1,
    };
  }

  /* ---------- go ---------- */
  resize();
  syncToggles();
  toMenu();
  requestAnimationFrame(frame);
}
