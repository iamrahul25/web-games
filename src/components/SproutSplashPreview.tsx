/** Card scene for Sprout Splash: water runs down a dug tunnel into a smiling flower pot. */
export default function SproutSplashPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="ss-dirt" width="40" height="14" patternUnits="userSpaceOnUse">
          <rect width="40" height="14" fill="#c9703c" />
          <rect x="4" y="3" width="22" height="4" rx="2" fill="#de8c54" />
          <rect x="24" y="9" width="12" height="3" rx="1.5" fill="#b85d30" />
        </pattern>
      </defs>
      <rect width="260" height="200" fill="url(#ss-dirt)" />
      <rect x="6" y="6" width="248" height="188" rx="16" fill="none" stroke="#f6ead0" strokeWidth="8" />
      <path d="M58 24h70v26h-22v48h70v62h-26v-40h-70V50H58z" fill="#1e566a" stroke="#5a2d16" strokeWidth="2" strokeLinejoin="round" />
      <rect x="150" y="70" width="60" height="16" rx="8" fill="#f6ead0" stroke="#2c221c" strokeWidth="2" />
      <rect x="52" y="120" width="44" height="14" rx="7" fill="#9b4fe0" stroke="#5a2d16" strokeWidth="2" />
      <g>
        <path d="M60 26h66v22H60z" fill="#3b9cf5">
          <animate attributeName="d" values="M60 26h66v22H60z;M60 40h66v8H60z;M60 26h66v22H60z" dur="4s" repeatCount="indefinite" />
        </path>
        <rect x="88" y="48" width="16" height="50" fill="#3b9cf5" opacity="0.9">
          <animate attributeName="opacity" values="0.9;0.6;0.9" dur="1.2s" repeatCount="indefinite" />
        </rect>
        <rect x="88" y="94" width="72" height="14" fill="#3b9cf5" />
        <rect x="148" y="104" width="22" height="50" fill="#3b9cf5" />
      </g>
      <g transform="translate(108 64)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="0" cy="-6" rx="3.4" ry="5.6" fill="#ffd23f" stroke="#c98500" strokeWidth="1" transform={`rotate(${a})`} />
        ))}
        <circle r="3.6" fill="#ff8a3d" />
        <animateTransform attributeName="transform" type="translate" values="108 64;108 60;108 64" dur="2s" repeatCount="indefinite" />
      </g>
      <g transform="translate(160 150)">
        <path d="M0 4 C-2 -6 -1 -12 0 -18" stroke="#2f8f3a" strokeWidth="3" fill="none" />
        <path d="M0 -14 q-12 -6 -14 -2 q6 6 14 2z" fill="#58c24a" stroke="#2a7a2e" strokeWidth="1.2" />
        <path d="M0 -14 q12 -6 14 -2 q-6 6 -14 2z" fill="#58c24a" stroke="#2a7a2e" strokeWidth="1.2" />
        <path d="M-22 4h44l-6 30h-32z" fill="#d96a3d" stroke="#7a3115" strokeWidth="2" strokeLinejoin="round" />
        <rect x="-25" y="-2" width="50" height="9" rx="3" fill="#ea8457" stroke="#7a3115" strokeWidth="2" />
        <circle cx="-7" cy="16" r="2.2" fill="#3a1a0c" />
        <circle cx="7" cy="16" r="2.2" fill="#3a1a0c" />
        <path d="M-5 22q5 5 10 0" stroke="#3a1a0c" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
