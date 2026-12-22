/* Dunefall: every sound, made with Web Audio. Silent until the first key or tap. */
const Sound = (() => {
  'use strict';
  let ac = null, master = null, noiseBuf = null, muted = false;
  function wake() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; return; }
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.55, ac.currentTime, 0.02); }
  function osc(f, dur, type = 'sine', vol = 0.2, slide = 0, delay = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  // filtered noise: the sound of pouring sand
  function hiss(dur, vol, f0, f1, q = 1, delay = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
  }
  const SFX = {
    turn: () => osc(640, 0.05, 'triangle', 0.07, 120),
    land: () => { osc(120, 0.1, 'sine', 0.22, -50); hiss(0.45, 0.11, 2200, 500, 0.7); },
    slam: () => { osc(90, 0.16, 'sine', 0.34, -40); hiss(0.55, 0.16, 1800, 380, 0.6); },
    sweep: (chain) => {
      hiss(0.6, 0.2, 500, 5200, 0.6);
      const base = [523, 587, 659, 784, 880, 1047][Math.min(5, chain - 1)];
      [1, 1.25, 1.5, 2].forEach((m, k) => osc(base * m, 0.22, 'triangle', 0.1, 0, 0.05 + k * 0.06));
    },
    level: () => [659, 784, 988, 1319].forEach((f, k) => osc(f, 0.2, 'square', 0.05, 0, k * 0.08)),
    over: () => [392, 330, 262, 196].forEach((f, k) => osc(f, 0.35, 'triangle', 0.12, -20, k * 0.16)),
  };
  return { wake, setMuted, play: (name, arg) => SFX[name] && SFX[name](arg) };
})();
