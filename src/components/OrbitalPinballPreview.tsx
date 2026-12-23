/** A close view of the star bumpers and the two return lanes. */
export default function OrbitalPinballPreview() {
  return (
    <svg viewBox="0 0 260 200" width="100%" height="100%" aria-hidden>
      <defs>
        <radialGradient id="op-steel" cx=".3" cy=".22" r=".85">
          <stop stopColor="white" />
          <stop offset=".47" stopColor="#9ff0ff" />
          <stop offset=".55" stopColor="#121e5b" />
          <stop offset="1" stopColor="#91a3ff" />
        </radialGradient>
      </defs>
      <path fill="#0a1134" d="M0 0h260v200H0z" />
      {Array.from({ length: 100 }, (_, i) => (
        <circle key={i} cx={(i * 71) % 260} cy={(i * i * 17) % 197} r={i % 7 ? 0.65 : 1.5} fill="#9daaff" />
      ))}
      <g fill="none">
        {["#19dffa", "#747dcd", "#ed328d"].map((color, i) => (
          <path key={i} d={`M${14 + i * 6} 151V86 C30 -35 230 -35 ${246 - i * 6} 86V151`} stroke={color} strokeWidth="4" />
        ))}
      </g>
      {[
        [87, 50],
        [173, 50],
        [130, 107],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle cy="6" r="24" fill="#9c1d7e" stroke="#ff3677" strokeWidth="5" />
          <circle r="23" fill="#ff155f" stroke="#fff6d8" strokeWidth="4" />
          <path d="m0-18 5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="white" />
        </g>
      ))}
      <path d="M44 155l65 27m107-27-65 27" stroke="#ff2964" strokeWidth="21" strokeLinecap="round" />
      <path d="M44 152l65 27m107-27-65 27" stroke="white" strokeWidth="14" strokeLinecap="round" />
      <circle r="11" fill="url(#op-steel)" stroke="white">
        <animateMotion path="M77 149L113 73L154 81L197 148L210 59L132 24L53 73Z" dur="2s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
