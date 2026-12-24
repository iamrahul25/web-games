/** Card scene for Ronin Rush: the ronin sprints over the roofs in front of the red sun, leaps the spikes and slides under the gate. Two loops of the roof, no seam. */
const DUR = "4s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const INK = "#1b1619";
const RED = "#e2341d";
const PAPER = "#fbe7c6";

const FLOOR = 158;
const RUNNER = 92; // where the ronin runs
const WAY = 480; // how far the roof moves in one loop
const STEPS = 8; // strides in one loop

/** The legs of the game's runner: knee and foot, from the hip, over one stride. */
const POSES = [
  [22, 16, 21, 42], [13, 19, 0, 39], [-3, 21, -24, 40], [-19, 17, -42, 29], [-22, 13, -46, 7],
  [-11, 15, -34, 2], [7, 14, -20, 9], [23, 6, 0, 18], [28, 2, 15, 26], [26, 7, 28, 32],
];

function Leg({ from, color }: { from: number; color: string }) {
  const d = [...POSES, POSES[0]].map((_, i) => {
    const [kx, ky, fx, fy] = POSES[(i + from) % POSES.length];
    return `M0 0L${kx} ${ky}L${fx} ${fy}l9 1`;
  });
  return (
    <path d={d[0]} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
      <animate attributeName="d" values={d.join(";")} dur={`${4 / STEPS}s`} repeatCount="indefinite" />
    </path>
  );
}

/** A scarf end that ripples from the neck. */
function Scarf({ y, length, color, dur }: { y: number; length: number; color: string; dur: string }) {
  const wave = (a: number) =>
    `M17 ${y - 4}C${17 - length * 0.35} ${y - 12 * a} ${17 - length * 0.6} ${y + 14 * a} ${17 - length} ${y + 4 - 9 * a}C${17 - length * 0.6} ${y + 9 + 12 * a} ${17 - length * 0.35} ${y + 5 - 9 * a} 17 ${y + 4}Z`;
  return (
    <path d={wave(1)} fill={color}>
      <animate attributeName="d" values={[1, -1, 1].map(wave).join(";")} dur={dur} repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" keyTimes="0;.5;1" />
    </path>
  );
}

function Spikes({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${FLOOR})`}>
      {[-20, -6, 8].map((i) => (
        <g key={i}>
          <path d={`M${i} 0L${i + 7} -30L${i + 14} 0Z`} fill={INK} />
          <path d={`M${i + 4} -18L${i + 7} -31L${i + 10} -18L${i + 7} -14Z`} fill={RED} />
        </g>
      ))}
      <path d="M-24 0V-5H26V0Z" fill={INK} />
    </g>
  );
}

function Gate({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${FLOOR})`}>
      <path d="M-24 0V-150M24 0V-150" stroke="#8e2415" strokeWidth="6" />
      <path d="M-44 -156Q0 -146 44 -156L40 -144Q0 -137 -40 -144Z" fill={INK} />
      <path d="M-34 -132H34V-126H-34Z" fill={RED} />
      <path d="M-24 -122H24V-50H-24Z" fill="#332b2b" />
      <path d="M-24 -108H24M-24 -94H24M-24 -80H24M-24 -66H24" stroke="#6b594c" strokeWidth="1.6" />
      <path d="M-32 -52H32V-43H-32Z" fill={INK} />
      <path d="M-27 -43h11l-5.500 10ZM-10 -43h11l-5.500 10ZM7 -43h11l-5.500 10Z" fill={RED} />
    </g>
  );
}

function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="6.500" fill="#914611" />
      <circle r="5.200" fill="#ffcc45" />
      <path d="M0 -3L2.500 0L0 3L-2.500 0Z" fill="#9d4516" />
    </g>
  );
}

const LEAP = 0.62; // the size of the runner
// The spikes pass at 1.2 s, the gate at 3.0 s.
const SPIKES = RUNNER + (WAY * 1.2) / 4;
const GATE = RUNNER + (WAY * 3) / 4;

