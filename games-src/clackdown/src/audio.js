// All sound is synthesised: key switches, impacts, and a groove that gains layers as the room heats up.
const SCALES = { minor: [0, 3, 5, 7, 10], major: [0, 2, 4, 7, 9], dorian: [0, 2, 3, 7, 9], penta: [0, 2, 5, 7, 10], lydian: [0, 2, 4, 6, 9] };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const COLS = Object.fromEntries(['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].flatMap((r, i) => [...r].map((k, j) => [k, [i, j]])));

export class Sound {
  constructor() { this.ctx = null; this.sfx = 0.8; this.music = 0.45; this.heat = 0; this.gain = 1; this.world = { root: 45, scale: 'minor', bpm: 104 }; this.playing = false; this.step = 0; this.note = 0; this.muted = false; this.hidden = false; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !this.hidden) this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = (this.ctx = new C({ latencyHint: 'interactive' }));
    this.master = c.createDynamicsCompressor(); this.master.threshold.value = -14; this.master.ratio.value = 5; this.master.attack.value = 0.002; this.master.release.value = 0.12; this.master.connect(c.destination);
    this.out = c.createGain(); this.out.connect(this.master); this.mus = c.createGain(); this.duck = c.createGain(); this.mus.connect(this.duck).connect(this.master);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = n;
    const ir = c.createBuffer(2, c.sampleRate * 0.9, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3.2); }
    this.verb = c.createConvolver(); this.verb.buffer = ir; const vg = c.createGain(); vg.gain.value = 0.3; this.verb.connect(vg).connect(this.out); this.volumes(this.sfx, this.music); this.next = c.currentTime + 0.1; this.timer = setInterval(() => this.schedule(), 25);
  }
  volumes(s, m) { this.sfx = s; this.music = m; if (this.ctx) { const t = this.ctx.currentTime; this.out.gain.setTargetAtTime(s * s * 1.1, t, 0.02); this.mus.gain.setTargetAtTime(m * m * 0.9, t, 0.05); } }
  hush(h) { this.hidden = h; if (this.ctx) h ? this.ctx.suspend() : this.ctx.resume(); }
  tone(type, f0, f1, dur, vol, { at = 0, attack = 0.001, dest = this.out, wet = 0, lp = 0 } = {}) {
    vol *= this.gain; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur); let n = o; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); n = f; } n.connect(g); g.connect(dest); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.verb); } o.start(t); o.stop(t + attack + dur + 0.02);
  }
  noise(type, freq, qv, dur, vol, { at = 0, to = 0, dest = this.out, wet = 0 } = {}) {
    vol *= this.gain; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = qv;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g); g.connect(dest); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.verb); } s.start(t, Math.random() * 0.8, dur + 0.02);
  }
  get ok() { return this.ctx && !this.muted && this.ctx.state === 'running'; }
  degree(n, oct = 0) { const s = SCALES[this.world.scale] || SCALES.minor; return this.world.root + oct * 12 + s[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5); }

  key(pack, ch, combo = 0) { // the switch itself, played the instant the key goes down
    if (!this.ok) return; const v = 0.94 + Math.random() * 0.12, [row, col] = COLS[ch] || [2, 4], n = this.note++;
    this.gain = { clicky: 2, kalimba: 1.7, arcade: 1.9, choir: 2, marble: 1.5, bubble: 1.2, tesla: 1.2 }[pack] || 1; // even out the packs
    switch (pack) {
      case 'clicky': this.noise('bandpass', 4200 * v, 3, 0.012, 0.9); this.tone('square', 2600 * v, 1900, 0.008, 0.12); this.noise('bandpass', 1500 * v, 1.4, 0.04, 0.55, { at: 0.012 }); this.tone('triangle', 260 * v, 150, 0.05, 0.4, { at: 0.012 }); this.noise('bandpass', 5200 * v, 4, 0.01, 0.4, { at: 0.075 }); break;
      case 'typewriter': this.noise('highpass', 2500, 0.7, 0.02, 0.6); this.noise('bandpass', 900 * v, 2, 0.06, 0.95, { at: 0.006 }); this.tone('triangle', 520 * v, 180, 0.05, 0.45); this.tone('sine', 2100 * v, 2050, 0.09, 0.07); break;
      case 'bubble': { const f = 260 + col * 34 + row * 30; this.tone('sine', f * v, f * 3.6, 0.06, 0.75, { wet: 0.2 }); this.noise('bandpass', 2400, 2, 0.012, 0.3, { at: 0.045 }); break; }
      case 'kalimba': { const walk = [0, 2, 4, 5, 7, 5, 4, 2, 1, 3, 5, 6, 8, 6, 5, 3][n % 16], f = hz(this.degree(walk, 2)); this.tone('sine', f, f, 0.6, 0.42, { wet: 0.5 }); this.tone('sine', f * 3.01, f * 3, 0.12, 0.11); this.noise('bandpass', 1800, 2, 0.02, 0.28); break; }
      case 'drums': if (row === 2) { this.tone('sine', 170 * v, 46, 0.17, 1); this.noise('lowpass', 1800, 0.7, 0.012, 0.5); } else if (row === 1) { this.noise('bandpass', 1900, 0.7, 0.11, 0.75, { wet: 0.2 }); this.tone('triangle', 215 * v, 150, 0.07, 0.5); } else { this.noise('highpass', 7500, 0.8, col > 6 ? 0.18 : 0.045, 0.6); this.tone('triangle', 230, 140, 0.03, 0.22); } break;
      case 'arcade': { const f = hz(this.degree(col + (2 - row) * 2, 2)); this.tone('square', f, f, 0.05, 0.2); this.tone('square', f * 1.5, f * 1.5, 0.06, 0.16, { at: 0.04 }); this.noise('highpass', 5000, 0.5, 0.015, 0.2); break; }
      case 'tesla': { const f = hz(this.degree(col + (2 - row), 1)); this.tone('sine', 190 * v, 70, 0.07, 0.75); this.tone('sawtooth', f, f * 0.99, 0.09, 0.2, { lp: 2600, wet: 0.2 }); this.tone('square', 2400 * v, 180, 0.045, 0.12); this.noise('highpass', 5200, 0.7, 0.012, 0.55); for (let i = 0; i < 4; i++) this.noise('bandpass', 3000 + Math.random() * 4000, 3, 0.008 + Math.random() * 0.01, 0.6 - i * 0.1, { at: 0.012 + i * 0.016 + Math.random() * 0.01 }); break; }
      case 'marble': { const f = (1500 + col * 130 + row * 170) * v; this.tone('sine', f, f * 0.985, 0.11, 0.34, { wet: 0.3 }); this.tone('sine', f * 2.76, f * 2.7, 0.045, 0.17); this.noise('bandpass', 750, 2.4, 0.04, 0.7); break; }
      case 'choir': { const f = hz(this.degree([0, 2, 4, 2, 5, 4, 7, 5][n % 8], 2)); for (const [d, a] of [[1, 0.15], [1.006, 0.12], [0.995, 0.12], [2.01, 0.04]]) this.tone('sawtooth', f * d * 0.97, f * d, 0.3, a, { attack: 0.018, lp: 1500, wet: 0.45 }); this.noise('bandpass', 1500, 2, 0.02, 0.22); break; }
      default: this.tone('sine', 205 * v, 88, 0.07, 0.95); this.noise('bandpass', 1350 * v, 1.1, 0.026, 0.75); this.noise('lowpass', 480, 0.8, 0.055, 0.7); this.tone('triangle', 410 * v, 330, 0.03, 0.18); this.noise('bandpass', 2300 * v, 2, 0.014, 0.17, { at: 0.085 });
    }
    this.gain = 1;
  }
  hit(combo, strike) { // the letter cracking: pitch climbs with the combo
    if (!this.ok) return; const v = 0.9 + Math.random() * 0.2, f = hz(this.degree(Math.min(14, combo % 15), 2));
    this.noise('bandpass', 2600 * v, 0.8, 0.05, 0.5); this.noise('highpass', 5200, 0.6, 0.02, 0.32, { at: 0.018 }); this.noise('bandpass', 1100 * v, 1.2, 0.07, 0.4, { at: 0.03 }); this.tone('triangle', 165 * v, 62, 0.09, 0.55); this.tone('triangle', f, f, 0.14, 0.09 + Math.min(0.09, combo * 0.002), { wet: 0.35 });
    if (strike === 'bolt') this.noise('bandpass', 3200, 0.5, 0.12, 0.4, { to: 700 }); else if (strike === 'laser') this.tone('sawtooth', 2200, 280, 0.13, 0.14); else if (strike === 'saw') this.tone('sawtooth', 900, 1500, 0.1, 0.09); else if (strike === 'hammer') this.tone('sine', 130, 42, 0.16, 0.9); else if (strike === 'paint') this.noise('lowpass', 900, 3, 0.1, 0.8, { to: 200 }); else if (strike === 'rocket') this.noise('lowpass', 700, 0.7, 0.16, 0.7); else if (strike === 'pixel') this.tone('square', 1300, 420, 0.07, 0.1);
  }
  collapse(kind, heat, pack) {
    if (!this.ok) return; const w = 0.35 + heat * 0.06; this.duck.gain.cancelScheduledValues(0); this.duck.gain.setTargetAtTime(0.35, this.ctx.currentTime, 0.01); this.duck.gain.setTargetAtTime(1, this.ctx.currentTime + 0.12, 0.12);
    if (pack === 'typewriter') this.tone('sine', 2350, 2345, 0.7, 0.2, { wet: 0.4 });
    if (kind === 'float') { [0, 2, 4, 6].forEach((d, i) => { const f = hz(this.degree(d, 2)); this.tone('sine', f, f * 1.02, 0.7, 0.16, { at: i * 0.045, wet: 0.7 }); }); this.tone('sine', 90, 200, 0.5, 0.45); return; }
    if (kind === 'freeze') { [3100, 4100, 5200].forEach((f, i) => this.tone('sine', f, f, 0.12, 0.09, { at: i * 0.02, wet: 0.6 })); return; }
    if (kind === 'hole') { this.tone('sine', 60, 420, 0.55, 0.5); this.noise('bandpass', 300, 1.5, 0.58, 0.4, { to: 3000 }); return; }
    if (kind === 'twister') this.noise('bandpass', 350, 2.5, 0.8, 0.8, { to: 1500, wet: 0.3 });
    if (kind === 'fireworks') for (let i = 0; i < 7; i++) { const at = 0.28 + Math.random() * 0.5; this.noise('bandpass', 1700 + Math.random() * 1800, 0.7, 0.14, 0.38, { at, wet: 0.5 }); }
    if (kind === 'party') [0, 2, 4, 5].forEach((d, i) => { const f = hz(this.degree(d, 3)); this.tone('square', f, f, 0.12, 0.07, { at: i * 0.05, wet: 0.3 }); });
    if (kind === 'overload') { this.tone('sawtooth', 55, 110, 0.42, 0.4, { lp: 1800, wet: 0.2 }); this.tone('square', 2600, 90, 0.3, 0.13, { at: 0.12, wet: 0.3 }); for (let i = 0; i < 10; i++) this.noise('bandpass', 2500 + Math.random() * 5000, 2.5, 0.02, 0.5, { at: Math.random() * 0.4, wet: 0.3 }); }
    this.boom(w);
  }
  boom(w = 0.4) { this.tone('sine', 135, 34, 0.38, 0.85); this.tone('triangle', 72, 38, 0.24, 0.45); this.noise('lowpass', 1500, 0.6, 0.32, 0.75, { to: 160, wet: w }); for (let i = 0; i < 7; i++) this.noise('bandpass', 500 + Math.random() * 1700, 2.5, 0.035 + Math.random() * 0.04, 0.42, { at: 0.03 + i * 0.03 + Math.random() * 0.03, wet: 0.2 }); }
  shatter() { if (!this.ok) return; for (let i = 0; i < 9; i++) this.tone('sine', 2000 + Math.random() * 4500, 1800, 0.09, 0.1, { at: Math.random() * 0.13, wet: 0.5 }); this.boom(0.5); }
  miss() { if (!this.ok) return; this.tone('square', 150, 98, 0.11, 0.2, { lp: 900 }); this.noise('lowpass', 500, 1, 0.05, 0.5); this.note = 0; }
  milestone(n) { if (!this.ok) return; const k = Math.min(4, Math.floor(n / 25)); [0, 2, 4, 5, 7].forEach((d, i) => { const f = hz(this.degree(d + k, 2)); this.tone('sawtooth', f, f, 0.24, 0.12, { at: i * 0.045, wet: 0.5, lp: 3200 }); }); }
  coin(i = 0) { if (!this.ok) return; const f = 1180 * Math.pow(2, Math.min(12, i) / 12); this.tone('square', f, f, 0.045, 0.1); this.tone('square', f * 1.335, f * 1.335, 0.15, 0.1, { at: 0.04, wet: 0.2 }); }
  star(i) { if (!this.ok) return; const f = hz(this.degree(i * 2 + 2, 3)); this.boom(0.2); this.tone('triangle', f, f, 0.5, 0.28, { wet: 0.6 }); }
  buy() { if (!this.ok) return; [0, 2, 4, 7, 9].forEach((d, i) => { const f = hz(this.degree(d, 2)); this.tone('triangle', f, f, 0.3, 0.2, { at: i * 0.055, wet: 0.5 }); }); }
  tick() { if (this.ok) this.noise('bandpass', 2600, 3, 0.014, 0.28); }
  deny() { if (this.ok) { this.tone('square', 190, 170, 0.07, 0.13, { lp: 1200 }); this.tone('square', 140, 125, 0.1, 0.13, { at: 0.08, lp: 1200 }); } }
  fail() { if (!this.ok) return; this.boom(0.6); [4, 2, 1, 0].forEach((d, i) => { const f = hz(this.degree(d, 1)); this.tone('sawtooth', f, f * 0.97, 0.3, 0.16, { at: 0.2 + i * 0.13, wet: 0.4, lp: 1400 }); }); }

  schedule() { // look-ahead step sequencer; heat adds players to the band
    const c = this.ctx; if (!c || c.state !== 'running') return; if (this.next < c.currentTime - 0.2) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.12) { if (this.playing && this.music > 0.01) this.beat(this.step, this.next - c.currentTime); this.step = (this.step + 1) % 64; this.next += 60 / this.world.bpm / 4 * (this.step % 2 ? 1.08 : 0.92); }
  }
  beat(s, at) {
    const h = this.heat, i = s % 16, bar = Math.floor(s / 16), root = [0, 3, 1, 4][bar], d = { dest: this.mus, at };
    if (h > 0.5 ? i % 4 === 0 : i === 0 || i === 10) this.tone('sine', 125, 42, 0.16, 0.8, d);
    if (h > 1 && (i === 4 || i === 12)) { this.noise('bandpass', 1700, 0.8, 0.12, 0.4, d); this.tone('triangle', 200, 150, 0.06, 0.22, d); }
    if (h > 0.25 && i % (h > 2 ? 1 : 2) === (h > 2 ? 0 : 0)) this.noise('highpass', 8000, 0.8, i % 4 === 2 ? 0.07 : 0.025, i % 4 === 2 ? 0.2 : 0.1, d);
    if ([0, 3, 6, 10, 13].includes(i)) { const f = hz(this.degree(root + (i === 10 ? 2 : 0), -1)); this.tone('sawtooth', f, f, 0.18, 0.34, { ...d, lp: 260 + h * 190 }); }
    if (i === 0 || (h > 1.5 && i === 8)) for (const k of [0, 2, 4]) { const f = hz(this.degree(root + k, 1)); this.tone('triangle', f, f, 1.1, 0.07, { ...d, attack: 0.05 }); }
    if (h > 1.8 && i % 2 === 0) { const f = hz(this.degree(root + [0, 2, 4, 5, 7, 5, 4, 2][i / 2], 2)); this.tone('square', f, f, 0.09, 0.05, d); }
    if (h > 2.9) { const f = hz(this.degree(root + [0, 4, 2, 5, 4, 7, 5, 9][(s * 3) % 8], 3)); this.tone('sawtooth', f, f, 0.07, 0.035, { ...d, lp: 4200 }); }
  }
}
