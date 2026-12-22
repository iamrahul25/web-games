import { GameMap, Mat, Box } from '../sim/map';

/** One flat patch of the map. Shared by the light baker and the renderer so both agree on the layout. */
export interface Quad { o: number[]; u: number[]; v: number[]; n: number[]; ul: number; vl: number; mat: Mat; tint: number; cap: number; ax: number; ay: number; aw: number; ah: number; outer: boolean; round?: [number[], number[]] }
export const LM = 1024;

export function buildQuads(map: GameMap): Quad[] {
  const quads: Quad[] = [], solids = map.boxes.filter((b) => b.solid && b.tint !== -1);
  const buried = (x: number, y: number, z: number, self: Box) => solids.some((b) => b !== self && x > b.x0 - 0.001 && x < b.x1 + 0.001 && y > b.y0 - 0.001 && y < b.y1 + 0.001 && z > b.z0 - 0.001 && z < b.z1 + 0.001);
  const add = (o: number[], u: number[], v: number[], n: number[], mat: Mat, tint: number, self: Box | null, outer = false) => {
    const ul = Math.hypot(...u), vl = Math.hypot(...v);
    if (ul < 1e-4 || vl < 1e-4) return;
    if (self) {
      let vis = false; const nu = Math.min(40, Math.max(3, Math.ceil(ul / 0.7))), nv = Math.min(16, Math.max(3, Math.ceil(vl / 0.7)));
      for (let i = 0; i < nu && !vis; i++) for (let j = 0; j < nv && !vis; j++) { const a = (i + 0.5) / nu, b = (j + 0.5) / nv; if (!buried(o[0] + u[0] * a + v[0] * b + n[0] * 0.01, o[1] + u[1] * a + v[1] * b + n[1] * 0.01, o[2] + u[2] * a + v[2] * b + n[2] * 0.01, self)) vis = true; }
      if (!vis) return;
    }
    quads.push({ o, u, v, n, ul, vl, mat, tint, cap: 0, ax: 0, ay: 0, aw: 0, ah: 0, outer });
  };
  for (const b of map.boxes) {
    if (b.tint === -1) continue;
    const X = b.x1 - b.x0, Y = b.y1 - b.y0, Z = b.z1 - b.z0, s = b, edge = 0.02;
    const outer = !b.solid && b.y1 > 9 && (b.x1 < 0 || b.z1 < 0 || b.x0 > map.w || b.z0 > map.d);
    const f = (o: number[], u: number[], v: number[], n: number[]) => add(o, u, v, n, b.mat, b.tint, s, outer);
    if (b.y1 < 4.8 || !b.solid) f([b.x0, b.y1, b.z1], [X, 0, 0], [0, 0, -Z], [0, 1, 0]);
    if (b.y0 > 0.02) f([b.x0, b.y0, b.z0], [X, 0, 0], [0, 0, Z], [0, -1, 0]);
    if (Y < 0.015) continue;
    const y0 = Math.max(0, b.y0), h = b.y1 - y0; if (h <= 0) continue;
    if (b.x1 < map.w - edge || outer) f([b.x1, y0, b.z1], [0, 0, -Z], [0, h, 0], [1, 0, 0]);
    if (b.x0 > edge || outer) f([b.x0, y0, b.z0], [0, 0, Z], [0, h, 0], [-1, 0, 0]);
    if (b.z1 < map.d - edge || outer) f([b.x0, y0, b.z1], [X, 0, 0], [0, h, 0], [0, 0, 1]);
    if (b.z0 > edge || outer) f([b.x1, y0, b.z0], [-X, 0, 0], [0, h, 0], [0, 0, -1]);
  }
  for (const c of map.cyls) {
    const N = c.r > 0.2 ? 14 : c.r > 0.04 ? 6 : 4;
    const pt = (a: number, t: number): number[] => { const p = Math.cos(a) * c.r, q = Math.sin(a) * c.r; return c.axis === 'y' ? [c.x + p, c.y + t, c.z - q] : c.axis === 'x' ? [c.x + t, c.y + q, c.z + p] : [c.x + p, c.y + q, c.z + t]; };
    const nr = (a: number): number[] => { const p = Math.cos(a), q = Math.sin(a); return c.axis === 'y' ? [p, 0, -q] : c.axis === 'x' ? [0, q, p] : [p, q, 0]; };
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2, o = pt(a, 0), e = pt(b, 0), t = pt(a, c.h);
      add(o, e.map((v, k) => v - o[k]), t.map((v, k) => v - o[k]), nr((a + b) / 2), c.mat, c.tint, null);
      quads[quads.length - 1].round = [nr(a), nr(b)];
    }
    if (c.axis === 'y' && c.r > 0.2) { add([c.x - c.r, c.y + c.h, c.z + c.r], [c.r * 2, 0, 0], [0, 0, -c.r * 2], [0, 1, 0], c.mat, c.tint, null); quads[quads.length - 1].cap = N; }
  }
  pack(quads);
  return quads;
}

function pack(quads: Quad[]) {
  for (let den = 9; ; den *= 0.94) {
    for (const q of quads) {
      const d = q.outer ? 0.12 : q.mat === 'glass' || q.mat === 'glow' ? 0.01 : den;
      q.aw = Math.min(LM, Math.max(2, Math.ceil(q.ul * d) + 1)); q.ah = Math.min(LM, Math.max(2, Math.ceil(q.vl * d) + 1));
    }
    const sorted = [...quads].sort((a, b) => b.ah - a.ah || b.aw - a.aw); let x = 0, y = 0, row = 0;
    for (const q of sorted) { if (x + q.aw > LM) { x = 0; y += row; row = 0; } if (!row) row = q.ah; q.ax = x; q.ay = y; x += q.aw; }
    if (y + row <= LM) return;
  }
}
