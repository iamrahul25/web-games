/** Card scene for Rink Rush: on an ice table, the orange mallet fires the puck off the rail past the bot and into the goal. */
const DUR = "3.6s";
// puck path: from the orange mallet, off the top rail, into the right goal
const PX = "92;92;150;206;236;236";
const PY = "112;112;34;84;100;100";
const KT = "0;0.2;0.38;0.55;0.62;1";

export default function RinkRushPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="rr-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#14223f" />
          <stop offset="1" stopColor="#070c17" />
        </linearGradient>
        <linearGradient id="rr-ice" x1="0" x2="0.4" y1="0" y2="1">
          <stop offset="0" stopColor="#f6fbff" />
          <stop offset="0.6" stopColor="#e1f0fa" />
          <stop offset="1" stopColor="#cfe4f4" />
        </linearGradient>
        <radialGradient id="rr-you" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffc28f" />
          <stop offset="0.55" stopColor="#ff7a1a" />
          <stop offset="1" stopColor="#8a3500" />
        </radialGradient>
        <radialGradient id="rr-bot" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#b9d9ff" />
          <stop offset="0.55" stopColor="#3b9cff" />
          <stop offset="1" stopColor="#14498a" />
        </radialGradient>
        <radialGradient id="rr-puck" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#5d6471" />
          <stop offset="1" stopColor="#0b0d11" />
        </radialGradient>
        <radialGradient id="rr-lamp">
          <stop offset="0" stopColor="#ff7a1a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="rr-clip"><rect x="24" y="28" width="212" height="144" rx="22" /></clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#rr-bg)" />
      <ellipse cx="130" cy="100" rx="120" ry="70" fill="#3b6fb4" opacity="0.25" />
      {/* rails and ice */}
      <rect x="14" y="18" width="232" height="164" rx="30" fill="#1c2740" stroke="#3a4a6a" strokeWidth="2" />
      <rect x="24" y="28" width="212" height="144" rx="22" fill="url(#rr-ice)" stroke="#f5f8ff" strokeWidth="2" />
      <g clipPath="url(#rr-clip)" opacity="0.8">
        <rect x="128.5" y="28" width="3" height="144" fill="#e03141" />
        <rect x="88" y="28" width="3.5" height="144" fill="#2f6fd6" />
        <rect x="168.5" y="28" width="3.5" height="144" fill="#2f6fd6" />
        <circle cx="130" cy="100" r="20" fill="none" stroke="#2f6fd6" strokeWidth="1.6" />
        <circle cx="24" cy="100" r="24" fill="#9fd0f5" opacity="0.5" stroke="#e03141" strokeWidth="1.4" />
        <circle cx="236" cy="100" r="24" fill="#9fd0f5" opacity="0.5" stroke="#e03141" strokeWidth="1.4" />
        {[[56, 62], [56, 138], [204, 62], [204, 138]].map(([cx, cy]) => (
          <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="13" fill="none" stroke="#e03141" strokeWidth="1.2" />
        ))}
      </g>
      {/* goals */}
      <rect x="14" y="78" width="11" height="44" fill="#05070d" />
      <rect x="235" y="78" width="11" height="44" fill="#05070d" />
      <rect x="13" y="76" width="3" height="48" fill="#ff7a1a" />
      <rect x="244" y="76" width="3" height="48" fill="#3b9cff" />
      {/* goal lamp */}
      <circle cx="240" cy="100" r="46" fill="url(#rr-lamp)" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0.4;1;0" keyTimes="0;0.6;0.66;0.74;0.82;1" dur={DUR} repeatCount="indefinite" />
      </circle>
      {/* trail */}
      <polyline points="92,112 150,34 206,84 236,100" fill="none" stroke="#ff9a3d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0" strokeDasharray="250" strokeDashoffset="250">
        <animate attributeName="stroke-dashoffset" values="250;250;0;0" keyTimes="0;0.2;0.62;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.35;0.35;0" keyTimes="0;0.2;0.62;0.75" dur={DUR} repeatCount="indefinite" />
      </polyline>
      {/* rail flash */}
      <circle cx="150" cy="30" r="12" fill="#ff7a1a" opacity="0">
        <animate attributeName="opacity" values="0;0;0.8;0" keyTimes="0;0.37;0.39;0.5" dur={DUR} repeatCount="indefinite" />
      </circle>
      {/* bot mallet slides the wrong way */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 22;0 22;0 0" keyTimes="0;0.3;0.5;0.8;1" dur={DUR} repeatCount="indefinite" />
        <circle cx="204" cy="104" r="15" fill="url(#rr-bot)" />
        <circle cx="204" cy="104" r="7" fill="#7fbcff" stroke="#14498a" strokeWidth="1" />
      </g>
      {/* puck */}
      <circle r="8" fill="url(#rr-puck)" stroke="#ffffff" strokeOpacity="0.3">
        <animate attributeName="cx" values={PX} keyTimes={KT} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="cy" values={PY} keyTimes={KT} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.62;0.64;0.97;1" dur={DUR} repeatCount="indefinite" />
      </circle>
      {/* your mallet swings through */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-16 14;-16 14;10 -12;-4 0;-16 14" keyTimes="0;0.12;0.22;0.5;1" dur={DUR} repeatCount="indefinite" />
        <circle cx="72" cy="130" r="15" fill="url(#rr-you)" />
        <circle cx="72" cy="130" r="7" fill="#ffb070" stroke="#8a3500" strokeWidth="1" />
      </g>
      {/* speed readout */}
      <text x="112" y="70" fontSize="13" fontWeight="800" fontStyle="italic" fill="#ffffff" stroke="#0b1222" strokeWidth="3" paintOrder="stroke" fontFamily="sans-serif" opacity="0">
        162 km/h
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.2;0.24;0.5;0.58" dur={DUR} repeatCount="indefinite" />
      </text>
      {/* GOAL */}
      <text x="130" y="108" textAnchor="middle" fontSize="30" fontWeight="900" fontStyle="italic" fill="#ff7a1a" stroke="#0b1222" strokeWidth="4" paintOrder="stroke" fontFamily="sans-serif" opacity="0">
        GOAL!
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.63;0.67;0.92;1" dur={DUR} repeatCount="indefinite" />
      </text>
    </svg>
  );
}
