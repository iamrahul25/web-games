/* Hill Hopper: all sound is made here, nothing is loaded. The engine is a loop of 16 firing strokes whose speed follows the revs,
   in a soft and a loud version that cross-fade with the gas pedal. */
(function () {
  'use strict';
  let ac, master, noise, eng, road, spray, muted = false, voice = 1, streak = 0, lastCoin = 0;

  function engineLoop(load) {
    const sr = ac.sampleRate, fire = Math.round(sr / 46), n = fire * 16, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let k = 0; k < 16; k++) {
      const amp = (k % 4 === 2 ? .8 : 1) * (.86 + .28 * Math.random()), off = Math.round((Math.random() - .5) * fire * .05);
      for (let i = 0; i < fire * 3; i++) {
        const t = i / sr, s = Math.exp(-t * 48) * Math.sin(2 * Math.PI * 72 * t) + (.35 + load * .35) * Math.exp(-t * 95) * Math.sin(2 * Math.PI * 188 * t) + load * .3 * Math.exp(-t * 140) * Math.sin(2 * Math.PI * 430 * t) + (.1 + load * .22) * Math.exp(-t * 110) * (Math.random() * 2 - 1);
        d[(k * fire + i + off + n) % n] += s * amp;
      }
    }
    const drive = 1.1 + load * 1.6; for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * drive) * .7;
    return b;
  }
  function loop(buffer, type, freq, q) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buffer; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f).connect(g).connect(master); s.start(); return { s, f, g };
  }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = muted ? 0 : .85; master.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    eng = [loop(engineLoop(0), 'lowpass', 700, .6), loop(engineLoop(1), 'lowpass', 1400, .8)];
    road = loop(noise, 'lowpass', 300, .4); spray = loop(noise, 'bandpass', 2300, .6);
  }
  /** Follow the car. rpm, gas 0..1; speed and slip in m/s. */
  function drive(rpm, gas, speed, ground, slip, on) {
    if (!ac) return; const t = ac.currentTime, set = (p, v, k = .05) => p.setTargetAtTime(v, t, k), rate = (.5 + rpm * 1.75) * voice, run = on && rpm > .03 ? Math.min(1, rpm * 9) : 0;
    for (const e of eng) set(e.s.playbackRate, rate, .03);
    set(eng[0].g.gain, run * (.34 - gas * .2), .06); set(eng[1].g.gain, run * gas * (.2 + rpm * .12), .06); set(eng[0].f.frequency, 420 + rpm * 900); set(eng[1].f.frequency, 900 + rpm * 2400);
    const v = on && ground ? Math.min(1, Math.abs(speed) / 16) : 0; set(road.g.gain, v * .16); set(road.f.frequency, 160 + v * 520); set(spray.g.gain, on && ground ? Math.min(.11, Math.max(0, Math.abs(slip) - 1.5) * .014) : 0, .04);
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + .03);
  }
  function hiss(type, f0, f1, dur, gain, delay = 0, q = .8) {
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + .03);
  }
  const SND = {
    buy() { hiss('highpass', 6000, 3000, .05, .12); [0, 7, 12].forEach((n, i) => tone('triangle', 784 * 2 ** (n / 12), 784 * 2 ** (n / 12), .2, .16, .05 + i * .07)); tone('square', 1900, 1900, .05, .04, .05); },
    no() { tone('square', 190, 150, .12, .06); },
    click() { tone('triangle', 620, 420, .07, .16); },
    // coins in a row climb a scale
    coin() { const now = ac.currentTime; streak = now - lastCoin < .5 ? Math.min(streak + 1, 11) : 0; lastCoin = now; const f = 880 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][streak] / 12); tone('triangle', f, f, .09, .13); tone('sine', f * 1.5, f * 1.5, .22, .11, .05); },
    gem() { [0, 4, 7, 12, 16].forEach((n, i) => tone('sine', 988 * 2 ** (n / 12), 988 * 2 ** (n / 12), .3, .11, i * .05)); },
    fuel() { [0, 1, 2, 3].forEach((i) => { tone('sine', 190 + i * 45, 320 + i * 70, .09, .3, i * .085); }); tone('triangle', 660, 660, .1, .12, .36); tone('triangle', 990, 990, .25, .12, .44); },
    land(v) { const k = Math.min(1, v / 10); tone('sine', 120, 42, .2, .15 + .55 * k); hiss('lowpass', 900, 120, .16, .08 + .3 * k); if (v > 4) { tone('triangle', 340, 250, .07, .06 * k, .03); tone('triangle', 290, 360, .09, .05 * k, .11); } },
    scrape(v) { hiss('bandpass', 1500, 500, .16, Math.min(.35, v * .04), 0, 1.4); tone('square', 130, 60, .07, .05); },
    bonus() { [0, 4, 7, 12].forEach((n, i) => tone('triangle', 523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .22, .15, i * .06)); },
    mile() { [[0, 0], [0, .12], [5, .24], [9, .36], [12, .48]].forEach(([n, at]) => { tone('square', 440 * 2 ** (n / 12), 440 * 2 ** (n / 12), .2, .05, at); tone('triangle', 880 * 2 ** (n / 12), 880 * 2 ** (n / 12), .25, .1, at); }); },
    low() { tone('square', 740, 740, .07, .05); tone('square', 740, 740, .07, .05, .14); },
    crash() { hiss('lowpass', 2600, 90, .5, .6); tone('sine', 150, 32, .45, .7); tone('triangle', 520, 130, .13, .25); [0, 1, 2, 3].forEach((i) => tone('triangle', 260 - i * 30, 420 - i * 60, .11, .13 - i * .025, .22 + i * .12)); tone('sawtooth', 720, 1250, .07, .05, .05); tone('sawtooth', 1250, 560, .2, .05, .12); },
    empty() { [0, .16, .38].forEach((t, i) => { hiss('lowpass', 500, 120, .1, .3 - i * .07, t); tone('sawtooth', 70 - i * 10, 40, .1, .13, t); }); },
    best() { [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone('triangle', 523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .26, .15, i * .09)); },
  };
  window.Snd = {
    init, drive, /** A higher engine note for small engines, a lower one for big ones. */ voice(v) { voice = v; }, play(n, v) { if (ac && !muted && ac.state === 'running') SND[n](v); },
    get muted() { return muted; }, mute(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .85, ac.currentTime, .02); },
    /** Silence while the page is hidden. */
    hush(h) { if (!ac) return; if (h) ac.suspend(); else ac.resume(); },
  };
})();
