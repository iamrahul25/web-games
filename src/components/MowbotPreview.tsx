/** Card scene for Mowbot: a robot mower slides around a small lawn, leaving mowed stripes, past a spinning saw. */
const S = 30, X0 = 55, Y0 = 25;
// lawn cells [row, col] of a 5x5 ring with a spur
const CELLS: [number, number][] = [
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4],
  [1, 0], [1, 4], [2, 0], [2, 4], [3, 0], [3, 4],
  [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [2, 1], [2, 2],
];
// the mower's loop: right along the top, down, left along the bottom, up
const PATH = [[0, 0], [0, 4], [4, 4], [4, 0], [0, 0]].map(([r, c]) => `${X0 + c * S + S / 2},${Y0 + r * S + S / 2}`);
const DUR = 6;

export default function MowbotPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="mb-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f6c35b" />
          <stop offset="1" stopColor="#eaa63c" />
        </linearGradient>
        <radialGradient id="mb-saw" cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#64748b" />
        </radialGradient>
        <radialGradient id="mb-body" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff8a65" />
          <stop offset="0.6" stopColor="#f4511e" />
          <stop offset="1" stopColor="#bf360c" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#mb-bg)" />
      {CELLS.map(([r, c], k) => {
        const x = X0 + c * S, y = Y0 + r * S;
        // each loop cell turns mowed as the mower passes, then all regrow at the loop's end
        const along = r === 0 ? c : c === 4 ? 4 + r : r === 4 ? 12 - c : 16 - r;
        const onLoop = r === 0 || r === 4 || c === 0 || c === 4;
        const t = onLoop ? Math.min(0.92, (along / 16) * 0.95) : 0;
        return (
          <g key={k}>
            <rect x={x} y={y} width={S} height={S} fill="#2c8a2e" />
            {[6, 14, 22].map((dx) => (
              <path key={dx} d={`M${x + dx} ${y + S - 4}q2 -8 1 -14M${x + dx + 4} ${y + S - 8}q-1 -6 1 -10`} stroke="#4cb444" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            ))}
            {onLoop && (
              <rect x={x} y={y} width={S} height={S} fill={(r + c) % 2 ? "#9ee06a" : "#86cf55"} opacity="0">
                <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${t};${Math.min(0.94, t + 0.02)};0.97;1`} dur={`${DUR}s`} repeatCount="indefinite" />
              </rect>
            )}
          </g>
        );
      })}
      <g transform={`translate(${X0 + 2.5 * S} ${Y0 + 2.5 * S})`}>
        <ellipse cx="0" cy="4" rx="13" ry="11" fill="rgba(30,20,10,0.45)" />
        <g>
          <path d="M0-13l3 4 4-2 1 5 5 0-2 5 4 3-4 3 2 5-5 0-1 5-4-2-3 4-3-4-4 2-1-5-5 0 2-5-4-3 4-3-2-5 5 0 1-5 4 2z" fill="url(#mb-saw)" stroke="#334155" strokeWidth="1" />
          <circle r="3.5" fill="#ef4444" />
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.6s" repeatCount="indefinite" />
        </g>
      </g>
      <g>
        <animateMotion dur={`${DUR}s`} repeatCount="indefinite" path={`M${PATH.join(" L")}`} keyPoints="0;0.25;0.25;0.5;0.5;0.75;0.75;1" keyTimes="0;0.2;0.25;0.45;0.5;0.7;0.75;0.95" calcMode="linear" />
        <ellipse cx="0" cy="9" rx="11" ry="4" fill="rgba(0,30,0,0.3)" />
        <rect x="-11" y="-13" width="7" height="5" rx="2" fill="#1f2937" />
        <rect x="4" y="-13" width="7" height="5" rx="2" fill="#1f2937" />
        <rect x="-11" y="8" width="7" height="5" rx="2" fill="#1f2937" />
        <rect x="4" y="8" width="7" height="5" rx="2" fill="#1f2937" />
        <circle r="11" fill="url(#mb-body)" stroke="#7f1d1d" strokeWidth="1" />
        <circle cx="-1.5" r="5.5" fill="#fbe9e7" />
        <circle cx="-1.5" r="2.5" fill="#f4511e" />
        <rect x="5" y="-5.5" width="4.5" height="11" rx="2" fill="#1e293b" />
        <circle cx="7.2" cy="-2.6" r="1.1" fill="#67e8f9" />
        <circle cx="7.2" cy="2.6" r="1.1" fill="#67e8f9" />
      </g>
    </svg>
  );
}
