// All sounds are synthesised, so there is nothing to download.
let ac = null, out = null, noiseBuf = null;
export const sound = { on: true, vibrate: true };

export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

function env(vol, at, dur) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur); g.connect(out);
  return g;
}
function tone(f, vol, dur, delay = 0, type = 'sine', to = f) {
  const t = ac.currentTime + delay, o = ac.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(env(vol, t, dur)); o.start(t); o.stop(t + dur + 0.02);
}
function noise(freq, q, vol, dur, delay = 0, type = 'bandpass') {
  const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  s.connect(f); f.connect(env(vol, t, dur)); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
let lastHit = 0;
const fx = {
  flick: (p) => { noise(2600, 0.8, 0.12 + p * 0.25, 0.07); noise(900, 0.6, 0.1 + p * 0.16, 0.32, 0.02); },
  hit: (p) => {
    if (ac.currentTime - lastHit < 0.025) return;
    lastHit = ac.currentTime;
    const f = 1500 + Math.random() * 500;
    tone(f, 0.22 * p + 0.03, 0.05, 0, 'triangle', f * 0.7); noise(3200, 1.4, 0.5 * p + 0.05, 0.045); if (p > 0.5) tone(210, 0.4 * p, 0.09, 0, 'sine', 120);
  },
  fall: () => { tone(620, 0.12, 0.3, 0, 'sine', 170); [0.3, 0.42, 0.5, 0.55].forEach((d, i) => { noise(2400 - i * 200, 2, 0.4 / (i + 1), 0.05, d); tone(1300 + i * 170, 0.15 / (i + 1), 0.05, d, 'triangle'); }); },
  bell: () => { for (let i = 0; i < 5; i++) { tone(1180, 0.09, 0.16, i * 0.09, 'square', 1160); tone(1770, 0.08, 0.2, i * 0.09); } },
  cheer: () => { noise(1100, 0.5, 0.3, 1.1); noise(1900, 0.9, 0.2, 0.9, 0.08); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 0.18, i * 0.08, 'triangle')); },
  lose: () => [392, 349, 294].forEach((f, i) => tone(f, 0.15, 0.26, i * 0.15, 'triangle')),
  coin: () => { tone(988, 0.13, 0.08, 0, 'square'); tone(1319, 0.13, 0.22, 0.07, 'square'); },
  tap: () => noise(2100, 1.5, 0.16, 0.03),
  tick: () => tone(900, 0.05, 0.025, 0, 'triangle'),
  gasp: () => noise(700, 0.8, 0.22, 0.4),
};
export function play(name, p = 1) {
  if (!sound.on || !ac || ac.state !== 'running') return;
  try { fx[name](p); } catch { /* audio is optional */ }
}
export function buzz(pattern) {
  if (sound.vibrate && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(pattern); } catch { /* optional */ }
}
export function sleep(hidden) { if (ac) hidden ? ac.suspend() : ac.resume(); }
