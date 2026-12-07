/** Card scene for Lumen Board: copper traces on a circuit board, current flowing to two glowing bulbs. */
export default function LumenBoardPreview() {
  const lit = "M70 140H130V60H190M130 100H200";
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="lbp-board" cx="0.3" cy="0.1" r="1.1">
          <stop offset="0" stopColor="#14614c" />
          <stop offset="0.6" stopColor="#0f4a3a" />
          <stop offset="1" stopColor="#0b3a2d" />
        </radialGradient>
        <radialGradient id="lbp-halo">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffc94a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#lbp-board)" />
      <g fill="#2a8c6b" opacity="0.5">
        {Array.from({ length: 6 }, (_, y) => Array.from({ length: 7 }, (_, x) => <circle key={`${x}-${y}`} cx={30 + x * 34} cy={30 + y * 30} r="2" />))}
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M200 140H230M60 60V100H90M230 60V100" stroke="#7a4f2c" strokeWidth="14" />
        <path d="M200 140H230M60 60V100H90M230 60V100" stroke="#c98a55" strokeWidth="8" />
        <path d={lit} stroke="#ffc94a" strokeWidth="24" opacity="0.28" />
        <path d={lit} stroke="#ffd166" strokeWidth="9" />
        <path d={lit} stroke="#fff3c4" strokeWidth="3" strokeDasharray="2 10">
          <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.6s" repeatCount="indefinite" />
        </path>
      </g>
      <rect x="54" y="124" width="32" height="32" rx="8" fill="#13211c" stroke="#ffd166" strokeWidth="3" />
      <path d="M73 129 62 143h8l-3 10 12-15h-8z" fill="#ffd166" />
      {[
        [190, 60],
        [200, 100],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="34" fill="url(#lbp-halo)">
            <animate attributeName="r" values="30;36;30" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={x} cy={y - 3} r="13" fill="#ffe27a" stroke="#fff3c4" strokeWidth="2" />
          <rect x={x - 7} y={y + 9} width="14" height="9" rx="2" fill="#9aa39c" />
        </g>
      ))}
      <g>
        <circle cx="230" cy="57" r="13" fill="#0c2f25" stroke="#d8e4dc" strokeWidth="2" />
        <rect x="223" y="69" width="14" height="9" rx="2" fill="#9aa39c" />
      </g>
    </svg>
  );
}
