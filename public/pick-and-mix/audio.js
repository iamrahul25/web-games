// All sound is made here, live. The music keeps a chord and a scale, and every
// effect that has a pitch takes it from them, so a long cascade plays in tune.

const mtof = m => 440 * 2 ** ((m - 69) / 12);
const PENTA = [0, 2, 4, 7, 9];
// Chords as [root offset, intervals]. Each world picks a progression.
const M7 = [0, 4, 7, 11], m7 = [0, 3, 7, 10], A9 = [0, 4, 7, 14], S6 = [0, 4, 7, 9];
const PROGS = [
  [[0, A9], [9, m7], [5, M7], [7, S6]], [[0, M7], [5, M7], [2, m7], [7, S6]], [[5, M7], [7, S6], [4, m7], [9, m7]], [[0, A9], [4, m7], [5, M7], [5, S6]],
  [[9, m7], [5, M7], [0, A9], [7, S6]], [[0, M7], [7, S6], [9, m7], [5, M7]], [[2, m7], [7, S6], [0, M7], [9, m7]], [[0, S6], [5, S6], [0, A9], [7, S6]], [[5, M7], [0, M7], [2, m7], [0, A9]], [[9, m7], [2, m7], [5, M7], [7, S6]],
];

export class Sound {
  constructor() { this.music = 0; this.sfx = .8; this.last = {}; this.world = 0; this.root = 60; this.bpm = 82; this.chord = PROGS[0][0]; this.playing = false; }
  wake() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.build(new AC({ latencyHint: 'interactive' })); this.ac.resume(); if (this.want) this.startMusic();
  }
  build(ac) {
    this.ac = ac; const lim = this.lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .16; const out = ac.createGain(); out.gain.value = .9; lim.connect(out).connect(ac.destination);
    this.fx = ac.createGain(); this.fx.gain.value = this.sfx; this.fx.connect(lim); this.mu = ac.createGain(); this.mu.gain.value = this.music * .5; this.duck = ac.createGain(); this.mu.connect(this.duck).connect(lim);
    const len = ac.sampleRate * 2.1 | 0, ir = ac.createBuffer(2, len, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const k = i / len, a = .55 - .42 * k; lp += ((Math.random() * 2 - 1) - lp) * a; d[i] = lp * (1 - k) ** 3.2; } } const rv = ac.createConvolver(); rv.buffer = ir; const wet = ac.createGain(); wet.gain.value = .85; this.rev = ac.createGain(); this.rev.connect(rv).connect(wet); wet.connect(lim); this.mrev = ac.createGain(); this.mrev.connect(this.rev);
    const nb = this.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  levels(m, s) { this.music = m; this.sfx = s; if (!m && this.playing) { this.playing = false; clearInterval(this.timer); } else if (m && this.want) this.startMusic(); if (this.ac) { this.mu.gain.setTargetAtTime(m * .5, this.ac.currentTime, .05); this.fx.gain.setTargetAtTime(s, this.ac.currentTime, .05); } }
  hush(on) { if (this.ac) on ? this.ac.suspend() : this.ac.resume(); }

  // ---- building blocks ----
  tone(f, t, dur, vol, o = {}) {
    const ac = this.ac, os = ac.createOscillator(), g = ac.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(o.to, 20), t + (o.gl || dur)); if (o.det) os.detune.value = o.det;
    const at = o.at ?? .003; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let n = os; if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lpto) f2.frequency.exponentialRampToValueAtTime(o.lpto, t + dur); f2.Q.value = o.q || .7; n.connect(f2); n = f2; } n.connect(g);
    let end = g; if (o.pan) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); end = p; } end.connect(o.bus || this.fx); if (o.rv) { const s = ac.createGain(); s.gain.value = o.rv; end.connect(s).connect(o.bus === this.mu ? this.mrev : this.rev); if (o.bus !== this.mu) s.gain.value *= this.sfx; else s.gain.value *= this.music; } os.start(t); os.stop(t + dur + .05); return os;
  }
  hiss(t, dur, vol, type, f, o = {}) {
    const ac = this.ac, s = ac.createBufferSource(); s.buffer = this.noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur); b.Q.value = o.q || 1; const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (o.at ?? .002)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g); g.connect(o.bus || this.fx); if (o.rv) { const r = ac.createGain(); r.gain.value = o.rv * this.sfx; g.connect(r).connect(this.rev); } s.start(t, Math.random() * .8); s.stop(t + dur + .03);
  }
  // A struck bar of boiled sugar: soft like a kalimba, with a glassy top.
  bar(m, t, vol = .3, dur = .55, o = {}) { const f = mtof(m); this.tone(f, t, dur, vol, { rv: .22, ...o }); this.tone(f * 2.005, t, dur * .55, vol * .28, o); this.tone(f * 4.02, t, dur * .22, vol * .20, o); this.tone(f * 9.1, t, .035, vol * .10, o); }
  bell(m, t, vol = .15, dur = 1.1, o = {}) { const f = mtof(m); this.tone(f, t, dur, vol, { rv: .4, ...o }); this.tone(f * 2.76, t, dur * .5, vol * .3, o); this.tone(f * 5.4, t, dur * .22, vol * .16, o); }
  blip(t, f, vol, o = {}) { this.tone(f, t, .07, vol, { to: f * 2.4, gl: .05, ...o }); }
  deg(n) { const o = Math.floor(n / 5); return this.root + 12 * o + PENTA[((n % 5) + 5) % 5]; }
  tuned(n) { // like deg, but leans on the chord that is sounding now
    const m = this.deg(n), pc = this.chord[1].map(i => (this.root + this.chord[0] + i) % 12); let b = m, d = 9; for (let k = -1; k <= 1; k++) if (pc.includes((m + k + 120) % 12) && Math.abs(k) < d) { d = Math.abs(k); b = m + k; } return b;
  }

  play(name, a, b, c) {
    const ac = this.ac; if (!ac || ac.state !== 'running' || !this.sfx) return; const t = ac.currentTime + .002, gap = { land: .028, pop: .022, jam: .05, honey: .05, frost: .04, snap: .05, choc: .05, beam: .06, blast: .05, tick: .04, zap: .015, gift: .03, goal: .045 }[name]; if (gap) { if (t - (this.last[name] || 0) < gap) return; this.last[name] = t; }
    const pan = (Math.random() - .5) * .3;
    switch (name) {
      case 'pick': this.blip(t, 520, .10); this.hiss(t, .02, .05, 'highpass', 4000); break;
      case 'swap': this.hiss(t, .15, .07, 'bandpass', 700, { to: 2400, q: 1.2, at: .04 }); this.bar(this.deg(5), t, .10, .22); this.bar(this.deg(7), t + .075, .10, .25); break;
      case 'no': this.tone(210, t, .13, .22, { to: 150, type: 'triangle' }); this.tone(170, t + .10, .15, .20, { to: 120, type: 'triangle' }); break;
      case 'land': { const v = .035 + Math.min((b || 1) * .006, .03); this.tone(330 + (a || 0) * 34 + Math.random() * 40, t, .05, v * 2.1, { to: 190, pan: ((a || 4) - 4) * .12 }); this.hiss(t, .018, v, 'bandpass', 2600, { q: 1.5 }); break; }
      case 'match': { const st = Math.min((b || 1) - 1, 9), base = 5 + st * 2; for (let i = 0; i < Math.min(a, 6); i++) { this.bar(this.tuned(base + i * 1), t + i * .042, .25 - i * .018, .6, { pan }); } this.blip(t, 300 + st * 40, .16); this.hiss(t, .05, .09, 'bandpass', 1900 + st * 180, { q: .8 }); if (st > 1) this.bell(this.tuned(base + 7), t + .1, .07 + st * .008, .9); break; }
      case 'pop': this.blip(t, 340 + (a || 0) * 45 + Math.random() * 60, .15, { pan }); this.hiss(t, .03, .06, 'highpass', 2500); break;
      case 'make': { const r = a === 5 ? [0, 2, 4, 5, 7, 9] : a === 3 ? [0, 2, 4] : [2, 5]; r.forEach((n, i) => this.bell(this.tuned(7 + n), t + i * .055, .13, 1)); this.tone(mtof(this.deg(0)), t, .3, .16, { to: mtof(this.deg(5)), gl: .18 }); this.hiss(t, .35, .04, 'highpass', 5000, { at: .12, rv: .3 }); break; }
      case 'beam': { this.hiss(t, .36, .20, 'bandpass', 900, { to: 5200, q: 1.1, rv: .2 }); this.tone(mtof(this.tuned(5)), t, .32, .13, { to: mtof(this.tuned(15)), type: 'sawtooth', lp: 1800, lpto: 6000 }); this.tone(130, t, .16, .26, { to: 60 }); [0, 2, 4].forEach((n, i) => this.bar(this.tuned(10 + n), t + .04 + i * .05, .10, .4)); break; }
      case 'blast': { const k = 1 + (a - 1) * .35; this.tone(150 * k, t, .42, .55, { to: 38, gl: .28 }); this.hiss(t, .34, .30, 'lowpass', 2600, { to: 180, rv: .22 }); this.hiss(t + .02, .10, .14, 'bandpass', 3400, { q: .7 }); this.bar(this.tuned(5), t, .14, .6); this.bar(this.tuned(7), t + .02, .12, .6); this.dip(.55); break; }
      case 'gob': { for (let i = 0; i < 9; i++) this.bell(this.tuned(5 + i), t + i * .032, .07, .9); this.tone(180, t, .6, .16, { to: 900, type: 'triangle', at: .1 }); this.hiss(t, .55, .06, 'bandpass', 1500, { to: 7000, at: .3 }); this.dip(.5); break; }
      case 'zap': { const n = this.tuned(8 + (a % 11)); this.bar(n, t, .14, .4, { pan: Math.sin(a) * .5 }); this.tone(mtof(n + 12), t, .08, .04, { type: 'square', lp: 4000 }); break; }
      case 'nova': { this.tone(70, t, .5, .28, { to: 420, type: 'triangle', at: .3 }); this.hiss(t, .5, .16, 'bandpass', 400, { to: 6000, at: .42 }); this.tone(120, t + .45, 1.1, .7, { to: 30, gl: .6 }); this.hiss(t + .45, .9, .34, 'lowpass', 5000, { to: 150, rv: .5 }); [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => this.bell(this.tuned(5 + n), t + .48 + i * .03, .12, 2)); this.dip(.25); break; }
      case 'combo': this.bar(this.tuned(5), t, .2); this.bar(this.tuned(9), t + .05, .2); this.bar(this.tuned(12), t + .1, .2); break;
      case 'ufo': { const o = this.tone(420, t, (a || 500) / 1000 + .05, .10, { to: 980, type: 'triangle', at: .05, rv: .3 }), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 17; g.gain.value = 46; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + (a || 500) / 1000 + .1); break; }
      case 'jam': this.blip(t, 170 + Math.random() * 60, .17, { gl: .09 }); this.hiss(t, .09, .07, 'lowpass', 900, { to: 300 }); break;
      case 'honey': this.tone(260 + Math.random() * 50, t, .16, .13, { to: 150 }); this.blip(t + .06, 210, .07); break;
      case 'frost': this.hiss(t, .07, .20, 'highpass', 3200, { rv: .15 }); this.hiss(t + .02, .05, .15, 'bandpass', 1700, { q: 2 }); this.bell(this.tuned(17 - (a || 0)), t, .06, .4); break;
      case 'choc': this.tone(190, t, .10, .26, { to: 95 }); this.hiss(t, .06, .16, 'lowpass', 1500); this.hiss(t + .03, .03, .08, 'bandpass', 2600); break;
      case 'snap': this.hiss(t, .035, .20, 'bandpass', 2400, { q: 1.6 }); this.tone(520, t, .06, .13, { to: 180, type: 'triangle' }); break;
      case 'bag': for (let i = 0; i < 5; i++) this.hiss(t + i * .022, .035, .08 + Math.random() * .06, 'highpass', 2600 + Math.random() * 2500); if (!a) { this.tone(170, t, .2, .4, { to: 60 }); [0, 2, 4, 6].forEach((n, i) => this.bell(this.tuned(8 + n), t + .05 + i * .05, .10)); } break;
      case 'apple': [0, 2, 4, 7].forEach((n, i) => this.bell(this.tuned(6 + n), t + i * .07, .15, 1.2)); this.tone(220, t, .18, .16, { to: 440 }); break;
      case 'ginger': [0, 3, 2, 5].forEach((n, i) => this.bar(this.tuned(8 + n), t + i * .085, .2, .5)); break;
      case 'gift': this.blip(t, 620 + Math.random() * 200, .10); this.bell(this.tuned(10 + ((Math.random() * 6) | 0)), t, .07, .6); break;
      case 'goal': this.bar(this.tuned(14 + ((a || 0) % 4)), t, .09, .25); break;
      case 'goaldone': [0, 2, 4].forEach((n, i) => this.bell(this.tuned(10 + n), t + i * .08, .16, 1.3)); break;
      case 'belt': this.hiss(t, .24, .06, 'bandpass', 500, { to: 900, q: 2, at: .05 }); this.tone(120, t, .06, .10); this.tone(140, t + .19, .06, .10); break;
      case 'creep': this.tone(120, t, .34, .20, { to: 210, type: 'triangle', at: .08, lp: 700 }); this.blip(t + .2, 150, .12); this.blip(t + .27, 190, .10); break;
      case 'fizz': this.tone(a < 2 ? 1250 : 980, t, .07, .13, { type: 'square', lp: 3000 }); this.hiss(t, .2, .05, 'highpass', 6000); break;
      case 'boom': this.tone(160, t, .9, .8, { to: 28, gl: .5 }); this.hiss(t, .8, .5, 'lowpass', 4000, { to: 120, rv: .4 }); this.dip(.15, 1.4); break;
      case 'pour': for (let i = 0; i < 26; i++) { const q = t + i * .023 + Math.random() * .02; this.tone(600 + Math.random() * 900, q, .035, .028, { to: 350 }); this.hiss(q, .014, .028, 'bandpass', 3000 + Math.random() * 2000, { q: 2 }); } break;
      case 'shuffle': for (let i = 0; i < 18; i++) { const q = t + i * .04 + Math.random() * .02; this.hiss(q, .03, .09, 'bandpass', 1600 + Math.random() * 2600, { q: 3 }); this.tone(500 + Math.random() * 500, q, .04, .04, { to: 260 }); } break;
      case 'hammer': this.tone(190, t, .16, .5, { to: 60 }); this.hiss(t, .09, .3, 'highpass', 2200, { rv: .2 }); this.bell(88, t, .06, .5); break;
      case 'pin': this.hiss(t, .6, .12, 'lowpass', 500, { to: 900, at: .1 }); this.tone(85, t, .6, .22, { to: 110, type: 'triangle', at: .08 }); break;
      case 'say': { const v = Math.min(a, 5); [0, 2, 4, 7].slice(0, 2 + Math.min(v, 2)).forEach((n, i) => this.bell(this.tuned(8 + v + n), t + i * .06, .16, 1.6)); this.pad([this.tuned(5), this.tuned(7), this.tuned(9)], t, .9, .10, this.fx); break; }
      case 'rush': for (let i = 0; i < 14; i++) this.bell(this.tuned(5 + i), t + i * .045, .08, .9); this.hiss(t, .7, .08, 'bandpass', 800, { to: 7000, at: .5 }); this.pad([this.deg(0), this.deg(2), this.deg(4), this.deg(5)], t + .5, 1.4, .13, this.fx); break;
      case 'win': { const s = [0, 2, 3, 5, 7, 10]; s.forEach((n, i) => { this.bar(this.root + [0, 4, 7, 12, 16, 24][i], t + i * .11, .28, .9); this.bell(this.root + 12 + [0, 4, 7, 12, 16, 24][i], t + i * .11, .10, 1.4); }); this.pad([this.root, this.root + 4, this.root + 7, this.root + 14], t + .55, 2.2, .16, this.fx); this.tone(mtof(this.root - 24), t + .55, 1.4, .3); break; }
      case 'star': this.bell(this.root + 12 + [0, 4, 7][a], t, .24, 1.6); this.bar(this.root + 24 + [0, 4, 7][a], t + .05, .2, .9); this.hiss(t, .3, .10, 'highpass', 5000, { rv: .4 }); this.tone(130, t, .16, .32, { to: 60 }); break;
      case 'lose': [7, 4, 2, 0].forEach((n, i) => this.bar(this.root + n - (i === 1 ? 0 : 0), t + i * .2, .22, .9)); this.pad([this.root - 3, this.root, this.root + 4], t + .7, 1.6, .10, this.fx); break;
      case 'coin': this.bell(91 + ((a || 0) % 4), t, .08, .4); this.tone(2100, t, .05, .03, { type: 'square' }); break;
      case 'tap': this.blip(t, 420, .13); this.hiss(t, .02, .06, 'bandpass', 2600); break;
      case 'open': this.hiss(t, .16, .07, 'highpass', 2600, { at: .05 }); this.bar(this.deg(5), t + .03, .12, .4); this.bar(this.deg(7), t + .09, .12, .4); break;
      case 'tick': this.tone(900, t, .02, .04); break;
      case 'bug': { const o = this.tone(150, t, .55, .12, { to: 260, type: 'sawtooth', lp: 1300, at: .06 }), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 34; g.gain.value = 40; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + .6); [0, 2, 5].forEach((n, i) => this.bell(this.tuned(9 + n), t + .1 + i * .07, .12)); break; }
      case 'ready': [0, 4, 7].forEach((n, i) => this.bell(this.tuned(10) + n, t + i * .06, .10)); break;
    }
  }
  dip(to = .5, rel = .5) { if (!this.ac) return; const g = this.duck.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, .02); g.setTargetAtTime(1, t + .12, rel); }
  pad(ms, t, dur, vol, bus) { const ac = this.ac; for (const m of ms) for (const d of [-6, 6]) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = d; f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1500, t + dur * .4); f.frequency.linearRampToValueAtTime(500, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / ms.length * .55, t + dur * .3); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(f).connect(g); g.connect(bus); const s = ac.createGain(); s.gain.value = .35 * (bus === this.mu ? this.music : this.sfx); g.connect(s).connect(this.rev); o.start(t); o.stop(t + dur + .05); } }

  // ---- music: a music box over soft chords, written as it goes ----
  setWorld(i, w) { if (this.world === i && this.set) return; this.set = true; this.world = i; this.root = w.root; this.bpm = w.bpm; this.motif = null; }
  startMusic() { this.want = true; if (!this.ac || this.playing || !this.music) return; this.playing = true; this.step = 0; this.next = this.ac.currentTime + .15; this.timer = setInterval(() => this.sched(), 40); }
  stopMusic() { this.want = false; this.playing = false; clearInterval(this.timer); }
  sched() { if (!this.ac || this.ac.state !== 'running') return; if (this.next < this.ac.currentTime - .5) this.next = this.ac.currentTime + .05; while (this.next < this.ac.currentTime + .16) { this.beat(this.step++, this.next); this.next += 60 / this.bpm / 2 * (this.step % 2 ? 1.10 : .90); } }
  rnd() { this.seed = (Math.imul(this.seed || 7, 1103515245) + 12345) >>> 0; return this.seed / 4294967296; }
  write() { // one two-bar tune, answered by a variation: A A' A B
    this.seed = 1000 + this.world * 77 + ((this.step / 64) | 0) * 13; const mk = () => { let n = 5 + (this.rnd() * 3 | 0); return Array.from({ length: 16 }, (_, i) => { const on = i % 4 === 0 ? .85 : i % 2 === 0 ? .55 : .22; n += Math.round((this.rnd() - .5) * 4.4); n = Math.max(3, Math.min(11, n)); return this.rnd() < on ? n : null; }); }; const A = mk(), B = mk(), A2 = A.map((v, i) => i > 11 && v !== null ? v + 1 : v); this.motif = [A, A2, A, B];
  }
  beat(s, t) {
    const P = PROGS[this.world % PROGS.length], bar = (s / 8) | 0, i = s % 8; this.chord = P[bar % 4]; const [r, iv] = this.chord, base = this.root + r, b = { bus: this.mu };
    if (s % 64 === 0 || !this.motif) this.write(); const sec = 60 / this.bpm;
    if (i === 0) this.pad(iv.map(k => base - (r > 6 ? 12 : 0) + k), t, sec * 4.3, .30, this.mu);
    if (i === 0 || i === 5) this.tone(mtof(base - 24 + (i === 5 ? 7 : 0) + (r > 6 ? -12 : 0) + (base - 24 < 36 ? 12 : 0)), t, sec * (i ? .9 : 1.6), i ? .16 : .26, { ...b, at: .012 });
    const arp = [0, 2, 1, 3, 2, 1, 3, 2][i]; this.bar(base + iv[arp] - (r > 6 ? 12 : 0) + (i % 4 === 3 ? 12 : 0), t, .075, .7, { ...b, rv: .3, pan: i % 2 ? .3 : -.3 });
    const long = (s / 64) | 0; if (long % 3 !== 2 || bar % 8 > 3) { const m = this.motif[((s % 64) / 16) | 0][s % 16]; if (m !== null && m !== undefined) this.bell(this.tuned(m) + 12, t, .085, 1.3, { ...b, rv: .5 }); }
    if (bar % 8 > 1) { if (i % 2) this.hiss(t, .045, .022, 'highpass', 7000, b); if (i === 4) this.hiss(t, .09, .030, 'bandpass', 2100, { ...b, q: .8 }); if (i === 0) this.tone(95, t, .14, .20, { ...b, to: 48 }); }
  }
}
