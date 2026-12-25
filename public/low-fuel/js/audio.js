// All sound is synthesised here: gunshots, explosions, jets and a calm generated soundtrack.
import { clamp, rand } from './util.js';

let ac = null, out, sfx, mus, noiseBuf, jetG, jetF, windG, fireG, music = null, voices = 0;
export const vol = { sfx: 0.8, music: 0.5 };
const ear = { x: 0, y: 0, w: 1200 };

export function unlock() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.16;
    out = ac.createGain(); out.gain.value = 0.9; out.connect(comp); comp.connect(ac.destination);
    sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(out); mus.connect(out); setVolumes();
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(sfx); s.start(); return [g, b]; };
    [jetG, jetF] = loop('bandpass', 420, 0.7); [windG] = loop('bandpass', 700, 0.5); [fireG] = loop('lowpass', 900, 0.4);
  }
  if (ac.state === 'suspended') ac.resume();
}
export function setVolumes() { if (ac) { sfx.gain.value = vol.sfx * 0.9; mus.gain.value = vol.music * 0.5; } }
export function listener(x, y, w) { ear.x = x; ear.y = y; ear.w = w; }
export function pause(p) { if (ac) p ? ac.suspend() : ac.resume(); }

// Gain and pan from a place in the world.
function place(x, y) {
  if (x === undefined) return [1, 0];
  const dx = x - ear.x, d = Math.hypot(dx, y - ear.y); return [clamp(1.1 - d / 1500, 0, 1) ** 1.6, clamp(dx / (ear.w * 0.6), -0.85, 0.85)];
}
function bus(g, pan) { const v = ac.createGain(); v.gain.value = g; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; v.connect(p); p.connect(sfx); } else v.connect(sfx); return v; }
function hiss(to, t, { f = 2000, f2 = f, q = 0.6, type = 'lowpass', d = 0.1, v = 0.5, a = 0.001 }) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random()); s.stop(t + d + 0.02);
}
function tone(to, t, { f = 200, f2 = f, d = 0.1, v = 0.4, type = 'sine', a = 0.001 }) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + 0.02);
}
// [noise cutoff, noise length, thump pitch, thump length, volume, crack]
const GUN = { pip: [3600, 0.09, 230, 0.07, 0.5, 0.3], rattler: [4200, 0.065, 260, 0.05, 0.38, 0.3], brisk: [3300, 0.11, 190, 0.08, 0.5, 0.36], tacker: [5200, 0.06, 420, 0.05, 0.4, 0.4], doorbell: [2100, 0.26, 120, 0.17, 0.95, 0.5], judge: [2400, 0.22, 130, 0.16, 0.9, 0.55], longshot: [2900, 0.42, 95, 0.24, 1, 0.8], kettle: [3400, 0.075, 170, 0.06, 0.42, 0.28], postman: [1300, 0.42, 90, 0.3, 0.8, 0.1], skipper: [900, 0.14, 210, 0.15, 0.7, 0.08], ripsaw: [5200, 0.1, 620, 0.12, 0.45, 0.2] };
const last = {};
const gate = (k, s) => { const n = ac.currentTime; if (n - (last[k] || -9) < s) return false; last[k] = n; return true; };