export default function RoninRushPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="rr-mist" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={PAPER} stopOpacity="0" />
          <stop offset="1" stopColor={PAPER} />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill={PAPER} />
      <circle cx="150" cy="78" r="60" fill={RED} />
      <path d="M-5 128L30 84L52 106L84 66L128 122L170 92L204 118L236 80L268 116V170H-5Z" fill="#8d8078" opacity=".55" />
      <path d="M-5 146L26 122L64 142L110 116L156 144L196 124L268 146V170H-5Z" fill="#5d5350" opacity=".6" />
      <rect y="96" width="260" height="64" fill="url(#rr-mist)" />

      {/* the roof and what stands on it */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 0;${-WAY} 0`} {...loop} />
        {[-WAY, 0, WAY].map((at) => (
          <g key={at} transform={`translate(${at} 0)`}>
            <Gate x={GATE} />
            <Spikes x={SPIKES} />
            {[-46, -24, 0, 24, 46].map((x, i) => (
              <Coin key={x} x={SPIKES + x} y={FLOOR - [48, 74, 84, 74, 48][i]} />
            ))}
          </g>
        ))}
        {Array.from({ length: (WAY * 2) / 24 }, (_, i) => (
          <g key={i} transform={`translate(${i * 24 - 24} ${FLOOR})`}>
            <path d="M0 0H25V50H0Z" fill={INK} />
            <path d="M2 2H21V14H2ZM2 18H21V30H2Z" fill="#4a413d" />
            <circle cx="5" cy="12" r="4" fill="#75675c" />
            <circle cx="5" cy="28" r="4" fill="#75675c" />
          </g>
        ))}
      </g>

      {/* the ronin: up over the spikes, down under the gate */}
      <g transform={`translate(${RUNNER} ${FLOOR - 28})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;0 -46;0 0;0 0;0 13;0 13;0 0;0 0"
            keyTimes="0;.18;.3;.42;.62;.66;.83;.88;1"
            calcMode="spline"
            keySplines="0 0 1 1;.2 .7 .5 1;.5 0 .8 .3;0 0 1 1;.3 0 .7 1;0 0 1 1;.3 0 .7 1;0 0 1 1"
            {...loop}
          />
          <g transform={`scale(${LEAP})`}>
            <g>
              <animate attributeName="opacity" values="1;0;1;1" keyTimes="0;.65;.85;1" calcMode="discrete" {...loop} />
              <Leg from={5} color="#3a302f" />
              <Leg from={0} color={INK} />
            </g>
            <path d="M2 -2L26 4L52 9M0 0L-8 -6L14 12" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0">
              <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.65;.85;1" calcMode="discrete" {...loop} />
            </path>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;0;-8;0;0;48;48;0;0" keyTimes="0;.18;.3;.42;.62;.66;.83;.88;1" {...loop} />
              <Scarf y={-30} length={104} color="#a51d0c" dur=".8s" />
              <path d="M-84 -20Q-52 -10 -22 -9V-5Q-54 -6 -84 -20Z" fill={INK} />
              <path d="M-26 -14H-22V0H-26ZM-22 -9H-6V-4H-22Z" fill={INK} />
              <path d="M10 -24L-8 -16L-14 -7" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M-5 0Q-1 -15 10 -32L24 -28Q27 -19 13 -8L7 5L-8 9L-25 15L-17 6L-31 9L-14 0Z" fill={INK} />
              <path d="M16 -22L30 -10L42 -20" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14 -32Q12 -44 23 -48Q36 -51 37 -39L39 -36L36 -35L34 -28L28 -26L24 -23Z" fill={INK} />
              <path d="M25 -39L37 -40L35 -35.500Z" fill="#ffe5b5" />
              <path d="M13 -39Q4 -43 10 -49Q14 -55 20 -46Q15 -38 -7 -48Q2 -39 13 -39Z" fill={INK} />
              <path d="M13 -34L30 -26L28 -20L12 -28Z" fill={RED} />
              <Scarf y={-26} length={132} color={RED} dur=".6s" />
            </g>
          </g>
        </g>
      </g>

      {/* maple leaves on the wind */}
      {[[30, 0], [96, 1.4], [170, 2.6], [232, 0.7]].map(([y, at]) => (
        <g key={y} opacity="0">
          <animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.1;.85;1" dur={DUR} begin={`${-at}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`275 ${y * 0.45};-20 ${y * 0.45 + 46}`} dur={DUR} begin={`${-at}s`} repeatCount="indefinite" />
          <path d="M0 3L-4 4L-3 2L-7 0L-4 0L-5 -4L-1 -2L0 -7L2 -2L5 -4L4 0L7 0L4 2L4 4L1 3L1 7Z" fill={RED}>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" repeatCount="indefinite" />
          </path>
        </g>
      ))}
    </svg>
  );
}
