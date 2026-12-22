// Everything you hear is synthesised, so there is nothing to download.
let ac, master, sfx, mus, noise, eng, comp;
export const vol = { sfx: 0.8, music: 0.5, vibrate: true };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function unlock() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC({ latencyHint: 'interactive' }); comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
  master = ac.createGain(); master.gain.value = 0.7; master.connect(comp); sfx = ac.createGain(); sfx.connect(master); mus = ac.createGain(); mus.connect(master);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  setVol(); ac.resume && ac.resume();
}
export function setVol() { if (!ac) return; sfx.gain.value = vol.sfx; mus.gain.value = vol.music * 0.5; }
export function buzz(p) { if (vol.vibrate && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(p); } catch { /* unsupported */ } }
export function sleep(on) { if (!ac) return; if (on) ac.suspend(); else ac.resume(); }

function env(g0, at, dur, out = sfx) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, g0), at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); g.connect(out); return g; }
function tone(f, v, dur, o = {}) { const t = o.at ?? ac.currentTime + (o.d || 0), n = ac.createOscillator(); n.type = o.type || 'triangle'; n.frequency.setValueAtTime(f, t); if (o.to) n.frequency.exponentialRampToValueAtTime(o.to, t + dur); n.connect(env(v, t, dur, o.out)); n.start(t); n.stop(t + dur + 0.02); }
function hiss(f, q, v, dur, o = {}) { const t = o.at ?? ac.currentTime + (o.d || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur); b.Q.value = q; s.connect(b); b.connect(env(v, t, dur, o.out)); s.start(t, Math.random() * 0.6); s.stop(t + dur + 0.02); }

let coinN = 0, coinT = 0;
const FX = {
  tap: () => tone(520, 0.12, 0.06, { type: 'square', to: 700 }),
  back: () => tone(420, 0.1, 0.07, { type: 'square', to: 300 }),
  no: () => { tone(170, 0.2, 0.12, { type: 'square' }); tone(140, 0.2, 0.16, { type: 'square', d: 0.1 }); },
  buy: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 0.22, { d: i * 0.06 })); hiss(5000, 1, 0.08, 0.3, { d: 0.18 }); },
  coin: () => { const n = ac.currentTime; coinN = n - coinT < 0.6 ? Math.min(coinN + 1, 8) : 0; coinT = n; const f = 880 * Math.pow(2, coinN / 12); tone(f, 0.15, 0.07, { type: 'square' }); tone(f * 1.5, 0.13, 0.16, { type: 'square', d: 0.05 }); },
  can: () => { tone(300, 0.2, 0.25, { to: 1200 }); hiss(2500, 1, 0.16, 0.3); },
  pad: () => { tone(180, 0.32, 0.4, { type: 'sawtooth', to: 900 }); hiss(900, 0.8, 0.3, 0.5, { to: 4000 }); },
  nitro: () => { hiss(500, 0.7, 0.5, 0.7, { to: 3500 }); tone(70, 0.5, 0.5, { type: 'sawtooth', to: 160 }); },
  mini: (n) => { tone(260 + n * 90, 0.24, 0.24, { type: 'sawtooth', to: 640 + n * 160 }); hiss(1800, 0.8, 0.2, 0.3, { to: 4200 }); },
  near: () => hiss(700, 1.6, 0.6, 0.28, { to: 2600 }),
  bump: (n = 5) => { tone(110, clamp(n / 14, 0.2, 0.6), 0.16, { to: 50 }); hiss(1600, 0.7, clamp(n / 20, 0.1, 0.4), 0.12); },
  wall: (n = 5) => { hiss(2400, 1.4, clamp(n / 20, 0.15, 0.5), 0.3, { to: 900 }); tone(90, 0.4, 0.2, { to: 45 }); },
  crash: () => { tone(95, 0.9, 0.5, { type: 'sawtooth', to: 30 }); hiss(1200, 0.4, 0.9, 0.6, { to: 200 }); hiss(4500, 1.5, 0.3, 0.8, { d: 0.05 }); },
  take: () => { tone(80, 0.9, 0.5, { to: 28 }); hiss(1500, 0.4, 0.8, 0.5, { to: 250 }); [392, 523, 784].forEach((f, i) => tone(f, 0.2, 0.3, { type: 'square', d: 0.12 + i * 0.07 })); },
  land: () => { tone(80, 0.5, 0.18, { to: 38 }); hiss(500, 0.6, 0.25, 0.15); },
  pass: () => { tone(587, 0.16, 0.1, { type: 'square' }); tone(880, 0.16, 0.18, { type: 'square', d: 0.08 }); },
  count: () => tone(440, 0.35, 0.2, { type: 'square' }),
  go: () => { tone(880, 0.4, 0.55, { type: 'square' }); hiss(3000, 0.5, 0.2, 0.5); },
  lap: () => [659, 880, 1047].forEach((f, i) => tone(f, 0.2, 0.2, { d: i * 0.08, type: 'square' })),
  check: () => [784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 0.25, { d: i * 0.07 })),
  tick: () => tone(1000, 0.14, 0.05, { type: 'square' }),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 0.34, { d: i * 0.12, type: 'square' })),
  lose: () => [523, 466, 392].forEach((f, i) => tone(f, 0.22, 0.35, { d: i * 0.16 })),
  level: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 0.4, { d: i * 0.07 })),
};
export function play(k, n) { if (ac && ac.state === 'running' && vol.sfx > 0 && FX[k]) FX[k](n); }

