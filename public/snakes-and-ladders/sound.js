/*
 * The sound of Snakes & Ladders, made in the browser: a rattling die, little taps as a token hops, a rising run up a
 * ladder, a sliding whistle down a snake and a fanfare at 100.
 */
(function () {
  const LOUD = 0.85;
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
  const pitch = (n) => 261.63 * Math.pow(2, n / 12);

  function tone(f, at, vol, { attack = 0.004, decay = 0.25, type = 'sine', to = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + attack + decay * 0.9);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + attack + decay + 0.03);
  }
  function noise(at, len, vol, f0, f1 = f0) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = 'bandpass';
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(0.01, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.6);
    s.stop(at + len + 0.02);
  }
  const knock = (at, vol, p = 1) => { noise(at, 0.03, vol * 0.8, 2100 * p, 1300 * p); tone(310 * p, at, vol * 0.5, { decay: 0.05 }); };
  const bell = (n, at, vol, decay = 0.8) => { tone(pitch(n), at, vol, { decay }); tone(pitch(n) * 2.76, at, vol * 0.2, { decay: decay * 0.4 }); };

  const SOUNDS = {
    roll(t, s = 0.5) { for (let i = 0; i < 7; i++) knock(t + s * (1 - Math.pow(1 - i / 7, 1.7)), 0.32 - i * 0.03, 0.85 + Math.random() * 0.4); },
    step: (t, i = 0) => { tone(pitch(12 + (i % 6) * 2), t, 0.12, { decay: 0.12, type: 'triangle' }); knock(t, 0.06, 1.6); },
    ladder: (t) => [0, 4, 7, 12, 16, 19].forEach((n, i) => bell(n + 7, t + i * 0.07, 0.11, 0.4)),
    snake(t) { noise(t, 0.35, 0.12, 4000, 900); tone(880, t + 0.05, 0.12, { decay: 0.7, to: 140, type: 'triangle' }); },
    six: (t) => { bell(19, t, 0.09, 0.5); bell(24, t + 0.08, 0.09, 0.7); },
    turn: (t) => { tone(pitch(12), t, 0.07, { decay: 0.2, type: 'triangle' }); tone(pitch(17), t + 0.09, 0.07, { decay: 0.3, type: 'triangle' }); },
    no: (t) => { tone(210, t, 0.1, { decay: 0.1, type: 'triangle' }); tone(175, t + 0.1, 0.1, { decay: 0.16, type: 'triangle' }); },
    click: (t) => knock(t, 0.14, 1.5),
    win(t) {
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => bell(n, t + i * 0.085, 0.15, 0.8));
      [12, 16, 19, 24].forEach((n) => bell(n, t + 0.72, 0.11, 1.6));
    },
    lose: (t) => [7, 5, 4, 0].forEach((n, i) => tone(pitch(n - 2), t + i * 0.17, 0.14, { decay: 0.5, type: 'triangle' })),
  };

  window.SLSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
