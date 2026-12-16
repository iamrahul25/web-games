/** Card scene for Hill Hopper: Biscuit's jeep follows a hill that repeats every WIDE units, so the loop is seamless, and picks up coins. Jeep and driver are the game's own shapes, in metres with y up (public/hill-hopper/car.js). */
const DUR = "2.8s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const WIDE = 260, JEEP = 108, SCALE = 29;
const INK = "#33211f";

/** Points are [x, y], or [cx, cy, x, y] for a curve, as in the game. */
type Points = number[][];
const d = (p: Points) => p.map((q, i) => (q.length === 2 ? (i ? "L" : "M") : "Q") + q.join(" ")).join("");
const Skin = ({ p, fill, w = 0.05 }: { p: Points; fill: string; w?: number }) => <path d={`${d(p)}Z`} fill={fill} stroke={INK} strokeWidth={w} />;
/** An outlined stroke: ink below, colour on top. */
const Bar = ({ p, c, w, ink = w + 0.07 }: { p: Points; c: string; w: number; ink?: number }) => (
  <>
    <path d={d(p)} stroke={INK} strokeWidth={ink} fill="none" />
    <path d={d(p)} stroke={c} strokeWidth={w} fill="none" />
  </>
);

const EAR: Points = [[-0.05, 0.05], [-0.36, 0.1, -0.44, -0.04], [-0.48, -0.17, -0.34, -0.18], [-0.16, -0.17, 0.03, -0.07]];
const SPRING: Points = [[0, 0.3], [-0.13, 0.24], [0.13, 0.16], [-0.13, 0.08], [0.13, 0], [-0.13, -0.08], [0, -0.16]];

