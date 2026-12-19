/* Dockfall: every sound and the tune, synthesised with Web Audio */
const Sound = (() => {
  'use strict';
  let ac = null, out, sfx, mus, noise, vs = 0.7, vm = 0.4, timer = 0, next = 0, step = 0, rate = 1, playing = false;
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  function init(ctx) {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!ctx && !AC) return;
      ac = ctx || new AC(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(ac.destination);
      sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(out); mus.connect(out); sfx.gain.value = vs; mus.gain.value = 0;
      const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b;
    }
    if (ac.state === 'suspended' && ac.resume) ac.resume();
  }
  function tone(f, t, len, vol, type = 'triangle', to, dest = sfx, cut, attack = 0.004) {
    if (dest === sfx) vol *= 1.9;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    let last = o; if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); last = q; }
    last.connect(g); g.connect(dest); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(t, len, vol, freq, q = 1, type = 'bandpass', dest = sfx) {
    if (dest === sfx) vol *= 3.2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5, len + 0.02);
  }
  function horn(t, vol, len) {
    for (const [f, v] of [[98, 0.8], [123.5, 0.56], [196.5, 0.28]]) {
      const o = ac.createOscillator(), q = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.12);
      q.type = 'lowpass'; q.frequency.value = 520; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.1); g.gain.setValueAtTime(vol * v, t + len - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + len);
      o.connect(q); q.connect(g); g.connect(sfx); o.start(t); o.stop(t + len + 0.02);
    }
  }
  const fx = {
    move: (t) => hiss(t, 0.03, 0.16, 2600, 2),
    rotate: (t) => { tone(420, t, 0.06, 0.12, 'triangle', 620); hiss(t, 0.03, 0.1, 3400, 2); },
    soft: (t) => hiss(t, 0.02, 0.07, 1500, 2),
    lock: (t) => { tone(170, t, 0.09, 0.3, 'triangle', 90); hiss(t, 0.05, 0.16, 900, 1.2); },
    drop: (t) => { tone(130, t, 0.17, 0.55, 'sine', 46); hiss(t, 0.09, 0.32, 620, 0.9); tone(833, t, 0.14, 0.05, 'square', 0, sfx, 1800); tone(1247, t, 0.1, 0.03, 'square', 0, sfx, 2400); },
    hold: (t) => { tone(330, t, 0.07, 0.14); tone(494, t + 0.06, 0.09, 0.14); },
    deny: (t) => tone(150, t, 0.09, 0.14, 'square', 120, sfx, 700),
    clear: (t, n, combo) => { const root = 62 + Math.min(12, combo * 2); [0, 3, 7, 12, 15].slice(0, n + 1).forEach((s, i) => { tone(hz(root + s), t + i * 0.055, 0.34, 0.2); tone(hz(root + s + 12), t + i * 0.055, 0.2, 0.06, 'sine'); }); hiss(t, 0.28, 0.14, 4200, 0.7); },
    four: (t) => horn(t + 0.05, 0.26, 0.9),
    ship: (t) => { horn(t, 0.2, 0.55); horn(t + 0.75, 0.2, 1.1); },
    load: (t) => { tone(220, t, 0.12, 0.16, 'triangle', 120); hiss(t, 0.06, 0.1, 1400, 1.5); },
    spin: (t) => [0, 5, 9].forEach((s, i) => tone(hz(69 + s), t + i * 0.045, 0.2, 0.14)),
    count: (t) => tone(440, t, 0.12, 0.2), go: (t) => tone(880, t, 0.25, 0.2),
    over: (t) => [62, 58, 55, 50].forEach((n, i) => tone(hz(n), t + i * 0.17, 0.42, 0.2)),
    win: (t) => [62, 65, 69, 74, 77].forEach((n, i) => tone(hz(n), t + i * 0.09, 0.5, 0.18)),
  };
  // The tune: 32 bars of 6/8 in D minor. Sixteen bars of melody [note, eighths], then sixteen quieter ones.
  const CH = { Dm: [38, 50, 53, 57], C: [36, 48, 52, 55], Am: [33, 45, 48, 52], F: [41, 53, 57, 60], Gm: [43, 50, 55, 58], Bb: [34, 46, 50, 53] };
  const SONG = 'Dm C Dm Am Dm F C Dm F C Gm Dm Bb C Dm Dm'.split(' ');
  const MEL = [[74, 2, 77, 1, 81, 2, 79, 1], [76, 3, 79, 2, 76, 1], [77, 2, 76, 1, 74, 2, 69, 1], [72, 2, 76, 1, 69, 3], [74, 1, 76, 1, 77, 1, 81, 3], [84, 2, 81, 1, 77, 2, 81, 1], [79, 2, 76, 1, 72, 2, 76, 1], [74, 6],
    [81, 3, 77, 1, 79, 1, 81, 1], [79, 2, 76, 1, 79, 3], [82, 2, 81, 1, 79, 2, 74, 1], [77, 2, 76, 1, 74, 3], [74, 1, 77, 1, 82, 1, 81, 2, 77, 1], [79, 2, 76, 1, 72, 2, 76, 1], [77, 1, 76, 1, 74, 1, 69, 2, 72, 1], [74, 6]];
  function bar(i, t, e) {
    const c = CH[SONG[i % 16]], lead = i % 32 < 16;
    tone(hz(c[0]), t, e * 2.6, 0.26, 'triangle', 0, mus, 500, 0.01); tone(hz(c[0] + 7), t + e * 3, e * 2, 0.15, 'triangle', 0, mus, 500, 0.01);
    for (const n of c.slice(1)) for (const d of [-4, 4]) { const o = hz(n) * 2 ** (d / 1200); tone(o, t, e * 6, 0.022, 'sawtooth', 0, mus, 900, e); }
    [1, 2, 3, 2, 3, 1].forEach((k, j) => { if (!lead || j % 3) tone(hz(c[k] + 12), t + j * e, e * 1.5, lead ? 0.04 : 0.085, 'triangle', 0, mus, 2200); });
    for (const j of [0, 3]) hiss(t + j * e, 0.05, 0.03, 6000, 0.8, 'highpass', mus);
    if (lead) { let at = t; const m = MEL[i % 16]; for (let j = 0; j < m.length; j += 2) { const len = m[j + 1] * e; tone(hz(m[j]), at, len * 1.25 + 0.1, 0.15, 'triangle', 0, mus, 2600, 0.012); tone(hz(m[j] + 12), at, len * 0.7, 0.025, 'sine', 0, mus); at += len; } }
  }
  function pump() { while (ac && next < ac.currentTime + 0.35) { const e = 0.235 / rate; bar(step++, next, e); next += e * 6; } }
  const fade = (v, s) => { if (ac) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setTargetAtTime(v, ac.currentTime, s); } };
  return {
    init,
    play(name, ...a) { if (ac && vs > 0 && ac.state !== 'closed') fx[name](ac.currentTime, ...a); },
    volume(s, m) { vs = s; vm = m; if (ac) { sfx.gain.value = s; if (playing) fade(m * 1.7, 0.1); } },
    music(on) {
      if (!ac || on === playing) return; playing = on; clearInterval(timer);
      if (on) { next = Math.max(next, ac.currentTime + 0.08); fade(vm * 1.7, 0.3); timer = setInterval(pump, 90); pump(); } else fade(0, 0.12);
    },
    rewind() { step = 0; }, tempo(r) { rate = r; },
    _bar: bar, _fx: fx, _level: (m) => { mus.gain.value = m * 1.7; },
  };
})();
