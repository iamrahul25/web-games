/*
 * The sound of Moon Market, made in the browser: a thumb piano for what goes well, paper for the cards, small bells for the
 * money and a deep drum for what hurts.
 */
(function () {
  'use strict';
  const LOUD = 0.8;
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
  // five notes that go together in any order, from E upwards
  const SCALE = [0, 3, 5, 7, 10];
  const note = (n) => 329.6 * Math.pow(2, (SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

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
  function noise(at, len, vol, type, f0, f1 = f0, q = 0.8, swell = 0.01) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(swell, len * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.4);
    s.stop(at + len + 0.02);
  }
  /** A tongue of the thumb piano: a round note with a short wooden click. */
  function pluck(n, at, vol, decay = 0.7) {
    const f = note(n);
    tone(f, at, vol * 0.75, { decay });
    tone(f * 2, at, vol * 0.16, { decay: decay * 0.4, type: 'triangle' });
    tone(f * 5.9, at, vol * 0.12, { attack: 0.001, decay: 0.05 });
  }
  const drum = (at, vol, f = 120) => { tone(f, at, vol, { decay: 0.28, to: f * 0.45 }); noise(at, 0.05, vol * 0.4, 'lowpass', 900, 200); };
  const paper = (at, vol, f = 2600, len = 0.07) => noise(at, len, vol, 'bandpass', f, f * 0.5, 0.9);
  const chime = (at, vol, n = 0) => { const f = 1568 * Math.pow(2, n / 12); tone(f, at, vol, { attack: 0.001, decay: 0.22 }); tone(f * 2.76, at, vol * 0.35, { attack: 0.001, decay: 0.08 }); };
  const whoosh = (at, len, vol, f0 = 400, f1 = 1800) => noise(at, len, vol, 'bandpass', f0, f1, 1.1, len * 0.4);

  const SOUNDS = {
    click: (t) => { pluck(2, t, 0.1, 0.12); },
    lift: (t) => paper(t, 0.13, 3400, 0.04),
    no: (t) => { tone(150, t, 0.2, { decay: 0.12, type: 'triangle' }); tone(140, t + 0.1, 0.2, { decay: 0.14, type: 'triangle' }); },
    shuffle(t) { for (let i = 0; i < 11; i++) paper(t + i * 0.045 + Math.random() * 0.015, 0.16, 2200 + Math.random() * 1500, 0.05); },
    deal: (t) => paper(t, 0.16, 3000, 0.055),
    draw: (t, i = 0) => { paper(t, 0.2, 2400, 0.09); pluck(5 + i, t + 0.06, 0.07, 0.25); },
    slap: (t) => { paper(t, 0.3, 1500, 0.06); tone(190, t, 0.22, { decay: 0.09, to: 110, type: 'triangle' }); },
    turn: (t) => { pluck(5, t, 0.16, 0.5); pluck(7, t + 0.09, 0.16, 0.7); },
    bank(t, n = 2) { for (let i = 0; i < Math.min(5, n); i++) chime(t + i * 0.055, 0.075, i * 2); },
    coins(t, n = 4) { for (let i = 0; i < Math.min(9, 2 + n); i++) chime(t + i * 0.06, 0.08, (i * 5) % 7); },
    pay(t, n = 4) { for (let i = 0; i < Math.min(7, 2 + n); i++) chime(t + i * 0.07, 0.07, -i * 2); drum(t, 0.18, 100); },
    open: (t, k = 1) => { for (let i = 0; i < Math.min(4, k); i++) pluck(3 + i * 2, t + i * 0.08, 0.22); tone(220, t, 0.14, { decay: 0.07, to: 150, type: 'triangle' }); },
    full: (t) => { [0, 2, 4, 5, 7, 9, 10, 12].forEach((n, i) => pluck(n, t + i * 0.065, 0.24, 1.1)); chime(t + 0.55, 0.09, 0); chime(t + 0.66, 0.09, 7); },
    rush: (t) => { for (let i = 0; i < 6; i++) drum(t + i * 0.085, 0.16 + i * 0.03, 130 + (i % 2) * 40); pluck(7, t + 0.5, 0.2); pluck(9, t + 0.58, 0.2); },
    attack: (t) => { whoosh(t, 0.32, 0.3, 300, 2200); drum(t + 0.26, 0.4, 130); pluck(-3, t + 0.28, 0.2, 0.6); },
    sneak: (t) => { [0, 1, 0, 2].forEach((n, i) => pluck(n - 5, t + i * 0.13, 0.22, 0.16)); whoosh(t + 0.5, 0.2, 0.22, 700, 2600); },
    magpie: (t) => { for (const d of [0, 0.09, 0.18]) noise(t + d, 0.06, 0.26, 'bandpass', 2300, 1500, 5); chime(t + 0.34, 0.1, 5); },
    swap: (t) => { whoosh(t, 0.22, 0.22, 500, 1700); whoosh(t + 0.2, 0.22, 0.22, 1700, 500); pluck(4, t + 0.36, 0.18); },
    flit: (t) => { whoosh(t, 0.8, 0.34, 250, 2600); [10, 9, 7, 5, 4, 2].forEach((n, i) => pluck(n, t + i * 0.09, 0.2, 0.9)); drum(t + 0.7, 0.4, 110); },
    shoo: (t) => { noise(t, 0.16, 0.5, 'highpass', 1800, 5200, 0.7, 0.05); noise(t + 0.2, 0.22, 0.6, 'highpass', 1500, 6000, 0.7, 0.04); drum(t + 0.2, 0.45, 170); pluck(9, t + 0.3, 0.2); pluck(12, t + 0.38, 0.2); },
    guard: (t) => { for (const d of [0, 0.17]) tone(740, t + d, 0.12, { decay: 0.14, type: 'square', to: 700 }); drum(t + 0.36, 0.4, 140); },
    lights: (t) => { [5, 7, 9, 10, 12, 14].forEach((n, i) => chime(t + i * 0.07, 0.06, n)); pluck(5, t, 0.16); },
    ask: (t) => { pluck(4, t, 0.22, 0.35); pluck(4, t + 0.15, 0.22, 0.35); pluck(7, t + 0.3, 0.2, 0.5); },
    moon: (t) => { [0, 4, 7].forEach((n, i) => pluck(n, t + i * 0.16, 0.14, 1.2)); },
    full_moon: (t) => { [0, 2, 4, 7, 9, 12].forEach((n, i) => tone(note(n), t + i * 0.12, 0.09, { attack: 0.15, decay: 1.6 })); whoosh(t, 1, 0.12, 300, 900); chime(t + 0.8, 0.08, 7); },
    star: (t, i = 0) => { pluck(7 + i * 2, t, 0.28, 1); chime(t + 0.03, 0.06, i * 3); },
    win(t) { [0, 2, 4, 5, 4, 7, 9, 7, 10, 12, 15].forEach((n, i) => pluck(n, t + i * 0.12, 0.26, 1.1)); [0, 0.48, 0.96].forEach((d) => drum(t + d, 0.3, 120)); chime(t + 1.35, 0.1, 12); },
    lose: (t) => { [7, 5, 4, 2, 0].forEach((n, i) => pluck(n - 5, t + i * 0.2, 0.24, 1)); },
  };

  window.MoonSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
