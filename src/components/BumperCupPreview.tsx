/** Card scene for Bumper Cup: at a night funfair a dodgem boosts in, flips into a star ball and sends it burning into the goal, which answers with confetti. Everything loops on one clock. */
const DUR = "4.5s";
const INK = "#1d0f2e";
const CREAM = "#fff2d4";
const STAR = "M0 -10 2.9 -3.6 9.8 -2.9 4.6 1.7 6.1 8.5 0 5 -6.1 8.5 -4.6 1.7 -9.8 -2.9 -2.9 -3.6Z";

const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const Wheel = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 14)`}>
    <circle r="7.5" fill={INK} />
    <g>
      <circle r="4.2" fill={CREAM} />
      <path d="M-4 0H4M0 -4V4" stroke="#a892bb" strokeWidth="1.8" />
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.3s" repeatCount="indefinite" />
    </g>
  </g>
);

function Car() {
  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M-24 -8 -27 -38" strokeWidth="3.4" strokeLinecap="round" />
      <path d={STAR} transform="translate(-27 -41) scale(.62)" fill="#ffd23e" strokeWidth="3.4" />
      <path d="M-27 -10Q-29 -27 -19 -27T-13 -10Z" fill="#a82c24" />
      <circle cx="-6" cy="-15" r="9" fill={CREAM} />
      <path d="M-14 -19A9 9 0 0 1 2 -19Z" fill="#ff4a36" strokeWidth="2" />
      <rect x="-6" y="-18.500" width="10" height="7.500" rx="3" fill={INK} strokeWidth="1" />
      <path d="M-2.500 -16.500v3.500M1.500 -16.500v3.500" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M-32 6Q-35 -11 -25 -14H-13Q-8 -5 2 -4L20 -6Q33 -4 33 6Z" fill="#ff4a36" />
      <rect x="-36" y="3" width="73" height="9" rx="4.500" fill={CREAM} />
      <circle cx="12" cy="1" r="5.500" fill={CREAM} strokeWidth="2" />
      <path d="M11 -1 12.500 -2V4" fill="none" strokeWidth="1.8" />
      <Wheel x={-20} />
      <Wheel x={21} />
    </g>
  );
}

const CONFETTI = [[-88, -60], [-70, -98], [-40, -118], [-104, -18], [-58, -40], [-24, -82], [-116, -84], [-82, 6], [-34, -20], [-8, -126]];

export default function BumperCupPreview() {
  return (
    <svg viewBox="0 0 260 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="bc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34145f" />
          <stop offset="0.45" stopColor="#c83a68" />
          <stop offset="0.8" stopColor="#ffa05a" />
        </linearGradient>
        <linearGradient id="bc-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f4526" />
          <stop offset="1" stopColor="#cf7a43" />
        </linearGradient>
        <radialGradient id="bc-glow">
          <stop offset="0" stopColor="#fff3b8" />
          <stop offset="0.4" stopColor="#ffb11f" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffb11f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#bc-sky)" />
      <circle cx="96" cy="112" r="40" fill="#ffe9a6" />

      {/* the big wheel */}
      <g transform="translate(186 62)" stroke="#431450" fill="none">
        <path d="M0 0-22 80M0 0 22 80" strokeWidth="5" />
        <circle r="46" strokeWidth="3.500" />
        <circle r="39" strokeWidth="2" />
        <g>
          <path d="M-46 0H46M0 -46V46M-32.500 -32.500 32.500 32.500M-32.500 32.500 32.500 -32.500" strokeWidth="1.500" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle key={i} cx={Math.round(Math.cos((i * Math.PI) / 4) * 460) / 10} cy={Math.round(Math.sin((i * Math.PI) / 4) * 460) / 10} r="6" fill={i % 2 ? "#19c8ae" : "#ffc93c"} strokeWidth="2" />
          ))}
          <animateTransform attributeName="transform" type="rotate" from="0" to="90" dur={DUR} repeatCount="indefinite" />
        </g>
      </g>

      {/* the stands and their awning */}
      <path d="M0 104H260V152H0Z" fill="#5b1f4e" />
      {[112, 125, 138].map((y, r) =>
        Array.from({ length: 20 }, (_, i) => (
          <g key={`${r}-${i}`} fill={["#ff5a45", CREAM, "#ffbe1a", "#2f9bff", "#ff6cb4"][(i * 3 + r * 2) % 5]} opacity="0.75">
            <rect x={i * 13.5 + (r % 2) * 6} y={y} width="9.500" height="12" rx="4" />
            <circle cx={i * 13.5 + (r % 2) * 6 + 4.75} cy={y - 2} r="3.800" fill="#e9b48c" />
          </g>
        )),
      )}
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M${i * 20} 82h20v14a10 10 0 0 1-20 0Z`} fill={i % 2 ? CREAM : "#ff5a45"} />
      ))}
      <path d="M0 81H260" stroke={INK} strokeWidth="3" />

      {/* the pitch and the goal */}
      <path d="M0 150H260V176H0Z" fill="url(#bc-floor)" />
      <path d="M218 92H262V164H218Z" fill="#173f78" stroke="#8fc6ff" strokeWidth="1.200" />
      <path d="M218 104h44M218 116h44M218 128h44M218 140h44M218 152h44M229 92v72M240 92v72M251 92v72" stroke="#bfe0ff" strokeOpacity="0.55" strokeWidth="1.100" />
      <path d="M218 92H262" stroke={INK} strokeWidth="8" />
      <path d="M218 92H262" stroke="#2f9bff" strokeWidth="4" />
      <path d="M0 176H260V200H0Z" fill={INK} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${i * 30} 176h30v9q-15 13-30 0Z`} fill={i % 2 ? CREAM : i < 4 ? "#ff4a36" : "#2f9bff"} />
      ))}
      <path d="M0 176H260" stroke={INK} strokeWidth="7" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={i * 30 + 8} cy="176" r="3.600" fill="#fffbe2">
          <animate attributeName="fill" values="#fffbe2;#8a4a66;#8a4a66;#fffbe2" dur="0.9s" begin={`${(i % 3) * -0.3}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* the ball: floats, then burns into the net */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="138 96;138 92;138 96;240 122;236 140;236 140;138 -40;138 96" keyTimes="0;0.15;0.3;0.42;0.5;0.8;0.81;1" calcMode="linear" {...loop} />
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.3;0.31;0.42;0.46;1" {...loop} />
          <path d="M0 -15 -86 -22 0 15Z" fill="#ff5a1f" />
          <path d="M0 -10 -62 -16 0 10Z" fill="#ffbe1a" />
          <circle r="38" fill="url(#bc-glow)" />
        </g>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;40;500;560;720" keyTimes="0;0.3;0.42;0.8;1" {...loop} />
          <circle r="17" fill="#fff6e2" stroke={INK} strokeWidth="3" />
          <path d={STAR} fill="#ff4a36" stroke={INK} strokeWidth="1.800" strokeLinejoin="round" />
          <path d="M-12 -11l4 2M12 -11l-4 2M-15 5l4-1M15 5l-4-1M0 16v-4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>

      {/* the dodgem: drives in, takes off, flips through the ball and rolls away */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-60 154;46 154;112 104;150 124;176 154;176 154;320 154;320 154" keyTimes="0;0.17;0.3;0.4;0.48;0.74;0.9;1" {...loop} />
        <g opacity="1">
          <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.31;0.34;0.72;0.75;1" {...loop} />
          <path d="M-36 -3Q-58 -10 -80 3 -58 12 -36 10Z" fill="#ff5a1f" />
          <path d="M-36 -1Q-50 -5 -64 4 -50 9 -36 8Z" fill="#ffe27a">
            <animate attributeName="d" values="M-36 -1Q-50 -5 -64 4 -50 9 -36 8Z;M-36 -1Q-48 -7 -56 3 -48 11 -36 8Z;M-36 -1Q-50 -5 -64 4 -50 9 -36 8Z" dur="0.15s" repeatCount="indefinite" />
          </path>
        </g>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;-24;336;360;360" keyTimes="0;0.17;0.28;0.44;0.48;1" {...loop} />
          <Car />
        </g>
      </g>

      {/* the hit, and the goal */}
      <circle cx="138" cy="98" r="10" fill="none" stroke="#fff" strokeWidth="6" opacity="0">
        <animate attributeName="r" values="10;10;64;64" keyTimes="0;0.3;0.42;1" {...loop} />
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.299;0.3;0.42;1" {...loop} />
      </circle>
      <circle cx="240" cy="122" r="14" fill="none" stroke="#ff4a36" strokeWidth="9" opacity="0">
        <animate attributeName="r" values="14;14;130;130" keyTimes="0;0.42;0.6;1" {...loop} />
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.419;0.42;0.6;1" {...loop} />
      </circle>
      {CONFETTI.map(([x, y], i) => (
        <rect key={i} x="-4" y="-2.500" width="8" height="5" fill={["#ffbe1a", "#10c4a8", "#ff6cb4", CREAM, "#ff4a36"][i % 5]} opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.42;0.43;0.7;0.8;1" {...loop} />
          <animateMotion path={`M238 122Q${238 + x * 0.7} ${112 + y} ${238 + x} ${150 + y * 0.35}`} keyPoints="0;0;1;1" keyTimes="0;0.42;0.8;1" calcMode="linear" rotate="auto" {...loop} />
        </rect>
      ))}
    </svg>
  );
}
