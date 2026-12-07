"use client";

import { Synth } from "@/lib/synth";

// A soft major-pentatonic ladder: small bodies ring high, big ones low and warm.
const LADDER = [1318.5, 1174.7, 987.8, 880, 784, 659.3, 587.3, 493.9, 440, 392, 329.6, 293.7];

/** Stardrop sounds: bubbly pops, a soft drop tick, and an optional quiet ambient pad. */
class StardropSfx extends Synth {
  private pad: { stop: () => void } | null = null;

  drop() {
    this.tone(520, 0.07, "sine", 0.05, 0, 380);
  }

  merge(tier: number, combo: number) {
    const f = LADDER[Math.min(LADDER.length - 1, tier)];
    this.tone(f * 1.5, 0.06, "sine", 0.06, 0, f);
    this.tone(f, 0.38, "sine", 0.14, 0.02);
    this.tone(f * 2, 0.22, "triangle", 0.03, 0.03);
    if (combo > 1) this.tone(f * 1.5, 0.3, "sine", 0.06, 0.09);
  }

  goal() {
    [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => this.tone(f, 0.5, "sine", 0.1, i * 0.11));
  }

  lose() {
    [392, 329.6, 261.6].forEach((f, i) => this.tone(f, 0.5, "triangle", 0.09, i * 0.16));
  }

  warn() {
    this.tone(220, 0.2, "sine", 0.05);
  }

  /** Very quiet evolving drone (two detuned voices through a slow filter). */
  startPad(ctx = this.context()) {
    if (!ctx || this.pad || this.muted) return;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 3);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain).connect(filter.frequency);
    const voices = [130.81, 196, 261.63, 329.63].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? "triangle" : "sine";
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 4;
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

export const sfx = new StardropSfx();
