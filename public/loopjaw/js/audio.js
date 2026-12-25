// Chiptune sound, all synthesised. Starts on the first tap or key press.
let ac, sfxBus, musBus, noiseBuf, timer, nextT = 0, stepN = 0, tempo = 1;
const vol = { sfx: true, music: true };

export function wake() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    ac = new A();
    sfxBus = ac.createGain(); musBus = ac.createGain();
    sfxBus.connect(ac.destination); musBus.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    set({});
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
export function set(o) {
  Object.assign(vol, o);
  if (ac) { sfxBus.gain.value = vol.sfx ? 0.5 : 0; musBus.gain.value = vol.music ? 0.2 : 0; }
}
export function sleep() { if (ac?.state === 'running') ac.suspend().catch(() => {}); }

function tone(f, t, len, type = 'square', g = 0.2, to = null, bus = sfxBus) {
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 0.005); v.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(v).connect(bus); o.start(t); o.stop(t + len + 0.02);
}
function hiss(t, len, g, freq, bus = sfxBus) {
  const s = ac.createBufferSource(), v = ac.createGain(), f = ac.createBiquadFilter();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f).connect(v).connect(bus); s.start(t); s.stop(t + len);
}
export function play(name, n = 1) {
  if (!ac || !vol.sfx || ac.state !== 'running') return;
  const t = ac.currentTime, up = 1.06 ** (Math.min(9, n) - 1) ;
  const S = {
    turn: () => tone(190, t, 0.03, 'square', 0.05),
    eat: () => { tone(660 * up, t, 0.07, 'square', 0.2); tone(990 * up, t + 0.06, 0.12, 'square', 0.2); },
    gold: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * 0.05, 0.14, 'square', 0.18)),
    coin: () => { tone(988, t, 0.06, 'square', 0.18); tone(1319, t + 0.06, 0.22, 'square', 0.18); },
    power: () => [440, 554, 659, 880].forEach((f, i) => tone(f, t + i * 0.045, 0.12, 'triangle', 0.35)),
    level: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.075, 0.13, 'square', 0.18)),
    brick: () => { hiss(t, 0.16, 0.5, 260); tone(120, t, 0.14, 'triangle', 0.5, 50); },
    squeeze: () => { hiss(t, 0.4, 0.6, 180); tone(98, t, 0.4, 'sawtooth', 0.25, 44); },
    shield: () => { tone(300, t, 0.3, 'sawtooth', 0.2, 1400); hiss(t, 0.2, 0.3, 2400); },
    portal: () => tone(260, t, 0.2, 'sine', 0.4, 1100),
    cut: () => { hiss(t, 0.12, 0.5, 3200); tone(700, t, 0.12, 'sawtooth', 0.15, 180); },
    steal: () => tone(320, t, 0.16, 'square', 0.12, 160),
    die: () => { tone(420, t, 0.5, 'square', 0.25, 55); hiss(t, 0.35, 0.5, 700); },
    best: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.09, 0.22, 'square', 0.17)),
    buy: () => [659, 831, 988, 1319].forEach((f, i) => tone(f, t + i * 0.06, 0.18, 'square', 0.18)),
    no: () => { tone(180, t, 0.09, 'square', 0.18); tone(140, t + 0.09, 0.14, 'square', 0.18); },
    click: () => tone(520, t, 0.035, 'square', 0.12),
    tick: () => tone(700, t, 0.05, 'square', 0.14),
    go: () => tone(1050, t, 0.18, 'square', 0.16),
  };
  S[name]?.();
}

// A small loop: bass, arpeggio and lead over Am F C G / Am F Dm E.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CH = [[45, [57, 60, 64]], [41, [53, 57, 60]], [48, [55, 60, 64]], [43, [55, 59, 62]], [45, [57, 60, 64]], [41, [53, 57, 60]], [50, [57, 62, 65]], [40, [56, 59, 64]]];
const LEAD = '76 . . 72 . . 74 . 76 . 79 . 76 . . .|77 . . 76 . . 72 . 69 . . . 72 . 74 .|76 . . 79 . . 76 . 72 . 74 . 76 . . .|74 . . 71 . . 67 . 71 . 74 . . . . .|81 . . 79 . . 76 . 79 . 76 . 72 . . .|77 . . 81 . . 77 . 76 . 72 . 69 . . .|74 . 77 . 81 . 77 . 74 . 72 . 74 . . .|71 . 76 . 80 . . . 76 . . . . . . .'.split('|').map((b) => b.split(' '));
export function music(on, speed = 1) {
  tempo = speed; clearInterval(timer);
  if (!on || !ac) return;
  nextT = ac.currentTime + 0.05;
  timer = setInterval(() => {
    if (ac.state !== 'running') return;
    if (nextT < ac.currentTime - 0.3) nextT = ac.currentTime + 0.02;
    while (nextT < ac.currentTime + 0.18) {
      const bar = Math.floor(stepN / 16) % 8, i = stepN % 16, [root, tri] = CH[bar], len = 0.125 / tempo, t = nextT;
      if (i % 4 === 0 || i === 14) tone(hz(root - (i === 14 ? 0 : 12) + 12), t, len * 2.4, 'triangle', 0.55, null, musBus);
      if (i % 2 === 0) tone(hz(tri[(i / 2) % 3] + 12), t, len * 1.1, 'square', 0.09, null, musBus);
      const l = LEAD[bar][i]; if (l !== '.' && Math.floor(stepN / 128) % 2 === 1) tone(hz(+l), t, len * 2.6, 'square', 0.14, null, musBus);
      if (i % 8 === 4) hiss(t, 0.09, 0.35, 1800, musBus); else if (i % 2 === 0) hiss(t, 0.03, 0.12, 6000, musBus);
      nextT += len; stepN++;
    }
  }, 60);
}
export function setTempo(v) { tempo = v; }