export function shot(id, x, y, own) {
  if (!ac) return; let [g, p] = place(x, y); if (own) { g = 1; p = 0; } else g *= 0.62; if (g < 0.02) return;
  if (!own && !gate('s' + id, 0.045)) return; const t = ac.currentTime, b = bus(g, p), r = rand(0.94, 1.07);
  if (id === 'toaster') { if (gate('toast' + own, 0.07)) hiss(b, t, { f: 1500, f2: 500, d: 0.2, v: 0.24, a: 0.03 }); return; }
  if (id === 'static') { hiss(b, t, { type: 'bandpass', f: rand(2400, 6000), q: 6, d: 0.06, v: 0.55 }); tone(b, t, { type: 'sawtooth', f: rand(90, 150), d: 0.06, v: 0.12 }); return; }
  if (id === 'lullaby') { tone(b, t, { f: 720 * r, f2: 260, d: 0.18, v: 0.32, type: 'triangle' }); tone(b, t, { f: 1080 * r, f2: 420, d: 0.14, v: 0.14 }); return; }
  if (id === 'needle') { tone(b, t, { f: 1700, f2: 90, d: 0.34, v: 0.4, type: 'sawtooth' }); hiss(b, t, { f: 6000, f2: 400, d: 0.4, v: 0.55 }); tone(b, t, { f: 120, f2: 40, d: 0.3, v: 0.7 }); return; }
  const [nf, nd, tf, td, v, cr] = GUN[id] || GUN.pip; hiss(b, t, { f: nf * r, f2: nf * 0.2, d: nd, v: v * 0.8 }); tone(b, t, { f: tf * r, f2: tf * 0.35, d: td, v: v * 0.85 }); hiss(b, t, { type: 'highpass', f: 3800, d: 0.022, v: cr * v });
  if (nd > 0.2) hiss(b, t + 0.05, { f: 700, f2: 180, d: nd * 2.1, v: v * 0.2, a: 0.03 });
}
export function boom(x, y, k = 1, soft) {
  if (!ac) return; const [g, p] = place(x, y); if (g < 0.02) return; const t = ac.currentTime, b = bus(Math.min(1, g * 1.15) * (soft ? 0.4 : 1), p);
  if (soft) { tone(b, t, { f: 520, f2: 130, d: 0.22, v: 0.5, type: 'triangle' }); hiss(b, t, { f: 2600, f2: 300, d: 0.18, v: 0.4 }); return; }
  hiss(b, t, { f: 3600, f2: 90, d: 0.65 * k + 0.2, v: 1 }); tone(b, t, { f: 125, f2: 28, d: 0.55 * k + 0.15, v: 1.1 }); hiss(b, t, { type: 'highpass', f: 2600, d: 0.05, v: 0.6 }); hiss(b, t + 0.1, { f: 420, f2: 70, d: 1.3 * k, v: 0.34, a: 0.08 });
}
const S = {
  hit: (b, t) => { tone(b, t, { f: 1250, f2: 880, d: 0.05, v: 0.26, type: 'triangle' }); }, head: (b, t) => { tone(b, t, { f: 2300, f2: 2200, d: 0.16, v: 0.26 }); tone(b, t, { f: 3400, d: 0.1, v: 0.12 }); },
  ko: (b, t) => { [523, 784, 1047].forEach((f, i) => tone(b, t + i * 0.05, { f, d: 0.16, v: 0.24, type: 'triangle' })); }, medal: (b, t) => { [784, 988, 1319, 1568].forEach((f, i) => tone(b, t + i * 0.06, { f, d: 0.24, v: 0.17, type: 'triangle' })); },
  ouch: (b, t) => { hiss(b, t, { f: 900, f2: 200, d: 0.12, v: 0.55 }); tone(b, t, { f: 170, f2: 80, d: 0.12, v: 0.5 }); }, die: (b, t) => { tone(b, t, { f: 420, f2: 60, d: 0.5, v: 0.32, type: 'square' }); hiss(b, t, { f: 2400, f2: 200, d: 0.4, v: 0.5 }); },
  take: (b, t) => { [660, 990].forEach((f, i) => tone(b, t + i * 0.055, { f, d: 0.13, v: 0.24, type: 'triangle' })); }, power: (b, t) => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(b, t + i * 0.055, { f, d: 0.3, v: 0.2, type: 'triangle' })); },
  reload: (b, t) => { hiss(b, t, { type: 'bandpass', f: 2600, q: 3, d: 0.05, v: 0.5 }); hiss(b, t + 0.13, { type: 'bandpass', f: 1700, q: 3, d: 0.06, v: 0.5 }); }, loaded: (b, t) => { hiss(b, t, { type: 'bandpass', f: 3200, q: 4, d: 0.045, v: 0.6 }); tone(b, t, { f: 420, f2: 300, d: 0.05, v: 0.2, type: 'square' }); },
  swap: (b, t) => hiss(b, t, { type: 'bandpass', f: 1500, f2: 3000, q: 2, d: 0.08, v: 0.4 }), dry: (b, t) => { for (let i = 0; i < 3; i++) hiss(b, t + i * 0.07, { f: 500, f2: 200, d: 0.05, v: 0.5 }); }, no: (b, t) => tone(b, t, { f: 180, f2: 140, d: 0.1, v: 0.2, type: 'square' }),
  tick: (b, t) => tone(b, t, { f: 900, d: 0.03, v: 0.16, type: 'square' }), click: (b, t) => { tone(b, t, { f: 620, f2: 820, d: 0.06, v: 0.2, type: 'triangle' }); }, buy: (b, t) => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(b, t + i * 0.07, { f, d: 0.26, v: 0.2, type: 'triangle' })); },
  bounce: (b, t) => { tone(b, t, { f: 520, f2: 320, d: 0.05, v: 0.3, type: 'triangle' }); hiss(b, t, { type: 'bandpass', f: 2400, q: 3, d: 0.03, v: 0.4 }); }, saw: (b, t) => { tone(b, t, { f: 2600, f2: 2100, d: 0.14, v: 0.15, type: 'triangle' }); hiss(b, t, { type: 'highpass', f: 5000, d: 0.05, v: 0.3 }); },
  wall: (b, t) => hiss(b, t, { type: 'bandpass', f: rand(1300, 3000), q: 2, d: 0.05, v: 0.4 }), swing: (b, t) => hiss(b, t, { type: 'bandpass', f: 700, f2: 2100, q: 1.4, d: 0.12, v: 0.42, a: 0.03 }), punch: (b, t) => { tone(b, t, { f: 190, f2: 55, d: 0.16, v: 0.9 }); hiss(b, t, { f: 2400, f2: 300, d: 0.09, v: 0.7 }); },
  parry: (b, t) => { tone(b, t, { f: 1500, f2: 2500, d: 0.2, v: 0.3, type: 'triangle' }); hiss(b, t, { type: 'highpass', f: 4000, d: 0.08, v: 0.4 }); }, throw: (b, t) => hiss(b, t, { type: 'bandpass', f: 500, f2: 1500, q: 1.4, d: 0.13, v: 0.4, a: 0.03 }), stick: (b, t) => tone(b, t, { f: 340, f2: 880, d: 0.07, v: 0.24, type: 'square' }), trip: (b, t) => { for (let i = 0; i < 2; i++) tone(b, t + i * 0.07, { f: 1900, d: 0.045, v: 0.3, type: 'square' }); },
  land: (b, t) => { tone(b, t, { f: 120, f2: 55, d: 0.09, v: 0.5 }); hiss(b, t, { f: 900, f2: 250, d: 0.08, v: 0.3 }); }, hop: (b, t) => hiss(b, t, { f: 1400, f2: 500, d: 0.13, v: 0.32, a: 0.01 }), splash: (b, t) => { hiss(b, t, { f: 3400, f2: 400, d: 0.34, v: 0.5, a: 0.01 }); tone(b, t, { f: 260, f2: 620, d: 0.12, v: 0.15 }); },
  gas: (b, t) => hiss(b, t, { type: 'highpass', f: 2400, d: 1.1, v: 0.24, a: 0.06 }), pulse: (b, t) => { tone(b, t, { f: 900, f2: 40, d: 0.6, v: 0.5, type: 'sawtooth' }); tone(b, t, { f: 60, f2: 30, d: 0.5, v: 0.8 }); }, charge: (b, t) => tone(b, t, { f: 260, f2: 1500, d: 0.55, v: 0.18, type: 'sawtooth', a: 0.2 }), shield: (b, t) => { [1600, 1200, 800].forEach((f, i) => tone(b, t + i * 0.04, { f, f2: f * 0.6, d: 0.16, v: 0.2, type: 'triangle' })); },
  spawn: (b, t) => tone(b, t, { f: 260, f2: 1040, d: 0.24, v: 0.18, type: 'triangle' }), wave: (b, t) => { [196, 196, 294].forEach((f, i) => tone(b, t + i * 0.17, { f, d: 0.3, v: 0.3, type: 'sawtooth' })); }, win: (b, t) => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(b, t + i * 0.12, { f, d: 0.4, v: 0.24, type: 'triangle' })); }, lose: (b, t) => { [523, 466, 392, 311].forEach((f, i) => tone(b, t + i * 0.17, { f, d: 0.45, v: 0.22, type: 'triangle' })); }, flag: (b, t) => { [587, 880].forEach((f, i) => tone(b, t + i * 0.12, { f, d: 0.3, v: 0.25, type: 'square' })); },
};
export function play(k, x, y, v = 1) {
  if (!ac || !S[k]) return; const [g, p] = place(x, y); if (g * v < 0.03) return; if (!gate(k, k === 'wall' || k === 'hit' ? 0.05 : 0.03)) return; if (voices > 40) return; voices++; setTimeout(() => voices--, 300); S[k](bus(g * v, p), ac.currentTime);
}
export function loops(jet, speed, fire) {
  if (!ac) return; const t = ac.currentTime; jetG.gain.setTargetAtTime(jet * 0.34, t, 0.04); jetF.frequency.setTargetAtTime(340 + jet * 260, t, 0.08); windG.gain.setTargetAtTime(clamp((speed - 420) / 1500, 0, 0.16), t, 0.1); fireG.gain.setTargetAtTime(fire * 0.2, t, 0.1);
}

