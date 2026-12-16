/* Kettle Corps: all sound is synthesised here, in the style of an old sound chip. Nothing is loaded. */
(function () {
  let ac, master, sfx, music, crunch, jetGain, jetFilter, timer;
  const P = { sfx: true, music: true, vol: .8 };
  const last = {};

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
    master = ac.createGain(); master.connect(comp);
    sfx = ac.createGain(); sfx.connect(master); music = ac.createGain(); music.connect(master);
    // noise held for several samples at a time: the crunchy kind
    crunch = [1, 4, 12].map((hold) => { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % hold === 0) v = Math.random() * 2 - 1; d[i] = v; } return b; });
    const j = ac.createBufferSource(); j.buffer = crunch[1]; j.loop = true; jetFilter = ac.createBiquadFilter(); jetFilter.type = 'bandpass'; jetFilter.frequency.value = 900; jetFilter.Q.value = .7; jetGain = ac.createGain(); jetGain.gain.value = 0;
    j.connect(jetFilter).connect(jetGain).connect(sfx); j.start();
    apply();
    nextT = ac.currentTime + .1; timer = setInterval(sequence, 60);
  }
  function apply() { if (!ac) return; master.gain.value = P.vol; sfx.gain.value = P.sfx ? 1 : 0; music.gain.value = P.music ? .34 : 0; }

  let pan = 0, vol = 1;
  function out(g, t, dur) {
    let n = g;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(p); n = p; }
    n.connect(sfx);
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(gain * vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); out(g); o.start(t); o.stop(t + dur + .02);
  }
  function noise(hold, f0, f1, dur, gain, type = 'lowpass', delay = 0, q = .8) {
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = crunch[hold]; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(gain * vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f).connect(g); out(g); s.start(t, Math.random() * .8); s.stop(t + dur + .02);
  }
  const seq = (type, notes, step, gain) => notes.forEach((n, i) => tone(type, n, n, step * 1.7, gain, i * step));

  const SND = {
    popper() { noise(0, 5200, 700, .09, .34); tone('square', 520, 120, .08, .16); },
    stitcher() { noise(1, 6800, 1400, .05, .24); tone('square', 760, 260, .04, .08); },
    ticker() { noise(0, 4200, 420, .1, .34); tone('square', 300, 70, .08, .17); },
    pepper() { noise(1, 3600, 180, .26, .6); tone('triangle', 170, 42, .2, .5); noise(0, 2600, 1600, .05, .16, 'bandpass', .32); noise(0, 1800, 2600, .05, .16, 'bandpass', .42); },
    needle() { noise(0, 9000, 500, .34, .5); tone('sawtooth', 1400, 60, .22, .22); tone('triangle', 110, 40, .3, .4); },
    cutter() { tone('sawtooth', 340, 980, .13, .11); tone('square', 1500, 900, .1, .06); noise(0, 5000, 7000, .08, .1, 'highpass'); },
    beater() { noise(1, 3400, 500, .055, .26); tone('square', 210, 90, .045, .12); },
    torch() { noise(1, 900, 300, .14, .15, 'bandpass'); },
    cooker() { noise(1, 500, 2200, .34, .36, 'bandpass'); tone('sawtooth', 130, 320, .24, .16); },
    lobber() { tone('triangle', 420, 90, .15, .5); noise(2, 900, 200, .09, .24); },
    arc() { tone('sawtooth', 160 + Math.random() * 900, 120, .05, .07); noise(0, 6000, 3000, .05, .07, 'highpass'); },
    whistler() { tone('square', 1800, 300, .42, .15); tone('sawtooth', 900, 120, .4, .18); noise(1, 6000, 300, .4, .3); },
    charge() { tone('square', 300, 1700, .55, .06); },
    boom() { noise(2, 1500, 50, .75, .95); tone('triangle', 130, 26, .55, .8); noise(0, 5000, 600, .14, .34); },
    throw() { noise(0, 900, 2600, .12, .12, 'bandpass'); },
    beep() { tone('square', 1320, 1320, .04, .05); },
    bounce() { tone('triangle', 300, 170, .05, .16); },
    splat() { noise(2, 800, 160, .2, .4); tone('triangle', 200, 60, .16, .25); },
    gas() { noise(1, 2200, 500, .7, .22, 'bandpass'); },
    swing() { noise(0, 700, 2200, .13, .22, 'bandpass'); },
    clang() { tone('square', 620, 560, .22, .16); tone('triangle', 1390, 1330, .32, .22); tone('triangle', 2210, 2150, .2, .12); },
    ricochet() { tone('sine', 2600, 900, .14, .08); },
    clink() { tone('triangle', 900 + Math.random() * 500, 620, .05, .1); },
    wood() { noise(2, 1600, 220, .2, .46); tone('triangle', 230, 80, .1, .24); },
    glass() { for (let i = 0; i < 5; i++) tone('triangle', 1800 + Math.random() * 2600, 1300, .12, .08, i * .028); noise(0, 8000, 4000, .18, .2, 'highpass'); },
    brick() { noise(2, 900, 110, .26, .5); },
    hit() { tone('square', 1250, 1050, .045, .14); },
    crit() { tone('square', 1650, 1250, .05, .16); tone('square', 2400, 1900, .07, .1, .03); },
    kill() { tone('square', 660, 660, .07, .17); tone('square', 990, 990, .07, .17, .065); tone('square', 1320, 1320, .16, .17, .13); },
    hurt() { tone('square', 210, 85, .12, .26); noise(2, 1300, 300, .08, .24); },
    burst() { tone('square', 900, 1900, .24, .11); noise(1, 2600, 200, .5, .5); tone('triangle', 160, 40, .3, .4, .05); },
    jump() { tone('square', 170, 330, .08, .08); },
    land() { noise(2, 420, 110, .07, .22); },
    dash() { noise(1, 2600, 500, .24, .34, 'bandpass'); tone('square', 420, 150, .12, .07); },
    empty() { tone('square', 190, 150, .05, .1); },
    sputter() { noise(1, 700, 260, .12, .2, 'bandpass'); },
    reload() { noise(0, 2400, 1400, .04, .2, 'bandpass'); tone('square', 300, 220, .03, .06); },
    reloaded() { noise(0, 1600, 3000, .05, .28, 'bandpass'); tone('square', 420, 620, .05, .09, .03); },
    swap() { tone('square', 380, 520, .04, .08); },
    pick() { seq('square', [520, 780, 1040], .05, .1); },
    heal() { seq('triangle', [440, 554, 659, 880], .06, .26); },
    spawn() { noise(1, 400, 2800, .3, .18, 'bandpass'); seq('square', [330, 494], .07, .08); },
    medal() { seq('square', [784, 988, 1175, 1568], .06, .12); },
    big() { seq('square', [523, 659, 784, 1047, 1319], .07, .13); seq('triangle', [262, 330, 392, 523, 659], .07, .25); },
    ui() { tone('square', 620, 760, .035, .06); },
    uiGo() { seq('square', [392, 587, 784], .06, .1); },
    tick() { tone('square', 880, 880, .05, .1); },
    go() { tone('square', 1320, 1320, .28, .14); },
    win() { seq('square', [523, 523, 659, 784, 659, 784, 1047], .11, .13); seq('triangle', [131, 196, 165, 196, 220, 196, 262], .11, .3); },
    lose() { seq('square', [440, 392, 349, 294], .16, .11); },
  };
  const GAP = { torch: .07, arc: .045, beater: .04, stitcher: .035, clink: .04, hit: .03, land: .1, sputter: .12, bounce: .05, ricochet: .05, empty: .18 };

  /** v: loudness 0 to 1. p: left -1 to right 1. */
  function play(name, v = 1, p = 0) {
    if (!ac || !P.sfx || v < .03 || ac.state !== 'running') return;
    const now = ac.currentTime, key = name + (v > .9 ? '' : '~');
    if (now - (last[key] || 0) < (GAP[name] || .02)) return; last[key] = now;
    vol = v; pan = p; SND[name]();
  }

  // ---------- music: an original four-bar loop in D, scheduled a little ahead ----------
  let step = 0, nextT = 0, heat = 0;
  const N = (m) => 440 * 2 ** ((m - 69) / 12);
  const ROOT = [38, 38, 41, 36, 38, 38, 34, 33];
  const BASS = [0, -1, 12, 0, -1, 0, 7, -1, 0, -1, 12, -1, 10, -1, 7, 5];
  const ARP = [0, 7, 12, 15, 7, 12, 15, 19];
  const LEAD = [[0, 74], [3, 77], [6, 76], [8, 72], [12, 69], [18, 72], [20, 74], [22, 77], [24, 81], [28, 79], [32, 77], [35, 76], [38, 74], [40, 70], [44, 72], [50, 69], [52, 72], [56, 73], [60, 69]];
  function note(type, f, t, dur, gain) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.setValueAtTime(gain, t + dur * .6); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(music); o.start(t); o.stop(t + dur + .01); }
  function hat(t, f, dur, gain, hold) { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = crunch[hold]; q.type = hold ? 'lowpass' : 'highpass'; q.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(q).connect(g).connect(music); s.start(t, Math.random() * .5); s.stop(t + dur + .01); }
  function sequence() {
    if (!ac || ac.state !== 'running') return;
    if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .18) {
      const len = 60 / (heat ? 132 : 112) / 4, bar = (step >> 4) % 8, s = step % 16, root = ROOT[bar];
      if (P.music) {
        const b = BASS[s]; if (b >= 0) note('triangle', N(root + b), nextT, len * .95, .5);
        if (heat || s % 2 === 0) note('square', N(root + 24 + ARP[(s + bar) % 8]), nextT, len * .55, heat ? .055 : .075);
        const l = LEAD.find((q) => q[0] === step % 64); if (l && (step >> 6) % 2 === (heat ? 1 : 0)) note('square', N(l[1]), nextT, len * 2.6, .09);
        if (s % 4 === 2 || (heat && s % 2 === 0)) hat(nextT, 7000, .03, .16, 0);
        if (heat && (s === 4 || s === 12)) hat(nextT, 2200, .12, .4, 1);
        if (s === 0 || (heat && (s === 8 || s === 10))) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, nextT); o.frequency.exponentialRampToValueAtTime(38, nextT + .12); g.gain.setValueAtTime(.6, nextT); g.gain.exponentialRampToValueAtTime(.001, nextT + .14); o.connect(g).connect(music); o.start(nextT); o.stop(nextT + .16); }
      }
      nextT += len; step++;
    }
  }
  window.Snd = {
    init, play,
    jet(on, rate = 1) { if (ac) { jetGain.gain.setTargetAtTime(on ? .17 : 0, ac.currentTime, on ? .03 : .06); jetFilter.frequency.setTargetAtTime(700 + rate * 900, ac.currentTime, .05); } },
    heat(v) { heat = v ? 1 : 0; },
    set(k, v) { P[k] = v; apply(); }, get: (k) => P[k],
    hush(q) { if (ac) { if (q) ac.suspend(); else ac.resume(); } },
  };
})();