/** The jeep with Biscuit at the wheel. `spin` is how far the wheels turn in a loop, in degrees. */
export function Jeep({ spin = 0 }: { spin?: number }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[-1.2, 1.3].map((x) => (
        <path key={x} d={`M${x - 0.6} -.2A.62 .62 0 0 0 ${x + 0.6} -.2Z`} fill="#3a2b30" transform="matrix(1 0 0 -1 0 -.4)" />
      ))}
      <path d="M-1.500-.34h3.050v.24H-1.500z" fill="#3a2b30" />
      <Skin p={[[-1.99, 0.02], [-1.99, 0.52, -1.93, 0.52], [-1.8, 0.52], [-1.74, 0.52, -1.74, 0.45], [-1.74, -0.02], [-1.8, -0.1, -1.87, -0.1], [-1.99, -0.1, -1.99, 0.02]]} fill="#2d2931" />
      <Skin p={[[-0.78, 0.2], [-0.84, 0.86], [-0.82, 0.97, -0.7, 0.95], [-0.58, 0.93, -0.58, 0.84], [-0.5, 0.25]]} fill="#7a4a33" />
      {/* Biscuit */}
      <Bar p={[[-0.34, 0.74], [-0.6, 0.86, -0.78, 0.72], [-0.92, 0.62, -1.08, 0.74]]} c="#25a79c" w={0.1} />
      <Skin p={[[-0.58, 0.2], [-0.62, 0.55, -0.46, 0.72], [-0.3, 0.8, -0.16, 0.7], [-0.04, 0.5, -0.06, 0.2]]} fill="#3c5aa6" />
      <path d="M.36 .3L.2 .5M.1 .35L.3 .69" stroke={INK} strokeWidth=".075" />
      <Bar p={[[-0.32, 0.6], [-0.16, 0.36, 0.17, 0.56]]} c="#4a6cc0" w={0.125} />
      <circle cx=".17" cy=".56" r=".078" fill="#f2c27d" stroke={INK} strokeWidth=".035" />
      <Bar p={[[-0.3, 0.68], [-0.28, 0.92]]} c="#dd9c52" w={0.17} />
      <rect x="-.47" y=".68" width=".34" height=".14" rx=".06" fill="#2fbcae" stroke={INK} strokeWidth=".04" />
      <g transform="translate(-.28 1.02)">
        <Skin p={[[-0.25, -0.06], [-0.28, 0.2, -0.06, 0.25], [0.12, 0.28, 0.19, 0.11], [0.36, 0.1, 0.41, 0.01], [0.44, -0.1, 0.3, -0.14], [0.1, -0.22, -0.04, -0.22], [-0.22, -0.22, -0.25, -0.06]]} fill="#e9ab5e" w={0.045} />
        <path d="M.1-.11Q.22-.2 .38-.07Q.34-.15 .28-.16Q.16-.19 .1-.11Z" fill="#fff0d3" />
        <path d="M.08-.08Q.22-.14 .37-.07" stroke={INK} strokeWidth=".03" fill="none" />
        <ellipse cx=".385" cy=".02" rx=".068" ry=".062" fill={INK} />
        <Bar p={[[-0.25, 0.07], [0.06, 0.11]]} c="#7a4a33" w={0.05} ink={0.1} />
        <circle cx=".1" cy=".1" r=".105" fill="#eefcff" stroke={INK} strokeWidth=".03" />
        <circle cx=".1" cy=".1" r=".081" fill="none" stroke="#ffc94d" strokeWidth=".024" />
        <circle cx=".122" cy=".1" r=".034" fill={INK} />
        <g transform="translate(-.1 .17)">
          <g>
            {spin > 0 && <animateTransform attributeName="transform" type="rotate" values="14;-12;22;-4;14" {...loop} dur="0.7s" />}
            <Skin p={EAR} fill="#a8662f" w={0.04} />
          </g>
        </g>
      </g>
      {/* body */}
      <path d="M.52 .42L.36 .93L.42 .95L.6 .44Z" fill="#cdf0fa" opacity=".6" />
      <Bar p={[[0.55, 0.42], [0.385, 0.95]]} c="#ffe9bf" w={0.045} ink={0.1} />
      <Skin p={[[-1.5, 0.4], [-1.5, 0.74], [-1.2, 0.74], [-1.2, 0.4]]} fill="#3f9c8f" w={0.045} />
      <Skin
        p={[[-1.76, -0.08], [-1.78, 0.34], [-1.78, 0.41, -1.7, 0.41], [-0.95, 0.41], [-0.84, 0.41, -0.78, 0.3], [-0.68, 0.12, -0.5, 0.12], [0.1, 0.12], [0.27, 0.12, 0.32, 0.28], [0.38, 0.46, 0.52, 0.46], [1.1, 0.44], [1.66, 0.4, 1.76, 0.31], [1.83, 0.2, 1.8, -0.02], [1.78, -0.1], [1.8, 0.33, 1.3, 0.33], [0.76, 0.33, 0.7, -0.3], [0.7, -0.38, 0.62, -0.38], [-0.52, -0.38], [-0.6, -0.38, -0.62, -0.3], [-0.66, 0.33, -1.2, 0.33], [-1.7, 0.33, -1.76, -0.08]]}
        fill="#f4632f"
        w={0.06}
      />
      <path d="M-.6-.02H.3L.42 .24L.7 .23L.69 .3L.38 .31L.26 .05H-.62ZM-.58-.35H.66L.69-.22H-.61Z" fill="#c23c20" opacity=".55" />
      <path d="M-.52 .03H.1Q.32 .03 .41 .27L.75 .25V.31L.38 .33Q.28 .1 .1 .1H-.52Z" fill="#ffe9bf" />
      <circle cx="-.14" cy="-.16" r=".15" fill="#fff3d6" stroke={INK} strokeWidth=".03" />
      <path d="M-.2-.2a.06.046 0 1 0 .12 0a.06.046 0 1 0-.12 0M-.24-.145a.025.025 0 1 0 .05 0a.025.025 0 1 0-.05 0M-.193-.1a.025.025 0 1 0 .05 0a.025.025 0 1 0-.05 0M-.137-.1a.025.025 0 1 0 .05 0a.025.025 0 1 0-.05 0M-.09-.145a.025.025 0 1 0 .05 0a.025.025 0 1 0-.05 0" fill="#2f8f8b" />
      <circle cx="1.75" cy=".13" r=".09" fill="#fff4b5" stroke={INK} strokeWidth=".035" />
      {[-1.2, 1.3].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d={d(SPRING)} stroke={INK} strokeWidth=".09" fill="none" />
          <path d={d(SPRING)} stroke="#ffcf45" strokeWidth=".048" fill="none" />
          <Bar p={[[-0.6, -0.1], [-0.56, 0.33, -0.24, 0.37], [0.2, 0.37], [0.46, 0.35, 0.54, 0.14]]} c="#4a4250" w={0.08} ink={0.16} />
          <g transform="translate(0 -.42)">
            <circle r=".45" fill="#231f26" />
            <circle r=".36" fill="none" stroke="#3d3843" strokeWidth=".05" />
            <g>
              {spin > 0 && <animateTransform attributeName="transform" type="rotate" from="0" to={-spin} {...loop} />}
              <circle r=".437" fill="none" stroke="#231f26" strokeWidth=".07" strokeDasharray=".078 .047" strokeLinecap="butt" />
              <circle r=".265" fill="#f6d089" stroke="#8f5f1c" strokeWidth=".025" />
              <circle r=".2" fill="#6d4a2a" />
              {[0, 72, 144, 216, 288].map((a) => (
                <path key={a} d="M0-.055L.215-.034V.034L0 .055Z" fill="#f9dfa6" transform={`rotate(${a})`} />
              ))}
              <circle r=".08" fill="#fff0c8" stroke="#8f5f1c" strokeWidth=".03" />
            </g>
          </g>
        </g>
      ))}
    </g>
  );
}

