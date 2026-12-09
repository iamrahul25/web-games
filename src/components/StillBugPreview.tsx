/** Card scene for Still Bug: every housefly twitches now and then except one, which gets circled. */
function Fly({ x, y, r, still, i = 0 }: { x: number; y: number; r: number; still?: boolean; i?: number }) {
  // Moving bugs twitch now and then and pause in between, as in the game; each has its own rhythm.
  const dur = `${2.2 + (i % 4) * 0.45}s`;
  const at = (i * 0.17) % 0.6;
  const kt = `0;${at.toFixed(2)};${(at + 0.06).toFixed(2)};${(at + 0.12).toFixed(2)};${(at + 0.18).toFixed(2)};1`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      {!still && (
        <>
          <animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;24;-12;8;0" keyTimes={kt} dur={dur} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 0;0 -4;0 -3;0 -1;0 0" keyTimes={kt} dur={dur} repeatCount="indefinite" />
        </>
      )}
      <ellipse cx="2" cy="3" rx="9" ry="13" fill="rgba(0,0,0,.18)" />
      <g stroke="#1d1a18" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-4 -4 L-11 -10 L-13 -16 M4 -4 L11 -10 L13 -16" />
        <path d="M-5 0 L-13 1 L-17 5 M5 0 L13 1 L17 5" />
        <path d="M-4 3 L-11 9 L-13 16 M4 3 L11 9 L13 16" />
      </g>
      <ellipse cy="7" rx="7" ry="9" fill="#4b4642" />
      <path d="M-6 4h12M-6 8h12M-5 12h10" stroke="#8d8780" strokeWidth="1.4" />
      <circle cy="-3" r="6.5" fill="#3a3633" />
      <path d="M-2 -8v9M2 -8v9" stroke="#151312" strokeWidth="1.1" />
      <ellipse cy="-11" rx="6" ry="3.6" fill="#2e2a27" />
      <ellipse cx="-4" cy="-11.5" rx="3.6" ry="4" fill="#b2281a" />
      <ellipse cx="4" cy="-11.5" rx="3.6" ry="4" fill="#b2281a" />
      <ellipse cx="-5" cy="-12.5" rx="1.2" ry=".8" fill="#fff" opacity=".7" />
      <path d="M2 -3 C 14 2 15 18 6 21 C 2 15 1 6 2 -3z" fill="rgba(228,234,240,.6)" stroke="rgba(40,36,32,.5)" strokeWidth=".6" />
      <path d="M-2 -3 C -14 2 -15 18 -6 21 C -2 15 -1 6 -2 -3z" fill="rgba(228,234,240,.6)" stroke="rgba(40,36,32,.5)" strokeWidth=".6" />
      {!still && (
        <g stroke="#6b645c" strokeWidth="1.2" strokeLinecap="round" opacity=".55">
          <path d="M-19 -6q-3 4 0 8M19 -6q3 4 0 8" fill="none" />
        </g>
      )}
    </g>
  );
}

const SPOTS: [number, number, number][] = [
  [40, 36, 20], [96, 40, -30], [152, 34, 70], [212, 42, 160],
  [52, 98, -110], [110, 100, 45], [222, 102, -60],
  [40, 160, 130], [100, 164, -20], [160, 158, 200], [220, 166, 10],
];

export default function StillBugPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sb-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f1ef" />
          <stop offset=".7" stopColor="#e5e4e1" />
          <stop offset="1" stopColor="#c9c8c5" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#sb-bg)" />
      {SPOTS.map(([x, y, r], i) => (
        <Fly key={`${x}-${y}`} x={x} y={y} r={r} i={i} />
      ))}
      {/* After a moment, the one fly that never moves gets circled. */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.45;0.5;0.9;1" dur="5s" repeatCount="indefinite" />
        <circle cx="166" cy="100" r="25" fill="rgba(22,163,74,.12)" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="5 4">
          <animate attributeName="stroke-dashoffset" values="0;-18" dur="1s" repeatCount="indefinite" />
          <animate attributeName="r" values="40;40;25;27;25" keyTimes="0;0.45;0.52;0.56;1" dur="5s" repeatCount="indefinite" />
        </circle>
      </g>
      <Fly x={166} y={100} r={-15} still />
    </svg>
  );
}
