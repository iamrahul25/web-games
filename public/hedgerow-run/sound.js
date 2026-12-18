/* Hedgerow Run: sound effects and a little folk tune, all made with Web Audio. Each stretch of the lane has its own key and
   chords; the tune is quieter on the title screen and stops when the runner tumbles. window.Snd */
(() => {
  'use strict';
  const { max, min, random } = Math;
  let ac = null, out = null, fxBus = null, musBus = null, noiseBuf = null;
  let muted = false, musicOn = true;
  try { muted = localStorage.getItem('oolo.sound.muted') === '1'; } catch { /* private mode */ }

  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createGain(); out.connect(ac.destination);
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(out);
        fxBus = ac.createGain(); fxBus.gain.value = .55; fxBus.connect(comp);
        musBus = ac.createGain(); musBus.gain.value = 0; musBus.connect(comp);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
        apply();
      }
      if (ac.state === 'suspended') ac.resume();
    } catch { ac = null; }
  }
  function apply() { if (out) out.gain.setTargetAtTime(muted ? 0 : 1, ac.currentTime, .02); }

  function tone(f0, f1, dur, type = 'sine', vol = .2, delay = 0, bus = fxBus, t0 = null) {
    if (!ac) return;
    const at = (t0 ?? ac.currentTime) + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(max(20, f1), at + dur);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .006); g.gain.exponentialRampToValueAtTime(.0006, at + dur);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + .03);
  }
  function noise(dur, vol, freq, q = 1, sweep = 1, bus = fxBus, t0 = null, type = 'bandpass') {
    if (!ac) return;
    const at = t0 ?? ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.playbackRate.value = .8 + random() * .4; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, at); if (sweep !== 1) f.frequency.exponentialRampToValueAtTime(freq * sweep, at + dur);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0006, at + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(at); s.stop(at + dur + .03);
  }

  const fx = {
    coin(n) { const f = 1180 * 2 ** (min(n, 12) / 24); tone(f, f * 1.5, .09, 'triangle', .13); tone(f * 2, f * 2, .07, 'sine', .05, .04); },
    jump(big) { tone(big ? 220 : 320, big ? 900 : 720, big ? .3 : .16, 'square', .05); noise(.12, .05, 1800, 1, 2); },
    roll() { noise(.3, .12, 600, .8, .5); },
    lane() { noise(.09, .06, 2600, 1.2, .6); },
    land() { noise(.08, .08, 400, 1, .6); },
    bump() { tone(170, 90, .16, 'square', .12); noise(.12, .15, 500); },
    crash() { noise(.55, .45, 700, .7, .25); tone(180, 45, .45, 'sawtooth', .18); },
    power() { [0, 4, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .14, 'triangle', .11, i * .07)); },
    near() { tone(900, 1400, .12, 'sine', .07); },
    zone() { [0, 7, 12, 16].forEach((n, i) => tone(392 * 2 ** (n / 12), 392 * 2 ** (n / 12), .22, 'triangle', .09, i * .1)); },
    mission() { [0, 4, 7, 11, 12].forEach((n, i) => tone(659 * 2 ** (n / 12), 659 * 2 ** (n / 12), .16, 'square', .045, i * .06)); tone(1318, 1318, .4, 'triangle', .07, .32); },
    shieldPop() { tone(1200, 300, .3, 'sine', .15); noise(.25, .2, 2400, .8, .3); },
    honk() { for (const d of [0, .16]) { tone(520, 470, .12, 'sawtooth', .05, d); tone(780, 700, .12, 'square', .025, d); } },
    horn() { for (const d of [0, .28]) { tone(330, 320, .22, 'sawtooth', .06, d); tone(415, 405, .22, 'sawtooth', .05, d); } },
    buy() { tone(880, 880, .08, 'triangle', .1); tone(1320, 1320, .16, 'triangle', .1, .07); noise(.1, .08, 5000, 1, 1); },
    nope() { tone(200, 150, .18, 'square', .07); },
    tick() { tone(1500, 1500, .03, 'sine', .05); },
  };

  // ------------------------------------------------------------------ the tune
  // One bar is 16 steps. Each stretch: key (MIDI root), tempo, four chords as [root, third, fifth] in semitones from the key,
  // and a melody of chord-tone indices (-1 a rest) for each of two bars, so the tune answers itself.
  const SONGS = [
    { key: 60, bpm: 118, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
      mel: [[0, -1, 1, -1, 2, -1, 1, 0, -1, -1, 2, -1, 3, -1, 2, -1], [2, -1, 1, -1, 0, -1, 1, -1, 2, 2, -1, 1, 0, -1, -1, -1]] },
    { key: 65, bpm: 124, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]],
      mel: [[2, -1, 3, 2, -1, 1, -1, 0, 1, -1, 2, -1, -1, 1, 0, -1], [0, 1, 2, -1, 3, -1, 2, -1, 1, -1, 0, -1, 1, -1, -1, -1]] },
    { key: 57, bpm: 108, chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]],
      mel: [[0, -1, -1, 1, -1, 2, -1, -1, 1, -1, 0, -1, 2, -1, -1, -1], [3, -1, 2, -1, 1, -1, -1, 0, -1, 1, -1, 2, 1, -1, -1, -1]] },
  ];
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  let song = 0, mood = 'off', step = 0, nextAt = 0, timer = 0;
  function schedule() {
    if (!ac || mood === 'off') return;
    const S = SONGS[song], dur = 60 / S.bpm / 4;
    while (nextAt < ac.currentTime + .15) {
      const bar = Math.floor(step / 16) % 4, s = step % 16, ch = S.chords[bar], k = S.key, t = nextAt, full = mood === 'play';
      // bass on the beat, a pluck on the off-beats
      if (s === 0 || s === 6 || s === 8 || s === 14) tone(hz(k - 24 + ch[s === 6 ? 2 : 0]), hz(k - 24 + ch[s === 6 ? 2 : 0]), dur * 2.2, 'triangle', .16, 0, musBus, t);
      if (s % 4 === 2) for (const n of ch) tone(hz(k + n), hz(k + n), dur * 1.4, 'square', .018, 0, musBus, t);
      if (full) {
        const m = S.mel[Math.floor(step / 16) % 2][s];
        if (m >= 0) { const n = m === 3 ? ch[0] + 12 : ch[m]; tone(hz(k + 12 + n), hz(k + 12 + n), dur * 1.8, 'triangle', .07, 0, musBus, t); tone(hz(k + 24 + n), hz(k + 24 + n), dur * .8, 'sine', .02, 0, musBus, t); }
        if (s % 2 === 0) noise(.04, s % 4 === 2 ? .05 : .025, 8000, 1, 1, musBus, t, 'highpass');
        if (s === 0 || s === 8 || (s === 10 && bar === 3)) tone(150, 45, .14, 'sine', .3, 0, musBus, t);
        if (s === 4 || s === 12) noise(.12, .12, 1800, .7, .6, musBus, t);
      }
      nextAt += dur; step++;
    }
  }
  function music(m, zone = song) {
    if (!ac) return;
    const was = mood; mood = musicOn ? m : 'off';
    if (zone !== song) { song = zone; }
    musBus.gain.setTargetAtTime(mood === 'off' ? 0 : mood === 'play' ? .9 : .5, ac.currentTime, mood === 'off' ? .15 : .4);
    if (was === 'off' && mood !== 'off') { nextAt = ac.currentTime + .05; step = 0; }
    if (!timer) timer = setInterval(schedule, 30);
  }

  window.Snd = {
    init, fx, music,
    get muted() { return muted; },
    get musicOn() { return musicOn; },
    mute(on) { muted = on; try { localStorage.setItem('oolo.sound.muted', on ? '1' : '0'); } catch { /* private mode */ } apply(); },
    setMusic(on, now) { musicOn = on; if (ac) music(on ? now : 'off'); },
  };
})();
