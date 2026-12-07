import { DANGER_Y, JAR_H, TIERS, World } from "./physics";

/** Height of the pile: lowest top edge among settled bodies. */
function stackTop(w: World): number {
  let top = JAR_H;
  for (const b of w.bodies) top = Math.min(top, b.y - b.r);
  return top;
}

/**
 * Look-ahead player used to calibrate levels: tries a spread of drop positions in a cloned
 * world, simulates a short while, and keeps the one that merges most while staying low and
 * keeping big pieces to one side.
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
    for (let i = 0; i < 100; i++) c.step();
    const top = stackTop(c);
    let s = (c.score - w.score) * 3 + (w.bodies.length + 1 - c.bodies.length) * 6;
    s -= Math.max(0, 260 - top) * 0.6; // stay low
    if (top < DANGER_Y + 30) s -= 400;
    // Big pieces on the left, small on the right: neighbours in size sit next to each other.
    for (const b of c.bodies) s -= (b.x / w.width) * b.tier * 0.8;
    s += rand() * 2;
    if (s > bestScore) {
      bestScore = s;
      best = x;
    }
  }
  return best;
}
