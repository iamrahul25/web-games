// All sound is synthesised: guns, goo, groans and a music loop that builds with the fight.
import { rand, clamp } from './util.js';
let ac, out, sfx, mus, comp, noiseBuf, musGain, lp;
const vol = { sfx: 0.8, music: 0.5 };
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.release.value = 0.14; out = ac.createGain(); out.gain.value = 0.9; comp.connect(out).connect(ac.destination);
  sfx = ac.createGain(); sfx.connect(comp); mus = ac.createGain(); lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; musGain = ac.createGain(); mus.connect(lp).connect(musGain).connect(comp);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  setVolumes(vol.sfx, vol.music); setInterval(tick, 40);
}
export function setVolumes(s, m) { vol.sfx = s; vol.music = m; if (ac) { sfx.gain.value = s; musGain.gain.value = m * 0.55; } }
export const muffle = (on) => { if (ac) lp.frequency.setTargetAtTime(on ? 480 : 9000, ac.currentTime, 0.12); };
export const mute = (on) => { if (ac) out.gain.setTargetAtTime(on ? 0 : 0.9, ac.currentTime, 0.05); };

function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(f0, f1, dur, g, type = 'sine', at = 0, bus = sfx, a = 0.002) { const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(v, t, a, g, dur); o.connect(v).connect(bus); o.start(t); o.stop(t + dur + a + 0.02); }
function hiss(f0, f1, dur, g, q = 0.8, type = 'lowpass', at = 0, bus = sfx, a = 0.001) { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); env(v, t, a, g, dur); s.connect(f).connect(v).connect(bus); s.start(t, rand(1)); s.stop(t + dur + a + 0.02); }
const last = {}; const gate = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };

