/** Card scene for Knock-On: one push, a row of dominoes goes over one by one, and the bell at the end rings. */
const DUR = "5s", INK = "#2d2440";
const COLORS = ["#ff4d3d", "#fff6e6", "#ffcf3a", "#2a86f0", "#fff6e6", "#ff7d2e"];
const FLOOR = 150, GAP = 25, FIRST = 30;

export default function KnockOnPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="ko-bg" cx=".5" cy=".4" r=".75">
          <stop offset="0" stopColor="#f0fbf8" />
          <stop offset="1" stopColor="#a5d5cf" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#ko-bg)" />
      <path d={`M14 ${FLOOR}H246L256 174V188H4V174z`} fill="#2f938d" />
      <path d="M4 174H256V188Q256 192 250 192H10Q4 192 4 188z" fill="#1c5f64" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${44 + i * 25} ${FLOOR}L${37 + i * 26.6} 174`} stroke="#1c5f64" strokeOpacity=".45" strokeWidth="1.5" />)}
      {COLORS.map((c, i) => {
        const x = FIRST + i * GAP, t = 0.1 + i * 0.055, lean = i === COLORS.length - 1 ? 62 : 66;
        return (
          <g key={i} transform={`translate(${x} ${FLOOR + 10})`}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values={`0;0;24;${lean};${lean};0;0`} keyTimes={`0;${t.toFixed(3)};${(t + 0.055).toFixed(3)};${(t + 0.13).toFixed(3)};.84;.92;1`} dur={DUR} repeatCount="indefinite" />
              <rect x="-11" y="-62" width="11" height="62" rx="3.5" fill={c} stroke={INK} strokeWidth="2.2" />
              <path d="M-8 -31H-3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
              <circle cx="-5.5" cy="-46" r="2.2" fill={INK} />
              <circle cx="-5.5" cy="-16" r="2.2" fill={INK} />
            </g>
          </g>
        );
      })}
      <g transform="translate(218 98)">
        <path d="M-24 62H24V-8Q24 -26 0 -26T-24 -8z" fill="none" stroke="#8f5a2c" strokeWidth="6" strokeLinejoin="round" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;24;-18;12;-7;3;0;0" keyTimes="0;.47;.5;.55;.6;.65;.7;.76;1" dur={DUR} repeatCount="indefinite" />
          <circle cy="30" r="5" fill={INK} />
          <path d="M0 -20c9 0 13 7 14 18 1 12 2 20 7 25h-42c5 -5 6 -13 7 -25 1 -11 5 -18 14 -18z" fill="#ffc935" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M-7 -8q-2 9 -3 20" stroke="#fff3bf" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
        {[26, 38].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke="#ff7d2e" strokeWidth="3" opacity="0">
            <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes={`0;${0.49 + i * 0.03};${0.51 + i * 0.03};${0.64 + i * 0.03};1`} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="r" values={`${r};${r};${r + 16};${r + 16}`} keyTimes={`0;${0.49 + i * 0.03};${0.64 + i * 0.03};1`} dur={DUR} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </svg>
  );
}
