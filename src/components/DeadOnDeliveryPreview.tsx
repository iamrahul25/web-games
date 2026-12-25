/** Card scene for Dead on Delivery: the courier fires down the street at sunset, and a zombie is sent flying every time it gets close. */
const loop = { dur: "3s", repeatCount: "indefinite" } as const;
const INK = "#14162b";

/** A shambling customer with its feet at 0,0, facing left. */
function Zombie({ shirt, skin = "#8fc46a" }: { shirt: string; skin?: string }) {
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-4 -20v18h-5M5 -20v18h-5" stroke={INK} strokeWidth="8" fill="none" />
      <path d="M-4 -20v18h-4M5 -20v18h-4" stroke="#4a5078" strokeWidth="4.500" fill="none" />
      <path d="M-9 -42q10 -5 19 0l1 22h-20z" fill={shirt} />
      <path d="M-5 -38h-18M4 -36h-20" stroke={INK} strokeWidth="7.500" />
      <path d="M-5 -38h-18M4 -36h-20" stroke={skin} strokeWidth="4" />
      <path d="M-11 -58q0 -11 11 -11t11 11v7q0 8 -11 8t-11 -8z" fill={skin} />
      <path d="M-11 -59q2 -13 13 -11q10 1 9 12q-9 -5 -22 -1z" fill="#3a3355" />
      <circle cx="-6" cy="-54" r="3" fill="#fff" strokeWidth="1.400" />
      <circle cx="2" cy="-54" r="2.200" fill="#fff" strokeWidth="1.400" />
      <path d="M-8 -47l3 -1.500 3 1.500 3 -1.500" fill="none" strokeWidth="1.600" />
    </g>
  );
}

export default function DeadOnDeliveryPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="dd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c57b8" />
          <stop offset="0.5" stopColor="#f08a9a" />
          <stop offset="0.75" stopColor="#ffc07a" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#dd-sky)" />
      <g fill="#ffb3b8" opacity="0.8">
        <path d="M20 40q18 -14 40 -6q24 -10 38 6q-34 8 -78 0zM160 26q20 -10 36 -2q18 -6 30 4q-30 8 -66 -2z" />
      </g>
      {/* houses and hedges */}
      <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
        <path d="M-6 122V84H50v38z" fill="#5f8fc0" />
        <path d="M-12 86L20 60 58 86z" fill="#7a3f5c" />
        <path d="M96 122V90h52v32z" fill="#e8b27a" />
        <path d="M90 92l32 -24 32 24z" fill="#3f5c8f" />
        <path d="M204 122V84h60v38z" fill="#d98a9a" />
        <path d="M198 86l34 -26 34 26z" fill="#5a4478" />
        <path d="M12 96h14v12H12zM112 100h14v11h-14zM222 95h14v12h-14z" fill="#ffd97a" strokeWidth="2" />
        <path d="M52 124q0 -14 12 -12q6 -10 16 -2q12 -3 14 14zM156 124q2 -14 14 -11q8 -10 17 0q13 -2 13 11z" fill="#4c9a4a" />
      </g>
      <path d="M0 122h260v18H0z" fill="#6cc04f" />
      <path d="M0 138h260v9H0z" fill="#f0c9b8" stroke={INK} strokeWidth="2" />
      <path d="M0 147h260v53H0z" fill="#4a4a6e" />
      <path d="M10 174h34M74 174h34M138 174h34M202 174h34" stroke="#ffd97a" strokeWidth="4" />

      {/* two more on their way */}
      <g transform="translate(236 160) scale(0.8)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4;5;-4" {...loop} dur="1s" />
          <Zombie shirt="#e05a7a" skin="#a3b86a" />
        </g>
      </g>
      {/* the one that gets sent back */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="196 178;158 178;158 178;214 120;300 90;300 90" keyTimes="0;0.5;0.52;0.68;0.82;1" {...loop} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4;5;-4;5;-8;160;320;320" keyTimes="0;0.14;0.28;0.42;0.52;0.68;0.82;1" {...loop} />
          <Zombie shirt="#4aa3c8" />
        </g>
      </g>
      <g fill="#a8f03a" stroke={INK} strokeWidth="2" opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.51;0.53;0.62;0.74;1" {...loop} />
        <path d="M150 122l6 -12 7 10 13 -6 -3 13 12 6 -12 6 4 13 -14 -6 -7 11 -6 -12 -13 4 5 -12 -11 -6 13 -5z" />
      </g>

      {/* the courier, from behind: cap, orange vest, a parcel on the back */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="62 190;62 188;62 190;58 190;62 190;62 190" keyTimes="0;0.25;0.5;0.53;0.62;1" {...loop} />
        <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-8 -34v32h8M9 -34l5 30h9" stroke={INK} strokeWidth="13" fill="none" />
          <path d="M-8 -34v32h7M9 -34l5 30h8" stroke="#3a4472" strokeWidth="8" fill="none" />
          <path d="M-15 -78q15 -7 32 0l1 42h-34z" fill="#ff6a1a" />
          <path d="M10 -70L46 -68" stroke={INK} strokeWidth="12" />
          <path d="M10 -70L46 -68" stroke="#2a2f55" strokeWidth="7.500" />
          <path d="M40 -84h30v9H54l-3 12h-9z" fill="#5a4fb0" />
          <path d="M66 -84h8v9h-8z" fill="#ffd21f" />
          <path d="M-38 -80h30v36h-30z" fill="#dcae72" />
          <path d="M-27 -80h8v36h-8z" fill="#fff" strokeWidth="1.500" />
          <path d="M-10 -96q0 -12 13 -12t13 12v8q0 9 -13 9t-13 -9z" fill="#e2a878" />
          <path d="M-12 -97q0 -17 15 -17q13 0 14 14l13 3q0 4 -5 4h-37z" fill="#ff6a1a" />
        </g>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.5;0.515;0.57;1" {...loop} />
          <path d="M76 -80l8 -10 3 7 13 -2 -8 7 8 7 -13 -2 -3 7z" fill="#fff3a8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M100 -78h-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
