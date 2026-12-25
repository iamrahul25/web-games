/** Card scene for Loopjaw: a pink pixel snake goes round the board at night and eats what lies in its way. */
const DUR = 6;
const loop = { dur: `${DUR}s`, repeatCount: "indefinite" } as const;
const T = 26; // one cell
const X = (x: number) => 13 + x * T, Y = (y: number) => 13 + y * T;

// The round, 30 cells long: the snake covers 11 of them.
const WAY = "M" + [[1, 4], [1, 1], [4, 1], [4, 4], [6, 4], [6, 1], [8, 1], [8, 6], [1, 6]].map(([x, y]) => `${X(x)} ${Y(y)}`).join("L") + "Z";
const ROUND = 30 * T;
// Food as cell and distance along the way. It comes back once the tail has passed.
const FOOD: [number, number, number][] = [[3, 1, 5], [6, 3, 12], [8, 4, 19], [4, 6, 25]];
const STONES = [[2, 3], [5, 2], [9, 3], [6, 5], [2, 5], [0, 2]];

function Food({ x, y, d }: { x: number; y: number; d: number }) {
  const eaten = d / 30, back = ((d + 13) / 30) % 1, first = back < eaten;
  const [a, b] = first ? [back, eaten] : [eaten, back], on = first ? "0;1;0;0" : "1;0;1;1";
  return (
    <g transform={`translate(${X(x)} ${Y(y)})`}>
      <g opacity={first ? 0 : 1}>
        <animate attributeName="opacity" values={on} keyTimes={`0;${a.toFixed(3)};${b.toFixed(3)};1`} calcMode="discrete" {...loop} />
        <path d="M-11 -6v-5h5M6 -11h5v5M11 6v5h-5M-6 11h-5v-5" fill="none" stroke="#eadbb8" strokeWidth="2" opacity="0.7" />
        <path d="M-1.5 6h3v5h-3z" fill="#d8b27a" />
        <path d="M-4 -9h8v5h-8z" fill="#f7a3ba" /><path d="M-4 -4h8v5h-8z" fill="#fff4e0" /><path d="M-4 1h8v5h-8z" fill="#8fc241" />
      </g>
      <text y="-6" textAnchor="middle" fontFamily="monospace" fontWeight="900" fontSize="15" fill="#ffd84a" stroke="#170f19" strokeWidth="3" paintOrder="stroke" opacity="0">
        +50
        <animate attributeName="opacity" values="0;1;0;0" keyTimes={`0;${eaten.toFixed(3)};${(eaten + 0.11).toFixed(3)};1`} calcMode="discrete" {...loop} />
        <animate attributeName="y" values="-6;-6;-20;-20" keyTimes={`0;${eaten.toFixed(3)};${(eaten + 0.11).toFixed(3)};1`} {...loop} />
      </text>
    </g>
  );
}

export default function LoopjawPreview() {
  const body = (width: number, stroke: string, from = 0, to = 11, dots?: string) => {
    const len = (to - from) * T;
    return (
      <path d={WAY} fill="none" stroke={stroke} strokeWidth={width} strokeLinejoin="miter" strokeDasharray={dots ?? `${len} ${ROUND - len}`} strokeDashoffset={to * T}>
        <animate attributeName="stroke-dashoffset" values={`${to * T};${to * T - ROUND}`} {...loop} />
      </path>
    );
  };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden shapeRendering="crispEdges">
      <defs>
        <pattern id="lj-floor" width={T * 2} height={T * 2} patternUnits="userSpaceOnUse">
          <rect width="52" height="52" fill="#33285c" />
          <path d="M26 0h26v26H26zM0 26h26v26H0z" fill="#2c2252" />
          <path d="M8 40h2v2h-2zM42 12h2v2h-2z" fill="#6f5fb0" />
        </pattern>
        <path id="lj-moon" d="M4 -7h-6v2h-3v3h-2v5h2v3h3v2h6v-2h-3v-3h-2v-5h2v-3h3z" fill="#4a3c80" />
      </defs>
      <rect width="260" height="200" fill="url(#lj-floor)" />
      <use href="#lj-moon" x={X(3)} y={Y(3)} /><use href="#lj-moon" x={X(7)} y={Y(2)} /><use href="#lj-moon" x={X(9)} y={Y(5)} />
      {STONES.map(([x, y]) => (
        <g key={`${x} ${y}`} transform={`translate(${X(x)} ${Y(y)})`}>
          <path d="M-9 -12h18v3h3v18h-3v3h-18v-3h-3v-18h3z" fill="#170f19" />
          <path d="M-9 -9h18v18h-18z" fill="#6b6aa0" /><path d="M-9 -9h18v4h-18z" fill="#8c8bc4" /><path d="M-9 6h18v3h-18z" fill="#4c4a78" />
          <path d="M-4 -1h5v3h4v2h-6v-3h-3z" fill="#4c4a78" />
        </g>
      ))}
      {/* lanterns along the top */}
      <path d="M0 4h260" stroke="#170f19" strokeWidth="2" />
      {[20, 64, 108, 152, 196, 240].map((x, i) => (
        <g key={x} transform={`translate(${x} 4)`}>
          <path d="M-5 1h10v11h-10z" fill="#170f19" /><path d="M-3 3h6v7h-6z" fill={["#ffd84a", "#f7a3ba", "#ff9a4a"][i % 3]}>
            <animate attributeName="opacity" values="1;0.6;1" dur={`${1.5 + (i % 3) * 0.5}s`} repeatCount="indefinite" />
          </path>
        </g>
      ))}
      {FOOD.map(([x, y, d]) => <Food key={d} x={x} y={y} d={d} />)}

      <g transform="translate(3 4)" opacity="0.3">{body(22, "#000")}</g>
      {body(12, "#170f19", 10, 11.6)}{body(24, "#170f19", 0, 10.6)}
      {body(7, "#d4708f", 10, 11.4)}{body(18, "#d4708f", 0, 10.4)}
      <g transform="translate(-1 -1)">{body(16, "#f7a3ba", 0, 10.3)}</g>
      {body(4, "#ffe0e6", 0, 10)}
      <g>
        <animateMotion path={WAY} rotate="auto" {...loop} />
        <path d="M-9 -20h5v8h-5zM0 -21h5v8h-5zM-9 12h5v8h-5zM0 13h5v8h-5z" fill="#d4567d" stroke="#170f19" strokeWidth="2" />
        <path d="M-12 -13h20v3h6v20h-6v3h-20z" fill="#170f19" /><path d="M-12 -10h18v3h5v14h-5v3h-18z" fill="#f7a3ba" />
        <path d="M-2 -9h7v7h-7zM-2 2h7v7h-7z" fill="#170f19" /><path d="M2 -8h2v2h-2zM2 3h2v2h-2z" fill="#fff" />
      </g>
    </svg>
  );
}
