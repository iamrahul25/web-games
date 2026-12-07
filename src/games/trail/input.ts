import { canExtend, type MoveResult, type Puzzle } from "./engine";

export type DragEvent =
  | { type: "step"; cell: number; checkpoint: number }
  | { type: "retract" }
  | { type: "reject"; cell: number; reason: Exclude<MoveResult, { ok: true }>["reason"] };

/**
 * Moves the path's head toward `target` one cell at a time (so fast swipes don't skip cells).
 * Moving onto a cell already in the path pulls the path back to it.
 */
export function dragTo(p: Puzzle, adj: number[][], numAt: Int16Array, path: number[], target: number) {
  let cur = path;
  const events: DragEvent[] = [];
  for (let guard = 0; guard < p.w * p.h; guard++) {
    const head = cur[cur.length - 1];
    if (head === undefined || head === target) break;
    const at = cur.indexOf(target);
    if (at >= 0) {
      cur = cur.slice(0, at + 1);
      events.push({ type: "retract" });
      break;
    }
    const hr = Math.floor(head / p.w);
    const hc = head % p.w;
    const dr = Math.floor(target / p.w) - hr;
    const dc = (target % p.w) - hc;
    const vert = dr !== 0 ? head + Math.sign(dr) * p.w : -1;
    const horiz = dc !== 0 ? head + Math.sign(dc) : -1;
    const tries = (Math.abs(dr) >= Math.abs(dc) ? [vert, horiz] : [horiz, vert]).filter((c) => c >= 0);

    let moved = false;
    let reject: DragEvent | null = null;
    for (const nb of tries) {
      if (cur.length >= 2 && nb === cur[cur.length - 2]) {
        cur = cur.slice(0, -1);
        events.push({ type: "retract" });
        moved = true;
        break;
      }
      const r = canExtend(p, adj, numAt, cur, nb);
      if (r.ok) {
        cur = [...cur, nb];
        events.push({ type: "step", cell: nb, checkpoint: numAt[nb] });
        moved = true;
        break;
      }
      reject ??= { type: "reject", cell: nb, reason: r.reason };
    }
    if (!moved) {
      if (reject) events.push(reject);
      break;
    }
  }
  return { path: cur, events };
}