// ---------- soundtrack: slow pads and plucks, with drums that wake up when the fight does ----------
const MOOD = {
  moss: { bpm: 84, root: 50, ch: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, 2, 7, 11]], scale: [0, 2, 4, 7, 9] }, desert: { bpm: 78, root: 45, ch: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], scale: [0, 3, 5, 7, 10] },
  ice: { bpm: 74, root: 49, ch: [[0, 3, 7, 14], [-4, 3, 7, 12], [3, 7, 10, 17], [-2, 2, 10, 14]], scale: [0, 2, 3, 7, 10] }, glow: { bpm: 70, root: 46, ch: [[0, 7, 11, 14], [-3, 4, 7, 12], [2, 5, 9, 16], [-5, 2, 7, 12]], scale: [0, 2, 4, 7, 11] },
  sky: { bpm: 90, root: 53, ch: [[0, 4, 7, 14], [5, 9, 12, 16], [-3, 4, 7, 12], [7, 11, 14, 17]], scale: [0, 2, 4, 7, 9] }, kiln: { bpm: 88, root: 43, ch: [[0, 3, 7, 10], [-4, 3, 8, 12], [1, 5, 8, 12], [-2, 3, 7, 10]], scale: [0, 3, 5, 7, 10] },
};
export function startMusic(mood) {
  stopMusic(); if (!ac) return; const m = MOOD[mood] || MOOD.moss, bus = ac.createGain(), echo = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; bus.connect(lp); lp.connect(mus); echo.delayTime.value = (60 / m.bpm) * 0.75; fb.gain.value = 0.36; bus.connect(echo); echo.connect(fb); fb.connect(echo); fb.connect(mus);
  music = { m, bus, step: 0, next: ac.currentTime + 0.1, heat: 0, note: 2 }; bus.gain.setValueAtTime(0, ac.currentTime); bus.gain.linearRampToValueAtTime(1, ac.currentTime + 2.5); music.id = setInterval(tickMusic, 60);
}
export function stopMusic() { if (!music) return; clearInterval(music.id); const b = music.bus; b.gain.cancelScheduledValues(ac.currentTime); b.gain.setTargetAtTime(0, ac.currentTime, 0.4); setTimeout(() => b.disconnect(), 2500); music = null; }
export function heat(v) { if (music) music.heat += (clamp(v, 0, 1) - music.heat) * 0.02; }
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function tickMusic() {
  const q = music; if (!q || ac.state !== 'running') return; if (q.next < ac.currentTime - 0.5) q.next = ac.currentTime + 0.05;
  while (q.next < ac.currentTime + 0.2) {
    const { m, bus: b, step: s, next: t } = q, beat = 60 / m.bpm, six = beat / 4, bar = Math.floor(s / 16), ch = m.ch[Math.floor(bar / 2) % 4];
    if (s % 32 === 0) for (const n of ch) for (const det of [-5, 5]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(m.root + n + 12); o.detune.value = det; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.052, t + beat * 2); g.gain.linearRampToValueAtTime(0.0001, t + beat * 8.6); o.connect(g); g.connect(b); o.start(t); o.stop(t + beat * 9); }
    if (s % 16 === 0 || s % 16 === 10) tone(b, t, { f: hz(m.root + ch[0] - 12), d: beat * 1.6, v: 0.24, type: 'sine', a: 0.02 });
    if (Math.random() < (s % 4 === 0 ? 0.42 : 0.2) + q.heat * 0.16 && s % 2 === 0) { q.note = clamp(q.note + Math.round(rand(-2.4, 2.4)), 0, 9); const n = m.scale[q.note % 5] + 12 * Math.floor(q.note / 5); tone(b, t, { f: hz(m.root + 24 + n), d: 0.55, v: 0.075, type: 'triangle', a: 0.004 }); }
    if (q.heat > 0.22) { const v = (q.heat - 0.12) * 0.55; if (s % 8 === 0) tone(b, t, { f: 120, f2: 42, d: 0.16, v: v * 1.1 }); if (s % 8 === 4) hiss(b, t, { type: 'bandpass', f: 1800, q: 0.8, d: 0.12, v: v * 0.42 }); if (s % 2 === 0) hiss(b, t, { type: 'highpass', f: 7500, d: 0.035, v: v * 0.2 }); }
    q.step++; q.next += six * (s % 2 ? 0.92 : 1.08);
  }
}
