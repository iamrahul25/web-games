/** Card scene for Gulpington: a hole glides through a model village and swallows a cone, a postbox, a car and a whole house, wider after every bite. Everything loops on one clock. */
const SECONDS = 6;
const DUR = `${SECONDS}s`;
const at = (...t: number[]) => t.map((s) => (s / SECONDS).toFixed(4)).join(";");
const EASE = "0.45 0 0.35 1";
const ease = (n: number) => Array(n - 1).fill(EASE).join(";");

/** When the hole is where (s), and how wide it is. */
const PATH: [number, number, number, number][] = [
  [0, 26, 168, 13], [0.75, 62, 152, 13], [1, 62, 152, 13], [1.25, 64, 151, 18],
  [1.8, 102, 170, 18], [2.05, 102, 170, 18], [2.3, 104, 169, 27],
  [3.05, 158, 149, 27], [3.3, 158, 149, 27], [3.6, 160, 147, 50],
  [4.25, 186, 106, 50], [4.75, 186, 106, 50], [5, 186, 106, 56], [5.35, 186, 106, 56], [5.6, 186, 106, 0], [5.61, 26, 168, 0], [6, 26, 168, 13],
];
const TIMES = at(...PATH.map((p) => p[0]));

/** Something standing on the ground at x, y: it drops into a hole r wide at `eaten`, and is back for the next loop. */
function Toy({ id, x, y, r, eaten, deep, tilt = 8, children }: { id: string; x: number; y: number; r: number; eaten: number; deep: number; tilt?: number; children: React.ReactNode }) {
  const fall = 0.34 + deep / 420;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}>
        <path d={`M-130 -200H130V0H${r}A${r} ${r * 0.6} 0 0 1 ${-r} 0H-130Z`} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${deep};0 ${deep};0 ${-14};0 0;0 0`} keyTimes={at(0, eaten, eaten + fall, 5.62, 5.63, 5.85, SECONDS)} calcMode="spline" keySplines="0 0 1 1;0.6 0 1 0.7;0 0 1 1;0 0 1 1;0.5 0 0.8 0.6;0 0 1 1" dur={DUR} repeatCount="indefinite" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values={`0;0;${tilt};0;0`} keyTimes={at(0, eaten - 0.1, eaten + fall, 5.62, SECONDS)} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={at(0, eaten + fall, eaten + fall + 0.01, 5.62, 5.63, SECONDS)} dur={DUR} repeatCount="indefinite" />
            {children}
          </g>
        </g>
      </g>
    </g>
  );
}

const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="5" cy="1" rx="16" ry="6" fill="#23301a" opacity="0.28" />
    <path d="M-3 0V-14H3V0Z" fill="#7b4f2c" />
    <circle cy="-25" r="15" fill="#3f7d3a" />
    <circle cx="-4" cy="-29" r="9.5" fill="#57994a" />
  </g>
);

const Puff = ({ x, y, t, r, c, n = 7 }: { x: number; y: number; t: number; r: number; c: string; n?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const [px, py] = [Math.cos(a), Math.sin(a) * 0.6].map((v) => Math.round(v * 100) / 100);
      return (
        <circle key={i} r={r * 0.13} fill={c} opacity="0">
          <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes={at(0, t, t + 0.04, t + 0.5, SECONDS)} dur={DUR} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`${x + px * r} ${y + py * r};${x + px * r} ${y + py * r};${x + px * r * 1.5} ${y + py * r * 1.5 - 12};${x} ${y}`} keyTimes={at(0, t, t + 0.5, SECONDS)} dur={DUR} repeatCount="indefinite" />
        </circle>
      );
    })}
  </>
);

export default function GulpingtonPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="gp-in" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6a45c4" />
          <stop offset="0.42" stopColor="#25133f" />
          <stop offset="1" stopColor="#0d0716" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="#80ad59" />

      {/* the road, its pavements and the side street */}
      <path d="M-4 133H264V196H-4Z" fill="#ded3bb" />
      <path d="M96 -4H136L122 140H62Z" fill="#ded3bb" />
      <path d="M103 -4H129L114 150H71Z" fill="#666a73" />
      <path d="M-4 140H264V190H-4Z" fill="#666a73" />
      <path d="M-4 165H264" stroke="#f5f1e4" strokeWidth="2.6" strokeDasharray="15 12" />
      <path d="M116 4 94 128" stroke="#f5f1e4" strokeWidth="2.2" strokeDasharray="11 10" />

      {/* houses that are still too big */}
      <g>
        <path d="M14 112H82L90 118H24Z" fill="#23301a" opacity="0.28" />
        <path d="M12 62H70V112H12Z" fill="#f0d9a8" />
        <path d="M70 62 82 54V106L70 112Z" fill="#cfb480" />
        <path d="M6 64 22 34H68L76 64Z" fill="#35718a" />
        <path d="M76 64 68 34 88 56Z" fill="#275a70" />
        <path d="M20 73H33V88H20ZM49 73H62V88H49Z" fill="#8fd0e6" stroke="#fff" strokeWidth="2.4" />
        <path d="M36 88H47V112H36Z" fill="#2f7f5c" />
      </g>
      <Tree x={94} y={40} s={0.7} />
      <Tree x={148} y={54} s={0.85} />
      <Tree x={244} y={66} />
      <Tree x={8} y={130} s={0.75} />

      {/* the hole */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={PATH.map((p) => `${p[1]} ${p[2]}`).join(";")} keyTimes={TIMES} calcMode="spline" keySplines={ease(PATH.length)} dur={DUR} repeatCount="indefinite" />
        <g transform="scale(1.3)">
          <animateTransform attributeName="transform" type="scale" values={PATH.map((p) => p[3] / 10).join(";")} keyTimes={TIMES} calcMode="spline" keySplines={ease(PATH.length)} dur={DUR} repeatCount="indefinite" />
          <ellipse rx="11.3" ry="6.9" fill="#fff" opacity="0.9" />
          <ellipse rx="10.9" ry="6.6" fill="#9a6bff" />
          <ellipse rx="9.9" ry="5.9" fill="url(#gp-in)" />
        </g>
      </g>

      {/* the house it ends up swallowing */}
      <Toy id="gp-c4" x={186} y={106} r={50} eaten={4.3} deep={120} tilt={5}>
        <path d="M-30 14H30V-30H-30Z" fill="#fbf3e4" />
        <path d="M30 14 42 6V-36L30 -30Z" fill="#d6c7ac" />
        <path d="M-37 -28-20 -60H26L37 -28Z" fill="#d1513a" />
        <path d="M37 -28 26 -60 48 -38Z" fill="#a63c2a" />
        <path d="M6 -70H16V-52H6Z" fill="#a9694a" />
        <path d="M-22 -19H-9V-4H-22ZM10 -19H23V-4H10Z" fill="#8fd0e6" stroke="#35718a" strokeWidth="2.4" />
        <path d="M-5 14V-8H6V14Z" fill="#35718a" />
      </Toy>
      <Puff x={186} y={106} t={4.6} r={52} c="#f2ead8" n={11} />

      {/* a car */}
      <Toy id="gp-c3" x={158} y={149} r={27} eaten={3.05} deep={62} tilt={14}>
        <ellipse cx="2" cy="8" rx="25" ry="5" fill="#1d1f26" opacity="0.35" />
        <path d="M-23 3V-6Q-23 -10 -18 -10H-13L-8 -19H9L15 -10H19Q24 -9 24 -4V3Z" fill="#f2b51d" />
        <path d="M-9 -10-5.500 -16.500H0V-10ZM3 -10V-16.500H7.500L11 -10Z" fill="#dff4fb" />
        <circle cx="-13" cy="4" r="5.500" fill="#23252d" /><circle cx="13" cy="4" r="5.500" fill="#23252d" />
        <circle cx="-13" cy="4" r="2" fill="#cfd3da" /><circle cx="13" cy="4" r="2" fill="#cfd3da" />
        <circle cx="22" cy="-4" r="1.800" fill="#fff" />
      </Toy>
      <Puff x={160} y={147} t={3.35} r={34} c="#ffc51f" />

      {/* a postbox */}
      <Toy id="gp-c2" x={102} y={170} r={18} eaten={1.8} deep={52} tilt={-10}>
        <path d="M-8 5V-22Q-8 -29 0 -29T8 -22V5Z" fill="#d4281f" />
        <path d="M-9.500 -21H9.500V-17.500H-9.500ZM-9.500 2H9.500V6H-9.500Z" fill="#a51b14" />
        <path d="M-5 -13H5" stroke="#2a0705" strokeWidth="2.400" />
        <path d="M-4.500 -9H4.500V-3H-4.500Z" fill="#fff" />
      </Toy>
      <Puff x={103} y={170} t={2.08} r={22} c="#ffc51f" />

      {/* a traffic cone */}
      <Toy id="gp-c1" x={62} y={152} r={13} eaten={0.75} deep={34} tilt={12}>
        <path d="M-8.500 4H8.500V1H-8.500Z" fill="#c9480c" />
        <path d="M-6 1-1.600 -17H1.600L6 1Z" fill="#ff7a1f" />
        <path d="M-4.200 -6.500-3 -11.500H3L4.200 -6.500Z" fill="#fff" />
      </Toy>
      <Puff x={63} y={152} t={1.02} r={16} c="#ffc51f" />
    </svg>
  );
}
