// All sound is made live: cardboard ticks, the click of a fit, and a few warm notes.
let ac = null, out = null, noise = null;
export const sound = { on: true };
const NOTES = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5];

export function wake() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = 0.8; out.connect(comp); comp.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
}
const ready = () => sound.on && ac && ac.state === 'running';
function hiss(t, dur, freq, q, vol, type = 'bandpass', to = freq) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.8, dur + 0.02);
}
function tone(t, freq, dur, vol, type = 'sine', to = freq) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
export const play = {
  pick(v = 1) { if (!ready()) return; const t = ac.currentTime; hiss(t, 0.035, 3200 + Math.random() * 600, 1.2, 0.16 * v); hiss(t + 0.015, 0.05, 1500, 0.8, 0.06 * v); },
  drop(v = 1) { if (!ready()) return; const t = ac.currentTime; hiss(t, 0.05, 900 + Math.random() * 200, 0.9, 0.22 * v); tone(t, 150, 0.07, 0.12 * v, 'sine', 90); },
  turn(v = 1) { if (!ready()) return; hiss(ac.currentTime, 0.09, 1200, 1.5, 0.1 * v, 'bandpass', 3000); },
  // The fit: press, click, then a small note that climbs while you are on a run.
  snap(run = 0, v = 1) {
    if (!ready()) return; const t = ac.currentTime;
    hiss(t, 0.022, 2600, 2.2, 0.5 * v); hiss(t + 0.028, 0.03, 4200, 3, 0.42 * v); tone(t + 0.02, 230, 0.09, 0.3 * v, 'triangle', 120);
    if (v > 0.6) { const f = NOTES[Math.min(run, NOTES.length - 1)]; tone(t + 0.04, f, 0.5, 0.1 * v, 'sine'); tone(t + 0.04, f * 2, 0.35, 0.035 * v, 'sine'); }
  },
  edge() { if (!ready()) return; const t = ac.currentTime; [0, 2, 4, 5].forEach((n, i) => { tone(t + i * 0.09, NOTES[n], 0.7, 0.13, 'triangle'); }); },
  hint() { if (!ready()) return; const t = ac.currentTime; tone(t, 880, 0.4, 0.08); tone(t + 0.1, 1318, 0.5, 0.07); },
  say() { if (!ready()) return; const t = ac.currentTime; tone(t, 420, 0.07, 0.05, 'sine', 560); },
  pour() { if (!ready()) return; const t = ac.currentTime; for (let i = 0; i < 46; i++) { const d = Math.random() ** 0.8 * 1.25; hiss(t + d, 0.03 + Math.random() * 0.03, 900 + Math.random() * 2600, 1.4, 0.05 + Math.random() * 0.13); } hiss(t, 1.1, 1800, 0.4, 0.07, 'bandpass', 700); },
  win() {
    if (!ready()) return; const t = ac.currentTime + 0.1;
    [0, 2, 3, 5, 3, 5, 7, 8].forEach((n, i) => { tone(t + i * 0.13, NOTES[n], 0.9, 0.13, 'triangle'); tone(t + i * 0.13, NOTES[n] / 2, 0.8, 0.06); });
    [0, 2, 3, 5].forEach((n) => tone(t + 1.15, NOTES[n], 2.4, 0.08, 'sine'));
  },
  tap() { if (!ready()) return; hiss(ac.currentTime, 0.025, 2200, 1.5, 0.12); },
};
