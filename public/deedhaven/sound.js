/*
 * The sound of Deedhaven, made in the browser: a music box for what goes well, wooden planks for the steps, a ship's bell
 * for the turns and shells for the money.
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
  // G dorian, a scale that old sailors' tunes like
  const SCALE = [0, 2, 3, 5, 7, 9, 10];
  const note = (n) => 392 * Math.pow(2, (SCALE[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7)) / 12);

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
  /** A tooth of the music box. */
  function tine(n, at, vol, decay = 0.8) {
    tone(note(n), at, vol * 0.7, { decay });
    tone(note(n) * 3.01, at, vol * 0.18, { decay: decay * 0.3 });
    tone(note(n) * 5.4, at, vol * 0.07, { attack: 0.001, decay: 0.06 });
  }
  const bell = (at, vol, f = 880) => { for (const [k, v] of [[1, 1], [2.02, 0.5], [2.98, 0.3], [4.2, 0.2]]) tone(f * k, at, vol * v, { attack: 0.001, decay: 0.9 / k }); };
  const plank = (at, vol, f = 220) => { tone(f, at, vol, { decay: 0.07, to: f * 0.7, type: 'triangle' }); noise(at, 0.025, vol * 0.7, 'bandpass', f * 6, f * 3, 1.5); };
  const clink = (at, vol, n = 0) => { tone(1650 + n * 160, at, vol, { attack: 0.001, decay: 0.07, type: 'triangle' }); noise(at, 0.02, vol * 0.8, 'highpass', 4200); };
  const gust = (at, len, vol) => noise(at, len, vol, 'bandpass', 420, 1300, 1.2, len * 0.4);

  const SOUNDS = {
    click: (t) => plank(t, 0.12, 420),
    turn: (t) => bell(t, 0.09),
    dice(t) { for (let i = 0; i < 8; i++) plank(t + i * 0.06 + Math.random() * 0.02, 0.2 - i * 0.012, 260 + Math.random() * 260); },
    step: (t, i = 0) => plank(t, 0.13, i % 2 ? 200 : 235),
    coins(t, n = 5) { for (let i = 0; i < n; i++) clink(t + i * 0.06, 0.09, i % 4); },
    pay(t, n = 4) { for (let i = 0; i < n; i++) clink(t + i * 0.065, 0.08, 3 - i); tone(note(-7), t, 0.12, { decay: 0.3, type: 'triangle' }); },
    buy: (t) => { [0, 4, 7].forEach((n, i) => tine(n, t + i * 0.09, 0.24)); clink(t + 0.3, 0.08); },
    build: (t) => { for (let i = 0; i < 3; i++) plank(t + i * 0.11, 0.26, 180 + i * 50); tine(7, t + 0.36, 0.2); },
    top: (t) => { for (let i = 0; i < 4; i++) plank(t + i * 0.09, 0.24, 180 + i * 40); [4, 7, 9, 11, 14].forEach((n, i) => tine(n, t + 0.4 + i * 0.07, 0.22, 1)); bell(t + 0.8, 0.08); },
    card: (t) => { noise(t, 0.05, 0.25, 'bandpass', 700, 1800, 4); tone(340, t, 0.2, { decay: 0.09, to: 820 }); tine(6, t + 0.14, 0.16); },
    whole: (t) => { [0, 2, 4, 7, 9, 11, 14].forEach((n, i) => tine(n, t + i * 0.07, 0.22, 1.1)); bell(t + 0.5, 0.09, 784); },
    wind: (t) => { gust(t, 0.5, 0.35); tine(9, t + 0.15, 0.14); tine(11, t + 0.25, 0.14); },
    lantern: (t) => { [4, 6, 8, 11].forEach((n, i) => tine(n, t + i * 0.13, 0.2, 1.2)); },
    seal: (t) => { plank(t, 0.2, 150); noise(t + 0.05, 0.1, 0.12, 'lowpass', 900, 300); },
    hammer: (t) => { for (const d of [0, 0.16]) plank(t + d, 0.4, 170); },
    fog: (t) => { tone(98, t, 0.3, { attack: 0.08, decay: 0.9, type: 'sawtooth' }); tone(98.7, t, 0.22, { attack: 0.08, decay: 0.9, type: 'sawtooth' }); gust(t, 0.9, 0.2); },
    bad: (t) => { tine(2, t, 0.2, 0.5); tine(-2, t + 0.15, 0.2, 0.8); },
    broke: (t) => { [7, 5, 4, 2, 0, -3].forEach((n, i) => tine(n, t + i * 0.15, 0.22, 0.9)); gust(t + 0.6, 0.8, 0.2); },
    deal: (t) => { tine(2, t, 0.22); tine(4, t + 0.09, 0.22); tine(9, t + 0.18, 0.22, 1); },
    ask: (t) => { tine(4, t, 0.2, 0.5); tine(7, t + 0.13, 0.2, 0.7); },
    no: (t) => plank(t, 0.22, 120),
    star: (t, i = 0) => { tine(7 + i * 2, t, 0.28, 1); bell(t + 0.03, 0.04, 1568); },
    win(t) { [0, 4, 7, 4, 8, 11, 9, 11, 14].forEach((n, i) => tine(n, t + i * 0.13, 0.26, 1)); [0, 0.39, 0.78].forEach((d) => plank(t + d, 0.2, 150)); bell(t + 1.1, 0.12, 784); },
    lose: (t) => [7, 5, 3, 0].forEach((n, i) => tine(n, t + i * 0.2, 0.22, 1)),
  };

  window.HavenSound = {
    wake,
    play(name, arg) { if (on && ctx && ctx.state === 'running') SOUNDS[name](ctx.currentTime + 0.005, arg); },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
