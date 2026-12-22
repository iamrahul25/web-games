/** Card scene for Fuseline: first person in the depot yard. Three rivals lean out from behind the crates, one after the other, and the rifle answers with a short burst each time. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

/** Where each rival leans out, how big it is there, which side it comes from, when the burst starts (share of the loop), and where its crates hide it. */
const RIVALS = [
  { x: 92, y: 88, size: 0.62, from: -16, at: 0.16, floor: 122 },
  { x: 168, y: 84, size: 0.5, from: 15, at: 0.47, floor: 116 },
  { x: 56, y: 98, size: 0.92, from: -26, at: 0.79, floor: 158 },
];
const BURST = [0, 0.02, 0.04];
/** Shots of all bursts, in order. */
const SHOTS = RIVALS.flatMap((r) => BURST.map((b) => r.at + b));
const t = (list: number[]) => list.map((n) => +n.toFixed(4)).join(";");

/** The view swings to each rival and holds there. */
const AIM_T = [0, 0.1, 0.24, 0.4, 0.55, 0.72, 0.87, 1];
const AIM = [2, 0, 0, 1, 1, 2, 2, 2].map((i) => RIVALS[i]);
const MID = { x: 130, y: 86 };

/** One value while a shot leaves and another the rest of the time. */
const flash = (off: string, on: string) => ({
  values: [off, ...SHOTS.flatMap(() => [on, off])].join(";"),
  keyTimes: t([0, ...SHOTS.flatMap((s) => [s, s + 0.009])]),
});

function Rival() {
  return (
    <g>
      <path d="M-17 62 -13 22Q-12 12 0 12T13 22L17 62Z" fill="#7d8894" />
      <path d="M-12 24Q-22 28 -21 42L-6 40M12 24Q21 28 17 41L4 42" fill="none" stroke="#5f6a76" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-9 20h18l-2 18h-14z" fill="#aab4be" />
      <circle cy="28" r="3.2" fill="#7fe9ff" />
      <path d="M-11 6Q-12-14 0-14T11 6Q9 14 0 14T-11 6Z" fill="#8f9aa6" />
      <path d="M-9-2h18v5q-9 4-18 0z" fill="#132027" />
      <path d="M-8-1h16v2.6q-8 3-16 0z" fill="#7fe9ff" />
      <path d="M-16 36h30v6h-30z" fill="#20282d" />
      <path d="M-26 37.5h12v3h-12z" fill="#3b464d" />
    </g>
  );
}

const Crate = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect width="40" height="40" fill="#94683f" />
    <path d="M0 13h40M0 26h40" stroke="#6f4a2b" strokeWidth="1.5" />
    <path d="M0 0h5v40h-5zM35 0h5v40h-5z" fill="#35291f" />
    <path d="M5 0h30v3h-30z" fill="#b98a58" />
  </g>
);

