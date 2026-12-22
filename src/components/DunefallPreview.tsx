/** Card scene for Dunefall: a saffron block drops into the last gap of a saffron band, crumbles into sand and closes it. The band flashes and is swept, and the clay on top pours down. Everything loops on one clock. */
const DUR = "6s";
const L = 86, R = 174, TOP = 22, BOT = 186; // inside of the glass

/** A layer of sand between two wavy lines: its top edge and the top of the layer under it. */
function wave(y: number, amp: number, phase: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 8; i++) {
    const x = L + ((R - L) * i) / 8;
    pts.push(`${x.toFixed(1)} ${(y + Math.sin(i * 0.9 + phase) * amp).toFixed(1)}`);
  }
  return pts;
}
const layer = (y: number, amp: number, phase: number) => `M${L} ${BOT}L${wave(y, amp, phase).join("L")}L${R} ${BOT}Z`;

const SAND: Record<string, string> = { clay: "#e26240", saffron: "#f5ba3c", jade: "#2cb696", lapis: "#5484e8" };

// the block lands as an upside-down T in the gap, then pours flat: the same eight corners each time, so the shape can morph
const T_SHAPE = "M145 123L145 112L155 112L155 101L165 101L165 112L174 112L174 123Z";
const HEAP = "M138 125L138 109L146 107L154 106L162 106L168 107L174 108L174 125Z";

const FLY = [
  [96, 112, -14, -30], [108, 110, -6, -42], [120, 114, 4, -34], [132, 111, 10, -46], [146, 109, -8, -38], [158, 113, 12, -30], [168, 110, 6, -44], [102, 118, -12, -24],
];

