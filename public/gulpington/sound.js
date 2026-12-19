/* Gulpington: every sound is made on the spot. Gulps climb a scale while you keep eating; big bites rumble. */
import { min, max, floor, random } from './models.js';

const Snd = (() => {
  const KEY = 'oolo.sound.muted', MUS = 'gulpington-music', load = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, store = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* private mode */ } };
  let ac, out, mus, noise, muted = load(KEY) === '1', music = load(MUS) !== '0', lastGulp = 0, step = 0, nextT = 0;
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], hz = (n) => 220 * 2 ** (n / 12);
  const wake = () => {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16;
      out = ac.createGain(); out.gain.value = muted ? 0 : .8; mus = ac.createGain(); mus.gain.value = music ? .34 : 0; mus.connect(out); out.connect(comp).connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  };
  const tone = (f0, f1, d, v, type = 'sine', when = 0, to = out) => { const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .02); };
  const hiss = (d, v, f0, f1, q = 1, when = 0, to = out) => { const t = ac.currentTime + when, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(to); s.start(t, random() * .5); s.stop(t + d + .02); };
  const ok = () => ac && !muted && ac.state === 'running', run = (ns, gap, d, v, type) => ns.forEach((n, i) => tone(hz(n), hz(n), d, v, type, i * gap));
  // a music-box tune: bass, off-beat chords and a plucked line
  const CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, 2, 7], [0, 4, 7], [4, 7, 11], [5, 9, 12], [7, 11, 14]];
  const TUNE = [12, -1, 16, 19, -1, 16, 14, 12, 9, -1, 12, 16, -1, 12, 9, 7, 9, -1, 12, 17, -1, 16, 14, 12, 14, -1, 11, 14, 19, -1, 14, -1, 12, -1, 16, 19, 24, -1, 19, 16, 16, -1, 19, 23, -1, 19, 16, 14, 17, 16, 14, 12, -1, 9, 12, -1, 11, 14, 19, -1, 23, -1, 19, -1];
  return {
    wake, get muted() { return muted; }, get music() { return music; },
    mute(v) { muted = v; store(KEY, v); if (ac) out.gain.setTargetAtTime(v ? 0 : .8, ac.currentTime, .02); },
    setMusic(v) { music = v; store(MUS, v); if (ac) mus.gain.setTargetAtTime(v ? .34 : 0, ac.currentTime, .05); },
    hold(v) { if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}); },
    tick(fast) {
      if (!ok() || !music) return; const beat = fast ? .19 : .235; if (nextT < ac.currentTime) nextT = ac.currentTime + .06;
      while (nextT < ac.currentTime + .18) {
        const w = nextT - ac.currentTime, c = CH[floor(step / 8) % 8], s = step % 8, m = TUNE[step % 64], bass = hz(c[s ? 2 : 0] - 24);
        if (s % 4 === 0) tone(bass, bass * .99, .3, .5, 'triangle', w, mus); if (s % 4 === 2) for (const n of c) tone(hz(n), hz(n), .11, .11, 'square', w, mus);
        if (m >= 0) { tone(hz(m), hz(m), .32, .22, 'triangle', w, mus); tone(hz(m + 12), hz(m + 12), .12, .07, 'sine', w, mus); } if (s % 2) hiss(.04, .05, 7000, 6000, 1, w, mus); nextT += beat; step++;
      }
    },
    gulp(need, combo) {
      if (!ok()) return; const t = ac.currentTime; if (need < 4 && t - lastGulp < .045) return; lastGulp = t;
      if (need < 2.6) { const f = hz(SCALE[min(SCALE.length - 1, floor(combo / 2))]) * 1.5; tone(f * .7, f * 1.5, .085, .26); tone(f * 2, f * 2.6, .05, .05, 'triangle', .02); }
      else if (need < 5.6) { tone(300, 80, .2, .5); tone(170, 420, .1, .16, 'triangle', .07); hiss(.16, .16, 900, 260); }
      else { const k = min(1, need / 12); tone(130, 34, .6 + k * .4, .85); hiss(.7 + k * .5, .5, 620, 70, .7); hiss(.3, .2, 2400, 500, .8, .05); tone(220, 60, .25, .3, 'triangle', .02); }
    },
    fits() { if (ok()) { run([12, 16, 19, 24], .055, .22, .2, 'triangle'); run([24, 28, 31, 36], .055, .14, .06, 'sine'); } },
    stuck() { if (ok()) { tone(150, 120, .07, .14, 'triangle'); hiss(.06, .1, 500, 300); } },
    gift() { if (ok()) { tone(1300, 700, .5, .06); hiss(.5, .04, 2600, 900); } },
    land(s) { if (ok()) { tone(140, 45, .2, min(.45, .12 + s * .04)); hiss(.12, .12, 700, 200); } },
    power() { if (ok()) run([12, 19, 24, 28, 31], .04, .16, .14, 'square'); },
    rival(mine) { if (!ok()) return; if (mine) { tone(620, 70, .5, .4, 'sawtooth'); [12, 16, 19, 24].forEach((n, i) => tone(hz(n), hz(n), .25, .22, 'triangle', .22 + i * .07)); } else { tone(420, 40, .9, .5, 'sawtooth'); hiss(.8, .4, 900, 60); } },
    clock(last) { if (ok()) tone(last ? 1320 : 880, last ? 1320 : 880, last ? .5 : .08, .2, 'square'); },
    go() { if (ok()) { hiss(.3, .2, 300, 3000, 2); tone(392, 784, .25, .3, 'triangle'); } },
    end(win) { if (ok()) { const n = win ? [0, 4, 7, 12, 7, 12, 16] : [7, 4, 0, -5]; run(n.map((v) => v + 12), .12, .34, .24, 'triangle'); run(n, .12, .34, .12, 'square'); } },
    click() { if (ok()) tone(700, 900, .05, .12, 'triangle'); },
  };
})();

export { Snd };