export default function FuselinePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="fuse-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d9cc4" />
          <stop offset="1" stopColor="#d9e3e4" />
        </linearGradient>
        <linearGradient id="fuse-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a08a78" />
          <stop offset="1" stopColor="#5d5049" />
        </linearGradient>
        <radialGradient id="fuse-flash">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".35" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#ff7b2e" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the yard, which moves the other way when the player turns */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={AIM.map((r) => `${MID.x - r.x} ${(MID.y - r.y - 9 * r.size).toFixed(1)}`).join(";")} keyTimes={t(AIM_T)} calcMode="spline" keySplines={AIM_T.slice(1).map(() => ".4 0 .2 1").join(";")} {...loop} />
        <rect x="-90" y="-30" width="430" height="150" fill="url(#fuse-sky)" />
        <path d="M-90 0 40 28V118H-90z" fill="#d18f4d" />
        <path d="M-90 -11 40 22V29L-90 0z" fill="#8a7356" />
        <path d="M-40 34l18 3v28l-18 2zM2 42l14 2v22l-14 1z" fill="#1d3446" />
        <path d="M200 34 340 6V120H200z" fill="#b0593f" />
        <path d="M200 28 340 -5V6L200 35z" fill="#7c4636" />
        <path d="M222 48l16-3v24l-16 1zM262 40l22-4v30l-22 1z" fill="#1d3446" />
        <path d="M40 46h160v70H40z" fill="#dcc39a" />
        <path d="M40 42h160v6H40z" fill="#a78f6c" />
        <path d="M58 62h18v20H58zM112 62h18v20h-18z" fill="#24465c" />
        <path d="M142 70h44v44h-44z" fill="#3f6f8f" />
        <path d="M148 70v44M155 70v44M162 70v44M169 70v44M176 70v44" stroke="#2f5871" strokeWidth="2" />
        <path d="M-90 112H340V260H-90z" fill="url(#fuse-floor)" />
        <path d="M-90 122H340M-90 136H340M-90 156H340M-90 184H340M-20 112-140 260M40 112-40 260M100 112 70 260M160 112 190 260M220 112 300 260" stroke="#4b403a" strokeOpacity=".4" strokeWidth="1.5" />

        {[1, 0, 2].map((i) => {
          const r = RIVALS[i], out = r.at - 0.09, fall = r.at + 0.05;
          return (
            <g key={i}>
              <clipPath id={`fuse-behind-${i}`}>
                <path d={`M-90-30H340V${r.floor}H-90z`} />
              </clipPath>
              <g clipPath={`url(#fuse-behind-${i})`}><g transform={`translate(${r.x} ${r.y}) scale(${r.size})`}>
                <g>
                  <animateTransform attributeName="transform" type="translate" values={`${r.from * 1.9} 4;${r.from * 1.9} 4;0 0;0 0;${-r.from * 0.3} 74;${r.from * 1.9} 74;${r.from * 1.9} 4`} keyTimes={t([0, out, out + 0.05, fall, fall + 0.07, fall + 0.08, 1])} {...loop} />
                  <Rival />
                </g>
              </g></g>
              {i === 1 && <Crate x={176} y={84} s={0.92} />}
              {i === 0 && (
                <>
                  <Crate x={46} y={92} s={0.86} />
                  <Crate x={84} y={106} s={0.72} />
                  <Crate x={144} y={102} s={0.72} />
                </>
              )}
              {i === 2 && (
                <>
                  <Crate x={-34} y={102} s={1.55} />
                  <Crate x={24} y={126} s={1.5} />
                </>
              )}
            </g>
          );
        })}
      </g>

      {/* the rifle, kicking with every shot */}
      <g>
        <animateTransform attributeName="transform" type="translate" {...flash("0 0", "3 5")} calcMode="discrete" {...loop} />
        <circle cx="150" cy="116" r="24" fill="url(#fuse-flash)" opacity="0">
          <animate attributeName="opacity" {...flash("0", "1")} calcMode="discrete" {...loop} />
        </circle>
        <path d="M148 118l9-3 34 40-14 12z" fill="#343d43" />
        <path d="M150 114l5-2 6 8-6 3z" fill="#1c2226" />
        <path d="M168 134l20-10 62 66 4 26h-54z" fill="#4c585f" />
        <path d="M188 124l62 66 14-4-64-66z" fill="#66757d" />
        <path d="M180 126l7-3 1-11 5-1 2 14-7 8z" fill="#2a3237" />
        <path d="M204 150l18-7 10 11-17 8z" fill="#11181b" />
        <path d="M208 151l13-5 6 7-13 5z" fill="#ff7b2e" />
        <path d="M176 156l20 16-12 28h-20l4-24z" fill="#3a4449" />
        <path d="M120 206q14-34 46-42l18 12-6 30z" fill="#8f9aa6" />
        <path d="M140 200q8-16 24-22" fill="none" stroke="#7fe9ff" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* the sight */}
      <g stroke="#7dffb0" strokeWidth="2.2" strokeLinecap="round" transform={`translate(${MID.x} ${MID.y})`}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d="M0-6v-7" transform={`rotate(${i * 90})`}>
            <animate attributeName="d" {...flash("M0-6v-7", "M0-10v-7")} calcMode="discrete" {...loop} />
          </path>
        ))}
      </g>
      <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0" transform={`translate(${MID.x} ${MID.y})`}>
        <path d="M5 5l6 6M-5 5l-6 6M5-5l6-6M-5-5l-6-6" />
        <animate attributeName="opacity" values="0;1;0;1;0;1;0" keyTimes={t([0, ...RIVALS.flatMap((r) => [r.at + 0.04, r.at + 0.09])])} calcMode="discrete" {...loop} />
      </g>
    </svg>
  );
}
