/** Card scene for Ringlet: a 3x2 lattice of interlocked rings; the middle one turns, its clasp slips free and it floats away. */
const S = 56, X0 = 46, Y0 = 44, R = 16, TW = 6;
const cx = (c: number) => X0 + c * S + S / 2;
const cy = (r: number) => Y0 + r * S + S / 2;
const DUR = "4.8s";
// [row, col, colour, dark, gap side (0 up, 1 right, 2 down, 3 left), clasp side, item]
const RINGS: [number, number, string, string, number, number, string][] = [
  [0, 0, "#ff6b81", "#c63b55", 3, 1, "🐱"],
  [0, 1, "#4fa7ff", "#1f6ec4", 0, 2, ""],
  [0, 2, "#5ed36a", "#2e9a3b", 1, 3, "🧶"],
  [1, 0, "#ffa94d", "#cc6f12", 2, 0, ""],
  [1, 1, "#bb7dff", "#7e45cf", 1, 3, "🐟"],
  [1, 2, "#2fc9b6", "#15897b", 0, 2, "🐱"],
];
const A = (d: number) => ((-90 + 90 * d) * Math.PI) / 180;
function arc(gap: number) {
  const a0 = A(gap) + Math.PI / 4 - 0.27, a1 = a0 + Math.PI * 1.5 + 0.54;
  const p = (a: number) => `${(Math.cos(a) * R).toFixed(2)},${(Math.sin(a) * R).toFixed(2)}`;
  return `M${p(a0)} A${R},${R} 0 1 1 ${p(a1)}`;
}
function clasp(d: number) {
  const ux = [0, 1, 0, -1][d], uy = [-1, 0, 1, 0][d], o = 4.5;
  return `M${ux * (R - 2) - uy * o},${uy * (R - 2) + ux * o} L${ux * (S - R) - uy * o},${uy * (S - R) + ux * o}`;
}

export default function RingletPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="rl-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff4e6" />
          <stop offset="1" stopColor="#fbdbe6" />
        </linearGradient>
        <pattern id="rl-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="9" cy="9" r="2" fill="#e8a8b8" opacity="0.35" />
        </pattern>
      </defs>
      <rect width="260" height="200" fill="url(#rl-bg)" />
      <rect width="260" height="200" fill="url(#rl-dots)" />
      {RINGS.map(([r, c, col, dark, gap, cl, item], k) => {
        const moving = k === 4;
        return (
          <g key={k} transform={`translate(${cx(c)} ${cy(r)})`}>
            <g>
              {moving && (
                <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 0;0 -120;0 -120" keyTimes="0;0.4;0.55;0.8;1" dur={DUR} repeatCount="indefinite" />
              )}
              <g>
                {moving && (
                  <animateTransform attributeName="transform" type="rotate" values="0;0;90;90;90" keyTimes="0;0.3;0.4;0.95;1" dur={DUR} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.3 1 0.5 1;0 0 1 1;0 0 1 1" />
                )}
                {[clasp(cl), arc(gap)].map((d, q) => (
                  <g key={q}>
                    <path d={d} stroke={dark} strokeWidth={q ? TW + 2.5 : TW + 1.5} fill="none" strokeLinecap="round" />
                    <path d={d} stroke={col} strokeWidth={q ? TW : TW - 1} fill="none" strokeLinecap="round" />
                  </g>
                ))}
              </g>
              {item && <text textAnchor="middle" dominantBaseline="central" fontSize="15">{item}</text>}
              {moving && <animate attributeName="opacity" values="1;1;1;0;0;1" keyTimes="0;0.5;0.55;0.8;0.97;1" dur={DUR} repeatCount="indefinite" />}
            </g>
          </g>
        );
      })}
      {/* sparkles where the freed ring leaves */}
      {[[-14, -8], [14, -12], [0, 14], [-10, 12], [12, 8]].map(([dx, dy], k) => (
        <circle key={k} cx={cx(1) + dx} cy={cy(1) + dy} r="2.6" fill={k % 2 ? "#fde047" : "#ffffff"} opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.5;0.56;0.72;1" dur={DUR} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${dx * 0.8} ${dy * 0.8};${dx * 1.6} ${dy * 1.6};0 0`} keyTimes="0;0.5;0.6;0.72;1" dur={DUR} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}
