/*
 * The sound of Dots and Boxes, made in the browser: a pencil line for every edge, a soft bell when a box is closed and
 * a little tune when the game is won.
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
  function bell(n, at, vol, decay = 0.9) {
    tone(pitch(n), at, vol, { decay });
    tone(pitch(n) * 2.76, at, vol * 0.2, { decay: decay * 0.4 });
  }

  const SOUNDS = {
    /** A pencil stroke; every player's line sounds a little different. */
    draw(t, c = 0) {
      noise(t, 0.09, 0.2, 'bandpass', 1800 + c * 350, 3200 + c * 350, 1.1);
      tone(pitch([0, 4, 7, 9][c] - 5), t, 0.07, { decay: 0.09, type: 'triangle' });
    },
    /** A box closes: higher when more boxes are closed with one line. */
    box(t, n = 1) { for (let i = 0; i < Math.min(n, 3); i++) { bell(12 + i * 4, t + 0.03 + i * 0.08, 0.15, 0.7); } tone(pitch(0), t, 0.06, { decay: 0.2, type: 'triangle' }); },
    turn: (t) => { bell(12, t, 0.07, 0.35); bell(16, t + 0.08, 0.07, 0.45); },
    aim: (t) => noise(t, 0.02, 0.05, 'bandpass', 3000, 3000, 2),
    no: (t) => { tone(210, t, 0.11, { decay: 0.1, type: 'triangle' }); tone(175, t + 0.1, 0.11, { decay: 0.16, type: 'triangle' }); },
    click: (t) => { noise(t, 0.03, 0.14, 'bandpass', 2400, 1500, 1); tone(330, t, 0.05, { decay: 0.05 }); },
    star: (t, i = 0) => bell([16, 19, 24][i], t, 0.16, 0.8),
    win(t) {
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => bell(n, t + i * 0.085, 0.16, 0.8));
      [12, 16, 19, 24].forEach((n) => bell(n, t + 0.72, 0.12, 1.6));
    },
    lose: (t) => [7, 5, 4, 0].forEach((n, i) => bell(n - 5, t + i * 0.17, 0.12, 0.7)),
    draw2: (t) => [4, 4, 4].forEach((n, i) => bell(n + i * 3, t + i * 0.12, 0.1, 0.8)),
  };

  window.DotsSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
