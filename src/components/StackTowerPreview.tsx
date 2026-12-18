/** Card scene for Stack Tower: a slab slides in and drops, and its overhang is sliced off and tumbles away. The next
    slab lands perfectly with a ring of light, and the tower sinks one floor after each drop, so the loop is seamless. */
const DUR = "5.2s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const CX = 130;
const CY = 64; // the middle of the top face of the top floor
const S = 75; // half a slab's footprint
const K = 0.3; // how far the camera looks down
const T = 26; // one floor
const CUT = 34; // how far the first slab overshoots
const HOVER = 18; // a slab slides in this high, then drops
const FAR = 330; // where a slab waits, off the card
const r = (n: number) => Number(n.toFixed(2));
/** The screen point of x and z on the ground, y up. */
const p = (x: number, z: number, y: number) => `${r(CX + (x - z) * 0.866)},${r(CY + (x + z) * K - y)}`;
/** A move along the ground, as a translate. */
const along = (x: number, z: number, y = 0) => `${r((x - z) * 0.866)} ${r((x + z) * K - y)}`;

type Paint = { top: string; left: string; right: string };
const PINK: Paint = { top: "#ffb3c0", left: "#ff8fa3", right: "#df6a85" };
const PEACH: Paint = { top: "#ffd9a0", left: "#ffb86b", right: "#e8914a" };
/** Floors alternate, and two slabs drop per loop, so the sunk tower matches the one we started with. */
const paint = (level: number) => (Math.abs(level) % 2 ? PINK : PEACH);

function Slab({ level, c, x0 = -S, x1 = S }: { level: number; c: Paint; x0?: number; x1?: number }) {
  const hi = level * T;
  const lo = hi - T;
  return (
    <g>
      <polygon points={`${p(x1, -S, hi)} ${p(x1, S, hi)} ${p(x1, S, lo)} ${p(x1, -S, lo)}`} fill={c.right} />
      <polygon points={`${p(x0, S, hi)} ${p(x1, S, hi)} ${p(x1, S, lo)} ${p(x0, S, lo)}`} fill={c.left} />
      <polyline points={`${p(x0, S, lo)} ${p(x1, S, lo)} ${p(x1, -S, lo)}`} fill="none" stroke="#5b2a4a" strokeOpacity=".3" strokeWidth="2" />
      <polygon points={`${p(x0, -S, hi)} ${p(x1, -S, hi)} ${p(x1, S, hi)} ${p(x0, S, hi)}`} fill={c.top} />
      <polyline points={`${p(x0 + 4, S, hi - 2)} ${p(x1, S, hi - 2)} ${p(x1, -S + 4, hi - 2)}`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
}

const STACK = [-7, -6, -5, -4, -3, -2, -1, 0];

export default function StackTowerPreview() {
  const [aWait, aHover, aDown] = [along(-FAR, 0, HOVER), along(0, 0, HOVER), along(0, 0)];
  const [bWait, bHover, bDown] = [along(0, -FAR, HOVER), along(0, 0, HOVER), along(0, 0)];
  const cutMid = p(S + CUT / 2, 0, T / 2).split(",").join(" ");
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="stt-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8ec5ff" />
          <stop offset=".5" stopColor="#ffd8b8" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#stt-sky)" />
      {/* the tower dips as each slab lands, then sinks one floor */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0;0 0;0 4;0 ${T};0 ${T};0 ${T + 4};0 ${2 * T};0 ${2 * T}`}
          keyTimes="0;0.27;0.29;0.42;0.77;0.79;0.92;1"
          calcMode="spline"
          keySplines="0 0 1 1;.3 0 .5 1;.4 0 .3 1;0 0 1 1;.3 0 .5 1;.4 0 .3 1;0 0 1 1"
          {...loop}
        />
        {STACK.map((l) => <Slab key={l} level={l} c={paint(l)} />)}

        {/* the first slab overshoots; the overhang is sliced off and falls */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`${aWait};${aWait};${aHover};${aHover};${aDown};${aDown}`}
            keyTimes="0;0.03;0.2;0.23;0.27;1"
            calcMode="spline"
            keySplines="0 0 1 1;.15 .6 .3 1;0 0 1 1;.6 0 1 1;0 0 1 1"
            {...loop}
          />
          <Slab level={1} c={paint(1)} />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 0;30 260;30 260" keyTimes="0;0.28;0.5;1" calcMode="spline" keySplines="0 0 1 1;.5 0 1 .7;0 0 1 1" {...loop} />
            <g transform={`translate(${cutMid})`}>
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0;0;50;50" keyTimes="0;0.28;0.5;1" {...loop} />
                <g transform={`translate(${cutMid.split(" ").map((v) => -v).join(" ")})`}>
                  <Slab level={1} c={paint(1)} x0={S} x1={S + CUT} />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* the second slab lands dead on */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`${bWait};${bWait};${bHover};${bHover};${bDown};${bDown}`}
            keyTimes="0;0.53;0.7;0.73;0.77;1"
            calcMode="spline"
            keySplines="0 0 1 1;.15 .6 .3 1;0 0 1 1;.6 0 1 1;0 0 1 1"
            {...loop}
          />
          <Slab level={2} c={paint(2)} />
        </g>
        <g transform={`translate(${CX} ${CY - 2 * T})`}>
          <polygon points={`0,${-2 * S * K} ${r(2 * S * 0.866)},0 0,${2 * S * K} ${r(-2 * S * 0.866)},0`} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.77;0.78;0.9;1" {...loop} />
            <animateTransform attributeName="transform" type="scale" values="1;1;1.22;1.22" keyTimes="0;0.77;0.9;1" calcMode="spline" keySplines="0 0 1 1;.2 .6 .4 1;0 0 1 1" {...loop} />
          </polygon>
        </g>
      </g>
    </svg>
  );
}
