/** Card scene for Crowd Surge: a green crowd runs up the track through a ×2 gate, doubles, and charges a red crowd. */
const DUR = "3.8s";

// a little runner: head + body, drawn around (x, y) at its feet
function Runner({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3.2" y="-9" width="6.4" height="8" rx="3" fill={fill} />
      <circle cx="0" cy="-11.6" r="3" fill={fill} />
    </g>
  );
}

// crowd offsets in a sunflower spiral
const spiral = (n: number, k: number) =>
  Array.from({ length: n }, (_, i) => {
    const r = k * Math.sqrt(i + 0.5), a = i * 2.39996;
    return [Math.round(r * Math.cos(a) * 10) / 10, Math.round(r * Math.sin(a) * 0.55 * 10) / 10] as const;
  });
const SMALL = spiral(10, 4.6);
const BIG = spiral(22, 4.6);

export default function CrowdSurgePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="cs-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3fb6ff" />
          <stop offset="1" stopColor="#bfeeff" />
        </linearGradient>
        <linearGradient id="cs-sea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5fd3ff" />
          <stop offset="1" stopColor="#0f7fd1" />
        </linearGradient>
        <linearGradient id="cs-track" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e4defd" />
          <stop offset="1" stopColor="#f7f5ff" />
        </linearGradient>
        <pattern id="cs-cells" width="34" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 11 L9 3 L24 5 L34 11 M9 3 L7 -4 M24 5 L28 -4 M0 11 L6 20 L22 18 L34 11 M22 18 L24 26 M6 20 L4 26" stroke="#e9fbff" strokeWidth="1.2" fill="none" opacity="0.55" />
        </pattern>
      </defs>
      <rect width="260" height="200" fill="url(#cs-sky)" />
      <rect y="38" width="260" height="162" fill="url(#cs-sea)" />
      <rect y="38" width="260" height="162" fill="url(#cs-cells)" />
      {/* islands */}
      <ellipse cx="30" cy="58" rx="22" ry="5" fill="#ffe2a6" />
      <path d="M30 56 q-2 -12 2 -20" stroke="#a8743f" strokeWidth="2.2" fill="none" />
      <path d="M32 36 q-10 -2 -14 6 M32 36 q10 -3 14 5 M32 36 q-4 -8 -12 -9 M32 36 q5 -8 13 -8" stroke="#3ccf7a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="228" cy="66" rx="18" ry="4" fill="#ffe2a6" />
      <path d="M228 64 q2 -10 -1 -17" stroke="#a8743f" strokeWidth="2" fill="none" />
      <path d="M227 47 q-9 -1 -12 5 M227 47 q9 -2 12 4 M227 47 q-3 -7 -10 -8 M227 47 q4 -7 11 -7" stroke="#3ccf7a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* track in perspective */}
      <path d="M108 38 L152 38 L232 200 L28 200 Z" fill="#9d8ff0" />
      <path d="M110 38 L150 38 L224 200 L36 200 Z" fill="url(#cs-track)" />
      <path d="M130 150 l-34 16 v8 l34 -16 l34 16 v-8 Z M130 100 l-22 10 v5 l22 -10 l22 10 v-5 Z" fill="#e4defd" />
      {/* fort and red crowd far ahead */}
      <rect x="112" y="24" width="36" height="14" fill="#f1eefb" />
      <rect x="106" y="16" width="9" height="22" fill="#f1eefb" />
      <rect x="145" y="16" width="9" height="22" fill="#f1eefb" />
      <path d="M104 17 l6.5 -9 l6.5 9 Z M143 17 l6.5 -9 l6.5 9 Z" fill="#ff4757" />
      <rect x="122" y="28" width="16" height="10" rx="2" fill="#2a3046" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 6;0 6" keyTimes="0;0.6;0.85;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.8;0.88;0.97;1" dur={DUR} repeatCount="indefinite" />
        {spiral(7, 2.6).map(([dx, dy], i) => <Runner key={i} x={130 + dx} y={58 + dy} s={0.55} fill="#ff4757" />)}
        <rect x="121" y="36" width="18" height="10" rx="5" fill="#ff4757" />
        <text x="130" y="44" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff" fontFamily="sans-serif">7</text>
      </g>
      {/* the ×2 and +5 gates */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 40;0 40;0 0" keyTimes="0;0.38;0.55;0.97;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.4;0.55;0.97;1" dur={DUR} repeatCount="indefinite" />
        <rect x="70" y="92" width="60" height="30" fill="#26a4ff" opacity="0.55" />
        <rect x="130" y="92" width="60" height="30" fill="#ff3d6a" opacity="0.5" />
        <rect x="70" y="88" width="120" height="5" rx="2" fill="#ffffff" />
        <rect x="68" y="88" width="4" height="36" rx="2" fill="#fff" />
        <rect x="128" y="88" width="4" height="36" rx="2" fill="#fff" />
        <rect x="188" y="88" width="4" height="36" rx="2" fill="#fff" />
        <text x="100" y="114" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff" stroke="#0b4f9c" strokeWidth="3" paintOrder="stroke" fontFamily="sans-serif">×2</text>
        <text x="160" y="114" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff" stroke="#9c0b34" strokeWidth="3" paintOrder="stroke" fontFamily="sans-serif">−5</text>
        {/* flash on the chosen panel */}
        <rect x="70" y="92" width="60" height="30" fill="#ffffff" opacity="0">
          <animate attributeName="opacity" values="0;0;0.8;0" keyTimes="0;0.36;0.4;0.5" dur={DUR} repeatCount="indefinite" />
        </rect>
      </g>
      {/* your crowd: runs up, doubles through the gate */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -24;0 -40;0 -52;0 0" keyTimes="0;0.38;0.6;0.85;1" dur={DUR} repeatCount="indefinite" />
        <g>
          <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.38;0.42;0.98;1" dur={DUR} repeatCount="indefinite" />
          {SMALL.map(([dx, dy], i) => <Runner key={i} x={100 + dx} y={165 + dy} fill="#2fe08b" />)}
        </g>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.38;0.42;0.95;1" dur={DUR} repeatCount="indefinite" />
          {BIG.map(([dx, dy], i) => <Runner key={i} x={112 + dx} y={165 + dy} fill="#2fe08b" />)}
        </g>
        {/* count bubble */}
        <g>
          <rect x="94" y="128" width="26" height="14" rx="7" fill="#2fe08b" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M104 141 l3 4 l3 -4 Z" fill="#2fe08b" />
          <text x="107" y="139" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff" fontFamily="sans-serif">
            <tspan>
              10
              <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.38;0.42;0.98;1" dur={DUR} repeatCount="indefinite" />
            </tspan>
          </text>
          <text x="107" y="139" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff" fontFamily="sans-serif" opacity="0">
            20
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.38;0.42;0.95;1" dur={DUR} repeatCount="indefinite" />
          </text>
        </g>
      </g>
      {/* ×2 pop */}
      <text x="130" y="78" textAnchor="middle" fontSize="30" fontWeight="900" fontStyle="italic" fill="#fff36b" stroke="#1279c9" strokeWidth="4" paintOrder="stroke" fontFamily="sans-serif" opacity="0">
        ×2
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.4;0.44;0.62;0.72" dur={DUR} repeatCount="indefinite" />
      </text>
    </svg>
  );
}
