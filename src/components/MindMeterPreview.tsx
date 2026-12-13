/** Card scene for Mind Meter: a cute pink brain floats in a dark lab while test icons (a bolt, a target, glowing
    memory pads) orbit it, and a result chip counts up its percentile over a small bell curve. */
const ORBIT = "M 130 92 m -92 0 a 92 46 0 1 0 184 0 a 92 46 0 1 0 -184 0";

export default function MindMeterPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="mm-bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#1d1150" />
          <stop offset="1" stopColor="#070a1f" />
        </linearGradient>
        <radialGradient id="mm-brain" cx="38%" cy="28%" r="85%">
          <stop offset="0" stopColor="#ffd3f0" />
          <stop offset=".55" stopColor="#ff83cf" />
          <stop offset="1" stopColor="#c13f90" />
        </radialGradient>
        <linearGradient id="mm-curve" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3dd8ff" stopOpacity=".7" />
          <stop offset="1" stopColor="#8b6cff" stopOpacity=".1" />
        </linearGradient>
        <path id="mm-orbit" d={ORBIT} />
      </defs>
      <rect width="260" height="200" fill="url(#mm-bg)" />

      {/* faint neural net */}
      {[[20, 30, 70, 60], [70, 60, 40, 120], [200, 20, 240, 70], [240, 70, 210, 130], [30, 170, 90, 150]].map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={a} y1={b} x2={c} y2={d} stroke="#8b80ff" strokeOpacity=".25" />
          <circle cx={a} cy={b} r="2.2" fill="#8b6cff" />
          <circle cx={c} cy={d} r="2.2" fill="#3dd8ff">
            <animate attributeName="opacity" values=".3;1;.3" dur={`${1.8 + i * 0.4}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}

      <use href="#mm-orbit" fill="none" stroke="#ffffff" strokeOpacity=".08" strokeDasharray="3 6" />

      {/* the brain */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="3s" repeatCount="indefinite" />
        <g transform="translate(92 50) scale(.38)" fill="url(#mm-brain)">
          <circle cx="62" cy="68" r="38" /><circle cx="100" cy="48" r="40" /><circle cx="140" cy="66" r="38" />
          <circle cx="160" cy="104" r="30" /><circle cx="40" cy="106" r="30" /><circle cx="72" cy="126" r="36" />
          <circle cx="128" cy="126" r="36" /><circle cx="100" cy="100" r="44" />
        </g>
        <g transform="translate(92 50) scale(.38)">
          <path d="M100 14 C 92 40, 108 58, 98 78" stroke="#b13684" strokeWidth="5" fill="none" opacity=".55" strokeLinecap="round" />
          <ellipse cx="82" cy="98" rx="14" ry="16" fill="#fff" /><circle cx="85" cy="101" r="7.5" fill="#1b1340" />
          <ellipse cx="118" cy="98" rx="14" ry="16" fill="#fff" /><circle cx="121" cy="101" r="7.5" fill="#1b1340" />
          <path d="M88 126 Q100 138 112 126" stroke="#5a1745" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      </g>

      {/* orbiting test icons */}
      {[
        { begin: "0s", c1: "#ffb627", c2: "#ff6a3d", icon: <path d="M2 -9 -5 1h5l-2 8 8 -10h-5l1 -8z" fill="#fff" /> },
        { begin: "-2s", c1: "#ff4d6d", c2: "#ff9a8b", icon: <g fill="none" stroke="#fff" strokeWidth="1.8"><circle r="6" /><circle r="2.5" /></g> },
        { begin: "-4s", c1: "#8b6cff", c2: "#c77dff", icon: <g fill="#fff">{[-4, 0, 4].map((x) => [-4, 0, 4].map((y) => <rect key={`${x}${y}`} x={x - 1.5} y={y - 1.5} width="3" height="3" rx=".8" opacity={x === y ? 1 : 0.4} />))}</g> },
      ].map((o, i) => (
        <g key={i}>
          <animateMotion dur="6s" begin={o.begin} repeatCount="indefinite">
            <mpath href="#mm-orbit" />
          </animateMotion>
          <rect x="-12" y="-12" width="24" height="24" rx="7" fill={o.c1} />
          <rect x="-12" y="-12" width="24" height="12" rx="7" fill={o.c2} opacity=".5" />
          {o.icon}
        </g>
      ))}

      {/* result chip with bell curve */}
      <g transform="translate(150 142)">
        <rect width="98" height="48" rx="12" fill="#ffffff" fillOpacity=".08" stroke="#ffffff" strokeOpacity=".15" />
        <path d="M8 40 C 26 40, 30 12, 49 12 S 72 40, 90 40 Z" fill="url(#mm-curve)" />
        <path d="M8 40 C 26 40, 30 12, 49 12 S 72 40, 90 40" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.3" />
        <line x1="70" y1="10" x2="70" y2="40" stroke="#ffd166" strokeWidth="2" strokeDasharray="2 2">
          <animate attributeName="x1" values="30;72;72" keyTimes="0;.5;1" dur="4s" repeatCount="indefinite" />
          <animate attributeName="x2" values="30;72;72" keyTimes="0;.5;1" dur="4s" repeatCount="indefinite" />
        </line>
        <text x="8" y="11" fill="#fff" fontSize="9" fontWeight="800" fontFamily="system-ui, sans-serif">Top 12%</text>
      </g>
      <g transform="translate(12 150)">
        <rect width="104" height="38" rx="12" fill="#ffffff" fillOpacity=".08" stroke="#ffffff" strokeOpacity=".15" />
        <text x="12" y="25" fill="#ffd166" fontSize="16" fontWeight="900" fontFamily="system-ui, sans-serif">231 ms</text>
        <path d="M86 10 79 21h6l-3 9 9 -12h-6l2 -8z" fill="#ffb627" />
      </g>
    </svg>
  );
}
