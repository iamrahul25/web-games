// The shots. level + moves: the level after its first moves (from the game's own list). strokes: what the finger digs, in the
// box's 400 x 640 units, at / dur in seconds of game. from: where the camera starts. out: seconds in the film.
const seq = (s) => s.split(" ").map((p) => p.split(",").map(Number));
export const SHOTS = {
  // the mistake: straight down the obvious way, into an old tunnel
  hook: { level: 245, moves: 13, strokes: [{ at: .02, dur: .95, seed: 4, pts: seq("91,80 112,100 140,122 168,158 196,196 226,236 238,262") }], from: .12, out: 3.5, speed: [[0, .88], [1.05, .88], [1.35, .3], [2.35, .3], [2.55, .9]] },
  first: { level: 1, moves: 0, strokes: [{ at: 0, dur: 2.0, seed: 3, wander: 7, pts: seq("63,172 70,205 102,262 138,330 162,392 182,440 190,500 196,548") }], from: .1, out: 5, speed: [[0, .78], [2.4, .78], [2.8, .55], [5, .6]] },
  key: { level: 24, moves: 2, strokes: [{ at: 0, dur: .5, seed: 13, wander: 2, pts: seq("307,548 302,500 299,470") }, { at: .6, dur: 1.0, seed: 14, wander: 3, pts: seq("280,180 256,206 216,228 206,262 206,290 250,340 287,405 300,440") }], from: .7, out: 2, speed: [[0, 1]] },
  twin: { level: 75, moves: 2, strokes: [{ at: 0, dur: .7, seed: 7, wander: 3, pts: seq("333,548 316,518 280,455 225,347 200,329") }, { at: .85, dur: .75, seed: 9, pts: seq("272,130 262,165 256,195 250,235 226,285 203,327") }], from: .95, out: 2.5, speed: [[0, .95]] },
  fan: { level: 83, moves: 7, strokes: [{ at: .05, dur: .6, seed: 15, wander: 2, pts: seq("316,222 298,250 263,268 240,286 232,304 227,325") }], from: .1, out: 3, speed: [[0, .85]] },
  tnt: { level: 102, moves: 2, strokes: [{ at: .05, dur: .4, seed: 5, wander: 2, pts: seq("300,548 301,512 299,486") }, { at: .6, dur: .55, seed: 6, pts: seq("234,312 242,336 262,372 284,410 300,436") }], from: .5, out: 3, speed: [[0, 1], [1.15, 1], [1.35, .4], [1.75, .6], [2.0, .9]] },
  boulder: { level: 194, moves: 6, strokes: [{ at: .05, dur: .55, seed: 12, wander: 3, pts: seq("251,300 257,325 254,365 247,412 250,450 250,480 254,548") }, { at: .82, dur: .6, seed: 22, wander: 2, pts: seq("196,92 200,112 210,132 239,189 244,212 246,245 252,285") }], from: .1, out: 1.5, speed: [[0, 1.1], [.4, 1.1], [.5, .7], [.7, 1.2]] },
  portal: { level: 206, moves: 9, strokes: [{ at: .05, dur: 1.25, seed: 10, wander: 3, pts: seq("70,190 63,212 44,248 38,276 50,302 80,327") }], from: .15, out: 3.5, speed: [[0, .75]] },
  // the same box again, thought through: from the jar upward first, the pocket last
  final: { level: 245, moves: 13, strokes: [{ at: .1, dur: 1.0, seed: 11, pts: seq("361,548 346,505 340,460 324,415 316,375 316,330 306,296 288,264") }, { at: 1.3, dur: 1.25, seed: 8, wander: 2, pts: seq("290,268 266,238 236,206 208,187 176,164 149,121 120,100 93,84") }], from: .32, out: 5, speed: [[0, 1.3], [1.5, 1.3], [1.9, 1.15]] },
};
/** The film: [shot, start, end] in seconds. Every cut is on a beat (120 a minute) and just before its spoken line. */
export const CUT = [["hook", 0, 3.5], ["rewind", 3.5, 5], ["first", 5, 10], ["key", 10, 12], ["twin", 12, 14.5], ["fan", 14.5, 17.5], ["tnt", 17.5, 20.5], ["boulder", 20.5, 22], ["portal", 22, 25.5], ["wall", 25.5, 29.5], ["final", 29.5, 34.5], ["end", 34.5, 42]];
export const LENGTH = 42;
