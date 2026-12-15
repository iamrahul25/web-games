/*
 * The sound of Chess, made in the browser: felt-bottomed wooden pieces on a wooden board, and a few soft bells for the
 * moments that matter.
 */
(function () {
  let ctx = null, out = null, hiss = null, on = true;

  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.9;
      out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }

  function tone(f, at, vol, decay, type = 'sine') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + decay + 0.03);
  }
  function noise(at, vol, freq, len, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.2);
    s.stop(at + len + 0.02);
  }
  /** Wood on wood: a short knock with three dull partials. */
  function knock(at, vol = 1, pitch = 1) {
    const p = pitch * (0.97 + Math.random() * 0.06);
    noise(at, 0.5 * vol, 1900 * p, 0.03, 0.8);
    tone(196 * p, at, 0.34 * vol, 0.11);
    tone(437 * p, at, 0.2 * vol, 0.07);
    tone(1130 * p, at, 0.07 * vol, 0.035);
  }
  function bell(f, at, vol, decay) {
    tone(f, at, vol, decay);
    tone(f * 2.76, at, vol * 0.18, decay * 0.3);
  }
  const play = (fn) => (...a) => { if (on && ctx && ctx.state !== 'closed') fn(ctx.currentTime + 0.005, ...a); };

  window.ChessSound = {
    wake,
    set(v) { on = v; },
    lift: play((t) => noise(t, 0.05, 3200, 0.03)),
    move: play((t, mine) => knock(t, 0.85, mine ? 1 : 0.86)),
    capture: play((t, mine) => { knock(t, 1, mine ? 1.22 : 1.06); knock(t + 0.045, 0.75, mine ? 0.9 : 0.78); noise(t, 0.3, 3000, 0.05); }),
    castle: play((t) => { knock(t, 0.8); knock(t + 0.13, 0.9, 0.84); }),
    promote: play((t) => { knock(t, 0.8); [523, 659, 784, 1047].forEach((f, i) => bell(f, t + 0.05 + i * 0.06, 0.1, 0.5)); }),
    check: play((t) => { bell(880, t + 0.02, 0.13, 0.45); bell(1175, t + 0.09, 0.1, 0.5); }),
    wrong: play((t) => { tone(150, t, 0.2, 0.13, 'triangle'); tone(142, t + 0.09, 0.16, 0.14, 'triangle'); }),
    tick: play((t) => tone(1250, t, 0.06, 0.05)),
    low: play((t) => { bell(740, t, 0.14, 0.3); bell(740, t + 0.16, 0.14, 0.4); }),
    hint: play((t) => { bell(784, t, 0.09, 0.5); bell(1175, t + 0.08, 0.07, 0.6); }),
    star: play((t, i) => bell([659, 784, 1047][i] || 1047, t, 0.16, 0.7)),
    start: play((t) => { [0, 0.07, 0.14, 0.2].forEach((d, i) => knock(t + d, 0.5, 0.8 + i * 0.12)); bell(587, t + 0.27, 0.09, 0.6); }),
    win: play((t) => { [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, t + i * 0.1, 0.15, 0.9)); [523, 784, 1047].forEach((f) => tone(f, t + 0.55, 0.07, 1.4, 'triangle')); }),
    lose: play((t) => { [440, 392, 330, 262].forEach((f, i) => bell(f, t + i * 0.17, 0.12, 0.8)); }),
    draw: play((t) => { [523, 587, 523].forEach((f, i) => bell(f, t + i * 0.15, 0.12, 0.7)); }),
  };
})();
