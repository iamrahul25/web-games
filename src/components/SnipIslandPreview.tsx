/** Card scene for Snip Island: an island in the sea, a wolf and a lamb, and a dashed scissor cut between them. */
function Wolf({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="2" rx="13" ry="4" fill="#2e6a1e" opacity=".3" />
      <path d="M8 -12q14 -4 16 -16q-8 4 -16 9z" fill="#8b95a8" stroke="#4d566a" strokeWidth="1.3" />
      <ellipse cy="-12" rx="11" ry="9" fill="#8b95a8" stroke="#4d566a" strokeWidth="1.3" />
      <path d="M-10 -32l4 -12l5 9zM10 -32l-4 -12l-5 9z" fill="#8b95a8" stroke="#4d566a" strokeWidth="1.3" />
      <ellipse cy="-27" rx="11" ry="9.5" fill="#97a1b4" stroke="#4d566a" strokeWidth="1.3" />
      <ellipse cy="-23" rx="6.5" ry="4.5" fill="#d9dee8" />
      <ellipse cy="-25" rx="2.2" ry="1.6" fill="#1d1410" />
      <circle cx="-4.4" cy="-29.5" r="1.8" fill="#1d1410" />
      <circle cx="4.4" cy="-29.5" r="1.8" fill="#1d1410" />
      <path d="M-7 -34l5 2M7 -34l-5 2" stroke="#1d1410" strokeWidth="1.7" strokeLinecap="round" />
    </g>
  );
}

function Lamb({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="2" rx="12" ry="4" fill="#2e6a1e" opacity=".3" />
      <g fill="#fff" stroke="#b9b9c6">
        <circle cx="-7" cy="-12" r="6" /><circle cy="-15" r="7" /><circle cx="7" cy="-12" r="6" /><circle cy="-20" r="6" />
      </g>
      <ellipse cx="-8" cy="-25" rx="4.5" ry="2.2" fill="#4a4957" transform="rotate(25 -8 -25)" />
      <ellipse cx="8" cy="-25" rx="4.5" ry="2.2" fill="#4a4957" transform="rotate(-25 8 -25)" />
      <ellipse cy="-24" rx="7" ry="7.5" fill="#4a4957" />
      <circle cx="-3.4" cy="-25" r="2" fill="#fff" />
      <circle cx="3.4" cy="-25" r="2" fill="#fff" />
      <circle cx="-3.4" cy="-25" r="0.9" fill="#1d1410" />
      <circle cx="3.4" cy="-25" r="0.9" fill="#1d1410" />
      <path d="M11 -34q3 5 0 6q-3 -1 0 -6z" fill="#8fdcff" />
    </g>
  );
}

export default function SnipIslandPreview() {
  const island = "M60 60Q120 30 190 52Q232 70 222 120Q214 165 150 168Q80 172 50 140Q28 100 60 60z";
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="si-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#62d8ef" /><stop offset="1" stopColor="#25a3cc" /></linearGradient>
        <linearGradient id="si-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a6e06a" /><stop offset="1" stopColor="#7cc84a" /></linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#si-sea)" />
      <g stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".5">
        <path d="M18 30q8 -3 16 0M226 26q8 -3 16 0M20 182q8 -3 16 0M220 178q8 -3 16 0" />
      </g>
      <path d={island} fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="12" />
      <path d={island} fill="#c99d5c" stroke="#7a5a2c" strokeWidth="2" transform="translate(0 7)" />
      <path d={island} fill="url(#si-grass)" stroke="#24461a" strokeWidth="2.2" />
      <path d="M82 94l2 -5M86 94l0 -6M170 140l2 -5M174 140l0 -6M150 70l2 -5M154 70v-6" stroke="#3c781e" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M112 18L156 190" stroke="#ff4d4d" strokeOpacity=".2" strokeWidth="9" strokeLinecap="round" />
      <path d="M112 18L156 190" stroke="#39d353" strokeWidth="4" strokeDasharray="10 7" strokeLinecap="round" />
      <g transform="translate(156 190) rotate(76)">
        <path d="M0 -2l16 2l-16 2.2z" fill="#e6ecf2" transform="rotate(-20)" />
        <path d="M0 -2l16 2l-16 2.2z" fill="#e6ecf2" transform="rotate(20)" />
        <circle cx="-9" cy="-5" r="5" fill="none" stroke="#2b8fd9" strokeWidth="3" />
        <circle cx="-9" cy="5" r="5" fill="none" stroke="#2b8fd9" strokeWidth="3" />
      </g>
      <Wolf x={86} y={130} />
      <Lamb x={182} y={110} />
      <Lamb x={168} y={152} />
    </svg>
  );
}
