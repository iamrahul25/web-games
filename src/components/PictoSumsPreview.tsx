/** Card scene for Picto Sums: picture equations light up one by one, then the answer slot fills in. */
const O = { stroke: "#2d2142", strokeWidth: 3.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Apple({ x, y, s = 0.26 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M50 32C34 20 12 28 14 54c2 26 20 40 36 34 16 6 34-8 36-34 2-26-20-34-36-22z" fill="#ff4d5e" {...O} />
      <path d="M50 32c0-10 2-16 8-22" fill="none" {...O} stroke="#7a4a22" />
      <path d="M54 24c6-12 18-14 26-8-6 10-16 12-26 8z" fill="#5bd06a" {...O} />
      <ellipse cx="30" cy="48" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(-30 30 48)" />
    </g>
  );
}

function Banana({ x, y, s = 0.26 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M24 20c-6 34 10 62 60 62l4-10c-34 0-52-20-50-52z" fill="#ffd93b" {...O} />
      <path d="M24 20l2-10 12 2-2 8z" fill="#8bc34a" {...O} />
    </g>
  );
}

function Donut({ x, y, s = 0.26 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path fillRule="evenodd" d="M50 14a38 38 0 1 0 .01 0zM50 42a10 10 0 1 0 .01 0z" fill="#e6a255" {...O} />
      <path fillRule="evenodd" d="M50 20c14 0 26 6 30 18 4 10-2 12 0 20-2 10-14 18-30 18-14 0-26-6-30-16-4-8 2-14 0-22 2-12 16-18 30-18zM50 40a12 12 0 1 0 .01 0z" fill="#ff7eb6" stroke="#2d2142" strokeWidth="2.5" />
    </g>
  );
}

const DUR = "6s";
const f = (n: number) => n.toFixed(3);

const T = { fontFamily: "system-ui, sans-serif", fontWeight: 900, fill: "#2d2142" };

export default function PictoSumsPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ps-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb86b" /><stop offset="1" stopColor="#ff6f91" /></linearGradient>
        <pattern id="ps-grid" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0v11" fill="none" stroke="#5b5ff0" strokeOpacity=".1" /></pattern>
      </defs>
      <rect width="260" height="200" fill="url(#ps-bg)" />
      <rect x="22" y="20" width="216" height="168" rx="16" fill="#2d2142" opacity=".15" transform="translate(0 5)" />
      <rect x="22" y="20" width="216" height="168" rx="16" fill="#fffaf3" />
      <rect x="22" y="20" width="216" height="168" rx="16" fill="url(#ps-grid)" />
      {/* Solve it row by row: each clue lights up in turn. */}
      {[0, 1, 2].map((k) => (
        <rect key={k} x="30" y={28 + k * 42} width="200" height="32" rx="10" fill="#ffd166" opacity="0">
          <animate attributeName="opacity" values="0;0;.45;.45;0;0" keyTimes={`0;${f(0.05 + k * 0.15)};${f(0.08 + k * 0.15)};${f(0.15 + k * 0.15)};${f(0.19 + k * 0.15)};1`} dur={DUR} repeatCount="indefinite" />
        </rect>
      ))}
      <g fontSize="20" {...T}>
        <Apple x={36} y={30} /><text x="65" y="50">+</text><Apple x={78} y={30} /><text x="107" y="50">+</text><Apple x={120} y={30} /><text x="152" y="50">= 30</text>
        <Banana x={36} y={72} /><text x="65" y="92">+</text><Banana x={78} y={72} /><text x="107" y="92">+</text><Apple x={120} y={72} /><text x="152" y="92">= 18</text>
        <Donut x={36} y={114} /><text x="65" y="134">+</text><Donut x={78} y={114} /><text x="107" y="134">+</text><Banana x={120} y={114} /><text x="152" y="134">= 14</text>
      </g>
      {/* Each solved line reveals the value of its new picture. */}
      {[
        [Apple, "10"],
        [Banana, "4"],
        [Donut, "5"],
      ].map(([Pic, v], k) => {
        const t = 0.12 + k * 0.15;
        const P = Pic as typeof Apple;
        return (
          <g key={k} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(t)};${f(t + 0.03)};0.92;0.96;1`} dur={DUR} repeatCount="indefinite" />
            <rect x="203" y={31 + k * 42} width="33" height="24" rx="12" fill="#2d2142" />
            <P x={204} y={35 + k * 42} s={0.16} />
            <text x="228" y={48 + k * 42} textAnchor="middle" fontSize="12" {...T} fill="#fff">
              {v as string}
            </text>
          </g>
        );
      })}
      <rect x="30" y="152" width="200" height="30" rx="12" fill="#ffb86b" opacity=".3" />
      <g fontSize="18" {...T}>
        <Banana x={40} y={154} s={0.24} /><text x="68" y="173" fill="#e8445a">×</text><Apple x={82} y={154} s={0.24} /><text x="110" y="173">+</text><Donut x={124} y={154} s={0.24} /><text x="152" y="173">=</text>
      </g>
      <rect x="170" y="155" width="50" height="25" rx="8" fill="#fff" stroke="#ff5c8a" strokeWidth="2.5" strokeDasharray="5 4">
        <animate attributeName="stroke" values="#ff5c8a;#ff5c8a;#2fbf71;#2fbf71;#ff5c8a" keyTimes="0;0.6;0.62;0.92;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="stroke-dasharray" values="5 4;5 4;40 0;40 0;5 4" keyTimes="0;0.6;0.62;0.92;1" dur={DUR} repeatCount="indefinite" />
      </rect>
      <text x="195" y="174" textAnchor="middle" fontSize="19" {...T} fill="#ff5c8a">
        ?
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.58;0.6;0.94;1" dur={DUR} repeatCount="indefinite" />
      </text>
      <g transform="translate(195 168)">
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.62;0.92;0.95;1" dur={DUR} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="scale" values="0.4;0.4;1.25;1;1" keyTimes="0;0.6;0.64;0.68;1" dur={DUR} repeatCount="indefinite" />
          <text y="6" textAnchor="middle" fontSize="19" {...T} fill="#2fbf71">45</text>
        </g>
      </g>
    </svg>
  );
}
