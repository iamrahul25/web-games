// Holds the game to a frame rate. The schedule moves on by exact steps, so 45 on a 60 Hz screen shows three frames out of four, not every second one.
export class Pacer {
  constructor() { this.next = 0; }
  due(now, cap) { // cap 0: every frame the screen offers
    if (!cap) return true; const gap = 1000 / cap; if (now < this.next - 1.5) return false;
    this.next = Math.abs(now - this.next) > gap ? now + gap : this.next + gap; return true;
  }
}
