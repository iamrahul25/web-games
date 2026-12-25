// Every sound is made here from noise and simple tones.
let ctx, out, hiss, on = true;
export function wake() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    ctx = new A(); out = ctx.createDynamicsCompressor(); const v = ctx.createGain(); v.gain.value = .55; out.connect(v).connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export const setSound = v => { on = v; };
const ok = () => on && ctx && ctx.state === 'running';

function noise(t, len, vol, type, f0, f1, q = 1) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), T = ctx.currentTime + t;
  s.buffer = hiss; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + len);
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + Math.min(.012, len / 4)); g.gain.exponentialRampToValueAtTime(.001, T + len);
  s.connect(f).connect(g).connect(out); s.start(T, Math.random()); s.stop(T + len + .05);
}
function tone(t, len, vol, f0, f1 = f0, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(), T = ctx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + len);
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + .008); g.gain.exponentialRampToValueAtTime(.001, T + len);
  o.connect(g).connect(out); o.start(T); o.stop(T + len + .05);
}
const S = {
  tap() { tone(0, .05, .12, 620, 480, 'triangle'); },
  lift() { tone(0, .07, .12, 340, 480, 'triangle'); },
  drop() { tone(0, .09, .2, 260, 150, 'triangle'); noise(0, .06, .08, 'lowpass', 900, 300); },
  no() { tone(0, .09, .12, 190, 150, 'square'); },
  shot() { noise(0, .28, .5, 'lowpass', 1800, 120); tone(0, .2, .5, 150, 45); },
  fall(t = .4) { tone(0, t, .05, 1500, 520); },
  splash() { noise(0, .5, .32, 'bandpass', 700, 2600, .7); noise(.05, .7, .12, 'highpass', 2500, 5000); tone(0, .12, .2, 170, 70); },
  hit() { noise(0, .7, .8, 'lowpass', 3200, 90); tone(0, .45, .7, 120, 32); noise(.04, .25, .25, 'bandpass', 2400, 700, 2); },
  sink() { noise(0, 1.5, .8, 'lowpass', 2000, 50); tone(0, 1.2, .7, 95, 24); for (let i = 0; i < 7; i++) tone(.5 + i * .13, .12, .09, 200 + Math.random() * 300, 500); },
  crack() { for (let i = 0; i < 5; i++) noise(i * .035, .07, .35, 'highpass', 2600 + i * 500, 1800, 2); },
  ping() { tone(0, 1.1, .3, 1180, 1160); tone(.32, .9, .1, 1180, 1160); },
  flare() { noise(0, .7, .2, 'bandpass', 600, 4200, 2); tone(.25, .5, .12, 900, 1500); },
  torpedo() { noise(0, .8, .22, 'bandpass', 320, 900, 1.5); tone(0, .7, .1, 90, 130, 'sawtooth'); },
  beam() { tone(0, .55, .16, 1700, 220, 'sawtooth'); noise(0, .5, .2, 'bandpass', 4200, 800, 3); },
  mine() { tone(0, .5, .8, 80, 26); noise(0, .9, .8, 'lowpass', 1500, 60); tone(.1, .22, .16, 880, 880, 'square'); tone(.4, .22, .16, 880, 880, 'square'); },
  rumble() { noise(0, 1.6, .7, 'lowpass', 180, 60); tone(0, 1.4, .4, 48, 32); },
  quack() { for (const t of [0, .16]) { tone(t, .13, .25, 520, 330, 'sawtooth'); } },
  turn() { tone(0, .1, .12, 660, 660, 'triangle'); tone(.09, .16, .12, 880, 880, 'triangle'); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone(i * .13, .4, .2, f, f, 'triangle'); tone(i * .13, .4, .1, f / 2, f / 2); }); },
  lose() { [392, 349, 311, 233].forEach((f, i) => tone(i * .22, .5, .2, f, f * .98, 'triangle')); },
};
export const sfx = new Proxy({}, { get: (_, k) => (...a) => { if (ok()) S[k]?.(...a); } });