const S = {
  pistol: () => { hiss(6500, 500, 0.13, 0.5); tone(260, 60, 0.12, 0.55, 'triangle'); tone(1500, 300, 0.03, 0.2, 'square'); },
  shotgun: () => { hiss(4200, 180, 0.34, 0.95); tone(170, 38, 0.26, 0.9, 'triangle'); tone(900, 120, 0.05, 0.25, 'square'); hiss(2500, 1800, 0.05, 0.16, 3, 'bandpass', 0.3); hiss(1800, 2600, 0.05, 0.16, 3, 'bandpass', 0.42); },
  smg: () => { hiss(7500, 900, 0.07, 0.34); tone(330, 110, 0.06, 0.34, 'triangle'); },
  rifle: () => { hiss(6800, 420, 0.12, 0.46); tone(230, 62, 0.1, 0.5, 'triangle'); tone(1200, 260, 0.025, 0.14, 'square'); },
  mini: () => { hiss(5200, 700, 0.06, 0.3); tone(rand(190, 215), 70, 0.055, 0.34, 'triangle'); },
  magnum: () => { hiss(5200, 160, 0.38, 0.85); tone(210, 34, 0.3, 1, 'triangle'); tone(1700, 200, 0.04, 0.3, 'square'); },
  sniper: () => { hiss(8000, 130, 0.6, 0.9); tone(280, 30, 0.42, 1, 'sawtooth'); tone(3200, 300, 0.12, 0.15, 'sine'); },
  nail: () => { tone(900, 200, 0.05, 0.3, 'square'); hiss(3200, 900, 0.07, 0.4, 2, 'bandpass'); tone(150, 80, 0.06, 0.4); },
  bubble: () => { tone(rand(260, 340), rand(800, 1000), 0.09, 0.4); tone(520, 1300, 0.05, 0.12, 'sine', 0.04); },
  flame: () => { if (gate('fl', 55)) hiss(rand(700, 1100), 260, 0.18, 0.85, 0.7); },
  frost: () => { if (gate('fr', 60)) hiss(rand(5200, 7600), 3000, 0.16, 0.5, 2, 'bandpass'); },
  thump: () => { tone(240, 60, 0.16, 0.9); hiss(1300, 260, 0.1, 0.4); },
  zap: () => { tone(rand(1600, 2100), 160, 0.1, 0.26, 'sawtooth'); hiss(7000, 2400, 0.1, 0.3, 1, 'highpass'); tone(90, 60, 0.1, 0.4, 'square'); },
  blade: () => { tone(620, 1500, 0.16, 0.2, 'sawtooth'); hiss(5000, 7600, 0.18, 0.24, 4, 'bandpass'); tone(200, 90, 0.08, 0.4); },
  rocket: () => { hiss(900, 3000, 0.5, 0.6); tone(130, 50, 0.24, 0.9, 'triangle'); },
  bee: () => { if (gate('be', 50)) tone(rand(210, 260), rand(240, 300), 0.12, 0.2, 'sawtooth'); },
  laser: () => { if (gate('la', 45)) { tone(rand(880, 920), 860, 0.07, 0.12, 'sawtooth'); tone(222, 218, 0.07, 0.2, 'square'); } },
  hole: () => { tone(60, 260, 0.5, 0.9, 'sawtooth'); hiss(200, 2600, 0.5, 0.5); },
  empty: () => tone(700, 500, 0.03, 0.14, 'square'),
  reload: () => { hiss(2200, 1200, 0.05, 0.24, 3, 'bandpass'); tone(300, 180, 0.05, 0.16, 'square', 0.03); },
  loaded: () => { hiss(1800, 3000, 0.05, 0.3, 3, 'bandpass'); tone(480, 380, 0.04, 0.2, 'square', 0.02); },
  perfect: () => { [880, 1175, 1760].forEach((f, i) => tone(f, f, 0.14, 0.2, 'triangle', i * 0.045)); hiss(1800, 3400, 0.05, 0.3, 3, 'bandpass'); },
  hit: () => { if (gate('hit', 34)) { tone(rand(420, 520), 200, 0.045, 0.3, 'triangle'); hiss(1600, 600, 0.045, 0.24); } },
  crit: () => { if (gate('crit', 45)) tone(1500, 900, 0.06, 0.16, 'triangle'); },
  head: () => { tone(300, 1250, 0.07, 0.42); hiss(900, 300, 0.1, 0.5, 1.4, 'bandpass'); tone(1850, 1850, 0.16, 0.14, 'triangle', 0.02); },
  kill: () => { if (gate('kill', 40)) { hiss(rand(700, 1000), 160, 0.15, 0.55, 2.2, 'bandpass'); tone(rand(150, 210), 55, 0.13, 0.45); } },
  boom: () => { if (gate('boom', 60)) { hiss(2600, 60, 0.85, 1.1); tone(110, 26, 0.6, 1.2); tone(60, 30, 0.8, 0.6, 'triangle'); } },
  pop: () => { tone(500, 1500, 0.05, 0.3); hiss(3000, 1200, 0.05, 0.2); },
  freeze: () => { [2100, 2700, 3400].forEach((f, i) => tone(f, f * 0.94, 0.2, 0.09, 'triangle', i * 0.03)); },
  shatter: () => { hiss(7600, 2600, 0.24, 0.5, 1, 'highpass'); [2400, 3100, 4200].forEach((f, i) => tone(f, f * 0.7, 0.1, 0.12, 'triangle', i * 0.02)); },
  boot: () => { tone(190, 48, 0.16, 1, 'triangle'); hiss(1900, 260, 0.1, 0.6); },
  strike: () => { tone(260, 90, 0.12, 0.7, 'triangle'); [1200, 900, 1500].forEach((f, i) => tone(f, f * 0.6, 0.05, 0.2, 'square', 0.02 + i * 0.03)); },
  jump: () => tone(220, 460, 0.12, 0.22, 'triangle'), dash: () => hiss(500, 2800, 0.18, 1.2, 1.2, 'bandpass'), land: () => { tone(120, 50, 0.1, 0.5); hiss(700, 200, 0.08, 0.3); }, bounce: () => { tone(160, 620, 0.24, 0.6, 'triangle'); tone(320, 1240, 0.2, 0.2); },
  hurt: () => { tone(220, 90, 0.18, 0.5, 'sawtooth'); hiss(900, 200, 0.16, 0.6); },
  heal: () => [660, 880, 1100].forEach((f, i) => tone(f, f, 0.16, 0.18, 'sine', i * 0.06)),
  level: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.24, 0.24, 'triangle', i * 0.065)),
  card: () => { hiss(2600, 900, 0.09, 0.26, 1.4, 'bandpass'); tone(420, 620, 0.07, 0.14, 'triangle'); }, tear: () => { hiss(3400, 1200, 0.32, 0.5, 1.2, 'bandpass'); },
  rare: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, f * 1.005, 0.4, 0.16, 'triangle', i * 0.055)),
  click: () => { tone(620, 420, 0.04, 0.24, 'triangle'); hiss(2600, 1400, 0.03, 0.12, 2, 'bandpass'); }, hover: () => tone(900, 960, 0.02, 0.05, 'triangle'), nope: () => { tone(190, 150, 0.12, 0.3, 'square'); },
  buy: () => { hiss(5200, 8000, 0.06, 0.24, 2, 'bandpass'); [1320, 1760, 2200].forEach((f, i) => tone(f, f, 0.18, 0.18, 'triangle', 0.03 + i * 0.06)); },
  wave: () => { [392, 392, 587].forEach((f, i) => { tone(f, f, 0.2, 0.26, 'sawtooth', i * 0.13); tone(f / 2, f / 2, 0.2, 0.24, 'triangle', i * 0.13); }); },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => { tone(f, f, 0.34, 0.24, 'triangle', i * 0.1); tone(f / 2, f / 2, 0.3, 0.14, 'sawtooth', i * 0.1); }),
  order: () => { for (let i = 0; i < 3; i++) { tone(1568, 1568, 0.09, 0.22, 'square', i * 0.13); tone(1175, 1175, 0.09, 0.2, 'square', i * 0.13 + 0.06); } },
  rush: () => { tone(110, 880, 0.55, 0.5, 'sawtooth'); hiss(300, 6000, 0.55, 0.5); [880, 1319, 1760].forEach((f) => tone(f, f, 0.5, 0.18, 'square', 0.5)); },
  roar: () => { for (const [f, g] of [[90, 0.7], [97, 0.5], [184, 0.3]]) tone(f, f * 0.55, 1.1, g, 'sawtooth', 0, sfx, 0.08); hiss(900, 200, 1.1, 0.8, 3, 'bandpass', 0, sfx, 0.1); },
  groan: () => { if (!gate('groan', 500)) return; const f = rand(75, 130), t = ac.currentTime, o = ac.createOscillator(), b = ac.createBiquadFilter(), v = ac.createGain(), d = rand(0.5, 0.95); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * rand(1.1, 1.4), t + d * 0.4); o.frequency.linearRampToValueAtTime(f * 0.8, t + d); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(rand(350, 520), t); b.frequency.linearRampToValueAtTime(rand(600, 950), t + d * 0.5); b.frequency.linearRampToValueAtTime(320, t + d); env(v, t, 0.08, 0.32, d); o.connect(b).connect(v).connect(sfx); o.start(t); o.stop(t + d + 0.15); },
  scream: () => { tone(900, 1500, 0.6, 0.24, 'sawtooth', 0, sfx, 0.05); tone(1960, 2000, 0.5, 0.16, 'square'); }, spit: () => { hiss(1300, 400, 0.16, 0.45, 3, 'bandpass'); tone(300, 130, 0.12, 0.2); }, caw: () => { if (gate('caw', 700)) { tone(780, 520, 0.16, 0.18, 'sawtooth'); tone(740, 480, 0.18, 0.18, 'sawtooth', 0.2); } },
  fuse: () => { if (gate('fuse', 110)) tone(1400, 1400, 0.045, 0.22, 'square'); }, horn: () => { for (const f of [233, 277, 349]) { tone(f, f, 1.3, 0.24, 'sawtooth', 0, sfx, 0.05); } }, train: () => { hiss(500, 260, 1.7, 0.9, 0.8, 'lowpass', 0, sfx, 0.3); }, clank: () => { tone(190, 170, 0.3, 0.6, 'square'); tone(710, 640, 0.35, 0.2, 'triangle'); hiss(2400, 500, 0.14, 0.4); }, shield: () => { if (gate('sh', 50)) { tone(1150, 900, 0.08, 0.2, 'triangle'); tone(1730, 1500, 0.06, 0.12, 'square'); } },
  dead: () => { [392, 349, 311, 233].forEach((f, i) => tone(f, f * 0.98, 0.42, 0.3, 'triangle', i * 0.2)); },
};
export function play(n) { if (ac && ac.state === 'running' && S[n]) S[n](); }
let coinN = 0, coinT = 0;
export function coin() { if (!ac || ac.state !== 'running') return; const n = performance.now(); if (n - coinT > 500) coinN = 0; if (n - coinT < 32) return; coinT = n; const k = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, coinN++ >> 1)], f = 988 * 2 ** (k / 12); tone(f, f, 0.05, 0.13, 'square'); tone(f * 1.335, f * 1.335, 0.13, 0.12, 'square', 0.035); }

