/*
 * The sound of 2048, made in the browser: soft mallet notes in a small warm room. Each tile value has its own note on
 * a five-note scale, so any merges sound good together and the tune climbs as the tiles grow. Under the bigger tiles
 * a low note walks slowly through four chords.
 */
(function () {
  const STEPS = [0, 2, 4, 7, 9]; // major pentatonic
  const C4 = 261.63;
  const BASS = [65.41, 55, 43.65, 49]; // C, A, F, G
  const LOUD = 1.15;
  let ctx = null, out = null, room = null, on = true, merges = 0;

  function start() {
    if (ctx || !on) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -20;
    squeeze.ratio.value = 5;
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 3400;
    out = ctx.createGain();
    out.gain.value = LOUD;
    out.connect(warm).connect(squeeze).connect(ctx.destination);
    // the room: two seconds of fading noise that loses its highs as it fades
    const len = Math.floor(ctx.sampleRate * 2);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let y = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        y += (Math.random() * 2 - 1 - y) * (0.55 - 0.45 * t);
        d[i] = y * Math.pow(1 - t, 3);
      }
    }
    room = ctx.createConvolver();
    room.buffer = buf;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    room.connect(wet).connect(out);
  }

  /** Browsers allow sound only after a tap or key press; call this from one. */
  function wake() {
    start();
    if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const ready = () => on && ctx && ctx.state !== 'closed';

  function partial(f, at, vol, attack, decay, pan) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    let tail = g;
    if (pan && ctx.createStereoPanner) {
      tail = ctx.createStereoPanner();
      tail.pan.value = pan;
      g.connect(tail);
    }
    tail.connect(out);
    tail.connect(room);
    o.connect(g);
    o.start(at);
    o.stop(at + attack + decay + 0.05);
  }

  /** A felt mallet on wood: a round tone, a little octave and a very short tap on top. */
  function mallet(f, at, vol, { pan = 0, decay = 1.1 } = {}) {
    partial(f, at, vol, 0.006, decay, pan);
    partial(f * 2.001, at, vol * 0.22, 0.005, decay * 0.5, pan);
    partial(f * 3.93, at, vol * 0.1, 0.003, 0.09, pan);
  }
  const pad = (f, at, vol, len) => partial(f, at, vol, len * 0.3, len, 0);

  /** The note of a tile, by its power of two: 4 is middle C. */
  const note = (e) => {
    const k = Math.max(0, Math.min(15, e - 2));
    return C4 * Math.pow(2, Math.floor(k / 5) + STEPS[k % 5] / 12);
  };

  window.Sound2048 = {
    wake,
    get on() { return on; },
    set on(v) {
      on = v;
      if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.03);
    },
    sleep(hidden) {
      if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
    },

    /** Tiles gliding: a breath of air. */
    slide() {
      if (!ready()) return;
      const t = ctx.currentTime, len = 0.13;
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf;
      f.type = 'bandpass';
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(900, t);
      f.frequency.exponentialRampToValueAtTime(380, t + len);
      g.gain.value = 0.08;
      s.connect(f).connect(g).connect(out);
      s.start(t);
    },

    /** The merges of one move, as { e, x }: power of two and column. Several roll upwards like a strummed chord. */
    merge(list) {
      if (!ready()) return;
      const t = ctx.currentTime + 0.005;
      const top = Math.max(...list.map((m) => m.e));
      const vol = 0.24 / Math.sqrt(list.length);
      [...list].sort((a, b) => a.e - b.e).forEach((m, i, all) => {
        // two equal tiles would play the same note twice: the second goes an octave higher
        const same = i > 0 && all[i - 1].e === m.e;
        mallet(note(m.e) * (same ? 2 : 1), t + i * 0.055, same ? vol * 0.6 : vol, { pan: (m.x - 1.5) * 0.3, decay: 1 + m.e * 0.07 });
      });
      merges += list.length;
      if (top >= 5) pad(BASS[Math.floor(merges / 8) % 4] * 2, t, 0.1 + top * 0.006, 1.6);
    },

    /** A tile higher than any before it in this game. */
    rise(e) {
      if (!ready()) return;
      const t = ctx.currentTime + 0.14;
      [1, 1.25, 1.5, 2].forEach((r, i) => mallet(C4 * 2 * r, t + i * 0.085, 0.05 + e * 0.004, { pan: i * 0.2 - 0.3, decay: 1.5 }));
    },

    /** Nothing can move that way. */
    stuck() {
      if (ready()) partial(110, ctx.currentTime, 0.13, 0.008, 0.14, 0);
    },
    undo() {
      if (!ready()) return;
      const t = ctx.currentTime;
      mallet(392, t, 0.09, { decay: 0.6 });
      mallet(293.66, t + 0.08, 0.09, { decay: 0.8 });
    },
    fresh() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [261.63, 392, 587.33].forEach((f, i) => mallet(f, t + i * 0.09, 0.11, { decay: 1.3 }));
    },
    win() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.1;
      [130.81, 196, 261.63].forEach((f) => pad(f, t, 0.1, 3));
      [261.63, 329.63, 392, 493.88, 587.33, 783.99, 1046.5].forEach((f, i) => mallet(f, t + i * 0.12, 0.15, { pan: (i - 3) * 0.15, decay: 2.2 }));
    },
    over() {
      if (!ready()) return;
      const t = ctx.currentTime + 0.1;
      [130.81, 174.61, 220].forEach((f) => pad(f, t, 0.08, 2.4));
      [440, 349.23, 261.63].forEach((f, i) => mallet(f, t + i * 0.22, 0.12, { decay: 1.8 }));
    },
  };
})();
