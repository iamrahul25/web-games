/*
 * The sound of Carrom, made in the browser. Every knock is worked out from how wood rings: a few short notes that die
 * away at their own pace, with a tick of noise where the two pieces meet. How hard, how bright and how far left or right
 * a knock sounds follows from the stroke on the board.
 */
(function () {
  const LOUD = 0.8;
  let ctx = null, out = null, room = null, hiss = null, slide = null, on = true;
  const knocks = {};

  /** One knock as samples: modes are [pitch, loudness, seconds to die away]. */
  function ring(len, modes, tick, tickLen, soft = 0) {
    const sr = ctx.sampleRate, n = Math.floor(len * sr), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    let low = 0, top = 0;
    const ph = modes.map(() => Math.random() * 0.6);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let v = 0;
      for (let m = 0; m < modes.length; m++) v += Math.sin(2 * Math.PI * modes[m][0] * t + ph[m]) * modes[m][1] * Math.exp(-t / modes[m][2]);
      const r = (Math.random() * 2 - 1) * Math.exp(-t / tickLen) * tick;
      low += (r - low) * (1 - soft);
      d[i] = (v + low) * Math.min(1, i / 12);
      top = Math.max(top, Math.abs(d[i]));
    }
    for (let i = 0; i < n; i++) d[i] *= Math.min(1, (n - i) / 200) / top;
    return b;
  }
  const off = (f, by) => f * (1 + (Math.random() - 0.5) * by);

  /** Browsers allow sound only after a tap or key press; call this from one. */
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const squeeze = ctx.createDynamicsCompressor();
      squeeze.threshold.value = -15;
      squeeze.ratio.value = 4;
      squeeze.attack.value = 0.002;
      out = ctx.createGain();
      out.gain.value = on ? LOUD : 0;
      out.connect(squeeze).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const h = hiss.getChannelData(0);
      for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
      // a small wooden room behind everything
      room = ctx.createConvolver();
      const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.35), ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        let low = 0;
        for (let i = 0; i < d.length; i++) { low += ((Math.random() * 2 - 1) - low) * 0.45; d[i] = low * Math.exp(-i / (ctx.sampleRate * 0.055)); }
      }
      room.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.28;
      room.connect(wet).connect(out);
      const set = (n, fn) => Array.from({ length: n }, fn);
      knocks.coin = set(5, () => ring(0.11, [[off(1780, 0.1), 1, 0.017], [off(2950, 0.1), 0.75, 0.011], [off(4650, 0.1), 0.5, 0.007], [off(7100, 0.1), 0.25, 0.004], [off(410, 0.1), 0.4, 0.016]], 0.8, 0.0012));
      knocks.striker = set(4, () => ring(0.14, [[off(1180, 0.08), 1, 0.022], [off(2210, 0.08), 0.8, 0.015], [off(3600, 0.08), 0.45, 0.009], [off(5900, 0.08), 0.25, 0.005], [off(290, 0.08), 0.75, 0.024]], 1, 0.0016));
      knocks.frame = set(4, () => ring(0.2, [[off(148, 0.1), 1, 0.05], [off(262, 0.1), 0.85, 0.036], [off(455, 0.1), 0.6, 0.024], [off(930, 0.1), 0.3, 0.012]], 0.8, 0.004, 0.6));
      knocks.hole = set(3, () => ring(0.3, [[off(118, 0.08), 1, 0.075], [off(205, 0.08), 0.8, 0.055], [off(372, 0.08), 0.5, 0.03], [off(690, 0.08), 0.22, 0.016]], 0.5, 0.005, 0.7));
      // the hush of discs sliding over powder, always running and nearly always silent
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = hiss;
      s.loop = true;
      f.type = 'bandpass';
      f.frequency.value = 1400;
      f.Q.value = 0.6;
      g.gain.value = 0;
      s.connect(f).connect(g).connect(out);
      s.start();
      slide = { f, g };
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const ready = () => on && ctx && ctx.state === 'running';
  const pitch = (n) => 261.63 * Math.pow(2, n / 12); // semitones from middle C

  /** Plays a knock: loudness and brightness 0 to 1, side -1 to 1. */
  function knock(name, at, vol, bright, pan, rate = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    s.buffer = knocks[name][Math.floor(Math.random() * knocks[name].length)];
    s.playbackRate.value = rate * (0.95 + Math.random() * 0.1);
    f.type = 'lowpass';
    f.frequency.value = 900 + bright * bright * 15000;
    g.gain.value = vol;
    if (p.pan) p.pan.value = Math.max(-0.7, Math.min(0.7, pan));
    s.connect(f).connect(g).connect(p);
    p.connect(out);
    p.connect(room);
    s.start(at);
  }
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
    s.start(at, Math.random() * 1.5);
    s.stop(at + len + 0.02);
  }
  /** A kalimba: a plucked wooden note. */
  function pluck(n, at, vol, decay = 0.7) {
    const f = pitch(n);
    tone(f, at, vol, { decay });
    tone(f * 2.01, at, vol * 0.28, { decay: decay * 0.4 });
    tone(f * 5.4, at, vol * 0.12, { decay: 0.06 });
  }
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  const SOUNDS = {
    /** A coin is in: one step up the scale for every coin of the same turn. */
    good(t, n = 1) { const i = Math.min(n, 8) - 1; pluck(SCALE[i] + 7, t, 0.17); pluck(SCALE[i + 2] + 7, t + 0.07, 0.14, 0.9); },
    queen: (t) => [7, 11, 14, 19].forEach((n, i) => pluck(n, t + i * 0.07, 0.15, 1.1)),
    covered: (t) => [7, 14, 19, 23, 26].forEach((n, i) => pluck(n, t + i * 0.06, 0.15, 1.2)),
    foul(t) { tone(pitch(-5), t, 0.2, { decay: 0.22, type: 'triangle', to: pitch(-8) }); tone(pitch(-9), t + 0.16, 0.2, { decay: 0.36, type: 'triangle', to: pitch(-14) }); },
    back(t) { knock('coin', t, 0.4, 0.6, 0, 0.8); knock('frame', t, 0.3, 0.3, 0, 1.3); },
    near(t) { tone(pitch(4), t, 0.08, { decay: 0.22, to: pitch(1) }); tone(pitch(0), t + 0.16, 0.08, { decay: 0.4, to: pitch(-4) }); },
    /** The pull on the striker, a click for every notch. */
    notch: (t, n = 0) => noise(t, 0.018, 0.1 + n * 0.012, 'bandpass', 1500 + n * 260, 1200 + n * 260, 3),
    place: (t) => knock('coin', t, 0.16, 0.45, 0, 0.75),
    tray: (t, n = 0) => knock('coin', t, 0.2, 0.75, 0, 1.15 + n * 0.02),
    turn: (t) => { pluck(12, t, 0.07, 0.35); pluck(16, t + 0.08, 0.07, 0.45); },
    no: (t) => { tone(210, t, 0.11, { decay: 0.1, type: 'triangle' }); tone(175, t + 0.1, 0.11, { decay: 0.16, type: 'triangle' }); },
    click: (t) => { noise(t, 0.03, 0.14, 'bandpass', 2400, 1500, 1); tone(330, t, 0.05, { decay: 0.05 }); },
    star: (t, i = 0) => pluck([16, 19, 24][i], t, 0.17, 0.9),
    unlock: (t) => [12, 16, 19, 24, 28].forEach((n, i) => pluck(n, t + i * 0.06, 0.13, 1)),
    win(t) {
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => pluck(n, t + i * 0.085, 0.17, 0.8));
      [12, 16, 19, 24].forEach((n) => pluck(n, t + 0.72, 0.13, 1.7));
    },
    lose: (t) => [7, 5, 4, 0].forEach((n, i) => pluck(n - 5, t + i * 0.17, 0.13, 0.8)),
  };

  let last = 0;
  window.CarromSound = {
    wake,
    play(name, arg) { if (ready()) SOUNDS[name](ctx.currentTime + 0.004, arg); },
    /** Two discs meet at v cm/s; heavy when one of them is the striker. */
    hit(v, pan, heavy) {
      if (!ready()) return;
      const k = Math.min(1, v / 420), vol = Math.pow(k, 0.72) * (heavy ? 1 : 0.72);
      if (vol < 0.02) return;
      // a heap gives dozens of knocks at once: spread them out a little, as the ear expects
      const at = Math.max(ctx.currentTime + 0.002, last + 0.0035);
      if (at > ctx.currentTime + 0.05) return;
      last = at;
      knock(heavy ? 'striker' : 'coin', at, vol, 0.35 + k * 0.65, pan, heavy ? 1 : 0.96 + k * 0.08);
      if (heavy && k > 0.55) tone(95, at, 0.28 * k, { decay: 0.09, to: 52 });
    },
    frame(v, pan) { if (ready() && v > 5) { const k = Math.min(1, v / 420); knock('frame', ctx.currentTime + 0.002, Math.pow(k, 0.75) * 0.95, 0.15 + k * 0.6, pan); } },
    /** A disc drops in a pocket: the hollow under the board, then the disc settling against the others. */
    fall(v, pan) {
      if (!ready()) return;
      const t = ctx.currentTime + 0.002, k = Math.min(1, v / 260);
      knock('hole', t, 0.62 + k * 0.35, 0.4 + k * 0.3, pan);
      knock('coin', t + 0.03, 0.2 + k * 0.3, 0.4, pan, 0.8);
      knock('coin', t + 0.1 + Math.random() * 0.02, 0.2, 0.32, pan, 0.72);
      knock('coin', t + 0.155 + Math.random() * 0.03, 0.1, 0.28, pan, 0.78);
      noise(t + 0.02, 0.16, 0.05, 'lowpass', 1400, 400);
    },
    /** How fast everything on the board slides, cm/s in all. */
    slide(v) {
      if (!slide) return;
      const k = Math.min(1, v / 900);
      slide.g.gain.setTargetAtTime(on ? k * 0.075 : 0, ctx.currentTime, 0.03);
      slide.f.frequency.setTargetAtTime(800 + k * 1700, ctx.currentTime, 0.03);
    },
    set(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.02); },
    sleep(hidden) { if (ctx) (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
