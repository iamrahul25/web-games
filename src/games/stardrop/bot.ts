import { DANGER_Y, JAR_H, TIERS, World } from "./physics";

/** Height of the pile: lowest top edge among bodies. */
function stackTop(w: World): number {
  let top = JAR_H;
  for (const b of w.bodies) top = Math.min(top, b.y - b.r);
  return top;
}

/**
 * How good a position is, the way strong drop-and-merge players think: few pieces, a low pile,
 * big pieces gathered in one corner and falling off in size across the jar, small pieces never
 * buried under bigger ones, and neighbours that are the same size or one step apart.
 */
function evaluate(c: World): number {
  const bs = c.bodies;
  const top = stackTop(c);
  let s = -bs.length * 3;
  s -= Math.max(0, DANGER_Y + 230 - top) * 1.1;
  if (top < DANGER_Y + 45) s -= 1500;
  for (const b of bs) s -= (b.x / c.width) * b.tier * b.tier * 0.35;
  for (let i = 0; i < bs.length; i++) {
    const a = bs[i];
    for (let j = 0; j < bs.length; j++) {
      if (i === j) continue;
      const b = bs[j];
      const dx = Math.abs(a.x - b.x);
      // a sits above b and covers it while being bigger: b is buried
      if (a.y < b.y && dx < (a.r + b.r) * 0.7 && a.tier > b.tier) s -= (a.tier - b.tier) * 4;
      if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 6) {
        const d = Math.abs(a.tier - b.tier);
        if (d === 0) s += 6;
        else if (d === 1) s += 2;
      }
    }
  }
  return s;
}

/**
 * Look-ahead player used to calibrate levels: tries a spread of drop positions in a cloned
 * world, simulates until things settle, and keeps the best-looking result.
 */
export function chooseDrop(w: World, tier: number, next: number, rand: () => number): number {
  const r = TIERS[tier].r;
  const xs = new Set<number>();
  for (let i = 0; i <= 12; i++) xs.add(Math.round(r + ((w.width - 2 * r) * i) / 12));
  for (const b of w.bodies) if (b.tier === tier || b.tier === next) xs.add(Math.round(Math.min(w.width - r, Math.max(r, b.x))));
  let best = w.width / 2;
  let bestScore = -Infinity;
  for (const x of xs) {
    const c = w.clone();
    c.drop(x, tier);
    for (let i = 0; i < 130; i++) c.step();
    let s = evaluate(c) + (c.score - w.score) * 1.5 + (w.bodies.length + 1 - c.bodies.length) * 10;
    // Where would the next piece go? A small bonus if it has a same-size partner on the surface.
    if (c.bodies.some((b) => b.tier === next && b.y - b.r < stackTop(c) + TIERS[next].r * 3)) s += 4;
    s += rand() * 1.5;
    if (s > bestScore) {
      bestScore = s;
      best = x;
    }
  }
  return best;
}

/** The hammer the bot reaches for when the pile gets close to the line: the highest piece, or none. */
export function hammerTarget(w: World): number | null {
  if (stackTop(w) > DANGER_Y + 70) return null;
  let best: number | null = null;
  let top = Infinity;
  for (const b of w.bodies) {
    if (b.y - b.r < top) {
      top = b.y - b.r;
      best = b.id;
    }
  }
  return best;
}
