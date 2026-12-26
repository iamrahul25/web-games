/** Card scene for River Rats: a rat waits across the table while five cards land one by one and complete a royal flush. */
const DUR = "6s", INK = "#1b2433", RED = "#d42f37";
const SPADE = "M0 -9C3 -5 8 -2 8 2A4 4 0 0 1 1.2 4.300C1.4 6 2 7.4 3.2 8.500H-3.200C-2 7.4 -1.4 6 -1.2 4.300A4 4 0 0 1 -8 2C-8 -2 -3 -5 0 -9z";
const HEART = "M0 8.500C-3.5 5 -8 2 -8 -2.5 -8 -5.5 -6 -7.5 -3.8 -7.5 -2 -7.5 -.7 -6.5 0 -5 .7 -6.5 2 -7.5 3.8 -7.5 6 -7.5 8 -5.5 8 -2.5 8 2 3.5 5 0 8.500z";
const BOARD = [["Q", 1], ["4", 0], ["J", 1], ["9", 0], ["10", 1]] as const;

function Card({ r, spade }: { r: string; spade: boolean }) {
  return (
    <g>
      <rect x="-16" y="-23" width="32" height="46" rx="5" fill="#fff" stroke={INK} strokeWidth="2" />
      <text x="0" y="-5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="16" fill={spade ? INK : RED}>{r}</text>
      <path d={spade ? SPADE : HEART} transform="translate(0 10)" fill={spade ? INK : RED} />
    </g>
  );
}

export default function RiverRatsPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#b4cfc0" />
      <path d="M0 40H260M0 80H260" stroke="#9fbdac" strokeWidth="3" />
      <g transform="translate(130 38)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
        <path d="M-27 34Q-27 6 0 6T27 34z" fill="#c98a2f" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;-9;7;-6;0;0" keyTimes="0;.62;.64;.67;.7;.73;1" dur={DUR} repeatCount="indefinite" />
          <circle cx="-17" cy="-17" r="10" fill="#e9a6a0" />
          <circle cx="17" cy="-17" r="10" fill="#e9a6a0" />
        </g>
        <path d="M-20 -6Q-18 -24 0 -24T20 -6Q17 14 0 17 -17 14 -20 -6z" fill="#8d7f78" />
        <circle cx="-7" cy="-7" r="2.6" fill={INK} stroke="none" />
        <circle cx="7" cy="-7" r="2.6" fill={INK} stroke="none" />
        <ellipse cx="0" cy="5" rx="4" ry="3" fill={INK} stroke="none" />
        <path d="M-6 8L-27 4M-6 10L-26 13M6 8L27 4M6 10L26 13" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <ellipse cx="130" cy="136" rx="150" ry="78" fill="#5b3422" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="130" cy="138" rx="138" ry="69" fill="#b5432f" />
      <ellipse cx="130" cy="138" rx="122" ry="58" fill="none" stroke="#cf6a4e" strokeWidth="2.5" />
      {BOARD.map(([r, s], i) => (
        <g key={i} transform={`translate(${58 + i * 36} 110)`}>
          <rect x="-16" y="-23" width="32" height="46" rx="5" fill="none" stroke="#cf6a4e" strokeWidth="2" />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 0;120 -150;120 -150;0 0;0 0" keyTimes={`0;.03;.031;${(0.1 + i * 0.1).toFixed(2)};${(0.15 + i * 0.1).toFixed(2)};1`} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0;0;1;1" keyTimes={`0;.03;${(0.1 + i * 0.1).toFixed(2)};${(0.12 + i * 0.1).toFixed(2)};1`} dur={DUR} repeatCount="indefinite" />
            <Card r={r} spade={!!s} />
          </g>
        </g>
      ))}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -7;0 -7;0 0" keyTimes="0;.62;.67;.95;1" dur={DUR} repeatCount="indefinite" />
        <g transform="translate(113 172) rotate(-7)">
          <Card r="A" spade />
        </g>
        <g transform="translate(147 172) rotate(7)">
          <Card r="K" spade />
        </g>
      </g>
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${204 + (k % 2) * 2} ${166 - k * 6})`}>
          <ellipse rx="15" ry="7" cy="4" fill={INK} />
          <ellipse rx="15" ry="7" fill={["#ffc533", "#fff", "#345f8c"][k]} stroke={INK} strokeWidth="2" />
          <ellipse rx="8" ry="3.5" fill="none" stroke={INK} strokeOpacity=".5" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}
