/*
 * The sound of Last Card, made in the browser: paper flicks and slaps for the cards, and short marimba notes for
 * everything that matters.
 */
(function () {
  const LOUD = 0.9;
  let ctx = null, out = null, hiss = null, on = true;

  function start() {
    if (ctx) return;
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
  /** Browsers allow sound only after a tap or key press; call this from one. */
  function wake() {
    start();
    if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const pitch = (n) => 261.63 * Math.pow(2, n / 12); // semitones from middle C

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
  /** A wooden bar: the note, its fourth partial and a tap. */
  function bar(n, at, vol, decay = 0.4) {
    tone(pitch(n), at, vol, { decay });
    tone(pitch(n) * 3.98, at, vol * 0.28, { decay: decay * 0.3 });
    tone(pitch(n) * 9.6, at, vol * 0.08, { decay: 0.03 });
  }
  function noise(at, len, vol, type, f0, f1 = f0, q = 0.8) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(0.012, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.6);
    s.stop(at + len + 0.02);
  }

  const SOUNDS = {
    flick: (t) => noise(t, 0.07, 0.16, 'bandpass', 2600 + Math.random() * 900, 5200, 1.1),
    draw: (t) => { noise(t, 0.13, 0.2, 'bandpass', 1500, 4200, 0.9); noise(t + 0.11, 0.04, 0.14, 'lowpass', 1600); },
    slap(t) {
      noise(t, 0.05, 0.42, 'lowpass', 2600, 700);
      noise(t, 0.025, 0.2, 'highpass', 4200);
      tone(150, t, 0.34, { decay: 0.1, to: 70 });
    },
    lift: (t) => tone(pitch(19), t, 0.03, { decay: 0.05 }),
    no: (t) => { tone(170, t, 0.16, { decay: 0.09, type: 'triangle' }); tone(150, t + 0.09, 0.16, { decay: 0.12, type: 'triangle' }); },
    turn: (t) => { bar(12, t, 0.12, 0.35); bar(19, t + 0.09, 0.12, 0.5); },
    skip: (t) => { bar(7, t, 0.2, 0.18); bar(1, t + 0.1, 0.22, 0.35); noise(t, 0.12, 0.1, 'bandpass', 900, 300); },
    reverse: (t) => { noise(t, 0.42, 0.16, 'bandpass', 500, 3600, 1.4); [0, 4, 7, 12].forEach((n, i) => bar(n, t + i * 0.06, 0.13, 0.25)); [7, 4, 0].forEach((n, i) => bar(n, t + 0.26 + i * 0.06, 0.11, 0.25)); },
    plus(t, n = 2) {
      tone(110, t, 0.4, { decay: 0.35, to: 46 });
      noise(t, 0.2, 0.2, 'lowpass', 1400, 200);
      for (let i = 0; i < Math.min(6, n); i++) bar(3 - i * 2, t + 0.04 + i * 0.07, 0.15, 0.25);
    },
    swap(t) {
      noise(t, 0.3, 0.2, 'bandpass', 700, 3800, 1.2);
      noise(t + 0.24, 0.32, 0.18, 'bandpass', 3600, 800, 1.2);
      [0, 7, 3, 10, 7, 14].forEach((n, i) => bar(n + 2, t + i * 0.08, 0.13, 0.3));
    },
    wild: (t) => [0, 4, 7, 11, 14, 19].forEach((n, i) => bar(n + 5, t + i * 0.045, 0.12, 0.6)),
    call: (t) => { bar(12, t, 0.24, 0.2); bar(17, t + 0.1, 0.26, 0.5); bar(21, t + 0.1, 0.14, 0.5); },
    caught: (t) => [10, 6, 3, -2].forEach((n, i) => bar(n, t + i * 0.08, 0.2, 0.3)),
    deal: (t) => noise(t, 0.045, 0.1, 'bandpass', 2300 + Math.random() * 1500, 4200, 1.2),
    shuffle: (t) => { for (let i = 0; i < 14; i++) noise(t + i * 0.03 + Math.random() * 0.01, 0.035, 0.11, 'bandpass', 1900 + i * 90, 3600, 1); },
    win(t) {
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => bar(n, t + i * 0.085, 0.24, 0.7));
      [12, 16, 19, 24].forEach((n) => bar(n, t + 0.72, 0.17, 1.4));
      [0, 7, 12, 16].forEach((n) => tone(pitch(n), t + 0.72, 0.06, { attack: 0.05, decay: 1.6, type: 'triangle' }));
      noise(t + 0.72, 0.9, 0.05, 'highpass', 5000, 9000);
    },
    lose: (t) => [7, 5, 3, 0].forEach((n, i) => bar(n - 5, t + i * 0.16, 0.2, 0.6)),
  };

  window.LastCardSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    get on() { return on; },
    set on(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
