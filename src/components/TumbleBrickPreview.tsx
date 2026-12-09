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
    const goal = x === 3 && y === 1;
    const portal = x === -2 && y === -1;
    TILES.push([x, y, lava ? "#ff7a1a" : goal ? "#2b2147" : portal ? "#b78cff" : (x + y) % 3 === 0 ? "#ffc98d" : "#fffaf0", lava ? "#7d1a0c" : "#d8c3a0"]);
  }

const DUR = "5s";
const f = (n: number) => n.toFixed(3);
// A box with footprint [x0, x1] x [y0, y1] in grid units and height h px, as three visible faces.
function boxFaces(x0: number, y0: number, x1: number, y1: number, h: number) {
  const P = (gx: number, gy: number, up = 0) => {
    const [px, py] = iso(gx, gy);
    return `${px},${py - up}`;
  };
  // Grid corners: tiles are centred on whole numbers.
  const A = [x0 - 0.5, y0 - 0.5], B = [x1 + 0.5, y0 - 0.5], Cn = [x1 + 0.5, y1 + 0.5], D = [x0 - 0.5, y1 + 0.5];
  return {
    left: [P(D[0], D[1]), P(Cn[0], Cn[1]), P(Cn[0], Cn[1], h), P(D[0], D[1], h)].join(" "),
    right: [P(Cn[0], Cn[1]), P(B[0], B[1]), P(B[0], B[1], h), P(Cn[0], Cn[1], h)].join(" "),
    top: [P(A[0], A[1], h), P(B[0], B[1], h), P(Cn[0], Cn[1], h), P(D[0], D[1], h)].join(" "),
  };
}
const TALL = 50, FLAT = 25;
// The route: standing on (0,1) → roll right, lying on (1,1)-(2,1) → roll right, standing on the hole (3,1).
const POSES: { box: [number, number, number, number, number]; from: number; to: number }[] = [
  { box: [0, 1, 0, 1, TALL], from: 0, to: 0.25 },
  { box: [1, 1, 2, 1, FLAT], from: 0.25, to: 0.5 },
  { box: [3, 1, 3, 1, TALL], from: 0.5, to: 0.95 },
];

/** Card scene for Tumble Brick: the brick rolls over (standing, lying, standing) and drops upright into the glowing hole. */
export default function TumbleBrickPreview() {
  const [gx, gy] = iso(3, 1);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tbp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6c7" />
          <stop offset="1" stopColor="#f4a985" />
        </linearGradient>
        <clipPath id="tbp-hole">
          <rect x="0" y="0" width="260" height={gy + H} />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#tbp-sky)" />
      {TILES.sort((a, b) => a[0] + a[1] - (b[0] + b[1])).map(([x, y, top, side]) => (
        <Tile key={`${x}-${y}`} x={x} y={y} top={top} side={side} />
      ))}
      {/* The hole glows. */}
      <polygon points={`${gx},${gy - H} ${gx + W},${gy} ${gx},${gy + H} ${gx - W},${gy}`} fill="#ffd166" opacity=".35">
        <animate attributeName="opacity" values=".2;.6;.2" dur="1.2s" repeatCount="indefinite" />
      </polygon>
      {POSES.map(({ box: [x0, y0, x1, y1, h], from, to }, i) => {
        const b = boxFaces(x0, y0, x1, y1, h);
        const last = i === POSES.length - 1;
        return (
          <g key={i} opacity={i === 0 ? 1 : 0} clipPath={last ? "url(#tbp-hole)" : undefined}>
            <animate
              attributeName="opacity"
              values={i === 0 ? "1;1;0;0;1" : "0;0;1;1;0;0"}
              keyTimes={i === 0 ? `0;${f(to)};${f(to + 0.01)};0.97;1` : `0;${f(from)};${f(from + 0.01)};${f(to)};${f(to + 0.01)};1`}
              dur={DUR}
              repeatCount="indefinite"
            />
            <g>
              {/* A little hop as it lands, and on the hole it sinks out of sight. */}
              <animateTransform
                attributeName="transform"
                type="translate"
                values={last ? `0 -6;0 -6;0 0;0 0;0 ${TALL + 14};0 ${TALL + 14}` : `0 -6;0 -6;0 0;0 0`}
                keyTimes={last ? `0;${f(from)};${f(from + 0.04)};${f(from + 0.12)};${f(from + 0.3)};1` : `0;${f(from)};${f(from + 0.04)};1`}
                dur={DUR}
                repeatCount="indefinite"
              />
              <polygon points={b.left} fill="#2a52c4" />
              <polygon points={b.right} fill="#1d3c97" />
              <polygon points={b.top} fill="#5e86f0" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
