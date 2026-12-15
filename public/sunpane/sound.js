/*
 * The sound of Sunpane, made in the browser: struck glass in a large stone room. Full lines ring upwards on a
 * five-note scale, starting higher the longer the streak, so a good run climbs. Behind it a quiet pad changes chord
 * with a few loose chimes over it; it can be turned off on its own.
 */
(function () {
  const STEPS = [0, 2, 4, 7, 9]; // major pentatonic
  const D4 = 293.66;
  /** Note k of the scale, counted from the D above middle C. */
  const note = (k) => D4 * Math.pow(2, Math.floor(k / 5) + STEPS[((k % 5) + 5) % 5] / 12);
  // the pad's chords, in semitones from D3: one set by day, one by night
  const DAY = [[0, 7, 16], [-5, 7, 11], [-3, 4, 12], [2, 9, 16]];
  const NIGHT = [[-3, 4, 12], [-7, 5, 9], [0, 7, 14], [-5, 2, 11]];
  const LOUD = 0.9;
  let ctx = null, out = null, room = null, bed = null, hiss = null;
  let on = true, music = true, night = false, heat = 0, timer = 0, bar = 0;

  function start() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -18;
    squeeze.ratio.value = 4;
    out = ctx.createGain();
    out.gain.value = on ? LOUD : 0;
    out.connect(squeeze).connect(ctx.destination);

    const sr = ctx.sampleRate;
    const buf = ctx.createBuffer(2, Math.floor(sr * 2.6), sr);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let y = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length;
        y += (Math.random() * 2 - 1 - y) * (0.7 - 0.55 * t);
        d[i] = y * Math.pow(1 - t, 3.2);
      }
    }
    room = ctx.createConvolver();
    room.buffer = buf;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    room.connect(wet).connect(out);
    bed = ctx.createGain();
    bed.gain.value = music ? 1 : 0;
    bed.connect(out);
    bed.connect(room);

    hiss = ctx.createBuffer(1, sr, sr);
    const h = hiss.getChannelData(0);
    for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    timer = setTimeout(pad, 500);
  }

  /** Browsers allow sound only after a tap or key press; call this from one. */
  function wake() {
    start();
    if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const ready = () => on && ctx && ctx.state !== 'closed';

  function tone(f, at, vol, { attack = 0.003, decay = 0.5, pan = 0, type = 'sine', to = 0, dest = null } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + decay * 0.6);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    let tail = o.connect(g);
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      tail = g.connect(p);
    }
    if (dest) tail.connect(dest);
    else { tail.connect(out); tail.connect(room); }
    o.start(at);
    o.stop(at + attack + decay + 0.05);
  }
  /** Struck glass: a clear tone with the uneven overtones of a bowl. */
  function glass(f, at, vol, o = {}) {
    const decay = o.decay || 1;
    tone(f, at, vol, { ...o, decay });
    tone(f * 2.76, at, vol * 0.26, { ...o, decay: decay * 0.45 });
    tone(f * 5.4, at, vol * 0.1, { ...o, decay: decay * 0.16 });
  }
  function noise(at, len, vol, type, f0, f1 = f0, q = 0.8, pan = 0) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    let tail = s.connect(f).connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; tail = tail.connect(p); }
    tail.connect(out);
    tail.connect(room);
    s.start(at, Math.random() * 0.5);
    s.stop(at + len + 0.02);
  }

  function pad() {
    const len = 6.4;
    timer = setTimeout(pad, len * 1000);
    if (!ready() || !music || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.05;
    const chord = (night ? NIGHT : DAY)[bar++ % 4];
    chord.forEach((n, i) => {
      const f = (D4 / 2) * Math.pow(2, n / 12);
      tone(f, t, 0.032, { attack: 2.6, decay: len, pan: (i - 1) * 0.5, dest: bed });
      tone(f * 1.004, t, 0.016, { attack: 2.6, decay: len, type: 'triangle', pan: (1 - i) * 0.5, dest: bed });
    });
    tone((D4 / 4) * Math.pow(2, chord[0] / 12), t, 0.05, { attack: 1.2, decay: len - 1, dest: bed });
    // the hotter the streak, the more chimes
    const chimes = 2 + Math.floor(Math.random() * 2) + Math.min(5, heat);
    for (let i = 0; i < chimes; i++) {
      const k = Math.floor(Math.random() * 9) + (night ? 0 : 2);
      glass(note(k), t + ((i + Math.random() * 0.6) / chimes) * len, 0.014 + Math.random() * 0.01, { decay: 1.8, pan: Math.random() * 1.2 - 0.6, dest: bed });
    }
  }

  window.SunpaneSound = {
    wake,
    get on() { return on; },
    set on(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.03); },
    get music() { return music; },
    set music(v) { music = v; if (ctx) bed.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.25); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
    /** The hour (for the pad's chords) and the streak (for how busy it gets). */
    mood(hour, streak) { night = hour % 7 >= 4; heat = streak; },

    lift() {
      if (!ready()) return;
      const t = ctx.currentTime;
      noise(t, 0.05, 0.05, 'bandpass', 2600, 4200, 1.5);
      glass(note(7), t, 0.035, { decay: 0.16 });
    },
    /** The held piece found another spot. */
    tick() { if (ready()) tone(note(10), ctx.currentTime, 0.012, { decay: 0.04 }); },
    back() {
      if (!ready()) return;
      const t = ctx.currentTime;
      tone(210, t, 0.1, { decay: 0.14, to: 130 });
      noise(t, 0.06, 0.04, 'lowpass', 900, 400);
    },
    /** A piece of n panes set into the lead at column x. */
    set(n, x) {
      if (!ready()) return;
      const t = ctx.currentTime, pan = (x - 3.5) * 0.12;
      tone(190 - n * 7, t, 0.26, { decay: 0.13, to: 80 });
      noise(t, 0.035, 0.12, 'bandpass', 1900, 900, 0.9, pan);
      glass(note(5 - Math.min(5, n >> 1)), t + 0.012, 0.085, { decay: 0.45, pan });
      glass(note(8 - Math.min(5, n >> 1)), t + 0.05, 0.04, { decay: 0.5, pan });
    },
    /** Lines bursting: more lines ring longer, a longer streak starts higher. */
    burst(lines, streak, pure) {
      if (!ready()) return;
      const t = ctx.currentTime + 0.02;
      const from = Math.min(8, streak - 1);
      const n = 5 + Math.min(5, lines * 2);
      for (let i = 0; i < n; i++) glass(note(from + i), t + i * 0.052, 0.12 - i * 0.004, { decay: 0.8 + i * 0.07, pan: (i / n - 0.5) * 0.9 });
      tone(note(from) / 4, t, 0.2 + lines * 0.03, { decay: 0.6 + lines * 0.12 });
      tone(120, t, 0.2 + lines * 0.05, { decay: 0.3, to: 42 });
      // shards: a wash of air and a handful of tiny hard clinks
      noise(t + 0.03, 0.4 + lines * 0.08, 0.07 + lines * 0.018, 'highpass', 2800, 7000, 0.5);
      for (let i = 0; i < 7 + lines * 4; i++) tone(2600 + Math.random() * 4200, t + 0.05 + Math.random() * (0.35 + lines * 0.1), 0.012 + Math.random() * 0.014, { decay: 0.05 + Math.random() * 0.1, pan: Math.random() * 1.6 - 0.8 });
      if (lines >= 3) [0, 2, 4].forEach((k) => tone(note(from + k), t + 0.1, 0.045, { attack: 0.25, decay: 1.6, type: 'triangle' }));
      if (pure) [10, 12, 14, 15].forEach((k, i) => glass(note(k), t + 0.34 + i * 0.07, 0.06, { decay: 1.2 }));
    },
    cool() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.1;
      glass(note(2), t, 0.05, { decay: 0.6 });
      glass(note(0), t + 0.12, 0.05, { decay: 0.9 });
    },
    /** A new sky. */
    hour() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.3;
      [0, 2, 3, 5, 7, 8, 10].forEach((k, i) => glass(note(k), t + i * 0.085, 0.1, { decay: 1.6, pan: (i - 3) * 0.2 }));
      [0.25, 0.5, 0.75, 1].forEach((r) => tone(D4 * r, t, 0.055, { attack: 0.5, decay: 2.6, type: r > 0.5 ? 'triangle' : 'sine' }));
      noise(t, 1.4, 0.035, 'bandpass', 500, 5000, 0.6);
    },
    reglaze() {
      if (!ready()) return;
      const t = ctx.currentTime;
      noise(t, 0.45, 0.08, 'bandpass', 700, 4800, 0.8);
      [4, 6, 8, 11].forEach((k, i) => glass(note(k), t + i * 0.06, 0.07, { decay: 0.7 }));
    },
    best() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.25;
      [5, 7, 9, 10, 12, 15].forEach((k, i) => glass(note(k), t + i * 0.09, 0.11, { decay: 1.5 }));
    },
    warn() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.15;
      [0, 0.18].forEach((d) => glass(note(1), t + d, 0.08, { decay: 0.4 }));
    },
    over() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.15;
      [7, 5, 4, 2, 0].forEach((k, i) => glass(note(k) / 2, t + i * 0.2, 0.13, { decay: 1.8 }));
      [0.25, 0.375, 0.5].forEach((r) => tone(D4 * r, t + 0.8, 0.07, { attack: 0.6, decay: 2.6 }));
    },
  };
})();
