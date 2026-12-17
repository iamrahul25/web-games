/**
 * Card scene for Double Take: two strips of the Spring Park scene, the bottom one with two changes.
 * A pointer taps each change and a marker loop is drawn round it, as in the game.
 * The pictures come from the game's own art: `node design/double-take/build.mjs card` renders them.
 */
const A = "/double-take/card-a.webp";
const B = "/double-take/card-b.webp";
// each strip is the scene from y=110 to y=405, 800 wide, drawn 244 × 90 on the card
const W = 244;
const H = 90;

const DUR = "6s";
const f = (n: number) => n.toFixed(3);
// The two changes in the bottom strip, in the order the pointer finds them: [x, y, rx, ry, tap time].
const SPOTS: [number, number, number, number, number][] = [
  [92.5, 171, 17, 18, 0.2],
  [223, 120, 20, 12, 0.48],
];

function Strip({ y, src, id }: { y: number; src: string; id: string }) {
  return (
    <g>
      <clipPath id={id}>
        <rect x="8" y={y} width={W} height={H} rx="10" />
      </clipPath>
      <rect x="8" y={y + 3} width={W} height={H} rx="10" fill="#3b2f4a" opacity=".16" />
      <image href={src} x="8" y={y} width={W} height={H} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
      <rect x="8" y={y} width={W} height={H} rx="10" fill="none" stroke="#fff" strokeWidth="4" />
    </g>
  );
}

export default function DoubleTakePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dt-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe7d6" /><stop offset=".5" stopColor="#f6dcff" /><stop offset="1" stopColor="#d9ecff" /></linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#dt-bg)" />
      <Strip y={8} src={A} id="dt-a" />
      <Strip y={102} src={B} id="dt-b" />
      {SPOTS.map(([x, y, rx, ry, t]) => (
        <g key={x}>
          {/* a soft flash where the pointer taps */}
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity="0">
            <animate attributeName="opacity" values="0;0;.55;0;0" keyTimes={`0;${f(t)};${f(t + 0.01)};${f(t + 0.07)};1`} dur={DUR} repeatCount="indefinite" />
          </ellipse>
          {/* the marker loop: white underneath, red on top, drawn round the change */}
          {[["#fff", 5.5], ["#e2504a", 3]].map(([c, w]) => (
            <ellipse key={c} cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={String(c)} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} opacity="0" transform={`rotate(-12 ${x} ${y})`}>
              <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes={`0;${f(t + 0.02)};${f(t + 0.1)};1`} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(t + 0.02)};${f(t + 0.03)};0.9;0.96;1`} dur={DUR} repeatCount="indefinite" />
            </ellipse>
          ))}
        </g>
      ))}
      {/* Pointer: its tip sits at the group's origin. */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`250 210;${SPOTS[0][0]} ${SPOTS[0][1]};${SPOTS[0][0]} ${SPOTS[0][1]};${SPOTS[1][0]} ${SPOTS[1][1]};${SPOTS[1][0]} ${SPOTS[1][1]};250 210;250 210`}
          keyTimes={`0;${f(SPOTS[0][4])};${f(SPOTS[0][4] + 0.1)};${f(SPOTS[1][4])};${f(SPOTS[1][4] + 0.1)};0.75;1`}
          calcMode="spline"
          keySplines=".4 0 .2 1;0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .2 1;0 0 1 1"
          dur={DUR}
          repeatCount="indefinite"
        />
        <path d="M5 3l14 7.5-6.2 1.6L10 18.5z" transform="scale(1.4) translate(-5 -3)" fill="#fff" stroke="#3b2f2f" strokeWidth="1.4" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
