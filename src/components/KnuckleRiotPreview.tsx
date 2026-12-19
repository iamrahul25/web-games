/** Card scene for Knuckle Riot: two fighters from the game square up on the rooftop at sunset, Raze winds up and smashes Zari out of the picture, K.O., and she dashes back in for more. Everything loops on one clock. */
const DUR = "4.8s";
const INK = "#150c10";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

/** A cut-out from the game, shown between two moments of the loop (shares of it; from > to wraps around). */
const Cut = ({ src, show }: { src: string; show: [string, string] }) => (
  <image href={`/knuckle-riot/card/${src}.webp`} x="-105" y="-182" width="210" height="210" opacity="0">
    <animate attributeName="opacity" calcMode="discrete" values={show[1]} keyTimes={show[0]} {...loop} />
  </image>
);

const CITY = [[0, 66, 26], [24, 84, 20], [42, 72, 24], [64, 92, 18], [80, 80, 26], [104, 98, 20], [150, 96, 18], [166, 82, 24], [188, 70, 22], [208, 88, 20], [226, 62, 34]];
const COLORS = ["#b8342c", "#d8a23a", "#2f5e8c", "#4d7a55", "#8c3f6a", "#d86a2e", "#4a3d63"];

export default function KnuckleRiotPreview() {
  return (
    <svg viewBox="0 0 260 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="kr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2a63" />
          <stop offset="0.35" stopColor="#b04a63" />
          <stop offset="0.62" stopColor="#ff9a4a" />
        </linearGradient>
        <linearGradient id="kr-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4a56" />
          <stop offset="1" stopColor="#3a2b3d" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#kr-sky)" />
      <circle cx="134" cy="92" r="25" fill="#ffe9a6" />
      {CITY.map(([x, y, w]) => (
        <rect key={x} x={x} y={y} width={w} height={140 - y} fill="#5a3246" />
      ))}

      {/* the crowd behind the barrier */}
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i} fill={COLORS[(i * 3) % 7]}>
          <path d={`M${i * 12.4 - 2} 150v-24q0-8 5.500-8t5.500 8v24z`} />
          <circle cx={i * 12.4 + 3.5} cy="112" r="4.600" fill={i % 3 ? "#8a573c" : "#d9a07a"} />
          <path d={i % 2 ? `M${i * 12.4 - 1} 126l-3-19` : `M${i * 12.4 + 8} 126l3-20`} stroke={i % 3 ? "#8a573c" : "#d9a07a"} strokeWidth="3" strokeLinecap="round" />
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${i % 2 ? -4 : -2.5};0 0`} dur="0.6s" begin={`${-(i % 5) * 0.12}s`} repeatCount="indefinite" />
        </g>
      ))}
      <path d="M0 130H260M0 152H260M16 130v22M58 130v22M100 130v22M142 130v22M184 130v22M226 130v22" stroke={INK} strokeWidth="3" />
      <path d="M0 152H260V200H0Z" fill="url(#kr-roof)" />
      <ellipse cx="130" cy="180" rx="118" ry="15" fill="none" stroke="#ffc11f" strokeWidth="3.500" />

      {/* speed lines burst behind them when the smash lands */}
      <g opacity="0">
        <animate attributeName="opacity" calcMode="discrete" values="0;0.95;0" keyTimes="0;0.4167;0.5" {...loop} />
        <rect width="260" height="200" fill="#8f1f10" />
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i * Math.PI) / 9, p = (b: number) => `${(160 + Math.cos(b) * 260).toFixed(1)} ${(82 + Math.sin(b) * 260).toFixed(1)}`;
          return <path key={i} d={`M160 82L${p(a)}L${p(a + 0.09 + (i % 3) * 0.04)}Z`} fill={i % 2 ? "#ff7a1a" : "#ffd21f"} />;
        })}
      </g>

      <ellipse cx="80" cy="179" rx="34" ry="5" fill={INK} opacity="0.45" />
      {/* Zari: waits, is hit, flies off, dashes back */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="186 178;186 178;190 178;184 178;190 178;192 176;330 110;330 178;330 178;186 178;186 178" keyTimes="0;0.4166;0.43;0.45;0.47;0.5;0.63;0.64;0.86;0.94;1" {...loop} />
        <Cut src="zari_idle" show={["0;0.4167;0.8", "1;0;1"]} />
        <Cut src="zari_hit" show={["0;0.4167;0.5", "0;1;0"]} />
        <Cut src="zari_air" show={["0;0.5;0.64", "0;1;0"]} />
      </g>
      {/* Raze: waits, winds up, smashes, settles */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="76 178;76 178;66 178;104 178;104 178;76 178;76 178" keyTimes="0;0.31;0.4;0.4167;0.6;0.7;1" {...loop} />
        <Cut src="raze_idle" show={["0;0.3125;0.62", "1;0;1"]} />
        <Cut src="raze_wind" show={["0;0.3125;0.4167", "0;1;0"]} />
        <Cut src="raze_hit" show={["0;0.4167;0.62", "0;1;0"]} />
      </g>

      {/* the blow */}
      <g transform="translate(166 84)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="0;0;1.25;0.9;0;0" keyTimes="0;0.4166;0.435;0.48;0.51;1" {...loop} />
          <path d="M0-34 7-11 28-22 15-3 38 6 13 9 17 32 1 16-15 33-12 9-38 8-15-2-28-21-7-11Z" fill="#fff3d6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M0-18 4-6 15-11 8-1 20 4 7 5 8 17 0 8-8 17-6 5-20 4-8-1-14-11-4-6Z" fill="#ff8a1a" />
        </g>
        <circle r="10" fill="none" stroke="#fff3d6" opacity="0">
          <animate attributeName="r" values="10;10;80;80" keyTimes="0;0.4167;0.53;1" {...loop} />
          <animate attributeName="stroke-width" values="9;9;0;0" keyTimes="0;0.4167;0.53;1" {...loop} />
          <animate attributeName="opacity" calcMode="discrete" values="0;1;0" keyTimes="0;0.4167;0.53" {...loop} />
        </circle>
      </g>

      {/* K.O. */}
      <g transform="translate(176 92) rotate(-7)">
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.54;0.56;0.8;0.84;1" {...loop} />
          <animateTransform attributeName="transform" type="scale" values="2.2;2.2;0.94;1;1;1" keyTimes="0;0.54;0.575;0.6;0.84;1" {...loop} />
          <path d="M-62-26h14v20l14-20h16l-17 24 19 28h-17l-10-17-5 7v10h-14zM-13 14h13v12h-13zM25-27q21 0 21 22v10q0 22-21 22T4 5V-5q0-22 21-22zm0 12q-7 0-7 10V5q0 10 7 10t7-10V-5q0-10-7-10zM50 14h13v12H50z" fill="#ffd21f" stroke={INK} strokeWidth="7" strokeLinejoin="round" paintOrder="stroke" />
        </g>
      </g>

      {/* health bars */}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(260 0) scale(-1 1)" : undefined}>
          <path d="M14 12H118L113 23H9Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M14 12H118L113 23H9Z" fill="#ffc400">
            {i === 1 && <animate attributeName="d" values="M14 12H118L113 23H9Z;M14 12H118L113 23H9Z;M112 12H118L113 23H107Z;M112 12H118L113 23H107Z;M14 12H118L113 23H9Z;M14 12H118L113 23H9Z" keyTimes="0;0.4167;0.5;0.86;0.94;1" {...loop} />}
          </path>
        </g>
      ))}
    </svg>
  );
}
