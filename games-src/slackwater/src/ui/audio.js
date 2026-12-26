// All sound is made live with Web Audio: no files.
let ctx = null, master, sfx, music, noiseBuf, timer = null, mood = null, next = 0, bar = 0;
const vol = { sound: 1, music: 1 };

export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.ratio.value = 4; master.connect(ctx.destination);
  sfx = ctx.createGain(); sfx.gain.value = vol.sound * 1.3; sfx.connect(master);
  music = ctx.createGain(); music.gain.value = vol.music * 0.2; music.connect(master);
  // a long soft echo for the music
  const d = ctx.createDelay(2), f = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = 0.61; f.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 1700;
  music.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  if (mood) startMusic(mood);
}
export function setVolume(k, v) { vol[k] = v; if (!ctx) return; if (k === 'sound') sfx.gain.setTargetAtTime(v * 1.3, ctx.currentTime, 0.05); else music.gain.setTargetAtTime(v * 0.2, ctx.currentTime, 0.2); }
export function hush(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }

function tone(f, dur, { type = 'triangle', g = 0.3, to = f, at = 0, a = 0.005, out = sfx, lp = 0 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), v = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let n = o; if (lp) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); n = q; }
  n.connect(v); v.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, f, { g = 0.3, q = 1, to = f, at = 0, type = 'bandpass', a = 0.004, out = sfx } = {}) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + dur);
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(out === sfx ? g * 2 : g, t + a); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); // filtered noise is quiet
  s.connect(b); b.connect(v); v.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
