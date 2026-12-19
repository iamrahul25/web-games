/* ---------- sound: paper and a few soft notes, made in the browser ---------- */
const Sound = (() => {
  let ctx = null, out = null, hiss = null, on = true;
  /** Browsers allow sound only after a tap or a key press; call this from one. */
  function wake() {
    if (!on) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.8;
      out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const h = hiss.getChannelData(0);
      for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  const ready = () => on && ctx && ctx.state === 'running';
  function paper(at, len, vol, f0, f1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hiss;
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.8, len + 0.02);
  }
  function note(n, at, vol, len = 0.5) {
    for (const [mult, v] of [[1, 1], [3.98, 0.22]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 261.63 * Math.pow(2, n / 12) * mult;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol * v, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len / mult + 0.05);
      o.connect(g).connect(out);
      o.start(at);
      o.stop(at + len + 0.1);
    }
  }
  const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 24];
  return {
    wake,
    set(v) { on = v; },
    flick() { if (ready()) paper(ctx.currentTime, 0.07, 0.3, 2600, 5200); },
    place() { if (ready()) paper(ctx.currentTime, 0.05, 0.42, 1500, 700); },
    up(r) { if (ready()) { paper(ctx.currentTime, 0.05, 0.3, 1600, 800); note(SCALE[r], ctx.currentTime, 0.13); } },
    no() { if (ready()) paper(ctx.currentTime, 0.09, 0.3, 420, 240); },
    deal() { if (ready()) for (let i = 0; i < 28; i++) paper(ctx.currentTime + i * 0.026, 0.045, 0.16, 2200 + Math.random() * 900, 3600); },
    win() { if (ready()) [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => note(n, ctx.currentTime + i * 0.1, 0.16, 1.1)); },
  };
})();
