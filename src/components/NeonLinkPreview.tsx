/** Card scene for Neon Link: glowing lines join matching dots on a dark grid, drawing in turn. */
const U = 36;
const X0 = 22;
const Y0 = 10;
const c = (x: number, y: number) => `${X0 + x * U + U / 2} ${Y0 + y * U + U / 2}`;
const LINES: { color: string; pts: [number, number][] }[] = [
  { color: "#ff3b5c", pts: [[0, 0], [3, 0], [3, 1], [5, 1]] },
  { color: "#22d3ee", pts: [[0, 1], [0, 4], [2, 4]] },
  { color: "#ffe14d", pts: [[1, 1], [2, 1], [2, 3], [4, 3]] },
  { color: "#ff3df2", pts: [[1, 2], [1, 3]] },
  { color: "#1fd46a", pts: [[3, 2], [5, 2], [5, 4], [3, 4]] },
];

export default function NeonLinkPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <filter id="nl-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="260" height="200" fill="#0a0f2a" />
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={X0 + (i % 6) * U + 2} y={Y0 + Math.floor(i / 6) * U + 2} width={U - 4} height={U - 4} rx="6" fill="#18214a" />
      ))}
      <line x1={X0 + 4 * U} y1={Y0 + 3 * U + 4} x2={X0 + 4 * U} y2={Y0 + 4 * U - 4} stroke="#dfe6ff" strokeWidth="4" strokeLinecap="round" />
      {LINES.map((l, k) => {
        const d = "M" + l.pts.map(([x, y]) => c(x, y)).join("L");
        const len = l.pts.reduce((s, p, i) => (i ? s + (Math.abs(p[0] - l.pts[i - 1][0]) + Math.abs(p[1] - l.pts[i - 1][1])) * U : 0), 0);
        const [s, e] = [l.pts[0], l.pts[l.pts.length - 1]];
        return (
          <g key={l.color} filter="url(#nl-glow)">
            <path d={d} fill="none" stroke={l.color} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len}>
              <animate attributeName="stroke-dashoffset" values={`${len};${len};0;0;${len}`} keyTimes={`0;${(k * 0.12).toFixed(2)};${(k * 0.12 + 0.18).toFixed(2)};0.92;1`} dur="6s" repeatCount="indefinite" />
            </path>
            <circle cx={X0 + s[0] * U + U / 2} cy={Y0 + s[1] * U + U / 2} r="11" fill={l.color} />
            <circle cx={X0 + e[0] * U + U / 2} cy={Y0 + e[1] * U + U / 2} r="11" fill={l.color} />
          </g>
        );
      })}
    </svg>
  );
}
