/** Card scene for Fair Slice: a cake split into five pieces, each labelled with its share, and the knife above. */
const CX = 130, CY = 112, R = 72;
const CUTS = [-90, -18, 54, 126, 198];
const SHARES = ["20.3%", "19.4%", "20.3%", "20.3%", "19.7%"];

function wedge(a0: number, a1: number, off: number) {
  const m = ((a0 + a1) / 2) * (Math.PI / 180);
  const ox = Math.cos(m) * off, oy = Math.sin(m) * off;
  const p = (a: number) => `${CX + ox + Math.cos((a * Math.PI) / 180) * R} ${CY + oy + Math.sin((a * Math.PI) / 180) * R}`;
  return { d: `M${CX + ox} ${CY + oy} L${p(a0)} A${R} ${R} 0 0 1 ${p(a1)} Z`, ox, oy, m };
}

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
        const w = wedge(a, i + 1 < CUTS.length ? CUTS[i + 1] : CUTS[0] + 360, 5);
        return (
          <g key={a}>
            <g transform={`translate(${w.ox} ${w.oy})`}>
              <g clipPath="url(#fs-clip)">
                <path d={wedge(a, i + 1 < CUTS.length ? CUTS[i + 1] : CUTS[0] + 360, 0).d} fill="url(#fs-cake)" stroke="#fffaf0" strokeWidth="2" />
              </g>
            </g>
          </g>
        );
      })}
      {Array.from({ length: 18 }, (_, k) => {
        const a = (k / 18) * Math.PI * 2;
        const sec = Math.floor((((a * 180) / Math.PI + 90 + 360) % 360) / 72);
        const m = ((CUTS[sec] + 36) * Math.PI) / 180;
        return <circle key={k} cx={CX + Math.cos(a) * R * 0.84 + Math.cos(m) * 5} cy={CY + Math.sin(a) * R * 0.84 + Math.sin(m) * 5} r="7" fill="#fff" stroke="#e6d6bd" />;
      })}
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2 + 0.3;
        const sec = Math.floor((((a * 180) / Math.PI + 90 + 360) % 360) / 72);
        const m = ((CUTS[sec] + 36) * Math.PI) / 180;
        return <circle key={k} cx={CX + Math.cos(a) * R * 0.55 + Math.cos(m) * 5} cy={CY + Math.sin(a) * R * 0.55 + Math.sin(m) * 5} r="8.5" fill="url(#fs-berry)" />;
      })}
      {CUTS.map((a, i) => {
        const m = ((a + 36) * Math.PI) / 180;
        const x = CX + Math.cos(m) * 44, y = CY + Math.sin(m) * 44;
        return (
          <g key={`l${a}`}>
            <rect x={x - 19} y={y - 9} width="38" height="18" rx="9" fill="#3a2316" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily="ui-rounded, system-ui, sans-serif">
              {SHARES[i]}
            </text>
          </g>
        );
      })}
      <g transform="translate(212 26) rotate(125)">
        <path d="M0 0 L58 -4 L58 6 Q22 6 0 0z" fill="#d7dde3" stroke="#a9b1ba" strokeWidth=".8" />
        <rect x="58" y="-5" width="4" height="11" fill="#8f98a2" />
        <rect x="62" y="-5.5" width="34" height="12" rx="4" fill="#6e3817" />
        <circle cx="72" cy=".5" r="1.8" fill="#efe7da" />
        <circle cx="88" cy=".5" r="1.8" fill="#efe7da" />
      </g>
    </svg>
  );
}
