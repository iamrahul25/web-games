"use client";

import { Synth } from "@/lib/synth";

/** Wordwind sounds: soft ticks while tracing, a chord when a word lands. */
class WordwindSfx extends Synth {
  private last = 0;

  step(i: number) {
    const now = performance.now();
    if (now - this.last < 30) return;
    this.last = now;
    this.tone(440 * 2 ** (Math.min(i, 12) / 12), 0.06, "sine", 0.08);
  }

  word() {
    [659.25, 830.61, 987.77].forEach((f, i) => this.tone(f, 0.26, "sine", 0.12, i * 0.06));
  }

  wrong() {
    this.tone(220, 0.12, "triangle", 0.1);
    this.tone(185, 0.2, "triangle", 0.1, 0.1);
  }
}

export const sfx = new WordwindSfx();
