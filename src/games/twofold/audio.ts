"use client";

import { Synth } from "@/lib/synth";

/** Twofold sounds: each merge rings a note that climbs with the tile's value. */
class TwofoldSfx extends Synth {
  private static SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];

  pick() {
    this.tone(520, 0.05, "sine", 0.07);
  }

  merge(power: number) {
    const semi = TwofoldSfx.SCALE[Math.min(TwofoldSfx.SCALE.length - 1, Math.max(0, power - 1))];
    const f = 392 * 2 ** (semi / 12);
    this.tone(f, 0.16, "sine", 0.16);
    this.tone(f * 1.5, 0.22, "triangle", 0.05, 0.04);
    this.tone(f * 0.5, 0.08, "sine", 0.08, 0, f * 0.75);
  }

  stuck() {
    this.tone(330, 0.18, "triangle", 0.1);
    this.tone(247, 0.3, "triangle", 0.1, 0.14);
  }
}

export const sfx = new TwofoldSfx();