/** Continuous car sound. Call engine(null) to silence it. */
export function engine(o) {
  if (!ac) return;
  if (!eng) {
    if (!o) return; const g = ac.createGain(), lp = ac.createBiquadFilter(); g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(g); g.connect(sfx);
    const mk = (type, k) => { const n = ac.createOscillator(), a = ac.createGain(); n.type = type; a.gain.value = k; n.connect(a); a.connect(lp); n.start(); return n; };
    const nz = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = 0; s.connect(b); b.connect(a); a.connect(sfx); s.start(); return { b, a }; };
    eng = { g, lp, a: mk('sawtooth', 0.5), b: mk('square', 0.3), c: mk('sawtooth', 0.28), wind: nz('bandpass', 600, 0.5), skid: nz('bandpass', 1500, 5), roar: nz('lowpass', 900, 0.4), gear: 0 };
  }
  const t = ac.currentTime, T = 0.05; if (!o) { for (const q of [eng.g, eng.wind.a, eng.skid.a, eng.roar.a]) q.gain.setTargetAtTime(0, t, 0.08); return; }
  const G = [0, 0.16, 0.3, 0.46, 0.64, 0.83, 1.5]; let g = 0; while (g < 5 && o.r > G[g + 1]) g++; const f = clamp((o.r - G[g]) / (G[g + 1] - G[g]), 0, 1); if (g !== eng.gear) { eng.gear = g; if (g) hiss(300, 0.8, 0.12, 0.09); }
  const hz = 52 + g * 7 + f * (74 - g * 3) + (o.boost ? 22 : 0) + o.idle * 20; eng.a.frequency.setTargetAtTime(hz, t, T); eng.b.frequency.setTargetAtTime(hz * 0.5, t, T); eng.c.frequency.setTargetAtTime(hz * 2.01, t, T);
  eng.lp.frequency.setTargetAtTime(420 + f * 900 + o.gas * 700 + (o.boost ? 1100 : 0), t, T); eng.g.gain.setTargetAtTime(0.09 + o.gas * 0.07 + (o.boost ? 0.04 : 0), t, T);
  eng.wind.a.gain.setTargetAtTime(clamp(o.r - 0.45, 0, 0.9) * 0.2, t, 0.1); eng.wind.b.frequency.setTargetAtTime(400 + o.r * 900, t, 0.1); eng.skid.a.gain.setTargetAtTime(o.skid * 0.13, t, 0.04); eng.skid.b.frequency.setTargetAtTime(1250 + o.r * 500, t, 0.1); eng.roar.a.gain.setTargetAtTime((o.boost ? 0.3 : 0) + (o.off ? 0.35 : 0), t, 0.06);
}

// ---- music: a small step sequencer whose layers build with the action
const PROG = [[0, 0, -4, -4, 3, 3, -2, -2], [0, 0, -2, -2, -4, -4, -5, -5], [0, 0, 3, 3, -2, -2, -4, -4]], M = { on: false, step: 0, next: 0, root: 45, prog: 0, bpm: 126, heat: 0.3, timer: 0 };
const mt = (n) => 440 * Math.pow(2, (n - 69) / 12);
export function music(o) { Object.assign(M, o); if (o.on === false) { M.on = false; clearInterval(M.timer); M.timer = 0; return; } if (o.on && !M.timer) { M.step = 0; M.next = 0; M.timer = setInterval(sched, 60); } }
export function heat(v) { M.heat = v; }
function sched() {
  if (!ac || ac.state !== 'running' || vol.music <= 0 || !M.on) return; const sl = 60 / M.bpm / 4; if (M.next < ac.currentTime) M.next = ac.currentTime + 0.05;
  while (M.next < ac.currentTime + 0.16) { beat(M.step, M.next, sl); M.step = (M.step + 1) % 256; M.next += sl; }
}
function beat(i, at, sl) {
  const s = i % 16, bar = Math.floor(i / 16), ch = PROG[M.prog][bar % 8], r = M.root + ch, h = M.heat, maj = ch === -4 || ch === 3 || ch === -2 || ch === -5, o = { at, out: mus };
  if (h > 0.35) { if (s % 4 === 0) tone(150, 0.9, 0.16, { ...o, type: 'sine', to: 42 }); if (s === 4 || s === 12) hiss(1900, 0.6, 0.4, 0.14, o); }
  if (h > 0.2 && s % 4 === 2) hiss(8500, 1, 0.16, 0.05, { ...o, type: 'highpass' }); if (h > 0.7 && s % 2 === 1) hiss(9500, 1, 0.07, 0.03, { ...o, type: 'highpass' });
  if (s % 2 === 0 && (h > 0.3 || s % 8 === 0)) { const f = mt(r - 12 + (s === 6 || s === 14 ? 12 : 0)); tone(f, 0.34, sl * 1.8, { ...o, type: 'sawtooth', to: f * 0.99 }); }
  const arp = [0, maj ? 4 : 3, 7, 12, 7, maj ? 4 : 3, 12, 7]; if (h > 0.25 && [0, 3, 6, 8, 11, 14].includes(s)) tone(mt(r + 12 + arp[(s + bar) % 8]), 0.13 + h * 0.05, sl * 2.2, { ...o, type: 'square' });
  if (h > 0.8 && bar % 4 > 1 && s % 4 === 0) tone(mt(r + 24 + arp[(s / 4 + bar) % 8]), 0.12, sl * 3.5, { ...o, type: 'sawtooth' });
  if (s === 0) for (const n of [0, maj ? 4 : 3, 7]) tone(mt(r + 12 + n), 0.07, sl * 15, { ...o, type: 'triangle' });
}
