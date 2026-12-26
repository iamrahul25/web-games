/** Card scene for Trickle: a tunnel through layered sand, and three marbles that roll down it into the jar. */
const DUR = "5s", INK = "#123a40";
const PATH = "M62 52C84 78 150 70 158 100S118 132 128 160";
const MARBLES = [
  { at: 0, x: 116, y: 180, from: [72, 57] },
  { at: 0.1, x: 131, y: 180, from: [58, 60] },
  { at: 0.2, x: 124, y: 167, from: [63, 46] },
];

const Marble = ({ c }: { c: string }) => (
  <g>
    <circle r="8" fill={c} stroke={INK} strokeWidth="1.8" />
    <circle cx="-2.5" cy="-3" r="2" fill="#fff" fillOpacity=".8" />
  </g>
);

export default function TricklePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tk-deep" x2="0" y2="1">
          <stop offset="0" stopColor="#1d5a5e" />
          <stop offset="1" stopColor="#0c3238" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="#f8e6c3" />
      <path d="M0 0H260V26Q200 12 130 24T0 20z" fill="#bfe6e2" />
      <path d="M0 62q65 -18 130 0t130 0V200H0z" fill="#ecc182" />
      <path d="M0 98q65 16 130 0t130 0V200H0z" fill="#f3d6a2" />
      <path d="M0 132q65 -14 130 0t130 0V200H0z" fill="#dfa968" />
      <path d={PATH} fill="none" stroke="#b9854a" strokeWidth="35" strokeLinecap="round" />
      <path d={PATH} fill="none" stroke="url(#tk-deep)" strokeWidth="30" strokeLinecap="round" />
      <path d="M0 152H98V200H0zM158 152H260V200H158z" fill="#dfa968" />
      <rect x="98" y="150" width="60" height="50" fill="#0c3238" />
      <g fill="#8d9a9b" stroke={INK} strokeWidth="2">
        <path d="M184 96q14 -12 30 -3t18 21q-22 12 -44 5t-4 -23z" />
        <path d="M34 112q14 -8 27 1t9 17q-20 8 -36 1t0 -19z" />
      </g>
      <circle cx="212" cy="62" r="21" fill="#1d5a5e" stroke="#b9854a" strokeWidth="2.5" />
      {[[204, 70], [220, 70], [212, 57]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <Marble c="#2387ea" />
        </g>
      ))}
      {MARBLES.map((m, i) => {
        const t0 = 0.08 + m.at, t1 = t0 + 0.34;
        return (
          <g key={i}>
            <g transform={`translate(${m.from[0]} ${m.from[1]})`}>
              <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${t0};${(t0 + 0.004).toFixed(3)};.95;1`} dur={DUR} repeatCount="indefinite" />
              <Marble c="#ee3f4d" />
            </g>
            <g opacity="0">
              <animateMotion dur={DUR} repeatCount="indefinite" calcMode="spline" path={`M${m.from[0]} ${m.from[1]}L${PATH.slice(1)}L${m.x} ${m.y}`} keyPoints="0;0;1;1" keyTimes={`0;${t0};${t1.toFixed(2)};1`} keySplines="0 0 1 1;.45 0 .8 .75;0 0 1 1" />
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${(t0 - 0.004).toFixed(3)};${t0};.92;.97;1`} dur={DUR} repeatCount="indefinite" />
              <Marble c="#ee3f4d" />
            </g>
          </g>
        );
      })}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M103 156V186Q103 192 109 192H147Q153 192 153 186V156" stroke="#fff" strokeOpacity=".9" strokeWidth="4" />
        <path d="M98 154H158" stroke="#ee3f4d" strokeWidth="8" />
      </g>
    </svg>
  );
}
