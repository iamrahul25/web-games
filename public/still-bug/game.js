/* Still Bug: dozens of twitching insects, one of them perfectly still. Find it. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const BW = 360, BH = 560;
  const KEY = 'still-bug-v1';
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- levels ----------
  const NAMES = [
    'First Look', 'Buzzing', 'Sharp Eyes', 'Crowd', 'House Party', 'Spotted', 'Decoy', 'Ladybird Lane', 'Quiet Ones', 'Freeze',
    'Ant Hill', 'Picnic', 'Trail', 'Drift', 'Steady Gaze', 'Garden Floor', 'Beetlemania', 'Wanderers', 'Hive Mind', 'Blink',
    'Swarm', 'Bloodsuckers', 'Mixed Bag', 'Micro', 'Hush', 'Night Shift', 'Infestation', 'Hairline', 'Statue', 'Master of Stillness',
  ];
  const BGS = ['paper', 'wood', 'leaf', 'tile', 'sand'];
  function levelDef(i) {
    const f = (i - 1) / 29;
    const species = i <= 5 ? ['fly'] : i <= 10 ? ['fly', 'ladybug'] : i <= 15 ? ['fly', 'ladybug', 'ant'] : i <= 20 ? ['fly', 'ant', 'beetle', 'bee'] : ['fly', 'ladybug', 'ant', 'beetle', 'bee', 'mosquito'];
    const limit = 40 + Math.round(i * 1.2);
    const t3 = Math.round(7 + i * 0.85);
    return {
      id: i, name: NAMES[i - 1], species,
      count: Math.round(10 + i * 2.6),
      amp: 1 - 0.6 * f,
      offMax: 0.25 + 2.0 * f, onMin: 0.55 - 0.25 * f, onMax: 1.5 - 0.6 * f,
      decoys: i < 7 ? 0 : Math.floor((i - 5) / 2),
      sizeVar: i < 8 ? 0.1 : 0.15 + 0.35 * f,
      drift: i >= 14 ? 2 + (i - 14) * 0.35 : 0,
      walkers: i >= 18 ? 1 + Math.floor((i - 18) / 4) : 0,
      lull: i >= 25,
      limit, t3, t2: Math.round(t3 * 2.2),
      bg: BGS[(i - 1) % BGS.length],
    };
  }
  const LEVELS = Array.from({ length: 30 }, (_, k) => levelDef(k + 1));
  const TOTAL = LEVELS.length;

  let prog = { unlocked: 1, stars: {}, best: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null, hum = null;
  function A() {
    if (!soundOn) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.07, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function startHum() {
    const a = A(); if (!a || hum) return;
    const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sawtooth'; o.frequency.value = 196; o2.type = 'sawtooth'; o2.frequency.value = 203;
    f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 2.5;
    g.gain.value = 0.012; lfo.frequency.value = 0.35; lg.gain.value = 0.008;
    lfo.connect(lg).connect(g.gain);
    o.connect(f); o2.connect(f); f.connect(g).connect(a.destination);
    o.start(); o2.start(); lfo.start();
    hum = { stop: () => { try { g.gain.setTargetAtTime(0, a.currentTime, 0.2); setTimeout(() => { o.stop(); o2.stop(); lfo.stop(); }, 800); } catch (e) {} } };
  }
  function stopHum() { if (hum) { hum.stop(); hum = null; } }
  const sfx = {
    found: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, i * 0.07)),
    wrong: () => { tone(150, 0.25, 'sawtooth', 0.05, 0, 110); tone(220, 0.2, 'square', 0.025); },
    flee: () => tone(320, 0.5, 'sawtooth', 0.02, 0, 900),
    tick: () => tone(1500, 0.03, 'square', 0.02),
    lose: () => [440, 349, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.07, i * 0.15)),
    tap: () => tone(700, 0.05, 'sine', 0.04),
  };

  // ---------- insect anatomy (body length = 1, head toward -y) ----------
  // legs: [attachY, attachX, swing°, knee°, ankle°, femur, tibia, tarsus]
  const SPEC = {
    fly: { legs: [[-0.1, 0.09, -45, -40, -15, 0.2, 0.22, 0.14], [-0.04, 0.11, 5, 35, 15, 0.22, 0.25, 0.15], [0.03, 0.1, 40, 35, 15, 0.25, 0.28, 0.17]], legW: 0.03, legC: '#1d1a18', wing: { at: [0.06, -0.06], len: 0.52, w: 0.17, base: 22, tint: [228, 234, 240] }, ant: null, hairy: true, name: 'houseflies' },
    ladybug: { legs: [[-0.18, 0.12, -40, -30, -10, 0.12, 0.12, 0.08], [-0.02, 0.2, 10, 30, 10, 0.12, 0.13, 0.08], [0.12, 0.2, 45, 30, 10, 0.13, 0.14, 0.09]], legW: 0.035, legC: '#121010', wing: null, ant: { at: [0.05, -0.4], a: -75, l1: 0.08, l2: 0.06, bend: 25, w: 0.016, c: '#151212' }, name: 'ladybugs' },
    ant: { legs: [[-0.16, 0.05, -35, -35, -15, 0.22, 0.26, 0.16], [-0.11, 0.06, 0, 40, 15, 0.24, 0.28, 0.17], [-0.05, 0.06, 35, 40, 15, 0.3, 0.34, 0.2]], legW: 0.025, legC: null, wing: null, ant: { at: [0.04, -0.42], a: -60, l1: 0.2, l2: 0.22, bend: -70, w: 0.018, c: null }, name: 'ants' },
    beetle: { legs: [[-0.18, 0.14, -40, -35, -10, 0.16, 0.18, 0.1], [0.0, 0.2, 10, 35, 10, 0.17, 0.19, 0.11], [0.12, 0.2, 45, 35, 10, 0.19, 0.21, 0.12]], legW: 0.035, legC: '#12210f', wing: null, ant: { at: [0.06, -0.43], a: -70, l1: 0.16, l2: 0.14, bend: 20, w: 0.02, c: '#152313', beads: true }, name: 'beetles' },
    bee: { legs: [[-0.12, 0.12, -40, -35, -15, 0.18, 0.2, 0.13], [-0.06, 0.14, 10, 35, 15, 0.2, 0.22, 0.14], [0.0, 0.13, 45, 35, 15, 0.24, 0.27, 0.18]], legW: 0.035, legC: '#2a2118', wing: { at: [0.07, -0.1], len: 0.42, w: 0.15, base: 26, tint: [245, 232, 205] }, ant: { at: [0.05, -0.4], a: -70, l1: 0.1, l2: 0.12, bend: -45, w: 0.018, c: '#1f1712' }, hairy: true, name: 'bees' },
    mosquito: { legs: [[-0.12, 0.05, -60, -25, -10, 0.3, 0.4, 0.3], [-0.1, 0.06, 10, 25, 10, 0.32, 0.42, 0.32], [-0.07, 0.06, 55, 25, 10, 0.35, 0.48, 0.36]], legW: 0.014, legC: '#3b342e', wing: { at: [0.04, -0.12], len: 0.48, w: 0.08, base: 14, tint: [222, 226, 230] }, ant: { at: [0.02, -0.3], a: -80, l1: 0.1, l2: 0.06, bend: 10, w: 0.012, c: '#3b342e', plume: true }, name: 'mosquitoes' },
  };
  const ANT_COLORS = [['#1a1412', '#3a2b25'], ['#5a1d0e', '#a3401f'], ['#2b1a10', '#6e3b1d']];

  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }

  function drawBody(c, b) {
    const sp = b.species, r = b.rnd;
    // soft shadow
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.22)';
    const sh = { fly: [0.22, 0.42], ladybug: [0.33, 0.42], ant: [0.13, 0.46], beetle: [0.27, 0.45], bee: [0.2, 0.42], mosquito: [0.08, 0.38] }[sp];
    ell(c, 0.05, 0.07, sh[0], sh[1]); c.fill();
    c.restore();
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (sp === 'fly') {
      // abdomen with the grey checker of a housefly
      const g = c.createRadialGradient(-0.06, 0.12, 0.02, 0, 0.2, 0.3);
      g.addColorStop(0, '#8d8780'); g.addColorStop(0.6, '#4b4642'); g.addColorStop(1, '#1f1c1a');
      c.fillStyle = g; ell(c, 0, 0.2, 0.2, 0.27); c.fill();
      c.save(); ell(c, 0, 0.2, 0.2, 0.27); c.clip();
      for (let s = 0; s < 4; s++) {
        const y = 0.02 + s * 0.11;
        c.fillStyle = s % 2 ? 'rgba(190,182,170,0.35)' : 'rgba(170,160,150,0.28)';
        c.fillRect(s % 2 ? -0.2 : 0.0, y, 0.2, 0.08);
        c.fillRect(s % 2 ? 0.0 : -0.2, y + 0.04, 0.2, 0.05);
        c.strokeStyle = 'rgba(20,18,16,0.55)'; c.lineWidth = 0.012;
        c.beginPath(); c.ellipse(0, y - 0.03, 0.21, 0.06, 0, 0.15, Math.PI - 0.15); c.stroke();
      }
      c.restore();
      // thorax with dark stripes and bristles
      const tg = c.createRadialGradient(-0.05, -0.13, 0.01, 0, -0.08, 0.19);
      tg.addColorStop(0, '#77716a'); tg.addColorStop(1, '#2a2725');
      c.fillStyle = tg; ell(c, 0, -0.08, 0.17, 0.17); c.fill();
      c.strokeStyle = 'rgba(15,13,12,0.8)'; c.lineWidth = 0.022;
      for (const x of [-0.08, -0.03, 0.03, 0.08]) { c.beginPath(); c.moveTo(x, -0.21); c.quadraticCurveTo(x * 1.1, -0.08, x * 0.8, 0.05); c.stroke(); }
      c.strokeStyle = '#0d0b0a'; c.lineWidth = 0.008;
      for (let k = 0; k < 22; k++) {
        const a = (k / 22) * TAU, x = Math.cos(a) * 0.16, y = -0.08 + Math.sin(a) * 0.16;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.25, -0.08 + (y + 0.08) * 1.25); c.stroke();
      }
      // head and the big red compound eyes
      c.fillStyle = '#2e2a27'; ell(c, 0, -0.29, 0.16, 0.1); c.fill();
      c.fillStyle = '#d8d0b8'; ell(c, 0, -0.33, 0.05, 0.05); c.fill();
      for (const s of [-1, 1]) {
        const eg = c.createRadialGradient(s * 0.08, -0.33, 0.01, s * 0.1, -0.3, 0.11);
        eg.addColorStop(0, '#d0402e'); eg.addColorStop(0.7, '#7c160d'); eg.addColorStop(1, '#3b0805');
        c.fillStyle = eg; ell(c, s * 0.1, -0.3, 0.085, 0.1, s * 0.3); c.fill();
        c.save(); ell(c, s * 0.1, -0.3, 0.085, 0.1, s * 0.3); c.clip();
        c.fillStyle = 'rgba(255,170,150,0.22)';
        for (let yy = -0.4; yy < -0.2; yy += 0.022) for (let xx = s * 0.02; Math.abs(xx) < 0.19; xx += s * 0.022) { c.beginPath(); c.arc(xx + ((yy * 100) % 2 ? 0.011 : 0), yy, 0.005, 0, TAU); c.fill(); }
        c.restore();
        c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, s * 0.08, -0.35, 0.025, 0.014, -0.5); c.fill();
      }
    } else if (sp === 'ladybug') {
      c.fillStyle = '#111'; ell(c, 0, -0.36, 0.11, 0.07); c.fill();
      c.fillStyle = '#f5f0e6'; ell(c, -0.05, -0.38, 0.022, 0.016); c.fill(); ell(c, 0.05, -0.38, 0.022, 0.016); c.fill();
      c.fillStyle = '#141212'; c.beginPath(); c.ellipse(0, -0.22, 0.24, 0.12, 0, Math.PI, 0); c.lineTo(0.24, -0.2); c.lineTo(-0.24, -0.2); c.fill();
      c.fillStyle = '#f4efe2'; ell(c, -0.15, -0.24, 0.05, 0.04); c.fill(); ell(c, 0.15, -0.24, 0.05, 0.04); c.fill();
      const hue = b.hue;
      const g = c.createRadialGradient(-0.1, -0.05, 0.02, 0, 0.08, 0.42);
      g.addColorStop(0, `hsl(${hue + 10} 100% 66%)`); g.addColorStop(0.55, `hsl(${hue} 90% 47%)`); g.addColorStop(1, `hsl(${hue - 5} 85% 26%)`);
      c.fillStyle = g; ell(c, 0, 0.08, 0.34, 0.36); c.fill();
      c.strokeStyle = 'rgba(30,5,0,0.75)'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(0, -0.27); c.lineTo(0, 0.44); c.stroke();
      c.fillStyle = '#120c0a';
      const spots = b.spots;
      for (const [x, y, rr] of spots) { ell(c, x, y, rr, rr * 0.92); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, -0.14, -0.06, 0.08, 0.035, -0.6); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; ell(c, 0.15, -0.04, 0.05, 0.025, 0.6); c.fill();
    } else if (sp === 'ant') {
      const [dark, light] = b.antColor;
      const seg = (x, y, rx, ry) => {
        const g = c.createRadialGradient(x - rx * 0.4, y - ry * 0.4, 0.005, x, y, Math.max(rx, ry));
        g.addColorStop(0, light); g.addColorStop(1, dark);
        c.fillStyle = g; ell(c, x, y, rx, ry); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, x - rx * 0.35, y - ry * 0.35, rx * 0.3, ry * 0.18, -0.4); c.fill();
      };
      seg(0, 0.26, 0.14, 0.19);
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 0.008;
      for (const y of [0.18, 0.25, 0.32]) { c.beginPath(); c.ellipse(0, y, 0.13, 0.04, 0, 0.2, Math.PI - 0.2); c.stroke(); }
      seg(0, 0.045, 0.045, 0.035);
      seg(0, -0.12, 0.065, 0.13);
      seg(0, -0.33, 0.1, 0.1);
      c.strokeStyle = dark; c.lineWidth = 0.02;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.03, -0.42); c.quadraticCurveTo(s * 0.07, -0.48, s * 0.01, -0.5); c.stroke(); }
      c.fillStyle = '#000'; ell(c, -0.075, -0.35, 0.022, 0.03); c.fill(); ell(c, 0.075, -0.35, 0.022, 0.03); c.fill();
    } else if (sp === 'beetle') {
      const h = b.hue;
      c.fillStyle = `hsl(${h} 60% 18%)`; ell(c, 0, -0.35, 0.1, 0.07); c.fill();
      c.fillStyle = '#0b0b0b'; ell(c, -0.07, -0.36, 0.025, 0.03); c.fill(); ell(c, 0.07, -0.36, 0.025, 0.03); c.fill();
      c.strokeStyle = `hsl(${h} 50% 12%)`; c.lineWidth = 0.025;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.03, -0.41); c.quadraticCurveTo(s * 0.08, -0.47, s * 0.02, -0.48); c.stroke(); }
      const pg = c.createLinearGradient(-0.2, -0.3, 0.2, -0.14);
      pg.addColorStop(0, `hsl(${h} 70% 22%)`); pg.addColorStop(0.5, `hsl(${h + 20} 80% 45%)`); pg.addColorStop(1, `hsl(${h} 70% 20%)`);
      c.fillStyle = pg; c.beginPath(); c.roundRect(-0.19, -0.3, 0.38, 0.15, 0.06); c.fill();
      const g = c.createLinearGradient(-0.27, 0, 0.27, 0);
      g.addColorStop(0, `hsl(${h - 10} 70% 14%)`); g.addColorStop(0.3, `hsl(${h + 25} 85% 42%)`); g.addColorStop(0.45, `hsl(${h + 40} 90% 62%)`); g.addColorStop(0.6, `hsl(${h + 10} 80% 32%)`); g.addColorStop(1, `hsl(${h - 10} 70% 12%)`);
      c.fillStyle = g; c.beginPath(); c.moveTo(-0.24, -0.15); c.bezierCurveTo(-0.3, 0.2, -0.16, 0.45, 0, 0.47); c.bezierCurveTo(0.16, 0.45, 0.3, 0.2, 0.24, -0.15); c.closePath(); c.fill();
      c.strokeStyle = `hsla(${h} 60% 8% / 0.7)`; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0, -0.15); c.lineTo(0, 0.46); c.stroke();
      c.strokeStyle = `hsla(${h + 40} 90% 75% / 0.25)`; c.lineWidth = 0.008;
      for (const x of [-0.17, -0.11, -0.05, 0.05, 0.11, 0.17]) { c.beginPath(); c.moveTo(x, -0.13); c.quadraticCurveTo(x * 1.05, 0.15, x * 0.4, 0.42); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.3)'; ell(c, -0.1, -0.02, 0.04, 0.12, 0.1); c.fill();
    } else if (sp === 'bee') {
      // striped abdomen
      c.save(); ell(c, 0, 0.18, 0.18, 0.27); c.clip();
      const g = c.createRadialGradient(-0.06, 0.1, 0.01, 0, 0.18, 0.3);
      g.addColorStop(0, '#ffd36b'); g.addColorStop(1, '#c98a14');
      c.fillStyle = g; c.fillRect(-0.2, -0.1, 0.4, 0.6);
      c.fillStyle = '#2a1c10';
      for (const y of [0.06, 0.17, 0.28, 0.39]) { c.beginPath(); c.ellipse(0, y, 0.2, 0.045, 0, 0, TAU); c.fill(); }
      c.restore();
      c.strokeStyle = 'rgba(255,220,150,0.6)'; c.lineWidth = 0.006;
      for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU, x = Math.cos(a) * 0.18, y = 0.18 + Math.sin(a) * 0.27; c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.12, 0.18 + (y - 0.18) * 1.06); c.stroke(); }
      // fuzzy thorax
      c.fillStyle = '#7a5520'; ell(c, 0, -0.1, 0.16, 0.15); c.fill();
      for (let k = 0; k < 160; k++) {
        const a = r() * TAU, d = Math.sqrt(r()) * 0.17, x = Math.cos(a) * d, y = -0.1 + Math.sin(a) * d * 0.95;
        c.strokeStyle = r() < 0.5 ? 'rgba(240,190,90,0.8)' : 'rgba(110,70,25,0.8)'; c.lineWidth = 0.008;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 0.03, y + Math.sin(a) * 0.03); c.stroke();
      }
      c.fillStyle = '#1e1510'; ell(c, 0, -0.31, 0.12, 0.08); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = '#0c0907'; ell(c, s * 0.09, -0.31, 0.045, 0.07, s * 0.2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, s * 0.08, -0.34, 0.012, 0.02); c.fill(); }
    } else if (sp === 'mosquito') {
      c.strokeStyle = '#2a2420'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0, -0.27); c.lineTo(0, -0.52); c.stroke();
      c.fillStyle = '#2b2622'; ell(c, 0, -0.24, 0.045, 0.045); c.fill();
      c.fillStyle = '#4a3f37'; ell(c, 0, -0.1, 0.075, 0.1); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, -0.02, -0.13, 0.02, 0.04); c.fill();
      c.save(); ell(c, 0, 0.16, 0.05, 0.27); c.clip();
      c.fillStyle = '#3a312b'; c.fillRect(-0.06, -0.12, 0.12, 0.6);
      c.fillStyle = '#d9d2c6'; for (let y = -0.08; y < 0.45; y += 0.07) c.fillRect(-0.06, y, 0.12, 0.018);
      c.restore();
    }
  }

  function drawWing(c, sp) {
    const w = SPEC[sp].wing;
    const [r, g, b] = w.tint;
    c.lineJoin = 'round';
    const path = () => {
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(w.w * 0.9, w.len * 0.15, w.w, w.len * 0.75, w.w * 0.25, w.len);
      c.bezierCurveTo(-w.w * 0.4, w.len * 0.95, -w.w * 0.45, w.len * 0.4, 0, 0);
    };
    path();
    const gr = c.createLinearGradient(0, 0, 0, w.len);
    gr.addColorStop(0, `rgba(${r},${g},${b},0.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},0.3)`);
    c.fillStyle = gr; c.fill();
    c.strokeStyle = 'rgba(40,36,32,0.55)'; c.lineWidth = 0.008; c.stroke();
    c.save(); path(); c.clip();
    c.strokeStyle = 'rgba(40,36,32,0.45)'; c.lineWidth = 0.006;
    for (const [x0, x1] of [[0, w.w * 0.75], [0, w.w * 0.35], [0, -w.w * 0.1], [0, -w.w * 0.35]]) { c.beginPath(); c.moveTo(x0, 0.01); c.quadraticCurveTo(x1 * 0.6, w.len * 0.5, x1, w.len * 0.98); c.stroke(); }
    c.beginPath(); c.moveTo(w.w * 0.5, w.len * 0.35); c.lineTo(-w.w * 0.1, w.len * 0.5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, w.w * 0.15, w.len * 0.3, w.w * 0.2, w.len * 0.15, -0.2); c.fill();
    c.restore();
  }

  // ---------- motion ----------
  const LEGS = 1, WINGS = 2, ANT = 4, GROOM = 8, SHUFFLE = 16;
  function rngOf(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  function timeline(b, L, decoy) {
    const r = b.rnd, sp = SPEC[b.species];
    const allow = LEGS | ANT | SHUFFLE | (sp.wing ? WINGS | GROOM : 0) | (b.species === 'ant' ? GROOM : 0);
    const out = [];
    let t = r() * L.offMax * 0.8, ox = 0, oy = 0, oa = 0;
    while (t < L.limit + 30) {
      const on = L.onMin + r() * (L.onMax - L.onMin);
      let ch = 0;
      if (decoy) ch = r() < 0.5 && sp.ant ? ANT : LEGS;
      else {
        for (const c of [LEGS, WINGS, ANT, GROOM, SHUFFLE]) if (allow & c && r() < (c === LEGS ? 0.75 : c === SHUFFLE ? 0.3 : 0.4)) ch |= c;
        if (!ch) ch = LEGS;
      }
      const seg = { s: t, e: t + on, ch, f: 3 + r() * 4, ph: r() * TAU, ox0: ox, oy0: oy, oa0: oa, leg: Math.floor(r() * 6) };
      if (ch & SHUFFLE) {
        ox = Math.max(-3.5, Math.min(3.5, ox + (r() - 0.5) * 3 * L.amp));
        oy = Math.max(-3.5, Math.min(3.5, oy + (r() - 0.5) * 3 * L.amp));
        oa = Math.max(-0.4, Math.min(0.4, oa + (r() - 0.5) * 0.35 * L.amp));
      }
      seg.ox1 = ox; seg.oy1 = oy; seg.oa1 = oa;
      out.push(seg);
      const off = (decoy ? 1.6 : 1) * (L.offMax * 0.3 + r() * L.offMax * 0.7);
      t += on + off;
    }
    return out;
  }

  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  /** Pose offsets of a bug at time t. Still bugs always return the rest pose. */
  const REST = { legs: [0, 0, 0, 0, 0, 0], bend: [0, 0, 0, 0, 0, 0], wing: 0, spread: 0, ant: [0, 0], dx: 0, dy: 0, da: 0 };
  function pose(b, t, lull) {
    if (b.still) return REST;
    const p = { legs: [0, 0, 0, 0, 0, 0], bend: [0, 0, 0, 0, 0, 0], wing: 0, spread: 0, ant: [0, 0], dx: 0, dy: 0, da: 0 };
    const tl = b.tl;
    while (b.k < tl.length - 1 && tl[b.k + 1].s <= t) b.k++;
    while (b.k > 0 && tl[b.k].s > t) b.k--;
    const seg = tl[b.k];
    if (t >= seg.s) {
      const q = t >= seg.e ? 1 : smooth((t - seg.s) / (seg.e - seg.s));
      p.dx = seg.ox0 + (seg.ox1 - seg.ox0) * q; p.dy = seg.oy0 + (seg.oy1 - seg.oy0) * q; p.da = seg.oa0 + (seg.oa1 - seg.oa0) * q;
    }
    if (t < seg.s || t > seg.e) return p;
    const env = smooth((t - seg.s) / 0.12) * smooth((seg.e - t) / 0.12) * b.amp * lull;
    if (env <= 0) return p;
    const w = TAU * seg.f;
    if (seg.ch & LEGS) {
      for (let j = 0; j < 6; j++) {
        if (b.decoy && j !== seg.leg) continue;
        const ph = seg.ph + j * 1.7 + (j % 2) * Math.PI;
        p.legs[j] += 14 * D * env * Math.sin(w * t + ph);
        p.bend[j] += 9 * D * env * Math.sin(w * t + ph + 1.3);
      }
    }
    if (seg.ch & GROOM) {
      const g = env * (20 * D + 10 * D * Math.sin(TAU * 7 * t));
      p.legs[0] -= g; p.legs[1] -= g; p.bend[0] -= g * 0.6; p.bend[1] -= g * 0.6;
    }
    if (seg.ch & WINGS) {
      p.wing = env * 10 * D * (Math.sin(t * 188) + Math.sin(t * 231 + 1)) * 0.5;
      p.spread = env * 12 * D;
    }
    if (seg.ch & ANT) {
      p.ant[0] = env * 18 * D * Math.sin(TAU * 3 * t + seg.ph);
      p.ant[1] = env * 18 * D * Math.sin(TAU * 3.4 * t + seg.ph + 1);
    }
    return p;
  }

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let L = null, bugs = [], walkers = [], target = null, bgCanvas = null;
  let mode = 'intro', clock = 0, left = 0, hints = 0, hintRing = null, marks = [], found = null, scale = 1, dpr = 1, lastTick = 0, lulls = [];

  function fit() {
    const r = $('stage').getBoundingClientRect();
    scale = Math.min(r.width / BW, r.height / BH);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    view.style.width = Math.floor(BW * scale) + 'px'; view.style.height = Math.floor(BH * scale) + 'px';
    view.width = Math.round(BW * scale * dpr); view.height = Math.round(BH * scale * dpr);
    if (L) { bgCanvas = background(L.bg); for (const b of bugs.concat(walkers)) sprites(b); }
  }
  window.addEventListener('resize', () => { fit(); });
  GS.onResize(() => { if (L) fit(); });

  function sprites(b) {
    const px = scale * dpr * b.size;
    const side = Math.max(8, Math.ceil(1.4 * px));
    const c = document.createElement('canvas'); c.width = c.height = side;
    const x = c.getContext('2d'); x.setTransform(side / 1.4, 0, 0, side / 1.4, side / 2, side / 2);
    b.rnd = rngOf(b.seed);
    drawBody(x, b);
    b.body = c;
    const sp = SPEC[b.species];
    if (sp.wing) {
      const wc = document.createElement('canvas');
      wc.width = Math.ceil(0.4 * px) + 2; wc.height = Math.ceil(0.7 * px) + 2;
      const wx = wc.getContext('2d'); wx.setTransform(wc.width / 0.4, 0, 0, wc.height / 0.7, wc.width / 2, wc.height * (0.05 / 0.7));
      drawWing(wx, b.species);
      b.wingImg = wc;
    }
  }

  function makeBug(species, x, y, size, angle, seed) {
    const r = rngOf(seed);
    const b = { species, x, y, size, angle, seed, k: 0, amp: 1, still: false, decoy: false };
    b.hue = species === 'ladybug' ? 4 + r() * 16 : species === 'beetle' ? 100 + r() * 90 : 0;
    b.antColor = ANT_COLORS[Math.floor(r() * ANT_COLORS.length)];
    b.spots = [];
    if (species === 'ladybug') {
      const n = [2, 4, 6, 7][Math.floor(r() * 4)];
      const base = [[-0.13, -0.08, 0.06], [0.13, -0.08, 0.06], [-0.2, 0.1, 0.055], [0.2, 0.1, 0.055], [-0.12, 0.27, 0.05], [0.12, 0.27, 0.05], [0, -0.17, 0.05]];
      b.spots = base.slice(0, n);
    }
    b.legW = SPEC[species].legW * (0.9 + r() * 0.2);
    b.rnd = r;
    return b;
  }

  function background(kind) {
    const c = document.createElement('canvas');
    const pad = 16;
    c.width = Math.round((BW + pad * 2) * scale * dpr); c.height = Math.round((BH + pad * 2) * scale * dpr);
    const x = c.getContext('2d');
    const s = scale * dpr;
    x.setTransform(s, 0, 0, s, pad * s, pad * s);
    const r = rngOf(kind.length * 977);
    const W = BW + pad * 2, H = BH + pad * 2;
    x.translate(-pad, -pad);
    if (kind === 'paper') {
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#f1f0ee'); g.addColorStop(0.65, '#e6e5e3'); g.addColorStop(1, '#a9a8a6');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 2500; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.05})`; x.fillRect(r() * W, r() * H, 0.8, 0.8); }
    } else if (kind === 'wood') {
      x.fillStyle = '#c99a63'; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 140; k++) {
        const y0 = r() * H, a = 3 + r() * 10, f = 0.005 + r() * 0.02;
        x.strokeStyle = r() < 0.5 ? 'rgba(120,70,30,0.18)' : 'rgba(255,230,190,0.15)'; x.lineWidth = 0.6 + r() * 2.2;
        x.beginPath(); for (let xx = 0; xx <= W; xx += 6) { const yy = y0 + Math.sin(xx * f + k) * a; xx ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();
      }
      for (let p = 1; p < 4; p++) { x.fillStyle = 'rgba(70,40,15,0.25)'; x.fillRect(0, (H / 4) * p, W, 1.5); }
    } else if (kind === 'leaf') {
      const g = x.createRadialGradient(W * 0.4, H * 0.3, 20, W / 2, H / 2, H * 0.8);
      g.addColorStop(0, '#9ccf6a'); g.addColorStop(1, '#4c8a34');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(230,255,200,0.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(W * 0.5, -10); x.quadraticCurveTo(W * 0.42, H * 0.5, W * 0.55, H + 10); x.stroke();
      x.lineWidth = 1.4;
      for (let k = 0; k < 14; k++) {
        const y = (k / 14) * H, mx = W * 0.5 - (y / H) * W * 0.05;
        for (const s of [-1, 1]) { x.beginPath(); x.moveTo(mx, y); x.quadraticCurveTo(mx + s * W * 0.25, y - 30, mx + s * W * 0.55, y - 70); x.stroke(); }
      }
      for (let k = 0; k < 1800; k++) { x.fillStyle = `rgba(20,60,10,${r() * 0.08})`; x.fillRect(r() * W, r() * H, 1, 1); }
    } else if (kind === 'tile') {
      x.fillStyle = '#f7f7f4'; x.fillRect(0, 0, W, H);
      const T = 60;
      for (let ty = 0; ty < H; ty += T) for (let tx = 0; tx < W; tx += T) {
        const g = x.createLinearGradient(tx, ty, tx + T, ty + T);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9ebe8');
        x.fillStyle = g; x.fillRect(tx + 1.5, ty + 1.5, T - 3, T - 3);
      }
      x.fillStyle = '#c9ccc6';
      for (let tx = 0; tx < W; tx += T) x.fillRect(tx - 1.5, 0, 3, H);
      for (let ty = 0; ty < H; ty += T) x.fillRect(0, ty - 1.5, W, 3);
    } else {
      x.fillStyle = '#e6d3ad'; x.fillRect(0, 0, W, H);
      for (let k = 0; k < 5000; k++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(150,110,60,${r() * 0.25})` : `rgba(255,250,235,${r() * 0.4})`; x.beginPath(); x.arc(r() * W, r() * H, 0.4 + r() * 0.9, 0, TAU); x.fill(); }
      x.strokeStyle = 'rgba(170,130,80,0.15)'; x.lineWidth = 2;
      for (let k = 0; k < 18; k++) { const y0 = r() * H; x.beginPath(); for (let xx = 0; xx <= W; xx += 8) { const yy = y0 + Math.sin(xx * 0.03 + k) * 6; xx ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
    }
    const v = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.12)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
    return c;
  }

  function setup(id) {
    L = LEVELS[id - 1];
  GS.level(L.id);
    const seed = (Math.random() * 1e9) >>> 0;
    const r = rngOf(seed);
    const cols = Math.max(3, Math.round(Math.sqrt((L.count * BW) / BH)));
    const rows = Math.ceil(L.count / cols);
    const cw = BW / cols, ch = BH / rows;
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push([x, y]);
    for (let k = cells.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [cells[k], cells[j]] = [cells[j], cells[k]]; }
    const base = Math.min(cw, ch) * 0.72;
    bugs = cells.slice(0, L.count).map(([cx, cy], k) => {
      const size = base * (1 + L.sizeVar * (r() * 2 - 1));
      const x = (cx + 0.5 + (r() - 0.5) * 0.34) * cw, y = (cy + 0.5 + (r() - 0.5) * 0.34) * ch;
      const sp = L.species[Math.floor(r() * L.species.length)];
      return makeBug(sp, x, y, size, r() * TAU, seed + k * 7919);
    });
    // the still one: away from the very edge
    const inner = bugs.filter((b) => b.x > 30 && b.x < BW - 30 && b.y > 30 && b.y < BH - 30);
    target = inner[Math.floor(r() * inner.length)];
    target.still = true;
    const others = bugs.filter((b) => b !== target);
    for (let k = 0; k < L.decoys && k < others.length; k++) {
      const b = others.splice(Math.floor(r() * others.length), 1)[0];
      b.decoy = true; b.amp = 0.5;
    }
    for (const b of bugs) { b.amp *= L.amp; if (!b.still) b.tl = timeline(b, L, b.decoy); }
    walkers = [];
    for (let k = 0; k < L.walkers; k++) {
      const sp = ['fly', 'ant'][k % 2];
      const w = makeBug(sp, r() * BW, r() * BH, base * 0.9, 0, seed + 99991 * (k + 1));
      w.walk = { dir: r() * TAU, speed: 14 + r() * 12, turn: (r() - 0.5) * 0.6 };
      w.amp = 1; w.tl = [{ s: 0, e: 1e9, ch: LEGS | ANT, f: 6, ph: 0, ox0: 0, oy0: 0, oa0: 0, ox1: 0, oy1: 0, oa1: 0, leg: 0 }];
      walkers.push(w);
    }
    lulls = [];
    if (L.lull) for (let t = 5 + r() * 3; t < L.limit + 10; t += 6 + r() * 4) lulls.push([t, t + 1 + r() * 0.6]);
    marks = []; found = null; hintRing = null; hints = 0; clock = 0; left = L.limit;
    fit();
  }

  function lullAt(t) {
    for (const [a, b] of lulls) if (t > a - 0.2 && t < b + 0.2) return 1 - smooth((t - (a - 0.2)) / 0.2) * smooth((b + 0.2 - t) / 0.2);
    return 1;
  }

  // ---------- draw a bug ----------
  function drawBug(b, t, lull, extra) {
    const sp = SPEC[b.species];
    const p = pose(b, t, lull);
    ctx.save();
    ctx.translate(b.x + p.dx + (extra ? extra.x : 0), b.y + p.dy + (extra ? extra.y : 0));
    ctx.rotate(b.angle + p.da);
    ctx.scale(b.size, b.size);
    // legs
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const legC = sp.legC || b.antColor[0];
    sp.legs.forEach(([ay, ax, sw, kn, an, l1, l2, l3], j) => {
      for (const side of [1, -1]) {
        const li = j * 2 + (side > 0 ? 0 : 1);
        const a1 = (sw * D + p.legs[li]), a2 = a1 + kn * D + p.bend[li], a3 = a2 + an * D;
        let x = ax * side, y = ay;
        const pts = [[x, y]];
        for (const [a, l] of [[a1, l1], [a2, l2], [a3, l3]]) { x += Math.cos(a) * l * side; y += Math.sin(a) * l; pts.push([x, y]); }
        ctx.strokeStyle = legC;
        const w = b.legW;
        for (let s = 0; s < 3; s++) {
          ctx.lineWidth = w * [1.15, 0.85, 0.55][s];
          ctx.beginPath(); ctx.moveTo(pts[s][0], pts[s][1]); ctx.lineTo(pts[s + 1][0], pts[s + 1][1]); ctx.stroke();
        }
        if (sp.hairy && b.size > 22) {
          ctx.lineWidth = w * 0.25;
          const [x1, y1] = pts[1], [x2, y2] = pts[2];
          for (let h = 0.25; h < 1; h += 0.25) { const hx = x1 + (x2 - x1) * h, hy = y1 + (y2 - y1) * h; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + (y2 - y1) * 0.12 * side, hy - (x2 - x1) * 0.12 * side); ctx.stroke(); }
        }
      }
    });
    ctx.drawImage(b.body, -0.7, -0.7, 1.4, 1.4);
    if (sp.wing && b.wingImg) {
      const wg = sp.wing;
      for (const side of [1, -1]) {
        ctx.save();
        ctx.translate(wg.at[0] * side, wg.at[1]);
        ctx.scale(side, 1);
        ctx.rotate(-(wg.base * D + p.spread) + p.wing * (side > 0 ? 1 : 0.8));
        ctx.drawImage(b.wingImg, -0.2, -0.05, 0.4, 0.7);
        ctx.restore();
      }
    }
    if (sp.ant) {
      const a = sp.ant;
      ctx.strokeStyle = a.c || b.antColor[0];
      for (const side of [1, -1]) {
        const off = p.ant[side > 0 ? 0 : 1];
        const a1 = a.a * D + off * side, a2 = a1 + a.bend * D;
        const x0 = a.at[0] * side, y0 = a.at[1];
        const x1 = x0 + Math.cos(a1) * a.l1 * side, y1 = y0 + Math.sin(a1) * a.l1;
        const x2 = x1 + Math.cos(a2) * a.l2 * side, y2 = y1 + Math.sin(a2) * a.l2;
        ctx.lineWidth = a.w;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        if (a.beads) { ctx.fillStyle = ctx.strokeStyle; for (let k = 0.2; k <= 1; k += 0.2) { ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, a.w * 0.9, 0, TAU); ctx.fill(); } }
        if (a.plume) { ctx.lineWidth = a.w * 0.4; for (let k = 0.2; k <= 1; k += 0.2) { const hx = x0 + (x2 - x0) * k, hy = y0 + (y2 - y0) * k; ctx.beginPath(); ctx.moveTo(hx - 0.025, hy); ctx.lineTo(hx + 0.025, hy); ctx.stroke(); } }
      }
    }
    ctx.restore();
  }

  // ---------- loop ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    if (L) {
      if (mode === 'play') {
        clock += dt; left = Math.max(0, L.limit - clock);
        if (left <= 10 && Math.floor(left) !== lastTick) { lastTick = Math.floor(left); if (left > 0) sfx.tick(); }
        if (left <= 0) lose();
      } else if (mode === 'won' || mode === 'lost') clock += dt;
      hud();
      const t = mode === 'intro' ? 0.3 : clock;
      const lull = lullAt(t);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, view.width, view.height);
      const s = scale * dpr;
      let cx = 0, cy = 0, ca = 0;
      if (L.drift && !reduce) { cx = Math.sin(t * 0.41) * L.drift; cy = Math.cos(t * 0.29) * L.drift * 0.8; ca = Math.sin(t * 0.23) * L.drift * 0.0025; }
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.translate(BW / 2 + cx, BH / 2 + cy); ctx.rotate(ca); ctx.translate(-BW / 2, -BH / 2);
      if (bgCanvas) ctx.drawImage(bgCanvas, -16, -16, BW + 32, BH + 32);
      for (const b of bugs) {
        if (b.flee) {
          const k = (now - b.flee.t0) / 1000;
          if (k > 1.2) { b.gone = true; continue; }
          const ease = k * k * 260;
          drawBug(b, clock * 3, 1, { x: Math.cos(b.flee.dir) * ease, y: Math.sin(b.flee.dir) * ease });
          continue;
        }
        if (!b.gone) drawBug(b, t, lull);
      }
      for (const w of walkers) {
        if (mode === 'play') {
          w.walk.dir += w.walk.turn * dt * (Math.sin(clock * 0.7 + w.seed) > 0 ? 1 : -1);
          w.x += Math.cos(w.walk.dir) * w.walk.speed * dt; w.y += Math.sin(w.walk.dir) * w.walk.speed * dt;
          if (w.x < -30) w.x = BW + 30; if (w.x > BW + 30) w.x = -30; if (w.y < -30) w.y = BH + 30; if (w.y > BH + 30) w.y = -30;
          w.angle = w.walk.dir + Math.PI / 2;
        }
        drawBug(w, t * 1.6, 1);
      }
      // hint ring
      if (hintRing) {
        const a = Math.min(1, (now - hintRing.t0) / 300);
        ctx.save(); ctx.globalAlpha = 0.9 * a;
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -now / 40;
        ctx.beginPath(); ctx.arc(hintRing.x, hintRing.y, hintRing.r, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(245,158,11,0.06)'; ctx.fill();
        ctx.restore();
      }
      // wrong-tap marks
      marks = marks.filter((m) => now - m.t0 < 900);
      for (const m of marks) {
        const k = (now - m.t0) / 900;
        ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        const r = 10 + k * 6;
        ctx.beginPath(); ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r); ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.font = '800 14px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('−5s', m.x, m.y - r - 8 - k * 14);
        ctx.restore();
      }
      // found / reveal ring
      if (found) {
        const k = (now - found.t0) / 1000;
        const r = target.size * 0.75 + Math.sin(k * 6) * 2;
        ctx.save();
        ctx.strokeStyle = found.ok ? '#16a34a' : '#dc2626'; ctx.lineWidth = 4;
        ctx.shadowColor = found.ok ? '#22c55e' : '#ef4444'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(target.x, target.y, r, 0, TAU); ctx.stroke();
        for (let i = 0; i < 2; i++) { const q = (k * 0.8 + i * 0.5) % 1; ctx.globalAlpha = 1 - q; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(target.x, target.y, r + q * 40, 0, TAU); ctx.stroke(); }
        ctx.restore();
      }
    }
    requestAnimationFrame(frame);
  }

  // ---------- hud ----------
  function hud() {
    if (!L) return;
    const sec = Math.ceil(left);
    $('time').textContent = sec;
    $('arc').style.strokeDashoffset = String(106.8 * (1 - left / L.limit));
    $('arc').parentNode.parentNode.classList.toggle('low', left <= 10 && mode === 'play');
    $('bHint').disabled = mode !== 'play' || hints >= 2;
  }

  // ---------- input ----------
  view.addEventListener('pointerdown', (e) => {
    if (mode !== 'play') return;
    A();
    const r = view.getBoundingClientRect();
    let x = ((e.clientX - r.left) / r.width) * BW, y = ((e.clientY - r.top) / r.height) * BH;
    // undo the camera drift
    if (L.drift && !reduce) {
      const t = clock, cx = Math.sin(t * 0.41) * L.drift, cy = Math.cos(t * 0.29) * L.drift * 0.8, ca = Math.sin(t * 0.23) * L.drift * 0.0025;
      let dx = x - BW / 2 - cx, dy = y - BH / 2 - cy;
      const c = Math.cos(-ca), s = Math.sin(-ca);
      x = dx * c - dy * s + BW / 2; y = dx * s + dy * c + BH / 2;
    }
    let best = null, bd = Infinity;
    for (const b of bugs) {
      if (b.flee || b.gone) continue;
      const d = Math.hypot(b.x - x, b.y - y) / b.size;
      if (d < bd) { bd = d; best = b; }
    }
    if (!best || bd > 0.75) return;
    if (best.still) { win(); return; }
    // wrong: the bug takes off, and the clock loses five seconds
    sfx.wrong(); sfx.flee();
    if (navigator.vibrate) navigator.vibrate(60);
    marks.push({ x: best.x, y: best.y, t0: performance.now() });
    best.flee = { t0: performance.now(), dir: Math.atan2(best.y - BH / 2, best.x - BW / 2) + (Math.random() - 0.5) };
    clock = Math.min(L.limit, clock + 5);
    const st = $('stage'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
    const tm = document.querySelector('.timer'); tm.classList.remove('bump'); void tm.offsetWidth; tm.classList.add('bump');
  });

  $('bHint').onclick = () => {
    if (mode !== 'play' || hints >= 2) return;
    GS.hint(); hints++;
    const R = hints === 1 ? 120 : 70;
    const a = Math.random() * TAU, off = Math.random() * R * 0.55;
    hintRing = { x: Math.max(R * 0.4, Math.min(BW - R * 0.4, target.x + Math.cos(a) * off)), y: Math.max(R * 0.4, Math.min(BH - R * 0.4, target.y + Math.sin(a) * off)), r: R, t0: performance.now() };
    sfx.tap();
    $('foot').textContent = hints === 1 ? 'The still bug is somewhere in the circle. (Hints cap you at 2 stars.)' : 'Closer now. It\'s inside the smaller circle.';
  };

  // ---------- flow ----------
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#f5b014' : '#e7e2da'}" stroke="${on ? '#c98a00' : '#d6cfc4'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  function win() {
    mode = 'won';
    stopHum(); sfx.found();
    found = { ok: true, t0: performance.now() };
    let s = clock <= L.t3 ? 3 : clock <= L.t2 ? 2 : 1;
    if (hints) s = Math.min(s, 2);
    prog.stars[L.id] = Math.max(prog.stars[L.id] || 0, s);
    GS.win(s, { ms: clock * 1000 });
    prog.best[L.id] = Math.min(prog.best[L.id] || 999, Math.round(clock * 10) / 10);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, L.id + 1));
    save();
    setTimeout(() => {
      $('endTitle').textContent = L.id === TOTAL ? 'Master of stillness!' : s === 3 ? 'Eagle eyes!' : 'Found it!';
      $('endStars').innerHTML = [0, 1, 2].map((k) => STAR(k < s).replace('<svg ', `<svg style="animation-delay:${0.1 + k * 0.15}s" `)).join('');
      $('endNote').textContent = `You spotted it in ${clock.toFixed(1)} seconds.` + (s < 3 ? (hints ? ' Try without a hint for 3 stars.' : ` Find it within ${L.t3} s for 3 stars.`) : '');
      $('bNext').textContent = L.id === TOTAL ? 'All levels' : 'Next level';
      $('bNext').onclick = () => { $('endSheet').hidden = true; if (L.id < TOTAL) intro(L.id + 1); else openLevels(); };
      $('endSheet').hidden = false;
    }, 1300);
  }
  function lose() {
    mode = 'lost';
    GS.fail('time_up');
    stopHum(); sfx.lose();
    found = { ok: false, t0: performance.now() };
    $('foot').textContent = 'Time\'s up! The ringed bug never moved.';
    setTimeout(() => {
      $('endTitle').textContent = 'Time\'s up';
      $('endStars').innerHTML = '';
      $('endNote').textContent = 'The still bug is circled in red. Every other bug moves at least a little, even if only an antenna.';
      $('bNext').textContent = 'Levels';
      $('bNext').onclick = () => { $('endSheet').hidden = true; openLevels(); };
      $('endSheet').hidden = false;
    }, 1800);
  }

  function intro(id) {
    setup(id);
    mode = 'intro';
    prog.last = id; save();
    $('lvl').textContent = id; $('count').textContent = L.count;
    GS.head({ eyebrow: `Level ${id} of ${TOTAL}`, title: L.name, tag: GS.diff(id - 1, TOTAL) });
    $('foot').textContent = 'Watch closely. Tap the one bug that never moves.';
    const prev = id > 1 ? LEVELS[id - 2] : null;
    $('introKicker').textContent = `Level ${id} of ${TOTAL}`;
    $('introTitle').textContent = L.name;
    const fresh = L.species.filter((s) => !prev || !prev.species.includes(s));
    $('introText').textContent = id === 1
      ? 'Every fly here twitches, buzzes or cleans its legs. All but one. Find the fly that is not moving.'
      : fresh.length ? `New here: ${fresh.map((s) => SPEC[s].name).join(' and ')}. One bug is perfectly still.` : 'One of these bugs is perfectly still. Find it before the clock runs out.';
    const facts = [[`${L.count} bugs`, false], [`${L.limit} seconds`, false], [`3 stars within ${L.t3} s`, false]];
    if (L.decoys) facts.push([`${L.decoys} almost-still decoys`, !prev || !prev.decoys]);
    if (L.sizeVar > 0.2) facts.push(['big and tiny bugs', prev && prev.sizeVar <= 0.2]);
    if (L.drift) facts.push(['drifting camera', !prev || !prev.drift]);
    if (L.walkers) facts.push([`${L.walkers} crawling bug${L.walkers > 1 ? 's' : ''}`, !prev || prev.walkers !== L.walkers]);
    if (L.lull) facts.push(['everyone freezes sometimes', !prev || !prev.lull]);
    $('introFacts').innerHTML = facts.map(([f, n]) => `<li class="${n ? 'new' : ''}">${n ? 'New: ' : ''}${f}</li>`).join('');
    // portrait of the newest species
    const sp = fresh[0] || L.species[L.species.length - 1];
    const c = $('introBug'), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 200, 200);
    const b = makeBug(sp, 0, 0, 1, 0, 12345);
    b.rnd = rngOf(12345);
    x.setTransform(130, 0, 0, 130, 100, 104);
    drawPortrait(x, b);
    $('introSheet').hidden = false;
    hud();
  }
  function drawPortrait(x, b) {
    const sp = SPEC[b.species];
    x.lineCap = 'round';
    x.strokeStyle = sp.legC || b.antColor[0];
    sp.legs.forEach(([ay, ax, sw, kn, an, l1, l2, l3]) => {
      for (const side of [1, -1]) {
        let px = ax * side, py = ay; const a1 = sw * D, a2 = a1 + kn * D, a3 = a2 + an * D;
        x.beginPath(); x.moveTo(px, py);
        for (const [a, l] of [[a1, l1], [a2, l2], [a3, l3]]) { px += Math.cos(a) * l * side; py += Math.sin(a) * l; x.lineTo(px, py); }
        x.lineWidth = sp.legW; x.stroke();
      }
    });
    drawBody(x, b);
    if (sp.wing) for (const side of [1, -1]) { x.save(); x.translate(sp.wing.at[0] * side, sp.wing.at[1]); x.scale(side, 1); x.rotate(-sp.wing.base * D); drawWing(x, b.species); x.restore(); }
    if (sp.ant) {
      const a = sp.ant; x.strokeStyle = a.c || b.antColor[0]; x.lineWidth = a.w;
      for (const side of [1, -1]) {
        const a1 = a.a * D, a2 = a1 + a.bend * D, x0 = a.at[0] * side, y0 = a.at[1];
        const x1 = x0 + Math.cos(a1) * a.l1 * side, y1 = y0 + Math.sin(a1) * a.l1;
        x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x1 + Math.cos(a2) * a.l2 * side, y1 + Math.sin(a2) * a.l2); x.stroke();
      }
    }
  }

  $('bStart').onclick = () => {
    A();
    $('introSheet').hidden = true;
    mode = 'play'; clock = 0; lastTick = 99;
    if (soundOn) startHum();
  };
  $('bAgain').onclick = () => { $('endSheet').hidden = true; intro(L.id); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); if (!soundOn) stopHum(); else if (mode === 'play') startHum(); };
  syncSound();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'play') { mode = 'paused'; stopHum(); }
    else if (!document.hidden && mode === 'paused') { mode = 'play'; frame.last = performance.now(); if (soundOn) startHum(); }
  });

  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    if (mode === 'play') { mode = 'paused'; stopHum(); }
    const g = $('levelGrid');
    g.innerHTML = '';
    let got = 0;
    LEVELS.forEach((l) => {
      const st = prog.stars[l.id] || 0;
      got += st;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell' + (L && l.id === L.id ? ' cur' : '');
      b.disabled = l.id > prog.unlocked && !unlockAll();
      b.innerHTML = `<b>${l.id}</b><small>${l.count} bugs</small><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
      b.setAttribute('aria-label', `Level ${l.id}, ${l.name}, ${l.count} bugs${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; $('endSheet').hidden = true; intro(l.id); };
      g.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  $('bClose').addEventListener('click', () => { if (mode === 'paused' && $('introSheet').hidden && $('endSheet').hidden) { mode = 'play'; frame.last = performance.now(); if (soundOn) startHum(); } });

  window.__stillBug = { target: () => target && { x: target.x, y: target.y, size: target.size }, level: () => L && L.id };
  intro(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
  requestAnimationFrame(frame);
}
