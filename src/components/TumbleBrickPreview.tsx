/** Card scene for Tumble Brick: isometric floating tiles, lava, a portal and a blue brick tipping over. */
const W = 22, H = 12.5;
const iso = (x: number, y: number) => [130 + (x - y) * W, 70 + (x + y) * H] as const;

function Tile({ x, y, top, side }: { x: number; y: number; top: string; side: string }) {
  const [cx, cy] = iso(x, y);
  const t = `${cx},${cy - H} ${cx + W},${cy} ${cx},${cy + H} ${cx - W},${cy}`;
  return (
    <g>
      <polygon points={`${cx - W},${cy} ${cx},${cy + H} ${cx},${cy + H + 7} ${cx - W},${cy + 7}`} fill={side} />
      <polygon points={`${cx + W},${cy} ${cx},${cy + H} ${cx},${cy + H + 7} ${cx + W},${cy + 7}`} fill={side} opacity="0.8" />
      <polygon points={t} fill={top} stroke="#dcc8a6" strokeWidth="0.8" />
    </g>
  );
}

const TILES: [number, number, string, string][] = [];
for (let y = -1; y <= 3; y++)
  for (let x = -2; x <= 3; x++) {
    if ((x === 3 && y < 1) || (x === -2 && y > 1) || (x === 1 && y === 3)) continue;
    const lava = (x === 2 && y === 2) || (x === -1 && y === 3);
    const goal = x === 3 && y === 2;
    const portal = x === -2 && y === -1;
    TILES.push([x, y, lava ? "#ff7a1a" : goal ? "#2b2147" : portal ? "#b78cff" : (x + y) % 3 === 0 ? "#ffc98d" : "#fffaf0", lava ? "#7d1a0c" : "#d8c3a0"]);
  }

export default function TumbleBrickPreview() {
  const [bx, by] = iso(0, 1);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tbp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6c7" />
          <stop offset="1" stopColor="#f4a985" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#tbp-sky)" />
      {TILES.sort((a, b) => a[0] + a[1] - (b[0] + b[1])).map(([x, y, top, side]) => (
        <Tile key={`${x}-${y}`} x={x} y={y} top={top} side={side} />
      ))}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="1.6s" repeatCount="indefinite" />
        <polygon points={`${bx - W},${by - 50} ${bx},${by - 50 + H} ${bx},${by + H} ${bx - W},${by}`} fill="#2a52c4" />
        <polygon points={`${bx + W},${by - 50} ${bx},${by - 50 + H} ${bx},${by + H} ${bx + W},${by}`} fill="#1d3c97" />
        <polygon points={`${bx},${by - 50 - H} ${bx + W},${by - 50} ${bx},${by - 50 + H} ${bx - W},${by - 50}`} fill="#5e86f0" />
        <path d={`M${bx - W} ${by - 25} L${bx} ${by - 25 + H} L${bx + W} ${by - 25}`} stroke="#1d3c97" strokeWidth="2" fill="none" />
      </g>
    </svg>
  );
}