// ---- music ----
const SONG = [[0, 104, 'major'], [2, 112, 'major'], [-3, 108, 'minor'], [5, 116, 'major'], [-2, 120, 'minor'], [3, 124, 'minor'], [0, 112, 'minor'], [-4, 118, 'minor'], [1, 116, 'minor'], [-1, 128, 'minor']];
const SC = { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10] }, PROG = { major: [0, 9, 5, 7], minor: [0, -4, 3, -2] };
let song = SONG[0], step = 0, next = 0, level = 0, playing = false;
export function music(i, lvl) { if (SONG[i] && song !== SONG[i]) { song = SONG[i]; step = 0; } level = lvl; playing = true; }
export const intensity = (l) => { level = l; };
const hz = (n) => 110 * 2 ** (n / 12);
function tick() {
  if (!playing || ac.state !== 'running' || document.hidden || vol.music === 0) { next = 0; return; }
  if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.14) { beat(next - ac.currentTime); next += 60 / (song[1] + (level > 2 ? 12 : 0)) / 4; step++; }
}
function beat(at) {
  const s = step % 16, bar = (step >> 4) % 8, ch = PROG[song[2]][(bar >> 1) % 4] + song[0], sc = SC[song[2]], third = song[2] === 'major' && (bar >> 1) % 4 !== 1 ? 4 : 3;
  const N = (n, d, g, t) => tone(hz(n), hz(n), d, g, t, at, mus, 0.005);
  if (level > 0) { if (s % 4 === 0 && (level > 1 || s % 8 === 0)) tone(150, 42, 0.16, 0.85, 'sine', at, mus); if (s % 8 === 4) { hiss(2600, 1200, 0.12, 0.42, 0.9, 'bandpass', at, mus); tone(210, 130, 0.08, 0.26, 'triangle', at, mus); } if (s % 2 === 0 || level > 2) hiss(9000, 7000, s % 4 === 2 ? 0.07 : 0.025, 0.16, 1, 'highpass', at, mus); }
  if ([0, 3, 6, 8, 11, 14].includes(s) && (level > 0 || s % 8 === 0)) N(ch - 12 + (s === 14 ? 7 : 0), 0.18, 0.42, 'triangle'), level > 1 && N(ch - 12, 0.13, 0.14, 'sawtooth');
  if (s % 8 === 2 || (level === 0 && s % 8 === 6)) for (const k of [0, third, 7]) N(ch + 12 + k, level ? 0.12 : 0.34, 0.09, level ? 'square' : 'triangle');
  const seed = (bar % 4) * 16 + s; const r = Math.sin(seed * 12.9898 + song[0] * 3) * 43758.5; const q = r - Math.floor(r);
  if (level > 0 && s % 2 === 0 && q > (level > 1 ? 0.42 : 0.62) && bar % 8 < 6) N(song[0] + 24 + sc[(q * 97 | 0) % 5], 0.16, 0.1, 'square');
  if (level > 2) N(ch + 12 + [0, 7, 12, 7][s % 4], 0.06, 0.06, 'sawtooth');
}
