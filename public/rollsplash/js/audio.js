// Every sound is made on the spot; there are no audio files.
let ac, out, noise;
export const sound = { on: true, buzz: true };
export function wake() {
  if (!sound.on) return;
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = .5;
    const lim = ac.createDynamicsCompressor(); out.connect(lim).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
const ready = () => sound.on && ac && ac.state === 'running';
function tone(f0, f1, len, vol, type = 'sine', when = 0) {
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function hiss(f0, f1, len, vol, q = 1, when = 0) {
  const t = ac.currentTime + when, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .8); s.stop(t + len + .02);
}
const buzz = ms => { if (sound.buzz && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(ms); } catch { /* not allowed here */ } };
// Thick liquids sound lower, fizzy and icy ones brighter.
const PITCH = [.65, 1.2, 1, .7, 1.1, 1.3, 1.5, 1.1, .8, .65, 1, 1.35, 1, 1.6, .95];
export const play = {
  roll(n, kind) { if (ready()) { const p = PITCH[kind] || 1; hiss(500 * p, 1500 * p, .07 + n * .022, .34, .8); } },
  stop(n, kind) { buzz(8); if (!ready()) return; const p = PITCH[kind] || 1; tone(190, 62, .13, .42); hiss(1700 * p, 380 * p, .16, .3 + Math.min(.25, n * .03), 1.6); tone(520 * p + Math.random() * 90, 1100 * p, .07, .09, 'sine', .035); if (n > 3) tone(700 * p, 1500 * p, .06, .06, 'sine', .08); },
  bump() { if (ready()) tone(150, 90, .08, .16); },
  pad() { if (ready()) { tone(880, 860, .05, .1, 'triangle'); } },
  key() { buzz(20); if (ready()) [988, 1319, 1760].forEach((f, i) => tone(f, f, .25, .17, 'triangle', i * .07)); },
  win() { buzz([20, 40, 30]); if (ready()) [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, .34, .19, 'triangle', i * .075); tone(f * 2, f * 2, .2, .05, 'sine', i * .075); }); },
  coin(i = 0) { if (ready()) { tone(1200 + i * 40, 1210 + i * 40, .05, .1, 'square'); tone(1700 + i * 40, 1690 + i * 40, .14, .1, 'square', .045); } },
  tap() { buzz(5); if (ready()) tone(620, 420, .06, .16, 'triangle'); },
  buy() { buzz([10, 30, 20]); if (ready()) [659, 880, 1319].forEach((f, i) => tone(f, f * 1.01, .22, .18, 'triangle', i * .08)); },
  no() { if (ready()) { tone(220, 180, .12, .16, 'square'); tone(180, 140, .16, .16, 'square', .1); } },
  gun() { buzz(15); if (ready()) for (let i = 0; i < 6; i++) { hiss(2600, 700, .1, .28, 2, i * .09); tone(480, 190, .09, .16, 'square', i * .09); } },
  splat() { if (ready()) { hiss(1500, 300, .16, .32, 1.4); tone(260, 90, .1, .22); } },
  zap() { if (ready()) { tone(140, 900, .3, .1, 'sawtooth'); hiss(3500, 5200, .3, .14, 3); } },
  chest() { buzz(15); if (ready()) { tone(300, 640, .14, .2, 'triangle'); tone(1047, 1047, .3, .14, 'triangle', .12); } },
};
