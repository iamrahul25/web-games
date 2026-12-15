/*
 * The sound of Ludo, made in the browser: a die rattling on wood, pawns tapping their way round the board on a little
 * wooden xylophone, and bells for the good moments.
 */
(function () {
  const LOUD = 0.9;
  let ctx = null, out = null, hiss = null, on = true;

  /** Browsers allow sound only after a tap or key press; call this from one. */
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const squeeze = ctx.createDynamicsCompressor();
      squeeze.threshold.value = -16;
      squeeze.ratio.value = 4;
      out = ctx.createGain();
      out.gain.value = on ? LOUD : 0;
      out.connect(squeeze).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const h = hiss.getChannelData(0);
      for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const pitch = (n) => 261.63 * Math.pow(2, n / 12); // semitones from middle C
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  function tone(f, at, vol, { attack = 0.003, decay = 0.3, type = 'sine', to = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + attack + decay * 0.8);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + attack + decay + 0.03);
  }
  function noise(at, len, vol, type, f0, f1 = f0, q = 0.8) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(0.01, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.6);
    s.stop(at + len + 0.02);
  }
  /** A wooden bar. */
  function bar(n, at, vol, decay = 0.3) {
    tone(pitch(n), at, vol, { decay });
    tone(pitch(n) * 3.98, at, vol * 0.25, { decay: decay * 0.3 });
    noise(at, 0.015, vol * 0.5, 'bandpass', 2600);
  }
  function bell(n, at, vol, decay = 0.9) {
    tone(pitch(n), at, vol, { decay });
    tone(pitch(n) * 2.76, at, vol * 0.2, { decay: decay * 0.4 });
  }
  function knock(at, vol, p = 1) {
    noise(at, 0.03, vol * 0.8, 'bandpass', 2100 * p, 1300 * p);
    tone(310 * p, at, vol * 0.5, { decay: 0.05 });
  }

  const SOUNDS = {
    /** The die bounces, each time closer together and softer, and is still after `s` seconds. */
    roll(t, s = 0.6) { for (let i = 0; i < 7; i++) knock(t + s * (1 - Math.pow(1 - i / 7, 1.7)), 0.34 - i * 0.03, 0.85 + Math.random() * 0.4); },
    step: (t, i = 0) => bar(SCALE[Math.min(i, 10)] + 5, t, 0.16, 0.16),
    out: (t) => { noise(t, 0.16, 0.14, 'bandpass', 600, 2600, 1.2); [0, 7, 12].forEach((n, i) => bar(n + 5, t + i * 0.07, 0.17, 0.3)); },
    six: (t) => { bell(19, t, 0.09, 0.5); bell(24, t + 0.08, 0.09, 0.7); },
    safe: (t) => bell(17, t, 0.07, 0.6),
    hit(t) {
      noise(t, 0.09, 0.5, 'lowpass', 2400, 400);
      tone(190, t, 0.45, { decay: 0.16, to: 60 });
      tone(900, t + 0.09, 0.1, { decay: 0.5, to: 170, type: 'triangle' });
    },
    home: (t) => [12, 16, 19, 24].forEach((n, i) => bell(n, t + i * 0.075, 0.14, 0.9)),
    turn: (t) => { bar(12, t, 0.1, 0.25); bar(17, t + 0.09, 0.1, 0.35); },
    no: (t) => { tone(210, t, 0.11, { decay: 0.1, type: 'triangle' }); tone(175, t + 0.1, 0.11, { decay: 0.16, type: 'triangle' }); },
    lost: (t) => [7, 4, 0].forEach((n, i) => bar(n, t + i * 0.1, 0.18, 0.3)),
    click: (t) => knock(t, 0.16, 1.5),
    star: (t, i = 0) => bell([16, 19, 24][i], t, 0.16, 0.8),
    win(t) {
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => bell(n, t + i * 0.085, 0.16, 0.8));
      [12, 16, 19, 24].forEach((n) => bell(n, t + 0.72, 0.12, 1.6));
      [0, 7, 12].forEach((n) => tone(pitch(n), t + 0.72, 0.06, { attack: 0.05, decay: 1.6, type: 'triangle' }));
    },
    lose: (t) => [7, 5, 4, 0].forEach((n, i) => bar(n - 2, t + i * 0.17, 0.18, 0.6)),
  };

  window.LudoSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
