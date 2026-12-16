/*
 * The sound of Crater Duel, made in the browser: a thump for the cannon, a falling whistle, rumbling blasts of different
 * sizes, and little bells for the good moments.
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
      squeeze.threshold.value = -14;
      squeeze.ratio.value = 5;
      out = ctx.createGain();
      out.gain.value = on ? LOUD : 0;
      out.connect(squeeze).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const h = hiss.getChannelData(0);
      for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const pitch = (n) => 261.63 * Math.pow(2, n / 12);
  const now = () => ctx.currentTime;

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
    s.start(at, Math.random() * 0.8);
    s.stop(at + len + 0.02);
  }
  const run = (fn) => { if (ctx && on && ctx.state === 'running') fn(now()); };

  const api = {
    wake,
    mute(m) { on = !m; if (out) out.gain.value = on ? LOUD : 0; },
    sleep(hidden) { if (!ctx) return; if (hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); },
    click() { run((t) => tone(pitch(12), t, 0.07, { decay: 0.05, type: 'triangle' })); },
    tick() { run((t) => tone(pitch(7), t, 0.04, { decay: 0.03, type: 'triangle' })); },
    fire(power = 60, kind = 'shell') {
      run((t) => {
        const big = 0.5 + power / 100;
        tone(150 * big, t, 0.5, { decay: 0.22, to: 48, type: 'sine' });
        noise(t, 0.18, 0.34, 'lowpass', 1800, 220);
        if (kind === 'sniper') noise(t, 0.12, 0.3, 'highpass', 2400, 5000);
        tone(pitch(-10), t + 0.02, 0.05, { decay: 0.2 });
      });
    },
    boom(size = 40) {
      run((t) => {
        const s = Math.min(1.6, 0.5 + size / 70), len = 0.5 + s * 0.6;
        noise(t, len, 0.5 * Math.min(1, s), 'lowpass', 1400 + 600 / s, 90, 0.7);
        tone(120 / s, t, 0.6, { decay: len * 0.9, to: 32, type: 'sine' });
        noise(t, 0.09, 0.3, 'highpass', 1800, 3500);
        if (s > 1.1) noise(t + 0.08, len, 0.22, 'bandpass', 220, 70, 1.2);
      });
    },
    dirt() { run((t) => { noise(t, 0.35, 0.3, 'lowpass', 700, 130); tone(90, t, 0.25, { decay: 0.3, to: 45 }); }); },
    hit(dmg = 20) { run((t) => { tone(pitch(-5), t, Math.min(0.3, 0.1 + dmg / 150), { decay: 0.16, type: 'square', to: pitch(-14) }); }); },
    shield() { run((t) => { tone(pitch(19), t, 0.14, { decay: 0.3, type: 'triangle', to: pitch(12) }); tone(pitch(7), t, 0.1, { decay: 0.2 }); }); },
    bounce() { run((t) => { tone(pitch(-2), t, 0.14, { decay: 0.13, type: 'triangle', to: pitch(-12) }); noise(t, 0.05, 0.1, 'lowpass', 1500); }); },
    split() { run((t) => { noise(t, 0.2, 0.2, 'bandpass', 3000, 900); for (let i = 0; i < 4; i++) tone(pitch(12 + i * 3), t + i * 0.03, 0.06, { decay: 0.1 }); }); },
    flare() { run((t) => { noise(t, 0.5, 0.18, 'highpass', 2600, 900); tone(pitch(19), t, 0.06, { decay: 0.4, to: pitch(5) }); }); },
    drop() { run((t) => tone(1200, t, 0.05, { decay: 0.35, to: 300, type: 'sine' })); },
    jets() { run((t) => { noise(t, 0.7, 0.3, 'bandpass', 500, 1600, 0.9); tone(70, t, 0.12, { decay: 0.7, to: 140, type: 'sawtooth' }); }); },
    thud() { run((t) => { tone(80, t, 0.3, { decay: 0.16, to: 40 }); noise(t, 0.12, 0.15, 'lowpass', 600); }); },
    heal() { run((t) => [0, 4, 7, 12].forEach((n, i) => tone(pitch(n + 12), t + i * 0.07, 0.1, { decay: 0.3, type: 'triangle' }))); },
    turn() { run((t) => { tone(pitch(7), t, 0.07, { decay: 0.12, type: 'triangle' }); tone(pitch(14), t + 0.08, 0.07, { decay: 0.16, type: 'triangle' }); }); },
    win() { run((t) => [0, 4, 7, 12, 16, 19].forEach((n, i) => { tone(pitch(n + 12), t + i * 0.11, 0.13, { decay: 0.5, type: 'triangle' }); tone(pitch(n), t + i * 0.11, 0.06, { decay: 0.5 }); })); },
    lose() { run((t) => [7, 3, 0, -5].forEach((n, i) => tone(pitch(n), t + i * 0.2, 0.12, { decay: 0.5, type: 'triangle' }))); },
    round() { run((t) => [0, 7, 12].forEach((n, i) => tone(pitch(n + 12), t + i * 0.09, 0.1, { decay: 0.35, type: 'triangle' }))); },
  };
  window.CraterSound = api;
})();
