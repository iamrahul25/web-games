// Every sound is synthesised, so there are no audio files.
let ctx = null, out = null, on = true;
const SCALE = [0, 2, 4, 7, 9];
export const setSound = v => { on = v; };
function wake() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .55; out.connect(c); c.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); }
addEventListener('pointerdown', () => on && wake(), { capture: true }); addEventListener('keydown', () => on && wake(), { capture: true });

function tone(f, dur, { type = 'sine', vol = .3, at = 0, to = null, attack = .002 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
}
let noiseBuf;
function noise(dur, { vol = .3, at = 0, f = 1500, q = 1, type = 'bandpass', to = null } = {}) {
  noiseBuf ??= (() => { const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); s.buffer = noiseBuf; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const step = n => 2 ** ((SCALE[n % 5] + 12 * Math.floor(n / 5)) / 12);

const SOUNDS = {
  clack(n = 0) { const f = 430 * step(Math.min(n, 16)); noise(.045, { vol: .5, f: 2600, q: 1.2 }); tone(f, .13, { type: 'triangle', vol: .36 }); tone(f * 2.76, .05, { vol: .14 }); },
  tall(n = 0) { const f = 250 * step(Math.min(n, 12)); noise(.07, { vol: .45, f: 1300 }); tone(f, .2, { type: 'triangle', vol: .42 }); tone(f * 2.4, .07, { vol: .12 }); },
  thud() { noise(.12, { vol: .6, f: 300, q: .7 }); tone(120, .22, { vol: .5, to: 60 }); },
  dull() { noise(.06, { vol: .4, f: 500 }); tone(170, .12, { vol: .35, to: 110 }); },
  place() { noise(.03, { vol: .35, f: 1900 }); tone(520, .07, { type: 'triangle', vol: .2 }); },
  lift() { tone(620, .06, { type: 'triangle', vol: .13, to: 860 }); },
  turn() { noise(.02, { vol: .25, f: 3000 }); tone(760, .05, { type: 'triangle', vol: .13 }); },
  bell() { for (const [m, v, d] of [[1, .42, 1.7], [2.01, .2, 1.1], [2.98, .16, .8], [4.2, .1, .45], [5.43, .07, .3]]) tone(1318 * m, d, { vol: v }); noise(.02, { vol: .3, f: 5000 }); },
  win(n = 3) { [0, 4, 7, 12].slice(0, n + 1).forEach((s, i) => tone(523 * 2 ** (s / 12), .5, { type: 'triangle', vol: .24, at: .18 + i * .11 })); },
  glass() { noise(.3, { vol: .5, f: 5200, type: 'highpass' }); for (let i = 0; i < 7; i++) tone(2200 + Math.random() * 3800, .12 + Math.random() * .2, { vol: .1, at: i * .022 }); noise(.35, { vol: .25, f: 900, at: .06, to: 300 }); },
  smash() { noise(.28, { vol: .75, f: 700, q: .6, to: 180 }); for (let i = 0; i < 4; i++) noise(.05, { vol: .3, f: 900 + i * 300, at: .06 + i * .05 }); },
  boom() { noise(.55, { vol: .95, f: 420, q: .5, to: 60, type: 'lowpass' }); tone(110, .5, { vol: .7, to: 34 }); },
  fuse() { noise(.18, { vol: .16, f: 6000, type: 'highpass' }); },
  roll() { noise(.4, { vol: .16, f: 380, q: 3, to: 620 }); },
  phone() { for (let i = 0; i < 4; i++) tone(i % 2 ? 1180 : 940, .04, { type: 'square', vol: .05, at: i * .045 }); },
  unlock() { tone(880, .08, { type: 'square', vol: .08 }); tone(1320, .16, { type: 'square', vol: .08, at: .07 }); noise(.03, { vol: .3, f: 3500 }); },
  parrot() { tone(900, .09, { type: 'sawtooth', vol: .1, to: 1700 }); tone(1500, .1, { type: 'sawtooth', vol: .08, at: .08, to: 800 }); },
  doze() { tone(210, .3, { type: 'triangle', vol: .16, to: 150, attack: .08 }); },
  whoosh() { noise(.35, { vol: .22, f: 1400, to: 200, q: .8 }); },
  rewind() { noise(.32, { vol: .13, f: 500, to: 2600, q: 2 }); tone(260, .3, { vol: .07, to: 780, type: 'triangle' }); },
  tap() { tone(560, .05, { type: 'triangle', vol: .16 }); },
};
export function sound(name, v) { if (!on || document.hidden) return; wake(); SOUNDS[name]?.(v); }
