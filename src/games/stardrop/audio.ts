"use client";

import { Synth } from "@/lib/synth";

// Small veggies pop high and bright, big ones low and round (a major-pentatonic ladder).
const LADDER = [
  1568, 1397, 1319, 1175, 1047, 988, 880, 784, 698, 659, 587, 523, 494, 440, 392, 349, 330, 294, 262, 220,
];

/** Veggie Drop sounds: bubbly bloops, a soft wooden plop, juicy sparkles and a light music-box tune. */
class VeggieSfx extends Synth {
  /** Short burst of filtered noise: the "squish" of a juicy merge or a landing. */
  private squish(vol: number, freq: number, dur = 0.09, delay = 0) {
    const ctx = this.context();
    const out = this.output();
    if (!ctx || !out || this.muted) return;
    const t = ctx.currentTime + delay;
    const len = Math.ceil(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(freq, t);
    bp.frequency.exponentialRampToValueAtTime(freq * 0.5, t + dur);
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(bp).connect(g).connect(out);
    src.start(t);
  }

  drop() {
    // a soft "plip" as the veggie is let go
    this.tone(900, 0.07, "sine", 0.06, 0, 520);
    this.squish(0.08, 1800, 0.05);
  }

  merge(tier: number, combo: number) {
    const f = LADDER[Math.min(LADDER.length - 1, tier)];
    // the bloop: a quick upward bubble, then a round tone, plus a juicy squish
    this.tone(f * 0.6, 0.09, "sine", 0.12, 0, f * 1.35);
    this.tone(f, 0.3, "triangle", 0.07, 0.05);
    this.tone(f * 2, 0.16, "sine", 0.03, 0.06);
    this.squish(0.16 + Math.min(0.14, tier * 0.01), 900 + 2400 / (1 + tier * 0.3), 0.1);
    if (combo > 1) [1.25, 1.5].forEach((m, i) => this.tone(f * m * 2, 0.18, "sine", 0.04, 0.1 + i * 0.06));
    if (tier >= 12) [1, 1.25, 1.5, 2].forEach((m, i) => this.tone(1047 * m, 0.25, "sine", 0.035, 0.16 + i * 0.07));
  }

  goal() {
    [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.4, "triangle", 0.09, i * 0.1));
    [1, 1.5].forEach((m, i) => this.tone(2093 * m, 0.5, "sine", 0.03, 0.42 + i * 0.08));
  }

  lose() {
    [392, 349, 294, 262].forEach((f, i) => this.tone(f, 0.32, "triangle", 0.08, i * 0.13, f * 0.94));
  }

  warn() {
    this.tone(330, 0.12, "triangle", 0.06);
    this.tone(330, 0.12, "triangle", 0.06, 0.16);
  }

  /**
   * Background music: a light, sparse music-box tune. Soft plucked notes wander over a C-major
   * pentatonic scale on a slow four-chord loop, with plenty of rests and a gentle bass note per
   * half bar. No sustained drone, so it stays in the background.
   */
  private music: { timer: ReturnType<typeof setInterval>; bus: GainNode } | null = null;

  private pluck(bus: GainNode, freq: number, t: number, vol: number, decay: number) {
    const ctx = bus.context as AudioContext;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(bus);
    // a sine body plus a faint bell partial: a soft kalimba / music-box tone
    [
      [1, "sine", 1],
      [4.01, "sine", 0.12],
    ].forEach(([m, type, v]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = type as OscillatorType;
      o.frequency.value = freq * (m as number);
      og.gain.value = v as number;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + decay + 0.05);
    });
  }

  startMusic() {
    const ctx = this.context();
    const out = this.output();
    if (!ctx || !out || this.music || this.muted) return;
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3200;
    bus.connect(lp).connect(out);

    // C5 D5 E5 G5 A5 C6 D6 E6
    const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    // C, Am, F, G (bass roots, octave 3) and the scale steps that sit nicely on each chord
    const CHORDS = [
      { bass: 130.81, tones: [0, 2, 3, 5, 7] },
      { bass: 110, tones: [0, 2, 4, 5, 7] },
      { bass: 87.31, tones: [0, 4, 5, 1, 6] },
      { bass: 98, tones: [1, 3, 6, 4, 2] },
    ];
    const EIGHTH = 0.34;
    let step = 0;
    let idx = 2;
    let next = ctx.currentTime + 0.2;

    const schedule = () => {
      if (this.muted) return;
      const now = ctx.currentTime;
      if (next < now) next = now + 0.05; // tab was in the background: skip ahead, don't burst
      while (next < now + 0.4) {
        const bar = Math.floor(step / 8) % CHORDS.length;
        const beat = step % 8;
        const chord = CHORDS[bar];
        if (beat === 0 || beat === 4) this.pluck(bus, chord.bass, next, beat === 0 ? 0.05 : 0.03, 1.6);
        // melody: sparse, mostly on strong beats, moving by small steps over chord tones
        const p = beat % 2 === 0 ? 0.62 : 0.22;
        if (Math.random() < p) {
          idx = Math.max(0, Math.min(SCALE.length - 1, idx + Math.round((Math.random() - 0.5) * 3)));
          const pick = chord.tones.reduce((a, b) => (Math.abs(b - idx) < Math.abs(a - idx) ? b : a));
          idx = pick;
          this.pluck(bus, SCALE[pick], next, 0.035, 0.9);
        }
        step++;
        next += EIGHTH;
      }
    };
    schedule();
    this.music = { timer: setInterval(schedule, 120), bus };
  }

  stopMusic() {
    const m = this.music;
    if (!m) return;
    this.music = null;
    clearInterval(m.timer);
    const ctx = m.bus.context;
    const t = ctx.currentTime;
    m.bus.gain.cancelScheduledValues(t);
    m.bus.gain.setValueAtTime(m.bus.gain.value, t);
    m.bus.gain.linearRampToValueAtTime(0, t + 0.6);
    setTimeout(() => m.bus.disconnect(), 2000);
  }
}

export const sfx = new VeggieSfx();