const round = (n: number) => Math.round(n * 100) / 100;
const hill = (x: number) => 152 - 15 * Math.sin((x / WIDE) * Math.PI * 2) - 4.5 * Math.sin((x / WIDE) * Math.PI * 4 + 1);
const steps = Array.from({ length: 27 }, (_, i) => i * 20);
/** The hill's edge from 0 to two widths, moved down by `by`. */
const edge = (by: number) => steps.map((x) => `${x ? "L" : "M"}${x} ${round(hill(x) + by)}`).join("");
const ride = Array.from({ length: 21 }, (_, i) => {
  const x = JEEP + (i / 20) * WIDE, a = hill(x - 36), b = hill(x + 36);
  return { y: round((a + b) / 2), turn: round((Math.atan2(b - a, 72) * 180) / Math.PI) };
});
const COINS = [212, 230, 248, 266, 284];

export default function HillHopperPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hh-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3d9fdc" />
          <stop offset="0.5" stopColor="#7cc9ec" />
          <stop offset="0.8" stopColor="#e6f2dc" />
        </linearGradient>
        <linearGradient id="hh-soil" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a56b3d" />
          <stop offset="1" stopColor="#5f3624" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#hh-sky)" />
      <circle cx="206" cy="38" r="30" fill="#fff4c8" opacity=".35" />
      <circle cx="206" cy="38" r="17" fill="#fff6ce" />
      <g fill="#fff">
        <path d="M18 52a11 11 0 0 1 18-8 14 14 0 0 1 26 3 8 8 0 0 1 3 15H24a7 7 0 0 1-6-10z" />
        <path d="M128 34a8 8 0 0 1 14-5 10 10 0 0 1 18 3 6 6 0 0 1 1 11h-29a6 6 0 0 1-4-9z" opacity=".8" />
      </g>
      <path d="M-10 130L34 84L58 106L96 72L136 112L168 88L214 118L240 96L280 130Z" fill="#9cc8dc" />
      {/* farmland passes at half the speed */}
      <g>
        <animateTransform attributeName="transform" type="translate" from="0 0" to="-130 0" {...loop} />
        {[0, 130, 260].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 122Q32 96 65 116T130 122V200H0Z" fill="#93c45e" />
            <path d="M16 112Q34 102 50 109L58 126H20Z" fill="#e6d676" />
            <path d="M84 121l20 2 10 14H80Z" fill="#c5d86e" />
            <path d="M66 113a7 7 0 0 1 14 2a5 5 0 0 1-2 9H66a5.500 5.500 0 0 1 0-11z" fill="#469249" />
          </g>
        ))}
      </g>
      {/* the hill, with what stands on it */}
      <g>
        <animateTransform attributeName="transform" type="translate" from="0 0" to={`${-WIDE} 0`} {...loop} />
        {[58, 58 + WIDE].map((x) => (
          <g key={x} transform={`translate(${x} ${round(hill(x))})`}>
            <path d="M-4 3L-3-34H4L5 3Z" fill="#7a4d33" />
            <path d="M-24-38a13 13 0 0 1 4-24a17 17 0 0 1 32-6a15 15 0 0 1 13 27a14 14 0 0 1-22 8a15 15 0 0 1-27-5z" fill="#2f7440" />
            <path d="M-18-44a10 10 0 0 1 5-17a13 13 0 0 1 24-4a11 11 0 0 1 8 19a11 11 0 0 1-17 5a12 12 0 0 1-20-3z" fill="#469249" />
            <path d="M-10-56a7 7 0 0 1 8-9a8 8 0 0 1 14 2a7 7 0 0 1-5 10a8 8 0 0 1-17-3z" fill="#a7d765" />
          </g>
        ))}
        <path d={`${edge(0)}V210H0Z`} fill="url(#hh-soil)" />
        {[0, WIDE].map((x) => (
          <g key={x} fill="#bb9871">
            <ellipse cx={x + 34} cy="176" rx="6" ry="4" />
            <ellipse cx={x + 118} cy="186" rx="5" ry="3.500" />
            <ellipse cx={x + 176} cy="190" rx="7" ry="4" />
            <ellipse cx={x + 232} cy="186" rx="4" ry="3" />
          </g>
        ))}
        <path d={edge(5)} fill="none" stroke="#2f6f2e" strokeWidth="12" strokeDasharray="7 3" />
        <path d={edge(3)} fill="none" stroke="#4a9734" strokeWidth="11" />
        <path d={edge(1)} fill="none" stroke="#74bd3d" strokeWidth="7" />
        <path d={edge(-2)} fill="none" stroke="#b9e25a" strokeWidth="2" />
        {/* a coin goes when the bumper gets to it; its twin one width on stays */}
        {COINS.flatMap((x) => {
          const t = round((x - JEEP - 44) / WIDE);
          return [x, x + WIDE].map((at) => (
            <g key={at} transform={`translate(${at} ${round(hill(x) - 19)})`}>
              {at === x && <animate attributeName="opacity" values="1;0;0" keyTimes={`0;${t};1`} calcMode="discrete" {...loop} />}
              <circle cy=".8" r="7" fill="#b5651d" />
              <circle r="6.500" fill="#ffd34d" stroke="#b5651d" />
              <circle r="4" fill="none" stroke="#fff0a8" strokeWidth="1.300" />
            </g>
          ));
        })}
      </g>
      {/* the jeep */}
      <g transform={`translate(${JEEP} 0)`}>
        <g transform={`translate(0 ${ride[0].y})`}>
          <animateTransform attributeName="transform" type="translate" values={ride.map((r) => `0 ${r.y}`).join(";")} {...loop} />
          <g transform={`rotate(${ride[0].turn})`}>
            <animateTransform attributeName="transform" type="rotate" values={ride.map((r) => r.turn).join(";")} {...loop} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx="-48" cy="-5" r="5" fill="#d6b080">
                <animate attributeName="r" from="2" to="9" dur=".6s" begin={`${-i * 0.2}s`} repeatCount="indefinite" />
                <animate attributeName="cx" from="-42" to="-74" dur=".6s" begin={`${-i * 0.2}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" from=".75" to="0" dur=".6s" begin={`${-i * 0.2}s`} repeatCount="indefinite" />
              </circle>
            ))}
            <g transform={`translate(0 ${round(-0.88 * SCALE)}) scale(${SCALE} ${-SCALE})`}>
              <Jeep spin={1080 + 144} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