export default function DunefallPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dn-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1d1236" />
          <stop offset="0.45" stopColor="#5a2d5c" />
          <stop offset="0.78" stopColor="#c9584a" />
          <stop offset="1" stopColor="#f29a52" />
        </linearGradient>
        <linearGradient id="dn-glass" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1b1430" />
          <stop offset="1" stopColor="#34264f" />
        </linearGradient>
        <linearGradient id="dn-wood" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a06a3c" />
          <stop offset="1" stopColor="#5a361d" />
        </linearGradient>
        <pattern id="dn-grain" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1.6" height="1.6" fill="#fff" opacity="0.22" />
          <rect x="2.6" y="2.4" width="1.6" height="1.6" fill="#000" opacity="0.2" />
          <rect x="3.4" y="0.4" width="1.2" height="1.2" fill="#000" opacity="0.12" />
          <rect x="0.8" y="3.4" width="1.2" height="1.2" fill="#fff" opacity="0.12" />
        </pattern>
        <clipPath id="dn-in">
          <rect x={L} y={TOP} width={R - L} height={BOT - TOP} rx="2" />
        </clipPath>
      </defs>

      <rect width="260" height="200" fill="url(#dn-sky)" />
      <circle cx="214" cy="128" r="30" fill="#ffd27a" opacity="0.6" />
      <path d="M0 150C40 128 70 134 100 148S170 164 200 140S245 126 260 134V200H0Z" fill="#b8573f" opacity="0.6" />
      <path d="M0 176C50 156 90 162 130 174S210 186 260 166V200H0Z" fill="#5c2843" />

      {/* the frame and the glass */}
      <rect x={L - 7} y={TOP - 4} width={R - L + 14} height={BOT - TOP + 11} rx="9" fill="url(#dn-wood)" />
      <rect x={L - 10} y={TOP - 9} width={R - L + 20} height="7" rx="3.5" fill="url(#dn-wood)" />
      <rect x={L} y={TOP} width={R - L} height={BOT - TOP} rx="2" fill="url(#dn-glass)" />

      <g clipPath="url(#dn-in)">
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.94;1" dur={DUR} repeatCount="indefinite" />
        {/* the layers below the band, each drawn down to the floor and covered by the next one down */}
        {(
          [
            ["clay", 130, 3, 4.2],
            ["lapis", 146, 4, 2.1],
            ["jade", 164, 3, 0.4],
          ] as const
        ).map(([c, y, a, p]) => (
          <g key={c}>
            <path d={layer(y, a, p)} fill={SAND[c]} />
            <path d={layer(y, a, p)} fill="url(#dn-grain)" />
          </g>
        ))}

        {/* the saffron band, a block-wide gap on the right, and the pour that closes it: they flash and go together */}
        <g>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.56;0.58;1" dur={DUR} repeatCount="indefinite" />
          <path d={`M${L} 126L${L} 110C100 106 112 112 124 108S136 111 141 112L141 126Z`} fill={SAND.saffron} />
          <path d={`M${L} 126L${L} 110C100 106 112 112 124 108S136 111 141 112L141 126Z`} fill="url(#dn-grain)" />
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.33;0.335;1" dur={DUR} repeatCount="indefinite" />
            <path d={T_SHAPE} fill={SAND.saffron}>
              <animate attributeName="d" values={`${T_SHAPE};${T_SHAPE};${HEAP};${HEAP}`} keyTimes="0;0.33;0.41;1" dur={DUR} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.3 0.6 0.4 1;0 0 1 1" />
            </path>
            <path d={T_SHAPE} fill="url(#dn-grain)">
              <animate attributeName="d" values={`${T_SHAPE};${T_SHAPE};${HEAP};${HEAP}`} keyTimes="0;0.33;0.41;1" dur={DUR} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.3 0.6 0.4 1;0 0 1 1" />
            </path>
          </g>
          {/* the flash */}
          <rect x={L} y="100" width={R - L} height="27" fill="#fff8e8" opacity="0">
            <animate attributeName="opacity" values="0;0;0.9;0.15;0.9;0.2;0.9;0;0" keyTimes="0;0.45;0.465;0.49;0.505;0.525;0.54;0.57;1" dur={DUR} repeatCount="indefinite" />
          </rect>
        </g>

        {/* grains thrown up by the sweep */}
        {FLY.map(([x, y, dx, dy], i) => (
          <rect key={i} x={x} y={y} width="2.6" height="2.6" fill={i % 2 ? "#ffe2a0" : SAND.saffron} opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.57;0.58;0.74;1" dur={DUR} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${dx} ${dy};${dx * 1.3} ${dy * 0.4}`} keyTimes="0;0.57;0.66;0.74" dur={DUR} repeatCount="indefinite" />
          </rect>
        ))}

        {/* clay on top of the band, which pours down once the band is gone */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 17;0 16;0 17" keyTimes="0;0.58;0.64;0.67;1" dur={DUR} repeatCount="indefinite" />
          <path d={`M${L} 111L${L} 96C94 90 104 92 112 98S124 108 128 111Z`} fill={SAND.clay} />
          <path d={`M${L} 111L${L} 96C94 90 104 92 112 98S124 108 128 111Z`} fill="url(#dn-grain)" />
        </g>

        {/* where the block will land */}
        <path d={T_SHAPE} fill="none" stroke={SAND.saffron} strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="2 1.6" opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.06;0.08;0.3;0.31;1" dur={DUR} repeatCount="indefinite" />
        </path>
        {/* the falling block, solid until it lands */}
        <g>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.33;0.335;1" dur={DUR} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="-30 -96;-30 -70;-10 -56;0 -44;0 0;0 0" keyTimes="0;0.1;0.16;0.2;0.31;1" dur={DUR} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.6 1;0.4 0 0.6 1;0.5 0 1 1;0 0 1 1" />
          {[
            [145, 112],
            [155, 112],
            [165, 112],
            [155, 101],
          ].map(([x, y]) => (
            <g key={`${x},${y}`}>
              <rect x={x} y={y} width={x === 165 ? 9 : 10} height={y === 112 ? 11 : 11} fill={SAND.saffron} />
              <rect x={x} y={y} width={x === 165 ? 9 : 10} height="2" fill="#fff" opacity="0.45" />
              <rect x={x} y={y + 9} width={x === 165 ? 9 : 10} height="2" fill="#7a4a10" opacity="0.45" />
              <rect x={x} y={y} width="1.6" height="11" fill="#fff" opacity="0.3" />
            </g>
          ))}
        </g>
      </g>
      {/* a shine on the glass */}
      <path d={`M${L + 6} ${TOP + 4}V${BOT - 10}`} stroke="#fff" strokeOpacity="0.1" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
