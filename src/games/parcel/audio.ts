"use client";

import { Synth } from "@/lib/synth";

/** Parcel sounds: a wooden "thock" for each patch, lower for bigger patches. */
class ParcelSfx extends Synth {
  place(area: number) {
    const f = 620 - Math.min(area, 14) * 22;
    this.tone(f, 0.09, "triangle", 0.16);
    this.tone(f * 2, 0.12, "sine", 0.06, 0.02);
  }

  soft() {
    this.tone(300, 0.12, "triangle", 0.1);
  }

  erase() {
    this.tone(520, 0.08, "sine", 0.08, 0, 300);
  }
}

export const sfx = new ParcelSfx();
