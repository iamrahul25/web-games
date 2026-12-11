"use client";

import { Synth } from "@/lib/synth";

// Small veggies pop high and bright, big ones low and round (a major-pentatonic ladder).
const LADDER = [
  1568, 1397, 1319, 1175, 1047, 988, 880, 784, 698, 659, 587, 523, 494, 440, 392, 349, 330, 294, 262, 220,
];

/** Veggie Drop sounds: bubbly bloops, a soft wooden plop, juicy sparkles and a gentle garden pad. */
class VeggieSfx extends Synth {
  private pad: { stop: () => void } | null = null;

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

  /** Very quiet, warm major-seventh pad through a slowly breathing filter. */
  startPad(ctx = this.context()) {
    if (!ctx || this.pad || this.muted) return;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 3);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 350;
    lfo.connect(lfoGain).connect(filter.frequency);
    const voices = [174.61, 261.63, 329.63, 392, 493.88].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? "triangle" : "sine";
      o.frequency.value = f;
      o.detune.value = (i - 2) * 3;
      o.connect(filter);
      o.start();
      return o;
    });
    filter.connect(out).connect(this.output()!);
    lfo.start();
    this.pad = {
      stop: () => {
        const t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(out.gain.value, t);
        out.gain.linearRampToValueAtTime(0, t + 0.8);
        setTimeout(() => {
          voices.forEach((v) => v.stop());
          lfo.stop();
          out.disconnect();
        }, 900);
      },
    };
  }

  stopPad() {
    this.pad?.stop();
    this.pad = null;
  }
}

export const sfx = new VeggieSfx();
