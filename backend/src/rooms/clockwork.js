// The clock for matches that run in real time: calls `beat(room)` for every room in it at a steady pace. One timer for
// all of them. If the server was busy, a room catches up a few beats; after a longer stop it goes on from now.
const CATCH_UP = 5;

export class Clockwork {
  constructor(beat, now = Date.now) {
    Object.assign(this, { beat, now });
    this.rooms = new Map(); // room → { every, due }
    this.timer = null;
  }
  get size() { return this.rooms.size; }
  add(room, every) {
    if (this.rooms.has(room)) return;
    this.rooms.set(room, { every, due: this.now() + every });
    this.timer ??= setInterval(() => this.run(), 12);
  }
  remove(room) {
    this.rooms.delete(room);
    if (this.rooms.size || !this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
  }
  run() {
    for (const [room, at] of [...this.rooms]) {
      for (let n = 0; this.rooms.has(room) && this.now() >= at.due; n++) {
        if (n === CATCH_UP) { at.due = this.now() + at.every; break; }
        at.due += at.every;
        try { this.beat(room); } catch (error) { console.error("A live match failed:", error); this.remove(room); this.failed?.(room); }
      }
    }
  }
  stop() { for (const room of [...this.rooms.keys()]) this.remove(room); }
}
