// Sound effects and music are synthesised live; there are no audio files.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// per-world: root note, chord offsets, scale for the melody, tempo
const SONGS = [
  { root: 60, chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], scale: [0, 2, 4, 7, 9], bpm: 112 },
  { root: 57, chords: [[0, 3, 7, 10], [8, 12, 15, 19], [5, 8, 12, 15], [7, 10, 14, 17]], scale: [0, 3, 5, 7, 10], bpm: 100 },
  { root: 62, chords: [[0, 4, 7, 14], [4, 7, 11, 14], [9, 12, 16, 21], [5, 9, 12, 19]], scale: [0, 2, 4, 7, 11], bpm: 96 },
  { root: 55, chords: [[0, 3, 7, 14], [10, 14, 17, 21], [8, 12, 15, 22], [3, 7, 10, 17]], scale: [0, 2, 3, 7, 10], bpm: 106 },
];

export class Sound {
  constructor(set) { this.set = set; this.song = 0; this.step = 0; this.intensity = 0; this.seed = 7; }
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx = new AC();
      this.out = c.createDynamicsCompressor(); this.out.connect(c.destination);
      this.sfxBus = c.createGain(); this.sfxBus.connect(this.out);
      this.musBus = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 1400;
      const echo = c.createDelay(1), fb = c.createGain(); echo.delayTime.value = 0.27; fb.gain.value = 0.28;
      this.musBus.connect(this.lp); this.lp.connect(this.out); this.lp.connect(echo); echo.connect(fb); fb.connect(echo); fb.connect(this.out);
      const n = c.sampleRate, buf = this.noise = c.createBuffer(1, n, n), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.apply(); this.next = c.currentTime + 0.1;
      setInterval(() => this.tick(), 50);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
  }
  sleep(on) { if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume(); }
  apply() { if (!this.ctx) return; this.sfxBus.gain.value = (this.set.sfx / 100) * 0.9; this.musBus.gain.value = (this.set.music / 100) * 0.55; }
  mood(playing, song) { this.song = song; if (this.lp) this.lp.frequency.setTargetAtTime(playing ? 5200 : 1500, this.ctx.currentTime, 0.4); this.playing = playing; }

  tone(f, t, len, { type = 'sine', vol = 0.2, to, bus = this.sfxBus, attack = 0.005 } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.03);
  }
  hiss(t, len, { vol = 0.2, f = 1200, to, q = 1, type = 'bandpass', bus = this.sfxBus } = {}) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter();
    s.buffer = this.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  play(name, a = 0) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.set.sfx) return;
    const t = this.ctx.currentTime, T = (...x) => this.tone(...x);
    switch (name) {
      case 'hop': { const n = hz(72 + [0, 2, 4, 7, 9, 12, 14, 16][a % 8]); T(n * 0.7, t, 0.1, { to: n, vol: 0.13, type: 'triangle' }); break; }
      case 'bump': T(150, t, 0.1, { to: 90, vol: 0.25, type: 'triangle' }); break;
      case 'plop': T(260, t, 0.13, { to: 520, vol: 0.14 }); break;
      case 'spark': T(hz(88), t, 0.12, { vol: 0.11, type: 'triangle' }); T(hz(95), t + 0.06, 0.25, { vol: 0.11, type: 'triangle' }); break;
      case 'power': [76, 80, 83, 88].forEach((m, i) => T(hz(m), t + i * 0.06, 0.25, { vol: 0.13, type: 'triangle' })); break;
      case 'close': this.hiss(t, 0.22, { f: 700, to: 2600, vol: 0.18, q: 2 }); T(hz(84), t + 0.05, 0.16, { vol: 0.08 }); break;
      case 'bell': T(hz(a % 2 ? 86 : 83), t, 0.28, { vol: 0.12 }); T(hz(a % 2 ? 98 : 95), t, 0.12, { vol: 0.04 }); break;
      case 'train': this.hiss(t, 0.75, { f: 300, to: 1500, vol: 0.4, q: 0.7 }); T(90, t, 0.6, { to: 55, vol: 0.3, type: 'sawtooth' }); break;
      case 'bug': T(420, t, 0.25, { to: 90, vol: 0.3, type: 'square' }); this.hiss(t, 0.18, { f: 900, vol: 0.4 }); break;
      case 'water': this.hiss(t, 0.5, { f: 1800, to: 350, vol: 0.45, q: 0.8 }); [0.12, 0.22, 0.34].forEach((d, i) => T(300 + i * 140, t + d, 0.1, { to: 700 + i * 160, vol: 0.12 })); break;
      case 'gloom': T(200, t, 0.9, { to: 45, vol: 0.35, type: 'triangle' }); this.hiss(t, 0.9, { f: 500, to: 120, vol: 0.3 }); break;
      case 'pop': T(500, t, 0.12, { to: 1200, vol: 0.2 }); this.hiss(t, 0.1, { f: 3000, vol: 0.2 }); break;
      case 'ui': T(hz(79), t, 0.07, { vol: 0.09, type: 'triangle' }); break;
      case 'no': T(hz(58), t, 0.12, { vol: 0.13, type: 'triangle' }); T(hz(55), t + 0.09, 0.16, { vol: 0.13, type: 'triangle' }); break;
      case 'buy': [72, 76, 79, 84, 88].forEach((m, i) => T(hz(m), t + i * 0.07, 0.3, { vol: 0.12, type: 'triangle' })); break;
      case 'over': [72, 69, 65, 60].forEach((m, i) => T(hz(m), t + i * 0.13, 0.35, { vol: 0.12, type: 'triangle' })); break;
      case 'best': [72, 76, 79, 84, 83, 84, 88].forEach((m, i) => T(hz(m), t + i * 0.1, 0.4, { vol: 0.14, type: 'triangle' })); break;
    }
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  tick() {
    const c = this.ctx; if (c.state !== 'running') return;
    if (this.next < c.currentTime - 0.5) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.16) { if (this.set.music) this.note(this.next); const s = SONGS[this.song]; this.next += 60 / (s.bpm + (this.playing ? this.intensity * 14 : 0)) / 4; this.step++; }
  }
  note(t) {
    const s = SONGS[this.song], bus = this.musBus, st = this.step % 16, bar = Math.floor(this.step / 16), ch = s.chords[bar % 4];
    if (st === 0) { this.seed = 11 + ((bar % 8) >> 1) * 97 + this.song * 31; ch.forEach((n) => this.tone(hz(s.root - 12 + n), t, 2.1, { vol: 0.045, bus, type: 'triangle', attack: 0.25 })); }
    if (st === 0 || st === 6 || st === 10) this.tone(hz(s.root - 24 + (ch[st === 10 ? 2 : 0] % 12)), t, 0.32, { vol: 0.2, bus, type: 'triangle' });
    if (st % 2 === 0) this.tone(hz(s.root + 12 + ch[(st / 2 + bar) % 4]), t, 0.2, { vol: 0.05, bus });
    if (st % 2 === 0 && this.rand() < 0.5) this.tone(hz(s.root + 12 + s.scale[Math.floor(this.rand() * 5)] + (this.rand() < 0.25 ? 12 : 0)), t, 0.42, { vol: 0.1, bus, type: 'triangle' });
    if (this.playing) {
      if (st % 8 === 0) this.tone(120, t, 0.14, { to: 45, vol: 0.32, bus });
      if (st % 8 === 4) this.hiss(t, 0.09, { f: 1900, vol: 0.1, bus });
      if (st % 4 === 2 || this.intensity > 0.5) this.hiss(t, 0.035, { f: 7500, vol: 0.045, type: 'highpass', bus });
    }
  }
}
