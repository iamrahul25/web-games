/*
 * The sound of Business Tycoon, made in the browser: a pair of tabla for the steps and the turns, a santoor for what goes
 * well, rattling dice and coins.
 */
(function () {
  'use strict';
  const LOUD = 0.85;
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
  // The scale of raag Bhupali (sa re ga pa dha), counted in steps from D above middle C
  const SCALE = [0, 2, 4, 7, 9];
  const note = (n) => 293.66 * Math.pow(2, (SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

  function tone(f, at, vol, { attack = 0.003, decay = 0.3, type = 'sine', to = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + attack + decay * 0.6);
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
  /** A santoor: two strings a hair apart, struck with a light hammer. */
  function string(n, at, vol, decay = 0.7) {
    tone(note(n), at, vol * 0.6, { decay, type: 'triangle' });
    tone(note(n) * 1.004, at, vol * 0.4, { decay: decay * 0.9, type: 'triangle' });
    tone(note(n) * 2.99, at, vol * 0.16, { decay: decay * 0.35 });
    noise(at, 0.015, vol * 0.3, 'highpass', 3500);
  }
  const na = (at, vol) => { tone(590, at, vol, { decay: 0.16, to: 560 }); tone(1180, at, vol * 0.4, { decay: 0.08 }); noise(at, 0.02, vol * 0.5, 'bandpass', 2400); };
  const ge = (at, vol) => { tone(96, at, vol * 1.5, { decay: 0.32, to: 132 }); noise(at, 0.025, vol * 0.4, 'lowpass', 500); };
  const coin = (at, vol, n = 0) => { for (const k of [1, 1.51, 2.37]) tone((2350 + n * 90) * k, at, vol / k, { attack: 0.001, decay: 0.13 }); };

  const SOUNDS = {
    click: (t) => na(t, 0.07),
    turn: (t) => { ge(t, 0.15); na(t + 0.12, 0.12); },
    dice(t) { for (let i = 0; i < 9; i++) { const at = t + i * 0.055 + Math.random() * 0.02; noise(at, 0.03, 0.22 - i * 0.012, 'bandpass', 1500 + Math.random() * 1600, 900, 2.5); tone(300 + Math.random() * 260, at, 0.07, { decay: 0.04 }); } },
    step: (t, i = 0) => (i % 4 === 3 ? ge(t, 0.12) : na(t, 0.08 + (i % 4 ? 0 : 0.03))),
    coins(t, n = 5) { for (let i = 0; i < n; i++) coin(t + i * 0.055, 0.06, i % 4); },
    pay(t, n = 4) { for (let i = 0; i < n; i++) coin(t + i * 0.06, 0.05, 3 - i); tone(note(-3), t, 0.1, { decay: 0.3, type: 'triangle' }); },
    buy: (t) => { [0, 2, 3, 5].forEach((n, i) => string(n, t + i * 0.07, 0.2)); ge(t, 0.2); coin(t + 0.28, 0.07); },
    build: (t) => { for (let i = 0; i < 3; i++) { noise(t + i * 0.11, 0.05, 0.3, 'bandpass', 900, 500, 1.5); tone(210 + i * 40, t + i * 0.11, 0.2, { decay: 0.07 }); } string(5, t + 0.36, 0.16); },
    hotel: (t) => { for (let i = 0; i < 4; i++) noise(t + i * 0.09, 0.05, 0.28, 'bandpass', 900, 500, 1.5); [0, 2, 3, 5, 7].forEach((n, i) => string(n + 2, t + 0.36 + i * 0.06, 0.18, 0.9)); },
    card: (t) => { noise(t, 0.12, 0.18, 'bandpass', 1500, 4200, 0.9); string(4, t + 0.1, 0.13); string(6, t + 0.2, 0.13); },
    region: (t) => { [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => string(n, t + i * 0.06, 0.2, 1)); ge(t, 0.25); ge(t + 0.24, 0.25); ge(t + 0.42, 0.3); },
    bid: (t, n = 0) => { string(n % 10, t, 0.18, 0.4); na(t, 0.07); },
    hammer: (t) => { for (const d of [0, 0.16]) { tone(190, t + d, 0.4, { decay: 0.09, to: 120 }); noise(t + d, 0.04, 0.3, 'lowpass', 1800, 500); } },
    jail: (t) => { for (let i = 0; i < 3; i++) tone(i % 2 ? 620 : 820, t + i * 0.14, 0.09, { decay: 0.14, type: 'triangle' }); tone(120, t + 0.45, 0.4, { decay: 0.3, to: 60 }); noise(t + 0.45, 0.18, 0.3, 'bandpass', 1400, 400, 3); },
    bad: (t) => { string(1, t, 0.16, 0.5); string(-1, t + 0.14, 0.16, 0.7); ge(t + 0.14, 0.16); },
    broke: (t) => { [4, 2, 1, -1, -3].forEach((n, i) => string(n, t + i * 0.13, 0.2, 0.8)); ge(t + 0.52, 0.3); },
    deal: (t) => { string(2, t, 0.2); string(5, t + 0.09, 0.2); string(7, t + 0.18, 0.2, 1); },
    ask: (t) => { string(3, t, 0.18, 0.5); string(5, t + 0.12, 0.18, 0.7); },
    no: (t) => { ge(t, 0.2); tone(170, t, 0.1, { decay: 0.12, type: 'triangle' }); },
    star: (t, i = 0) => { string(5 + i * 2, t, 0.26, 1); coin(t + 0.03, 0.05, i); },
    win(t) {
      [0, 2, 3, 5, 7, 8, 10, 12].forEach((n, i) => string(n, t + i * 0.09, 0.24, 1));
      [0, 0.18, 0.36, 0.45, 0.54, 0.72, 0.9].forEach((d, i) => (i % 2 ? na : ge)(t + d, 0.22));
      [5, 7, 10].forEach((n) => string(n, t + 0.9, 0.2, 1.8));
    },
    lose: (t) => [5, 4, 2, 0].forEach((n, i) => string(n, t + i * 0.18, 0.2, 0.9)),
  };

  window.TycoonSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
