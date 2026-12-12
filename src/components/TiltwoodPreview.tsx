/** Card scene for Tiltwood: a wooden labyrinth leans, the steel marble rolls around the walls and drops into the glowing cup. */
const S = 34, X0 = 62, Y0 = 26, DUR = "5s";
const x = (c: number) => X0 + c * S;
const y = (r: number) => Y0 + r * S;
// walls: [x0, y0, x1, y1] in cell units
const WALLS: [number, number, number, number][] = [
  [1, 0, 1, 2], [0, 3, 2, 3], [2, 1, 4, 1], [3, 1, 3, 3], [1, 4, 1, 5], [2, 4, 4, 4],
];
const HOLES: [number, number][] = [[0.45, 2.5], [2.5, 2.4], [3.55, 0.45], [1.7, 1.55], [2.55, 3.55]];
const PATH = `M${x(0.5)},${y(0.5)} L${x(0.5)},${y(2.0)} Q${x(0.5)},${y(2.55)} ${x(1.2)},${y(2.55)} L${x(2.2)},${y(2.0)} Q${x(2.55)},${y(1.6)} ${x(3.5)},${y(1.6)} L${x(3.5)},${y(3.4)} Q${x(3.5)},${y(4.5)} ${x(3.45)},${y(4.5)}`;

export default function TiltwoodPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tw-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fdf1e2" />
          <stop offset="1" stopColor="#efcaa0" />
        </linearGradient>
        <linearGradient id="tw-wood" x1="0" x2="1" y1="0" y2="0.2">
          <stop offset="0" stopColor="#f4d4a2" />
          <stop offset="0.35" stopColor="#e6b97f" />
          <stop offset="0.6" stopColor="#f0cc95" />
          <stop offset="1" stopColor="#d9a466" />
        </linearGradient>
        <pattern id="tw-grain" width="22" height="200" patternUnits="userSpaceOnUse" patternTransform="rotate(6)">
          <path d="M4 0 C8 60 0 120 5 200 M14 0 C18 70 10 140 16 200" stroke="#b97f48" strokeWidth="1" fill="none" opacity="0.35" />
        </pattern>
        <radialGradient id="tw-ball" cx="0.34" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.25" stopColor="#d9dde3" />
          <stop offset="0.65" stopColor="#8d939c" />
          <stop offset="1" stopColor="#4c5058" />
        </radialGradient>
        <radialGradient id="tw-hole" cx="0.5" cy="0.45" r="0.55">
          <stop offset="0.55" stopColor="#140904" />
          <stop offset="1" stopColor="#5b3518" />
        </radialGradient>
        <radialGradient id="tw-glow">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.5" stopColor="#ffd27a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#tw-bg)" />
      <ellipse cx="130" cy="186" rx="88" ry="9" fill="#7a4a20" opacity="0.18" />
      <g>
        <animateTransform attributeName="transform" type="skewX" values="0;-3;3;-2;0" keyTimes="0;0.25;0.5;0.75;1" dur={DUR} repeatCount="indefinite" additive="sum" />
        <rect x={x(0) - 9} y={y(0) - 9} width={4 * S + 18} height={5 * S + 18} rx="10" fill="#a46c3a" />
        <rect x={x(0) - 9} y={y(0) - 11} width={4 * S + 18} height={5 * S + 18} rx="10" fill="#cf975c" />
        <rect x={x(0)} y={y(0)} width={4 * S} height={5 * S} rx="3" fill="url(#tw-wood)" />
        <rect x={x(0)} y={y(0)} width={4 * S} height={5 * S} rx="3" fill="url(#tw-grain)" />
        {HOLES.map(([hx, hy], k) => (
          <g key={k}>
            <circle cx={x(hx)} cy={y(hy)} r="11" fill="#7a4a20" opacity="0.18" />
            <circle cx={x(hx)} cy={y(hy)} r="8.5" fill="url(#tw-hole)" />
          </g>
        ))}
        <circle cx={x(3.45)} cy={y(4.5)} r="20" fill="url(#tw-glow)">
          <animate attributeName="r" values="17;22;17" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <circle cx={x(3.45)} cy={y(4.5)} r="9" fill="#ffe7a8" stroke="#ffd27a" strokeWidth="2.5" />
        {WALLS.map(([a, b, c, d], k) => (
          <g key={k}>
            <rect x={x(a) - 2.5} y={y(b) - 2.5 + 2} width={x(c) - x(a) + 5} height={y(d) - y(b) + 5} rx="2" fill="#7a4a20" opacity="0.35" />
            <rect x={x(a) - 2.5} y={y(b) - 2.5} width={x(c) - x(a) + 5} height={y(d) - y(b) + 5} rx="2" fill="#e9bb83" stroke="#a46c3a" strokeWidth="0.8" />
          </g>
        ))}
        <g>
          <ellipse rx="8" ry="4" cy="6" fill="#4a2a10" opacity="0.3">
            <animateMotion dur={DUR} repeatCount="indefinite" path={PATH} keyPoints="0;0;1;1" keyTimes="0;0.08;0.78;1" calcMode="linear" />
          </ellipse>
          <circle r="7.5" fill="url(#tw-ball)">
            <animateMotion dur={DUR} repeatCount="indefinite" path={PATH} keyPoints="0;0;1;1" keyTimes="0;0.08;0.78;1" calcMode="linear" />
            <animate attributeName="r" values="7.5;7.5;7.5;4;0;0" keyTimes="0;0.78;0.8;0.86;0.9;1" dur={DUR} repeatCount="indefinite" />
          </circle>
        </g>
        {[[-16, -14], [14, -18], [0, -24], [-20, 4], [18, 2]].map(([dx, dy], k) => (
          <circle key={k} cx={x(3.45) + dx} cy={y(4.5) + dy} r="2.4" fill={k % 2 ? "#fff3c4" : "#ffd27a"} opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.84;0.88;0.97;1" dur={DUR} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </svg>
  );
}
