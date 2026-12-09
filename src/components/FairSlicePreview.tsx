const CX = 130, CY = 112, R = 72;
const CUTS = [-90, -18, 54, 126, 198];
const SHARES = ["20.3%", "19.4%", "20.3%", "20.3%", "19.7%"];

function wedge(a0: number, a1: number, off: number) {
  const m = ((a0 + a1) / 2) * (Math.PI / 180);
  const ox = Math.cos(m) * off, oy = Math.sin(m) * off;
  const r = (n: number) => Math.round(n * 100) / 100;
  const p = (a: number) => `${r(CX + ox + Math.cos((a * Math.PI) / 180) * R)} ${r(CY + oy + Math.sin((a * Math.PI) / 180) * R)}`;
  return { d: `M${r(CX + ox)} ${r(CY + oy)} L${p(a0)} A${R} ${R} 0 0 1 ${p(a1)} Z`, ox, oy, m };
}

const DUR = "7s";
const r2 = (n: number) => Math.round(n * 100) / 100;
const f = (n: number) => n.toFixed(3);
const sectorOf = (a: number) => Math.floor((((a * 180) / Math.PI + 90 + 360) % 360) / 72);
const CREAM = Array.from({ length: 18 }, (_, k) => (k / 18) * Math.PI * 2);
const BERRIES = Array.from({ length: 8 }, (_, k) => (k / 8) * Math.PI * 2 + 0.3);
// The knife sweeps round the cake from START to START + 360 degrees between T0 and T1, so it reaches
// angle a at cutAt(a). Each tap cuts there.
const START = -130, T0 = 0.04, T1 = 0.54;
const cutAt = (a: number) => T0 + ((a - START) / 360) * (T1 - T0);

/** Card scene for Fair Slice: the knife circles the cake and cuts at each tap; the pieces pull apart and show their shares. */
export default function FairSlicePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="fs-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="rgba(150,120,90,.18)" strokeWidth="1" />
        </pattern>
        <radialGradient id="fs-cake" cx=".4" cy=".35" r=".75">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset=".8" stopColor="#f5ead6" />
          <stop offset="1" stopColor="#e3cfac" />
        </radialGradient>
        <radialGradient id="fs-berry" cx=".35" cy=".35" r=".7">
          <stop offset="0" stopColor="#ff6b5e" />
          <stop offset="1" stopColor="#b3141c" />
        </radialGradient>
        <clipPath id="fs-clip">
          <circle cx={CX} cy={CY} r={R} />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="#f8f1e6" />
      <rect width="260" height="200" fill="url(#fs-grid)" />
      <circle cx={CX + 2} cy={CY + 8} r={R + 14} fill="rgba(90,60,30,.18)" />
      <circle cx={CX} cy={CY} r={R + 13} fill="#f4ede2" stroke="#e1d5c4" />
      {CUTS.map((a, i) => {
        const end = i + 1 < CUTS.length ? CUTS[i + 1] : CUTS[0] + 360;
        const w = wedge(a, end, 9);
        return (
          <g key={a}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${r2(w.ox)} ${r2(w.oy)};${r2(w.ox)} ${r2(w.oy)};0 0`} keyTimes="0;0.56;0.62;0.92;1" dur={DUR} repeatCount="indefinite" />
            <g clipPath="url(#fs-clip)">
              <path d={wedge(a, end, 0).d} fill="url(#fs-cake)" stroke="url(#fs-cake)" strokeWidth="1" />
            </g>
            {CREAM.filter((t) => sectorOf(t) === i).map((t) => (
              <circle key={t} cx={r2(CX + Math.cos(t) * R * 0.84)} cy={r2(CY + Math.sin(t) * R * 0.84)} r="7" fill="#fff" stroke="#e6d6bd" />
            ))}
            {BERRIES.filter((t) => sectorOf(t) === i).map((t) => (
              <circle key={t} cx={r2(CX + Math.cos(t) * R * 0.55)} cy={r2(CY + Math.sin(t) * R * 0.55)} r="8.5" fill="url(#fs-berry)" />
            ))}
          </g>
        );
      })}
      {/* Each piece's share, on top of every slice, moving with its piece. */}
      {CUTS.map((a, i) => {
        const end = i + 1 < CUTS.length ? CUTS[i + 1] : CUTS[0] + 360;
        const w = wedge(a, end, 9);
        const m = ((a + 36) * Math.PI) / 180;
        const lx = r2(CX + Math.cos(m) * 44), ly = r2(CY + Math.sin(m) * 44);
        const pop = 0.62 + i * 0.04;
        return (
          <g key={`l${a}`}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${r2(w.ox)} ${r2(w.oy)};${r2(w.ox)} ${r2(w.oy)};0 0`} keyTimes="0;0.56;0.62;0.92;1" dur={DUR} repeatCount="indefinite" />
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(pop)};${f(pop + 0.03)};0.9;0.95;1`} dur={DUR} repeatCount="indefinite" />
          <rect x={lx - 19} y={ly - 9} width="38" height="18" rx="9" fill="#3a2316" />
          <text x={lx} y={ly + 4.5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily="ui-rounded, system-ui, sans-serif">
            {SHARES[i]}
          </text>
        </g>
          </g>
        );
      })}
      {/* Cut lines appear one by one as the knife passes each cut. */}
      {CUTS.map((a) => {
        const t = cutAt(a < START ? a + 360 : a);
        const rad = (a * Math.PI) / 180;
        return (
          <line key={a} x1={CX} y1={CY} x2={r2(CX + Math.cos(rad) * R)} y2={r2(CY + Math.sin(rad) * R)} stroke="#b98b55" strokeWidth="2.5" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(t)};${f(t + 0.005)};0.56;0.58;1`} dur={DUR} repeatCount="indefinite" />
          </line>
        );
      })}
      {/* The knife: like a clock hand, it sweeps round the cake. */}
      <g transform={`rotate(${START} ${CX} ${CY})`}>
        <animateTransform attributeName="transform" type="rotate" values={`${START} ${CX} ${CY};${START} ${CX} ${CY};${START + 360} ${CX} ${CY};${START + 360} ${CX} ${CY}`} keyTimes={`0;${T0};${T1};1`} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.55;0.58;0.96;1" dur={DUR} repeatCount="indefinite" />
        <g transform={`translate(${CX} ${CY})`}>
          <path d={`M10 -2.5 L${R + 4} -4 L${R + 4} 4 Q40 4 10 2.5z`} fill="#d7dde3" stroke="#8f98a2" strokeWidth=".8" />
          <rect x={R + 4} y="-5.5" width="22" height="11" rx="4" fill="#6e3817" />
        </g>
      </g>
    </svg>
  );
}
