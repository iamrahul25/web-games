/*
 * Corner Pocket: every sound, made in the browser. A ball is hard and rings very briefly, so a hit is a few short high
 * tones and a tick of noise, shaped by how hard it was; a cushion is a soft thud; a pocket is leather and a drop. All of
 * it goes through a short echo, which gives the room its size.
 */
(function () {
  'use strict';
  const LOUD = 0.95;
  let ctx = null, out = null, dry = null, hiss = null, roll = null, rollF = null, on = true, last = 0, count = 0;
  const clicks = [];

  function buffer(len, make) {
    const n = Math.round(len * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = make(i / ctx.sampleRate);
    return b;
  }
  /** Two resin balls meeting: the tones of a small hard sphere, gone in a few hundredths of a second. */
  function clickBuffer(hard, seed) {
    const tones = [[1780, 0.5, 46], [2950, 1, 62], [4420, 0.75, 90], [6350, 0.45 * hard, 130], [8900, 0.25 * hard, 190]]
      .map(([f, a, d], i) => [f * (1 + 0.035 * Math.sin(seed * 7 + i * 3)), a, d * (1.25 - hard * 0.25), seed + i]);
    let low = 0;
    return buffer(0.11, (t) => {
      let v = 0;
      for (const [f, a, d, p] of tones) v += a * Math.sin(2 * Math.PI * f * t + p) * Math.exp(-d * t);
      low += (Math.random() * 2 - 1 - low) * 0.6;
      v = v * 0.34 + low * Math.exp(-t * 900) * (0.5 + hard * 0.6) + 0.4 * Math.sin(2 * Math.PI * 420 * t) * Math.exp(-t * 85);
      return v * Math.min(1, t * 9000);
    });
  }
  /** Browsers allow sound only after a tap or key press; call this from one. */
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const squeeze = ctx.createDynamicsCompressor();
      squeeze.threshold.value = -12; squeeze.ratio.value = 5; squeeze.attack.value = 0.002; squeeze.release.value = 0.12;
      out = ctx.createGain(); out.gain.value = on ? LOUD : 0;
      out.connect(squeeze).connect(ctx.destination);
      dry = ctx.createGain(); dry.connect(out);
      const echo = ctx.createConvolver(), wet = ctx.createGain();
      let l = 0;
      echo.buffer = buffer(0.75, (t) => { l += (Math.random() * 2 - 1 - l) * (0.5 - t * 0.5); return l * Math.exp(-t * 8.5) * (t < 0.011 ? 0 : 1); });
      wet.gain.value = 0.16;
      dry.connect(echo).connect(wet).connect(out);
      hiss = buffer(1.5, () => Math.random() * 2 - 1);
      for (let i = 0; i < 4; i++) clicks.push([clickBuffer(0.25, i + 1), clickBuffer(1, i + 5)]);
      // balls rolling on cloth: a low murmur that follows their speed
      let b = 0;
      const s = ctx.createBufferSource();
      s.buffer = buffer(2, () => { b = (b + (Math.random() * 2 - 1) * 0.06) * 0.985; return b * 2.2; });
      s.loop = true;
      rollF = ctx.createBiquadFilter(); rollF.type = 'lowpass'; rollF.frequency.value = 300;
      roll = ctx.createGain(); roll.gain.value = 0;
      s.connect(rollF).connect(roll).connect(out); s.start();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  function pan(x) {
    if (!ctx.createStereoPanner || !x) return dry;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-0.7, Math.min(0.7, x));
    p.connect(dry);
    return p;
  }
  function sample(buf, at, vol, rate, to) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g).connect(to); s.start(at);
  }
  function tone(f, at, vol, { attack = 0.002, decay = 0.2, type = 'sine', to = 0, dest = dry } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + decay * 0.8);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    o.connect(g).connect(dest); o.start(at); o.stop(at + attack + decay + 0.03);
  }
  function noise(at, len, vol, type, f, q = 0.8, dest = dry) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss; b.type = type; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + Math.min(0.004, len * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(b).connect(g).connect(dest); s.start(at, Math.random() * 0.8); s.stop(at + len + 0.02);
  }
  const note = (n) => 261.63 * Math.pow(2, n / 12);
  function bell(n, at, vol, decay = 0.9) {
    tone(note(n), at, vol, { decay });
    tone(note(n) * 2.01, at, vol * 0.3, { decay: decay * 0.6 });
    tone(note(n) * 3.02, at, vol * 0.1, { decay: decay * 0.3 });
  }

  const SOUNDS = {
    /** Two balls: v is how fast they met, in cm a second, x where on the table from -1 to 1. */
    ball(t, v, x) {
      const h = Math.min(1, v / 420), vol = Math.min(1, 0.035 + Math.pow(h, 0.72) * 0.95), to = pan(x), k = clicks[count++ % 4];
      sample(k[0], t, vol * (1 - h * 0.55), 0.94 + Math.random() * 0.1 + h * 0.05, to);
      if (h > 0.05) sample(k[1], t, vol * h * 0.95, 0.96 + Math.random() * 0.1, to);
    },
    rail(t, v, x) {
      const h = Math.min(1, v / 420), to = pan(x);
      tone(150 - 30 * h, t, 0.06 + 0.5 * h, { decay: 0.1, to: 72, dest: to });
      noise(t, 0.06, 0.05 + 0.3 * h, 'lowpass', 420 + 700 * h, 0.7, to);
      if (h > 0.5) tone(310, t, 0.1 * h, { decay: 0.05, type: 'triangle', dest: to });
    },
    /** The tip on the cue ball. */
    cue(t, power) {
      tone(820, t, 0.1 + 0.28 * power, { decay: 0.035, to: 560, type: 'triangle' });
      tone(230, t, 0.1 + 0.42 * power, { decay: 0.06, to: 130 });
      noise(t, 0.022, 0.12 + 0.5 * power, 'bandpass', 2300, 0.9);
    },
    pocket(t, v, x) {
      const h = Math.min(1, v / 350), to = pan(x);
      noise(t + 0.05, 0.07, 0.2 + 0.35 * h, 'lowpass', 900, 0.8, to);
      tone(128, t + 0.05, 0.34 + 0.3 * h, { decay: 0.15, to: 58, dest: to });
      sample(clicks[0][0], t + 0.17, 0.2 + 0.12 * h, 0.62, to);
      tone(92, t + 0.18, 0.3, { decay: 0.13, to: 50, dest: to });
      noise(t + 0.24, 0.6, 0.045, 'lowpass', 260, 0.6, to); // rolling away under the table
    },
    tray(t, v) {
      const h = Math.min(1, v / 160);
      sample(clicks[count++ % 4][0], t, 0.1 + 0.4 * h, 0.86, pan(0.6));
      tone(190, t, 0.06 + 0.1 * h, { decay: 0.05, to: 110 });
    },
    rack(t) {
      for (let i = 0; i < 6; i++) sample(clicks[i % 4][0], t + i * 0.028 + Math.random() * 0.02, 0.16, 0.9 + Math.random() * 0.15, dry);
      noise(t + 0.2, 0.22, 0.05, 'lowpass', 700);
    },
    tick: (t) => noise(t, 0.012, 0.05, 'bandpass', 3800, 2.5),
    click: (t) => { noise(t, 0.02, 0.12, 'bandpass', 2400, 1); tone(420, t, 0.05, { decay: 0.04 }); },
    turn: (t) => { bell(7, t, 0.06, 0.4); bell(12, t + 0.09, 0.07, 0.6); },
    foul: (t) => { tone(220, t, 0.13, { decay: 0.16, type: 'triangle' }); tone(174, t + 0.13, 0.13, { decay: 0.28, type: 'triangle' }); },
    good: (t, n = 1) => [0, 4, 7, 12].slice(0, Math.min(4, n + 1)).forEach((k, i) => bell(12 + k, t + i * 0.07, 0.065, 0.5)),
    star: (t, i = 0) => bell([16, 19, 24][i], t, 0.14, 0.9),
    win(t) {
      [0, 4, 7, 12, 16, 19].forEach((n, i) => bell(n, t + i * 0.09, 0.13, 0.9));
      [0, 7, 16, 24].forEach((n) => bell(n, t + 0.62, 0.11, 2));
    },
    lose: (t) => [7, 3, 0, -5].forEach((n, i) => bell(n, t + i * 0.2, 0.1, 0.9)),
  };

  window.PoolSound = {
    wake,
    play(name, a, b) {
      if (!on || !ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      // a break is dozens of hits at once; a few a frame are plenty
      if (name === 'ball' && a < 60) { if (now - last < 0.012) return; last = now; }
      SOUNDS[name](now + 0.003, a, b);
    },
    /** How loud the balls roll: the sum of their speeds in cm a second. */
    roll(v) {
      if (!roll) return;
      const h = Math.min(1, v / 900);
      roll.gain.setTargetAtTime(on ? 0.2 * Math.sqrt(h) : 0, ctx.currentTime, 0.05);
      rollF.frequency.setTargetAtTime(170 + 520 * h, ctx.currentTime, 0.05);
    },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
