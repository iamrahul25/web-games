/** Card scene for Moon Market: three stall cards land side by side until the lane is full, its lamps light up and coins jump out. A raccoon looks on. Then it starts over. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const STAR = "M0-10 2.9-3.6 9.8-2.9 4.6 1.7 6.1 8.5 0 5-6.1 8.5-4.6 1.7-9.8-2.9-2.9-3.6Z";
const CRESCENT = "M3.5-9A9.5 9.5 0 1 0 8.9 4.2 7.6 7.6 0 0 1 3.5-9Z";

/** A stall card that comes down from the hand at its moment and goes when the scene starts over. */
function Card({ x, tilt, at, children }: { x: number; tilt: number; at: number; children: React.ReactNode }) {
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${at};${at + 0.02};0.92;0.96;1`} {...loop} />
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`${x + 34} 250;${x + 34} 250;${x} 100;${x} 106;${x} 106`}
        keyTimes={`0;${at};${at + 0.07};${at + 0.09};1`}
        {...loop}
      />
      <g transform={`rotate(${tilt})`}>
        <rect x="-29" y="-40" width="58" height="84" rx="8" fill="#0b0a24" opacity="0.35" />
        <rect x="-29" y="-43" width="58" height="84" rx="8" fill="#fff8e6" />
        <rect x="-25" y="-39" width="50" height="56" rx="5" fill="#a2498a" />
        <path d="M-25-2H25V12Q25 17 20 17H-20Q-25 17-25 12Z" fill="#8a5a3a" />
        <path d="M-25-2H25V3H-25Z" fill="#b57a4e" />
        {/* the awning */}
        {[-25, -15, -5, 5, 15].map((s, i) => (
          <path key={s} d={`M${s}-39H${s + 10}V-30A5 5 0 0 1 ${s}-30Z`} fill={i % 2 ? "#fff8e6" : "#ee6c9f"} />
        ))}
        {children}
        <rect x="-19" y="22" width="38" height="5" rx="2.5" fill="#9c2c5f" />
        <rect x="-12" y="30" width="24" height="4" rx="2" fill="#f2c3d5" />
      </g>
    </g>
  );
}

/** A coin jumps out of the full lane. */
function Coin({ x, side, at }: { x: number; side: number; at: number }) {
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${at};${at + 0.01};${at + 0.13};${at + 0.16};1`} {...loop} />
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`${x} 92;${x} 92;${x + side * 14} 44;${x + side * 24} 96;${x + side * 24} 96`}
        keyTimes={`0;${at};${at + 0.07};${at + 0.16};1`}
        {...loop}
      />
      <circle r="9" fill="#c98a17" />
      <circle r="7.2" fill="#ffd166" />
      <path d={CRESCENT} transform="scale(.46)" fill="#c98a17" />
    </g>
  );
}

const LAMPS = [
  [22, 33], [53, 43], [86, 48.500], [120, 49], [154, 45.500], [187, 38], [219, 26.500],
];

