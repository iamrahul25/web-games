/** Card scene for Fickle Floor: the radish hero runs for the door, a floor tile drops away, and the door slides off. */
const DUR = "3.6s";
const BLOCK = "#26443a";
const EDGE = "#4c8068";

export default function FickleFloorPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ff-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#eaf8ec" />
          <stop offset="1" stopColor="#bfe8cb" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill={BLOCK} />
      <rect x="10" y="10" width="240" height="140" fill="url(#ff-sky)" />
      {/* clouds */}
      <g fill="#fff" opacity="0.55">
        <circle cx="60" cy="52" r="18" /><circle cx="78" cy="56" r="13" /><circle cx="44" cy="58" r="11" />
        <circle cx="190" cy="40" r="14" /><circle cx="205" cy="44" r="10" />
      </g>
      {/* floor: left part, falling tile, right part */}
      <rect x="10" y="150" width="96" height="50" fill={BLOCK} />
      <rect x="10" y="150" width="96" height="5" fill={EDGE} />
      <g>
        <rect x="106" y="150" width="40" height="50" fill={BLOCK} />
        <rect x="106" y="150" width="40" height="5" fill={EDGE} />
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 70;0 70;0 0" keyTimes="0;0.28;0.45;0.9;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.3;0.45;0.92;1" dur={DUR} repeatCount="indefinite" />
      </g>
      <rect x="146" y="150" width="104" height="50" fill={BLOCK} />
      <rect x="146" y="150" width="104" height="5" fill={EDGE} />
      {/* static spikes */}
      <path d="M40 150 l7 -14 l7 14 l7 -14 l7 14 Z" fill={BLOCK} />
      {/* door, slides away when approached */}
      <g>
        <path d="M196 150 v-26 a12 12 0 0 1 24 0 v26 Z" fill="#f2994a" />
        <path d="M201 150 v-24 a7 7 0 0 1 14 0 v24 Z" fill="#000" opacity="0.2" />
        <circle cx="212" cy="138" r="1.8" fill="#fff" />
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;22 0;22 0;0 0" keyTimes="0;0.55;0.65;0.92;1" dur={DUR} repeatCount="indefinite" />
      </g>
      {/* hero: runs, hops the spikes, reaches the gap and falls */}
      <g>
        <g>
          <path d="M0 -20 q1 -6 -1 -9" stroke="#2f8f4a" strokeWidth="2" fill="none" />
          <ellipse cx="-5" cy="-29" rx="5" ry="2.6" fill="#4cc36b" transform="rotate(-28 -5 -29)" />
          <ellipse cx="4" cy="-31" rx="5" ry="2.6" fill="#4cc36b" transform="rotate(32 4 -31)" />
          <rect x="-10" y="-20" width="20" height="20" rx="8" fill="#ff5b3a" />
          <ellipse cx="-1" cy="-13" rx="2.6" ry="3.4" fill="#fff" />
          <ellipse cx="6" cy="-13" rx="2.6" ry="3.4" fill="#fff" />
          <circle cx="0" cy="-12.5" r="1.3" fill="#1b1b1b" />
          <circle cx="7" cy="-12.5" r="1.3" fill="#1b1b1b" />
        </g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="22 150;34 150;54 128;74 150;104 150;118 150;126 210;126 210;22 150"
          keyTimes="0;0.06;0.13;0.2;0.29;0.33;0.48;0.92;1"
          dur={DUR}
          repeatCount="indefinite"
        />
        <animate attributeName="opacity" values="1;1;1;0;0;1" keyTimes="0;0.4;0.47;0.48;0.95;1" dur={DUR} repeatCount="indefinite" />
      </g>
      {/* "Oops." bubble */}
      <g opacity="0">
        <rect x="92" y="96" width="56" height="22" rx="8" fill="#fff" />
        <text x="120" y="111" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1f2a26" fontFamily="system-ui, sans-serif">Oops.</text>
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.4;0.45;0.75;0.8" dur={DUR} repeatCount="indefinite" />
      </g>
    </svg>
  );
}
