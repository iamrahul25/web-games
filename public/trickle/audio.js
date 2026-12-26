// All sound is made here, live: hissing sand, glass clicks, a kalimba note for every marble that lands, and slow waves.
const SCALE = [0, 2, 4, 7, 9]; // pentatonic, so any run of marbles sounds right
export class Sound {
  constructor() { this.on = true; this.amb = true; this.last = {}; this.level = 0; }
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A();
    const out = this.out = c.createGain(), comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; out.gain.value = .9; out.connect(comp); comp.connect(c.destination);
    // A short, soft room.
    const ch = this.lite ? 1 : 2, len = c.sampleRate * (this.lite ? .9 : 1.9) | 0, ir = c.createBuffer(ch, len, c.sampleRate); for (let k = 0; k < ch; k++) { const d = ir.getChannelData(k); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
    const rev = c.createConvolver(); rev.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = .26; this.wet.connect(rev); rev.connect(out);
    const N = c.sampleRate * 3 | 0, nb = this.noise = c.createBuffer(1, N, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    const gr = c.createBuffer(1, N, c.sampleRate), e = gr.getChannelData(0); let v = 0; for (let i = 0; i < N; i++) { if (Math.random() < .012) v = .4 + Math.random() * .9; v *= .965; e[i] = (Math.random() * 2 - 1) * v; } // separate grains, not hiss
    const loop = (buf, f, q, type) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); s.start(); return { g, b, s }; };
    this.hiss = loop(nb, 2600, .7, 'bandpass'); this.hiss.g.connect(out); this.grit = loop(gr, 3600, .5, 'bandpass'); this.grit.g.connect(out); this.body = loop(nb, 420, .8, 'lowpass'); this.body.g.connect(out);
    this.sea = loop(nb, 520, .3, 'lowpass'); this.sea.g.connect(out); this.sea2 = loop(nb, 1900, .4, 'bandpass'); this.sea2.g.connect(out);
    this.tick();
  }
  // amount 0..1: how hard the finger is scooping; pour: how much loose sand is falling.
  scoop(amount, pour = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime, a = this.on ? amount : 0, p = this.on ? pour : 0, set = (x, v, k) => x.setTargetAtTime(v, t, k);
    set(this.hiss.g.gain, a * .11 + p * .035, .05); set(this.grit.g.gain, a * .85 + p * .26, .04); set(this.body.g.gain, a * .16, .06); set(this.hiss.b.frequency, 1900 + a * 1500, .08); set(this.grit.b.frequency, 2700 + a * 1700, .08);
  }
  tick() { // waves, and now and then a quiet far-off note
    clearTimeout(this.timer); this.timer = setTimeout(() => this.tick(), 260); if (this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime, k = this.on && this.amb && !document.hidden ? 1 : 0, w = (.5 + .5 * Math.sin(t * .52)) ** 2, w2 = (.5 + .5 * Math.sin(t * .31 + 2)) ** 3;
    this.sea.g.gain.setTargetAtTime(k * (.012 + .06 * w + .03 * w2), t, .5); this.sea2.g.gain.setTargetAtTime(k * (.002 + .012 * w * w), t, .4);
    if (k && t > (this.nextNote || 0)) { this.nextNote = t + 2.4 + Math.random() * 5; this.pluck([-12, -5, 0, 2, 4, 7][Math.random() * 6 | 0], .035, .9); }
  }
  gate(k, ms) { const n = performance.now(); if (n - (this.last[k] || 0) < ms) return false; this.last[k] = n; return true; }
  tone(f, v, d, type = 'sine', { to, wet = .5, at = 0, atk = .002 } = {}) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(this.out); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.wet); } o.start(t); o.stop(t + d + .05);
  }
  hit(v, d, f, q = 1, type = 'bandpass', to) { if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(this.out); s.start(t, Math.random() * 2, d + .05); }
  pluck(semi, v = .2, wet = .6, at = 0) { const f = 392 * 2 ** (semi / 12); this.tone(f, v, 1.15, 'sine', { wet, at }); this.tone(f * 2.76, v * .22, .22, 'sine', { wet, at }); this.tone(f * 5.4, v * .08, .07, 'sine', { wet: 0, at }); }
  click(s) { if (!this.gate('click', 26)) return; const v = Math.min(1, s / 420); const f = 2300 + Math.random() * 1500; this.tone(f, .045 * v + .006, .07, 'sine', { wet: .3 }); this.tone(f * 1.63, .022 * v, .04, 'sine', { wet: 0 }); }
  thud(s, big) { if (big) { if (this.gate('big', 90)) { this.tone(95, .34 * Math.min(1, s / 300), .3, 'sine', { to: 42, wet: .3 }); this.hit(.16, .2, 300, .7, 'lowpass'); } } else if (this.gate('thud', 40)) this.hit(.035 * Math.min(1, s / 380), .07, 900, .8, 'lowpass'); }
  home(n) { if (!this.gate('home', 34)) return; const i = (n - 1) % 13, up = i < 7 ? i : 12 - i; this.pluck(SCALE[up % 5] + 12 * (up / 5 | 0), .17, .55); this.tone(3100 + Math.random() * 400, .018, .05, 'sine', { wet: .2 }); }
  wrong() { this.tone(196, .16, .34, 'triangle', { to: 98, wet: .3 }); this.tone(207, .1, .34, 'triangle', { to: 104, wet: 0 }); this.hit(.12, .16, 500, .8, 'lowpass'); }
  lost() { if (this.gate('lost', 70)) { this.tone(250, .11, .24, 'triangle', { to: 120, wet: .3 }); this.hit(.05, .12, 700, 1); } }
  full() { [0, 4, 7, 12].forEach((s, i) => this.pluck(s, .11, .8, i * .075)); }
  dye() { if (this.gate('dye', 45)) this.tone(520 + Math.random() * 260, .07, .2, 'sine', { to: 1250, wet: .7 }); }
  twin() { if (this.gate('twin', 45)) { this.tone(784, .06, .14, 'sine', { wet: .6 }); this.tone(1175, .06, .2, 'sine', { wet: .6, at: .06 }); } }
  warp() { if (this.gate('warp', 60)) { this.tone(900, .07, .28, 'sine', { to: 210, wet: .8 }); this.tone(230, .05, .3, 'sine', { to: 980, wet: .8, at: .07 }); } }
  key() { [7, 11, 14, 19].forEach((s, i) => this.pluck(s, .12, .8, i * .06)); this.hit(.1, .3, 1300, 3); }
  pin() { this.tone(1500, .08, .12, 'triangle', { to: 700 }); this.hit(.13, .16, 2400, 2.5); }
  boing() { if (this.gate('boing', 55)) this.tone(210 + Math.random() * 50, .12, .22, 'sine', { to: 470, wet: .3 }); }
  fuse() { this.hit(.09, .75, 5200, 1.6); }
  boom() { this.tone(120, .6, .7, 'sine', { to: 30, wet: .5 }); this.hit(.55, .75, 1500, .5, 'lowpass', 90); }
  tap() { this.tone(660, .045, .07, 'sine', { wet: .2 }); this.hit(.018, .04, 3000, 1); }
  star(i) { this.pluck([0, 7, 12][i], .22, .9); }
  win() { [0, 2, 4, 7, 9, 12, 16].forEach((s, i) => this.pluck(s, .11, .9, i * .08)); }
  fail() { [4, 2, -3].forEach((s, i) => this.pluck(s - 12, .15, .8, i * .17)); }
}