const r = (a, b) => a + Math.random() * (b - a);
const FX = {
  step() { noise(0.07, r(500, 700), { g: 0.35, q: 1.5 }); tone(r(95, 115), 0.08, { g: 0.22, to: 60 }); noise(0.06, r(450, 600), { g: 0.25, q: 1.5, at: 0.14 }); },
  climb() { noise(0.09, r(1100, 1400), { g: 0.22, q: 2 }); noise(0.1, r(700, 900), { g: 0.2, q: 2, at: 0.13 }); },
  land() { noise(0.12, 260, { g: 0.6, q: 0.8 }); tone(90, 0.14, { g: 0.4, to: 45 }); },
  fall() { noise(0.5, 900, { g: 0.2, to: 250, a: 0.1 }); },
  whoosh() { noise(0.2, 700, { g: 0.35, to: 2200, q: 1.2, a: 0.05 }); },
  kill() { noise(0.16, 1700, { g: 0.5, q: 0.7, to: 500 }); tone(240, 0.16, { type: 'square', g: 0.12, to: 70, lp: 900 }); for (let i = 0; i < 4; i++) tone(r(900, 1900), 0.05, { g: 0.06, at: 0.04 + i * 0.035 }); },
  strike() { noise(0.09, 2600, { g: 0.4, q: 1.5 }); tone(700, 0.1, { type: 'sawtooth', g: 0.14, to: 180, lp: 2000 }); },
  crush() { noise(0.25, 180, { g: 0.8, q: 0.6 }); tone(70, 0.3, { g: 0.6, to: 35 }); },
  skitter() { for (let i = 0; i < 5; i++) noise(0.022, r(2400, 3400), { g: 0.13, q: 4, at: i * 0.038 }); },
  pad() { for (let i = 0; i < 3; i++) noise(0.04, r(380, 520), { g: 0.2, q: 1.4, at: i * 0.07 }); },
  roll() { noise(0.27, 130, { g: 0.5, q: 0.9, a: 0.05 }); noise(0.25, 520, { g: 0.1, q: 2, a: 0.05 }); },
  wake() { tone(300, 0.12, { type: 'sawtooth', g: 0.16, to: 520, lp: 1500 }); tone(260, 0.2, { type: 'sawtooth', g: 0.18, to: 130, at: 0.12, lp: 1100 }); },
  lose() { tone(280, 0.25, { type: 'triangle', g: 0.12, to: 160 }); },
  crack() { for (let i = 0; i < 4; i++) noise(0.03, r(1500, 3200), { g: 0.35, q: 2, at: i * 0.03 }); tone(130, 0.12, { g: 0.25, to: 70 }); },
  collapse() { noise(0.6, 420, { g: 0.6, q: 0.6, to: 120 }); for (let i = 0; i < 7; i++) noise(0.05, r(500, 1600), { g: 0.25, q: 2, at: i * 0.05 }); },
  push() { noise(0.3, 300, { g: 0.45, q: 1.4, a: 0.06, to: 220 }); },
  thud() { tone(75, 0.3, { g: 0.7, to: 32 }); noise(0.18, 240, { g: 0.6, q: 0.7 }); },
  lever() { noise(0.05, 1900, { g: 0.4, q: 3 }); tone(210, 0.09, { type: 'square', g: 0.12, to: 120, lp: 1200 }); noise(0.05, 1300, { g: 0.4, q: 3, at: 0.09 }); },
  valve() { for (let i = 0; i < 6; i++) noise(0.035, 1500 + i * 60, { g: 0.2, q: 6, at: i * 0.06 }); },
  stone() { noise(0.4, 210, { g: 0.5, q: 1.1, a: 0.07 }); tone(58, 0.4, { g: 0.3, a: 0.05 }); },
  plateDown() { tone(160, 0.1, { g: 0.35, to: 85 }); noise(0.06, 900, { g: 0.2, q: 2 }); },
  plateUp() { tone(100, 0.1, { g: 0.25, to: 170 }); },
  water() { noise(0.9, 380, { g: 0.4, q: 0.7, a: 0.2, to: 900 }); noise(0.7, 1800, { g: 0.1, q: 1, a: 0.25, at: 0.1 }); },
  splash() { noise(0.4, 1200, { g: 0.4, q: 0.7, to: 350 }); },
  bell() { for (const [f, g, d] of [[392, 0.3, 2.6], [784, 0.16, 1.9], [935, 0.1, 1.5], [1176, 0.07, 1.1], [196, 0.22, 3]]) tone(f, d, { type: 'sine', g }); },
  throw() { noise(0.22, 1500, { g: 0.35, q: 2, to: 3200 }); },
  pick() { tone(520, 0.08, { g: 0.2 }); tone(780, 0.14, { g: 0.2, at: 0.07 }); },
  key() { [784, 1175, 1568].forEach((f, i) => tone(f, 0.5, { type: 'sine', g: 0.1, at: i * 0.07 })); },
  open() { [523, 784, 1047, 1568].forEach((f, i) => tone(f, 0.9, { type: 'sine', g: 0.1, at: i * 0.09 })); },
  jet() { noise(0.45, 3200, { g: 0.45, q: 0.5, type: 'highpass', a: 0.02 }); noise(0.4, 700, { g: 0.2, q: 0.6 }); },
  surge() { noise(0.7, 300, { g: 0.6, q: 0.5, a: 0.12, to: 160 }); noise(0.5, 1600, { g: 0.12, q: 0.6, a: 0.15 }); },
  mark() { tone(110, 0.6, { type: 'sawtooth', g: 0.2, to: 74, lp: 480 }); },
  rear() { tone(82, 0.6, { type: 'sawtooth', g: 0.24, to: 130, lp: 560 }); },
  roar() { tone(120, 0.6, { type: 'sawtooth', g: 0.36, to: 52, lp: 900 }); noise(0.5, 600, { g: 0.35, q: 0.6, to: 200 }); },
  slam() { tone(55, 0.6, { g: 0.95, to: 26 }); noise(0.4, 170, { g: 0.95, q: 0.5 }); },
  chain() { for (let i = 0; i < 8; i++) { noise(0.06, r(2500, 5200), { g: 0.25, q: 8, at: i * 0.045 }); tone(r(700, 1500), 0.12, { type: 'square', g: 0.04, at: i * 0.045 }); } tone(65, 0.6, { g: 0.6, to: 30 }); },
  die() { tone(330, 0.5, { g: 0.22, to: 110 }); tone(220, 0.7, { g: 0.2, to: 82, at: 0.08 }); },
  win() { [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 1.1, { type: 'sine', g: 0.09, at: i * 0.085 })); },
  find() { [1319, 1760, 2093, 2637].forEach((f, i) => tone(f, 0.7, { type: 'sine', g: 0.12, at: i * 0.06 })); },
  tap() { noise(0.03, 1700, { g: 0.22, q: 3 }); },
  no() { tone(150, 0.09, { g: 0.2, to: 110 }); },
  hint() { tone(880, 0.35, { type: 'sine', g: 0.14 }); tone(1320, 0.45, { type: 'sine', g: 0.11, at: 0.08 }); },
};
export function play(name) { if (!ctx || !vol.sound || ctx.state !== 'running') return; FX[name]?.(); }

