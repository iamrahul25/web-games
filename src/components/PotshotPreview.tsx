/** Card scene for Potshot: the red tin tank lobs a shell over the hill, and the blue one jumps in the bang. */
const loop = { dur: "4s", repeatCount: "indefinite" } as const;
const INK = "#2b1d1c";

/** A tank with the middle of its tracks at 0,0, its barrel to the right. */
function Tank({ body, dark, trim }: { body: string; dark: string; trim: string }) {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-27 -15h-7M-34 -20v10" stroke={trim} strokeWidth="4" />
      <path d="M2 -21L27 -38" strokeWidth="10" />
      <path d="M2 -21L27 -38" stroke={dark} strokeWidth="6" />
      <path d="M22 -34.600L27 -38" stroke={trim} strokeWidth="8" strokeLinecap="butt" />
      <path d="M-14 -13v-9q0 -9 14 -9t14 9v9z" fill={body} />
      <circle cx="0" cy="-22" r="4" fill={trim} />
      <path d="M-24 -16h46q6 2 5 10h-54q-3 -7 3 -10z" fill={body} />
      <path d="M-22 -12h43" stroke={trim} strokeWidth="2.400" />
      <rect x="-28" y="-10" width="56" height="12" rx="6" fill="#39332f" />
      <g fill={trim} strokeWidth="1">
        <circle cx="-19" cy="-4" r="3.500" />
        <circle cx="-6.500" cy="-4" r="3.500" />
        <circle cx="6.500" cy="-4" r="3.500" />
        <circle cx="19" cy="-4" r="3.500" />
      </g>
    </g>
  );
}

export default function PotshotPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f8fc4" />
          <stop offset="0.6" stopColor="#8fd0dc" />
          <stop offset="1" stopColor="#fbe9b8" />
        </linearGradient>
        <radialGradient id="ps-boom">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset="0.45" stopColor="#ffd257" />
          <stop offset="0.8" stopColor="#ff8a2f" />
          <stop offset="1" stopColor="#d8432a" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#ps-sky)" />
      <circle cx="204" cy="38" r="16" fill="#fff6d2" />
      <g fill="#fff" opacity="0.92">
        <path d="M22 44a10 10 0 0 1 18 -7a13 13 0 0 1 24 3a8 8 0 0 1 1 15h-38a7 7 0 0 1 -5 -11z" />
        <path d="M118 26a8 8 0 0 1 15 -5a10 10 0 0 1 18 3a6 6 0 0 1 0 12h-29a6 6 0 0 1 -4 -10z" />
      </g>
      <path d="M0 118Q50 88 108 112T260 96V200H0z" fill="#8fc3bd" />
      <path d="M0 132Q70 108 140 128T260 116V200H0z" fill="#5fa08f" />
      {/* the ground in layers, with a hill between the two */}
      <path d="M0 142Q26 150 52 150Q84 150 104 126Q124 104 146 124Q168 150 206 150Q236 150 260 138V200H0z" fill="#58a03a" />
      <path d="M0 149Q26 157 52 157Q84 157 106 132Q124 112 144 131Q168 157 206 157Q236 157 260 145V200H0z" fill="#7a4a2c" />
      <path d="M0 166Q60 176 124 150Q190 178 260 162V200H0z" fill="#96603a" />
      <path d="M0 184Q60 192 124 174Q190 194 260 182V200H0z" fill="#ae7b4b" />
      <g fill="#c2ab8c">
        <circle cx="30" cy="172" r="3" />
        <circle cx="98" cy="160" r="2.500" />
        <circle cx="152" cy="168" r="3.500" />
        <circle cx="226" cy="174" r="2.500" />
      </g>
      {/* red, with a kick when it fires */}
      <g transform="translate(52 150)">
        <animateTransform attributeName="transform" type="translate" values="52 150;52 150;46 151;52 150;52 150" keyTimes="0;0.1;0.13;0.24;1" {...loop} />
        <Tank body="#e0402f" dark="#9c2420" trim="#ffd34d" />
      </g>
      <circle cx="81" cy="111" r="0" fill="#ffe9a8">
        <animate attributeName="r" values="0;0;13;0;0" keyTimes="0;0.1;0.13;0.2;1" {...loop} />
      </circle>
      {/* blue, hopping in the blast */}
      <g transform="translate(206 150)">
        <animateTransform attributeName="transform" type="translate" values="206 150;206 150;210 126;212 150;206 150" keyTimes="0;0.5;0.58;0.68;1" calcMode="spline" keySplines="0 0 1 1;0.1 0.6 0.5 1;0.5 0 0.9 0.5;0.3 0 0.7 1" {...loop} />
        <g transform="scale(-1 1)">
          <Tank body="#2f7fd1" dark="#1c4f8f" trim="#ffe9b0" />
        </g>
      </g>
      {/* dotted flight path and shell */}
      <path d="M81 111Q136 -26 194 140" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" strokeDasharray="0.1 9" opacity="0.75" />
      <g opacity="0">
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.11;0.49;0.5;1" calcMode="discrete" {...loop} />
        <circle r="6" fill={INK} />
        <circle cx="-1.500" cy="-1.800" r="1.800" fill="#fff" />
        <animateMotion path="M81 111Q136 -26 194 140" keyPoints="0;0;1;1" keyTimes="0;0.11;0.5;1" calcMode="linear" {...loop} />
      </g>
      <circle cx="196" cy="140" r="0" fill="url(#ps-boom)">
        <animate attributeName="r" values="0;0;34;24;0;0" keyTimes="0;0.5;0.56;0.64;0.72;1" {...loop} />
      </circle>
      <circle cx="196" cy="140" r="0" fill="none" stroke="#fff6cf" strokeWidth="4" opacity="0">
        <animate attributeName="r" values="0;0;52;52" keyTimes="0;0.5;0.64;1" {...loop} />
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.5;0.51;0.64;1" {...loop} />
      </circle>
    </svg>
  );
}