export default function MoonMarketPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="moonmarket-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1b1547" />
          <stop offset="0.7" stopColor="#4c3391" />
          <stop offset="1" stopColor="#8a4a9c" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#moonmarket-sky)" />
      {[[30, 66], [60, 18], [98, 26], [150, 20], [242, 72], [12, 104], [248, 120]].map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i % 2 ? 1.3 : 1.8} fill="#fff6d0">
          <animate attributeName="opacity" values="1;.25;1" dur={`${2 + (i % 3) * 0.7}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="206" cy="50" r="46" fill="#ffe9a8" opacity="0.14" />
      <circle cx="206" cy="50" r="30" fill="#ffefb8" />
      <g fill="#f0d384">
        <circle cx="197" cy="42" r="6" />
        <circle cx="216" cy="57" r="8" />
        <circle cx="212" cy="35" r="3.5" />
        <circle cx="194" cy="62" r="3.5" />
      </g>

      {/* roofs behind the table */}
      <path d="M0 150V108L20 92L40 108V120L62 102L86 120V98L108 82L130 98V124L152 106L176 124V104L200 90L224 104V116L242 102L260 114V150Z" fill="#241a58" />
      <path d="M14 112H24V122H14ZM102 100H114V112H102ZM194 108H206V118H194Z" fill="#ffd166" opacity="0.85" />

      {/* the string of lamps: it lights up when the lane is full */}
      <path d="M0 24Q112 74 260 8" fill="none" stroke="#120d33" strokeWidth="2" />
      {LAMPS.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle cy="5" r="13" fill="#ffd166" opacity="0">
            <animate attributeName="opacity" values="0;0;.45;.45;0;0" keyTimes={`0;${0.5 + i * 0.012};${0.53 + i * 0.012};0.92;0.96;1`} {...loop} />
          </circle>
          <path d="M-5.500 0H5.500Q8 6 4.500 11H-4.500Q-8 6-5.500 0Z" fill="#7b5aa8">
            <animate attributeName="fill" values="#7b5aa8;#7b5aa8;#ffd98a;#ffd98a;#7b5aa8;#7b5aa8" keyTimes={`0;${0.5 + i * 0.012};${0.53 + i * 0.012};0.92;0.96;1`} {...loop} />
          </path>
        </g>
      ))}

      {/* the raccoon behind the table */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="226 152;226 152;226 132;226 132;226 152;226 152" keyTimes="0;0.5;0.56;0.9;0.95;1" {...loop} />
        <path d="M-22-10L-19-30Q-8-30-4-21ZM22-10L19-30Q8-30 4-21Z" fill="#4b4768" />
        <path d="M-17-16L-16-25Q-10-25-8-20ZM17-16L16-25Q10-25 8-20Z" fill="#e8a5bd" />
        <path d="M0-24Q25-24 26 0Q26 22 0 22T-26 0Q-25-24 0-24Z" fill="#8d8aa8" />
        <path d="M-25 1Q-18-12-3-4L0 6L3-4Q18-12 25 1Q20 13 8 9L0 6L-8 9Q-20 13-25 1Z" fill="#332f52" />
        <path d="M0 4Q10 8 9 15Q6 21 0 21T-9 15Q-10 8 0 4Z" fill="#f3eefc" />
        <circle cx="-11" cy="0" r="4.600" fill="#fff" />
        <circle cx="11" cy="0" r="4.600" fill="#fff" />
        <circle cx="-13" cy="1" r="2.500" fill="#16122e" />
        <circle cx="9" cy="1" r="2.500" fill="#16122e" />
        <path d="M-3.500 8H3.500L0 12Z" fill="#16122e" />
      </g>

      <path d="M0 146H260V200H0Z" fill="#33235f" />
      <path d="M0 146H260V152H0Z" fill="#6b4aa0" />
      <path d="M0 178H260" stroke="#4a3580" strokeWidth="2" strokeDasharray="10 7" />

      {/* the lane the cards fall into */}
      {[58, 116, 174].map((x) => (
        <rect key={x} x={x - 26} y="64" width="52" height="80" rx="8" fill="#120d33" fillOpacity="0.4" stroke="#ee6c9f" strokeWidth="2" strokeDasharray="5 5" strokeOpacity="0.8" />
      ))}
      <g>
        <Card x={58} tilt={-3} at={0.04}>
          <path d="M0-8V8" stroke="#fff8e6" strokeWidth="3" strokeLinecap="round" />
          <path d={STAR} transform="translate(0 -13) scale(1.1)" fill="#ffd166" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </Card>
        <Card x={116} tilt={2} at={0.18}>
          <path d="M-15-8H15L11 6Q0 9-11 6Z" fill="#d99a4e" />
          <circle cx="-8" cy="-12" r="5.500" fill="#7b3fa0" />
          <circle cx="8" cy="-12" r="5.500" fill="#7b3fa0" />
          <circle cy="-15" r="6.500" fill="#9a55c4" />
          <path d="M-15-8H15" stroke="#f3c27a" strokeWidth="3.500" strokeLinecap="round" />
        </Card>
        <Card x={174} tilt={-2} at={0.32}>
          <path d="M-5-8H5L1 10H-1Z" fill="#fff8e6" />
          <circle cx="-7" cy="-11" r="6.500" fill="#ffd0e0" />
          <circle cx="7" cy="-11" r="6.500" fill="#ffd0e0" />
          <circle cy="-17" r="8" fill="#ffe3ee" />
        </Card>
      </g>
      <Coin x={74} side={-1} at={0.56} />
      <Coin x={116} side={1} at={0.6} />
      <Coin x={158} side={1} at={0.64} />
    </svg>
  );
}