// Slow, sparse music: a drone, a chord every eight seconds, now and then a plucked note.
const MOODS = {
  landing: { root: 146.8, chords: [[0, 7, 14, 16], [-3, 4, 12, 16], [-5, 2, 11, 14], [-7, 5, 9, 16]], scale: [0, 2, 4, 7, 9, 12, 14, 16], pluck: 0.4, wave: 'triangle', lp: 900 },
  kelpwood: { root: 130.8, chords: [[0, 7, 12, 15], [-2, 5, 10, 14], [-5, 3, 10, 15], [-4, 3, 8, 12]], scale: [0, 3, 5, 7, 10, 12, 15, 17], pluck: 0.55, wave: 'triangle', lp: 1000 },
  cisterns: { root: 110, chords: [[0, 7, 14, 15], [1, 8, 12, 17], [-4, 3, 10, 15], [-2, 5, 12, 14]], scale: [0, 3, 7, 10, 12, 14, 15, 19], pluck: 0.5, wave: 'sine', lp: 700 },
  brineworks: { root: 123.5, chords: [[0, 7, 10, 16], [-2, 5, 10, 14], [-4, 3, 8, 15], [1, 8, 13, 16]], scale: [0, 1, 4, 5, 7, 10, 12, 16], pluck: 0.45, wave: 'sawtooth', lp: 480 },
  belfry: { root: 138.6, chords: [[0, 7, 11, 16], [-3, 4, 11, 14], [-7, 5, 9, 12], [-5, 2, 7, 14]], scale: [0, 4, 7, 11, 12, 14, 16, 19], pluck: 0.6, wave: 'sine', lp: 1200 },
  chain: { root: 98, chords: [[0, 7, 12, 14], [-4, 3, 8, 15], [-5, 2, 7, 15], [1, 8, 12, 17]], scale: [0, 2, 3, 7, 8, 12, 14, 15], pluck: 0.35, wave: 'sawtooth', lp: 420 },
};
const st = (root, n) => root * Math.pow(2, n / 12);
export function startMusic(key) {
  if (mood === key && timer) return;
  mood = key; if (!ctx) return;
  clearInterval(timer); next = ctx.currentTime + 0.4; bar = 0;
  timer = setInterval(tick, 400);
}
function tick() {
  if (!ctx || ctx.state !== 'running' || !vol.music) { if (ctx) next = Math.max(next, ctx.currentTime + 0.3); return; }
  if (ctx.currentTime < next - 1) return;
  const M = MOODS[mood], at = Math.max(0, next - ctx.currentTime), len = 8, ch = M.chords[bar % M.chords.length];
  for (const [i, n] of ch.entries()) for (const det of [-3, 3]) pad(st(M.root, n) * Math.pow(2, det / 1200), at + i * 0.25, len + 2.5, 0.1 / (1 + i * 0.35), M);
  pad(st(M.root, ch[0] - 12), at, len + 2, 0.15, { ...M, wave: 'sine', lp: 300 });
  for (let k = 1; k < 8; k++) if (Math.random() < M.pluck * 0.6) { const f = st(M.root * 2, M.scale[Math.floor(Math.random() * M.scale.length)]); tone(f, 2.2, { type: 'sine', g: 0.1, at: at + k + r(0, 0.05), out: music, a: 0.01 }); tone(f * 2, 0.8, { type: 'sine', g: 0.025, at: at + k, out: music }); }
  noise(len, mood === 'cisterns' || mood === 'chain' ? 300 : 520, { g: 0.035, q: 0.6, at, a: 3, out: music });
  next += len; bar++;
}
function pad(f, at, dur, g, M) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), b = ctx.createBiquadFilter(), v = ctx.createGain();
  o.type = M.wave; o.frequency.value = f; b.type = 'lowpass'; b.frequency.setValueAtTime(M.lp * 0.6, t); b.frequency.linearRampToValueAtTime(M.lp, t + dur * 0.5); b.frequency.linearRampToValueAtTime(M.lp * 0.5, t + dur);
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 2.4); v.gain.setValueAtTime(g, t + dur - 3.2); v.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(b); b.connect(v); v.connect(music); o.start(t); o.stop(t + dur + 0.1);
}
