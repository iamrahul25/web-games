/* Bumper Cup: all sound, made with Web Audio. Engines and boost per car, knocks, a crowd that swells with the play, and a brass-band
   funk loop that gets busier in the last seconds. window.Snd */
(() => {
  'use strict';
  const { max, min, random, pow } = Math;
  let ac = null, out, fxBus, musBus, crowdG, crowdF, noiseBuf, muted = false, musicOn = true, hushed = false;
  try { muted = localStorage.getItem('oolo.sound.muted') === '1'; musicOn = localStorage.getItem('bumper-cup-music') !== '0'; } catch { /* private mode */ }

  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(out); out.connect(ac.destination);
        fxBus = ac.createGain(); fxBus.gain.value = .7; fxBus.connect(comp); musBus = ac.createGain(); musBus.gain.value = 0; musBus.connect(comp);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
        const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; crowdF = ac.createBiquadFilter(); crowdF.type = 'bandpass'; crowdF.frequency.value = 620; crowdF.Q.value = .7; crowdG = ac.createGain(); crowdG.gain.value = 0; s.connect(crowdF); crowdF.connect(crowdG); crowdG.connect(comp); s.start();
        apply(); beat();
      }
      if (ac.state === 'suspended') ac.resume();
    } catch { ac = null; }
  }
  const apply = () => { if (!ac) return; out.gain.setTargetAtTime(muted || hushed ? 0 : 1, ac.currentTime, .03); musBus.gain.setTargetAtTime(musicOn ? .34 : 0, ac.currentTime, .08); };

  function tone(f0, f1, dur, type = 'sine', vol = .2, delay = 0, bus = fxBus, t0 = null) {
    if (!ac) return; const at = (t0 ?? ac.currentTime) + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(max(20, f1), at + dur);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .005); g.gain.exponentialRampToValueAtTime(.0006, at + dur); o.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + .03);
  }
  function noise(dur, vol, freq, q = 1, sweep = 1, type = 'bandpass', delay = 0, bus = fxBus, t0 = null) {
    if (!ac) return; const at = (t0 ?? ac.currentTime) + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, at); if (sweep !== 1) f.frequency.exponentialRampToValueAtTime(max(30, freq * sweep), at + dur);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0006, at + dur); s.connect(f); f.connect(g); g.connect(bus); s.start(at, random()); s.stop(at + dur + .03);
  }
  const last = {}, gate = (k, ms) => { const t = performance.now(); if (t - (last[k] || 0) < ms) return false; last[k] = t; return true; };
  const fx = {
    hit(p) { if (!gate('hit', 45)) return; tone(190 - p * 60, 48, .16 + p * .14, 'sine', .28 + p * .4); tone(520, 180, .06, 'square', .05 + p * .08); noise(.07 + p * .1, .12 + p * .3, 1800 - p * 900, .8, .4); },
    flipHit() { noise(.22, .3, 2600, .7, .15); tone(90, 40, .3, 'triangle', .4); },
    screamer() { noise(1.1, .55, 400, .6, 9); tone(70, 34, .9, 'sawtooth', .34); tone(300, 1900, .7, 'sawtooth', .1); tone(150, 950, .7, 'square', .06); for (const d of [0, .05, .1]) tone(1500 + d * 4000, 400, .3, 'triangle', .1, d); },
    bounce(p) { if (!gate('bounce', 60)) return; tone(150, 62, .11, 'sine', .1 + p * .25); noise(.05, .04 + p * .1, 700, 1, .6); },
    post() { for (const [f, v] of [[587, .24], [1174, .16], [1642, .12], [2390, .08], [3310, .05]]) tone(f, f * .992, 1.1, 'sine', v); noise(.05, .3, 3000); },
    jump() { tone(220, 520, .13, 'square', .05); noise(.1, .09, 900, 1, 1.8); }, jump2() { tone(330, 780, .14, 'square', .055); noise(.14, .1, 1500, 1, 1.7); },
    flip() { noise(.26, .2, 700, 1.4, 4); tone(260, 640, .2, 'triangle', .1); },
    land(p) { if (gate('land', 80)) { tone(120, 55, .1, 'sine', .08 + p * .2); noise(.09, .06 + p * .12, 380, .9, .6); } }, skid() { if (gate('skid', 240)) noise(.24, .07, 2300, 4, .8); },
    sonic() { noise(.5, .3, 900, .6, 5); tone(60, 130, .3, 'sine', .3); }, pad(big) { const r = big ? [0, 4, 7, 12, 16] : [0, 7]; r.forEach((s, i) => tone(660 * pow(2, s / 12), 660 * pow(2, s / 12), .12, 'triangle', .12, i * .045)); },
    clash(p) { if (gate('clash', 90)) { noise(.16, .15 + p * .25, 1400, .9, .4); tone(240, 90, .13, 'square', .08 + p * .08); for (const f of [1870, 2630]) tone(f, f * .97, .2, 'triangle', .04); } },
    demo() { noise(1.2, .75, 900, .5, .08, 'lowpass'); tone(130, 28, .9, 'sine', .6); tone(220, 50, .35, 'sawtooth', .2); noise(.4, .2, 4200, 1, .3, 'bandpass', .08); },
    count() { tone(440, 440, .16, 'square', .09); tone(880, 880, .12, 'triangle', .1); }, go() { for (const f of [659, 880, 1318]) tone(f, f, .5, 'square', .055); tone(880, 1760, .25, 'triangle', .14); noise(.25, .12, 4000, 1, .5); },
    toss() { tone(130, 520, .3, 'triangle', .2); tone(70, 260, .24, 'square', .05); }, tick() { tone(1200, 1200, .05, 'square', .05); },
    goal() { noise(1.6, .6, 1300, .4, .06, 'lowpass'); tone(110, 30, 1.1, 'sine', .6); horn(); cheer(1, 2.6); }, concede() { noise(1.4, .5, 1000, .4, .06, 'lowpass'); tone(110, 30, 1, 'sine', .55); cheer(.5, 1.2); [392, 370, 349, 294].forEach((f, i) => tone(f, f * .985, .26, 'sawtooth', .05, .35 + i * .2)); },
    save() { [0, 5, 9, 12].forEach((s, i) => tone(523 * pow(2, s / 12), 523 * pow(2, s / 12), .16, 'triangle', .13, i * .05)); cheer(.5, .8); }, ready() { [0, 4, 7, 11, 14].forEach((s, i) => tone(392 * pow(2, s / 12), 392 * pow(2, s / 12), .2, 'sawtooth', .05, i * .05)); noise(.5, .12, 1200, 1, 4); },
    pop() { tone(240 + random() * 260, 80, .13, 'sine', .2); noise(.1, .16, 1800, .8, .4); }, squeak() { for (let i = 0; i < 3; i++) tone(900 + random() * 500, 1500 + random() * 400, .09, 'square', .035, i * .09); }, zap() { noise(.16, .2, 3800, 2, .3); tone(1900, 160, .15, 'sawtooth', .09); },
    win() { [[0, 0], [4, .12], [7, .24], [12, .36], [7, .5], [12, .62], [16, .74]].forEach(([s, d]) => { const f = 392 * pow(2, s / 12); tone(f, f, .3, 'sawtooth', .08, d); tone(f * 2, f * 2, .26, 'triangle', .08, d); }); cheer(1, 3); }, lose() { [[0, 0], [-1, .2], [-3, .4], [-8, .62]].forEach(([s, d]) => { const f = 330 * pow(2, s / 12); tone(f, f * .99, .34, 'sawtooth', .07, d); }); },
    click() { tone(620, 900, .06, 'triangle', .12); noise(.03, .05, 3000); }, unlock() { [0, 4, 7, 12, 16, 19].forEach((s, i) => tone(523 * pow(2, s / 12), 523 * pow(2, s / 12), .22, 'square', .05, i * .07)); }, whoosh() { noise(.45, .22, 500, .7, 6); },
    tape() { noise(.3, .14, 2400, 3, .3); tone(900, 120, .28, 'sawtooth', .04); },
  };
  const horn = () => { for (const f of [233, 293, 349]) for (const d of [-4, 4]) { if (!ac) return; const at = ac.currentTime + .12, o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; l.type = 'lowpass'; l.frequency.value = 1500; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.07, at + .05); g.gain.setValueAtTime(.07, at + .9); g.gain.linearRampToValueAtTime(0, at + 1.15); o.connect(l); l.connect(g); g.connect(fxBus); o.start(at); o.stop(at + 1.2); } };
  let mood = .1, roar = 0; const cheer = (k, dur) => { roar = max(roar, k); roarT = dur; }; let roarT = 0;

  // ---------- engines: one voice for each of the first two cars ----------
  const voices = [];
  function engine(i, on, v, boost, air, pan) {
    if (!ac || i > 1) return; let e = voices[i];
    if (!e) { e = voices[i] = {}; e.o = ac.createOscillator(); e.o.type = 'sawtooth'; e.o2 = ac.createOscillator(); e.o2.type = 'square'; e.f = ac.createBiquadFilter(); e.f.type = 'lowpass'; e.f.frequency.value = 300; e.g = ac.createGain(); e.g.gain.value = 0; e.n = ac.createBufferSource(); e.n.buffer = noiseBuf; e.n.loop = true; e.nf = ac.createBiquadFilter(); e.nf.type = 'bandpass'; e.nf.frequency.value = 500; e.nf.Q.value = .6; e.ng = ac.createGain(); e.ng.gain.value = 0; e.p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); e.o.connect(e.f); e.o2.connect(e.f); e.f.connect(e.g); e.g.connect(e.p); e.n.connect(e.nf); e.nf.connect(e.ng); e.ng.connect(e.p); e.p.connect(fxBus); e.o.start(); e.o2.start(); e.n.start(); }
    const t = ac.currentTime, f = 52 + v * 92 + (air ? 22 : 0) + (boost ? 14 : 0), vol = i ? .55 : 1; e.o.frequency.setTargetAtTime(f, t, .05); e.o2.frequency.setTargetAtTime(f * .502, t, .05); e.f.frequency.setTargetAtTime(260 + v * 900, t, .06); e.g.gain.setTargetAtTime(on ? (.035 + v * .04) * vol : 0, t, .06);
    e.nf.frequency.setTargetAtTime(420 + v * 900, t, .08); e.ng.gain.setTargetAtTime(on && boost ? .17 * vol : 0, t, boost ? .03 : .09); if (e.p.pan) e.p.pan.setTargetAtTime(max(-.7, min(.7, pan)), t, .05);
  }

  // ---------- the band: bass, kit, chops and a tuba-ish lead, eight bars ----------
  const ROOT = [0, 0, 5, 5, 3, 3, 7, 7], BASS = [0, -1, 0, 12, -1, 0, 10, -1, 0, -1, 7, -1, 10, 12, -1, 7], LEAD = [[12, , 15, , 17, , 19, , , 22, , 19, , 17, , 15], [12, , , 10, 12, , , , 7, , 10, , 12, , , ,], [17, , 20, , 22, , 24, , , 27, , 24, , 22, , 20], [24, , 22, , 20, , 17, , 19, , , , , , , ,]];
  let step = 0, next = 0, heat = 0, deck = 'menu';
  function beat() {
    if (!ac) return; setTimeout(beat, 60); if (ac.state !== 'running' || !musicOn) { next = ac.currentTime + .05; return; } if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .18) {
      const s16 = 60 / (heat > 1 ? 142 : deck === 'menu' ? 112 : 124) / 4, i = step % 16, bar = (step >> 4) % 8, at = next + (i % 2 ? s16 * .16 : 0), f = (n) => 55 * pow(2, (n + ROOT[bar]) / 12), full = deck === 'play';
      if (i % 8 === 0 || (full && i === 6) || (i === 14 && bar % 2)) { tone(130, 42, .16, 'sine', .55, 0, musBus, at); }
      if (i % 8 === 4) { noise(.13, .3, 1900, .7, .7, 'bandpass', 0, musBus, at); tone(210, 130, .08, 'triangle', .2, 0, musBus, at); } if (i % 2 === 0 || full) noise(.035, i % 4 === 2 ? .13 : .06, 8200, 1, 1, 'highpass', 0, musBus, at);
      const b = BASS[i]; if (b >= 0) { tone(f(b), f(b) * .995, s16 * 1.7, 'sawtooth', .16, 0, musBus, at); tone(f(b), f(b), s16 * 1.9, 'sine', .3, 0, musBus, at); }
      if ([3, 6, 11, 14].includes(i)) for (const n of [24, 27, 31, 34]) tone(f(n), f(n), .07, 'square', .022, 0, musBus, at);
      const l = LEAD[bar >> 1][i + 0]; if (l !== undefined && (full ? (step >> 7) % 2 || heat > 1 : (step >> 7) % 3 === 1) && bar % 2 === (step >> 4) % 2) { tone(f(l + 12), f(l + 12), s16 * 1.8, 'sawtooth', .055, 0, musBus, at); tone(f(l + 12) * 1.006, f(l + 12) * 1.006, s16 * 1.8, 'square', .03, 0, musBus, at); }
      next += s16; step++;
    }
  }

  const Snd = {
    init, fx: (k, a) => { if (ac && !muted) fx[k]?.(a); }, engine,
    quiet() { for (let i = 0; i < 2; i++) if (voices[i]) engine(i, false, 0, false, false, 0); },
    /** How exciting it is (0..1): the crowd follows. */
    crowd(k, dt) { if (!ac) return; mood += (k - mood) * min(1, dt * 2.5); if (roarT > 0) roarT -= dt; else roar = max(0, roar - dt * .8); const t = ac.currentTime; crowdG.gain.setTargetAtTime(.012 + mood * .05 + roar * .24, t, .08); crowdF.frequency.setTargetAtTime(520 + mood * 300 + roar * 700, t, .1); },
    music(d, h = 0) { deck = d; heat = h; }, hush(v) { hushed = v; apply(); },
    get muted() { return muted; }, get musicOn() { return musicOn; },
    mute(v) { muted = v; try { localStorage.setItem('oolo.sound.muted', v ? '1' : '0'); } catch { /* private mode */ } apply(); }, setMusic(v) { musicOn = v; try { localStorage.setItem('bumper-cup-music', v ? '1' : '0'); } catch { /* private mode */ } apply(); },
  };
  window.Snd = Snd;
})();
