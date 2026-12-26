// Every sound is synthesised, so there is nothing to download.
let ctx, out, noise, vol = 0.7;
export function setVolume(v) { vol = v; if (out) out.gain.value = v * 0.6; }
export function wake() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    out = ctx.createGain(); out.gain.value = vol * 0.6; out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });

const env = (at, peak, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + len); g.connect(out); return g; };
function hiss(at, freq, q, peak, len, type = 'bandpass', to = freq) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = noise; f.type = type; f.frequency.setValueAtTime(freq, at); f.frequency.exponentialRampToValueAtTime(to, at + len); f.Q.value = q;
  s.connect(f).connect(env(at, peak, len)); s.start(at, Math.random() * 0.1); s.stop(at + len + 0.02);
}
function tone(at, freq, peak, len, type = 'sine', to = freq) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(to, at + len);
  o.connect(env(at, peak, len)); o.start(at); o.stop(at + len + 0.02);
}
const clack = (at, p = 1) => { tone(at, 2300 * p, 0.16, 0.05); tone(at, 3650 * p, 0.09, 0.035); hiss(at, 5200, 1.2, 0.18, 0.02); };
const SOUND = {
  card: (t) => hiss(t, 2600, 0.8, 0.3, 0.07, 'bandpass', 4600),
  flip: (t) => { hiss(t, 1500, 0.8, 0.35, 0.06, 'bandpass', 3400); hiss(t + 0.05, 900, 1, 0.4, 0.04); },
  fold: (t) => hiss(t, 1700, 0.7, 0.26, 0.16, 'bandpass', 700),
  check: (t) => { for (const d of [0, 0.12]) { tone(t + d, 170, 0.6, 0.07, 'sine', 90); hiss(t + d, 700, 1, 0.3, 0.03); } },
  chips: (t) => { for (let i = 0; i < 4; i++) clack(t + i * 0.045 + Math.random() * 0.012, 0.9 + Math.random() * 0.25); },
  sweep: (t) => { for (let i = 0; i < 7; i++) clack(t + i * 0.035 + Math.random() * 0.02, 0.85 + Math.random() * 0.3); },
  turn: (t) => { tone(t, 660, 0.2, 0.18, 'triangle'); tone(t + 0.09, 880, 0.2, 0.25, 'triangle'); },
  allin: (t) => { for (let i = 0; i < 12; i++) clack(t + i * 0.03, 0.8 + i * 0.03); tone(t, 110, 0.5, 0.6, 'triangle', 70); },
  win: (t) => [523, 659, 784, 1047].forEach((f, i) => { tone(t + i * 0.09, f, 0.24, 0.5, 'triangle'); tone(t + i * 0.09, f * 2, 0.05, 0.3); }),
  big: (t) => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { tone(t + i * 0.11, f, 0.26, 0.9, 'triangle'); tone(t + i * 0.11, f / 2, 0.16, 0.7, 'triangle'); }),
  lose: (t) => [392, 349, 294].forEach((f, i) => tone(t + i * 0.16, f, 0.2, 0.4, 'triangle')),
  tap: (t) => { tone(t, 420, 0.16, 0.05, 'triangle', 300); },
};
export function play(name) { if (ctx && ctx.state === 'running' && vol > 0) SOUND[name](ctx.currentTime + 0.005); }
