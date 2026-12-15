/*
 * The sound of Jigsaw, made in the browser: thick card on a wooden table. A piece that finds its place clicks and adds
 * a soft note; pieces placed one after another climb a five-note scale.
 */
(function () {
  const STEPS = [0, 2, 4, 7, 9];
  const note = (k) => 261.63 * Math.pow(2, Math.floor(k / 5) + STEPS[((k % 5) + 5) % 5] / 12);
  let ctx = null, out = null, hiss = null, on = true, run = 0, last = 0;

  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.8;
      out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  const ready = () => on && ctx && ctx.state !== 'closed';

  function tone(f, at, vol, decay, type = 'sine', to = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + decay);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + decay + 0.03);
  }
  function card(at, vol, freq, len) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.3);
    s.stop(at + len + 0.02);
  }
  /** A struck wooden bar. */
  function bar(f, at, vol, decay = 0.7) {
    tone(f, at, vol, decay);
    tone(f * 3.98, at, vol * 0.18, decay * 0.25);
  }
  const play = (fn) => (...a) => { if (ready()) fn(ctx.currentTime + 0.005, ...a); };

  window.JigsawSound = {
    wake,
    set(v) { on = v; },
    pick: play((t) => { card(t, 0.12, 2400, 0.05); }),
    lay: play((t) => { card(t, 0.2, 900, 0.07); tone(150, t, 0.1, 0.08, 'sine', 90); }),
    join: play((t) => { card(t, 0.3, 1900, 0.04); card(t + 0.035, 0.25, 1300, 0.06); bar(note(2), t + 0.03, 0.12, 0.5); }),
    home: play((t) => {
      const now = performance.now();
      run = now - last < 9000 ? Math.min(run + 1, 10) : 0;
      last = now;
      card(t, 0.35, 1700, 0.045);
      tone(190, t, 0.2, 0.09, 'sine', 95);
      bar(note(run), t + 0.03, 0.2);
    }),
    frame: play((t) => { [0, 2, 4].forEach((k, i) => bar(note(5 + k), t + 0.12 + i * 0.09, 0.16, 0.9)); }),
    hint: play((t) => { bar(note(7), t, 0.1, 0.5); bar(note(9), t + 0.1, 0.1, 0.6); }),
    no: play((t) => { tone(170, t, 0.16, 0.12, 'triangle', 120); }),
    win: play((t) => {
      [0, 2, 4, 5, 7, 9, 10].forEach((k, i) => bar(note(k), t + i * 0.1, 0.2, 1.1));
      [5, 7, 10, 12].forEach((k) => bar(note(k), t + 0.85, 0.13, 2.4));
    }),
  };
})();
