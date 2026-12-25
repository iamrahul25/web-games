// All sound is synthesised. Nothing plays until the first tap or key, as browsers require.
let ctx, out, sfxBus, musicBus, noiseBuf, last = {}, on = { sound: true, music: true }, timer, beat = 0, nextAt = 0, heat = 0;
export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
  sfxBus = ctx.createGain(); musicBus = ctx.createGain(); sfxBus.connect(out); musicBus.connect(out);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  levels(on); nextAt = ctx.currentTime + 0.1; timer = setInterval(schedule, 60);
}
export function levels(o) { on = { ...on, ...o }; if (!ctx) return; sfxBus.gain.setTargetAtTime(on.sound ? 0.8 : 0, ctx.currentTime, 0.03); musicBus.gain.setTargetAtTime(on.music ? 0.3 : 0, ctx.currentTime, 0.15); }
export const sleep = v => ctx && (v ? ctx.suspend() : ctx.resume());
export const setHeat = v => { heat = v; };

function osc(type, f0, f1, t, vol, at = 0, bus = sfxBus, attack = 0.004) {
  const s = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
  g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + attack); g.gain.exponentialRampToValueAtTime(0.0001, s + t); o.connect(g).connect(bus); o.start(s); o.stop(s + t + 0.02);
}
function hiss(t, vol, f, q = 1, type = 'bandpass', at = 0, f1 = f, bus = sfxBus) {
  const s = ctx.currentTime + at, n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), s + t);
  g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0001, s + t); n.connect(b).connect(g).connect(bus); n.start(s, Math.random() * 0.6); n.stop(s + t + 0.02);
}
const r = (a, b) => a + Math.random() * (b - a);
const SOUNDS = {
  eat: v => { const p = r(0.85, 1.2); hiss(0.09, 0.32 * v, 900 * p, 1.2, 'bandpass', 0, 300); osc('sine', 210 * p, 90, 0.1, 0.3 * v); hiss(0.05, 0.18 * v, 2600 * p, 2, 'bandpass', 0.05); },
  lunge: v => hiss(0.2, 0.3 * v, 500, 0.8, 'bandpass', 0, 1900),
  snap: v => { osc('square', 900, 200, 0.05, 0.14 * v); hiss(0.05, 0.3 * v, 3200, 2); },
  bite: v => { hiss(0.13, 0.55 * v, 1300, 0.8, 'bandpass', 0, 260); osc('sawtooth', 170, 55, 0.17, 0.32 * v); hiss(0.05, 0.4 * v, 3800, 3); },
  hurt: v => { osc('sawtooth', 240, 85, 0.24, 0.26 * v); hiss(0.15, 0.3 * v, 600, 1); },
  chip: v => { hiss(0.1, 0.35 * v, 700, 1, 'lowpass'); osc('triangle', 130, 60, 0.1, 0.35 * v); },
  smash: v => { hiss(0.42, 0.6 * v, 1400, 0.6, 'lowpass', 0, 160); osc('triangle', 110, 34, 0.32, 0.55 * v); for (let i = 0; i < 4; i++) hiss(0.07, 0.2 * v, r(500, 1600), 2, 'bandpass', 0.08 + i * 0.06); },
  glass: v => { for (let i = 0; i < 7; i++) osc('sine', r(2200, 5600), r(1800, 4200), r(0.06, 0.2), 0.07 * v, i * 0.022); hiss(0.18, 0.28 * v, 5200, 1, 'highpass'); },
  metal: v => { for (const f of [213, 341, 527, 811]) osc('square', f * r(0.96, 1.04), f * 0.9, 0.35, 0.07 * v); SOUNDS.smash(v * 0.9); },
  clank: v => { osc('square', 620, 560, 0.12, 0.1 * v); osc('triangle', 1240, 1100, 0.18, 0.14 * v); },
  loaded: v => osc('sine', 780, 1180, 0.06, 0.07 * v),
  grow: v => [0, 4, 7, 12].forEach((n, i) => osc('triangle', 262 * 2 ** (n / 12), 262 * 2 ** (n / 12), 0.2, 0.22 * v, i * 0.055)),
  offer: v => [12, 16].forEach((n, i) => osc('sine', 330 * 2 ** (n / 12), 330 * 2 ** (n / 12), 0.22, 0.14 * v, 0.2 + i * 0.09)),
  mutate: v => { osc('sawtooth', 90, 420, 0.32, 0.16 * v); osc('sine', 420, 880, 0.3, 0.2 * v, 0.1); },
  kill: v => { hiss(0.55, 0.6 * v, 900, 0.7, 'lowpass', 0, 120); osc('sawtooth', 210, 38, 0.6, 0.38 * v); hiss(0.2, 0.3 * v, 2400, 1, 'bandpass', 0.1, 500); },
  mykill: v => { SOUNDS.kill(v); [0, 7, 12].forEach((n, i) => osc('square', 196 * 2 ** (n / 12), 196 * 2 ** (n / 12), 0.16, 0.09 * v, 0.1 + i * 0.07)); },
  pickup: v => { osc('sine', 520, 1040, 0.13, 0.2 * v); osc('sine', 780, 1560, 0.13, 0.12 * v, 0.05); },
  gene: v => [0, 5, 9, 14].forEach((n, i) => osc('sine', 660 * 2 ** (n / 12), 660 * 2 ** (n / 12), 0.2, 0.12 * v, i * 0.05)),
  ring: v => { osc('sine', 72, 48, 1.3, 0.5 * v, 0, sfxBus, 0.2); osc('sine', 76, 50, 1.3, 0.3 * v, 0, sfxBus, 0.2); },
  win: v => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => { osc('square', 262 * 2 ** (n / 12), 262 * 2 ** (n / 12), 0.28, 0.1 * v, i * 0.12); osc('triangle', 131 * 2 ** (n / 12), 131 * 2 ** (n / 12), 0.3, 0.25 * v, i * 0.12); }),
  lose: v => [7, 3, 0, -5].forEach((n, i) => osc('triangle', 220 * 2 ** (n / 12), 215 * 2 ** (n / 12), 0.34, 0.24 * v, i * 0.17)),
  click: v => osc('triangle', 520, 380, 0.06, 0.22 * v), buy: v => { SOUNDS.pickup(v); hiss(0.08, 0.2 * v, 2400, 2); }, no: v => osc('square', 170, 120, 0.14, 0.1 * v),
};
const GAP = { eat: 45, lunge: 60, bite: 50, smash: 60, chip: 50, glass: 70, snap: 60, kill: 80, clank: 120, loaded: 80, bones: 60 };
export function play(name, vol = 1) {
  if (!ctx || !on.sound || vol < 0.03 || ctx.state !== 'running') return; const now = performance.now(); if (now - (last[name] || 0) < (GAP[name] || 30)) return; last[name] = now; SOUNDS[name](vol);
}
// A lurching bass line and a thump. More layers come in as the fight heats up.
const BASS = [0, 0, 3, 0, 5, 0, 3, -2, 0, 0, 3, 0, 7, 5, 3, -2];
function schedule() {
  if (ctx.state !== 'running') return; if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.2) {
    const at = nextAt - ctx.currentTime, i = beat % 16, bar = (beat >> 4) % 4, step = 0.158 - heat * 0.02, root = 55 * 2 ** ([0, 0, -4, -2][bar] / 12);
    if (on.music) {
      if (i % 2 === 0 || heat > 0.5) osc('triangle', root * 2 ** (BASS[i] / 12), root * 2 ** (BASS[i] / 12), 0.17, 0.5, at, musicBus);
      if (i % 8 === 0) osc('sine', 130, 42, 0.18, 0.8, at, musicBus); if (i % 8 === 4) hiss(0.11, 0.35, 1700, 0.8, 'bandpass', at, 900, musicBus);
      if (heat > 0.2 && i % 2) hiss(0.03, 0.2, 7500, 1, 'highpass', at, 7500, musicBus);
      if (heat > 0.45 && [0, 3, 6, 10, 13].includes(i)) osc('square', root * 4 * 2 ** ([0, 3, 7, 10, 12][(i + bar) % 5] / 12), root * 4, 0.1, 0.09, at, musicBus);
    }
    beat++; nextAt += step;
  }
}
