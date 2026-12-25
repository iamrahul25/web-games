/** Card scene for Low Fuel: a pilot hovers on the jet and fires at a rival, while the needle of the fuel dial sinks and jumps back up. */
const loop = { dur: "4s", repeatCount: "indefinite" } as const;
const INK = "#161b28";

/** A robot pilot facing right, about 60 high, its middle at 0,0. */
function Pilot({ suit, trim, sad }: { suit: string; trim: string; sad?: boolean }) {
  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <rect x="-22" y="-10" width="13" height="26" rx="5" fill="#8b96a8" />
      <path d="M-20 -2h9" strokeWidth="2.500" />
      <path d="M-4 14l-5 9 -3 8" fill="none" stroke={INK} strokeWidth="11" />
      <path d="M-4 14l-5 9 -3 7" fill="none" stroke={suit} strokeWidth="6" />
      <path d="M5 14l4 8 -5 8" fill="none" stroke={INK} strokeWidth="11" />
      <path d="M5 14l4 8 -5 7" fill="none" stroke={suit} strokeWidth="6" />
      <path d="M-17 28h11l1 7h-12zM-1 27h10l2 7h-12z" fill="#4a566f" />
      <rect x="-12" y="-11" width="23" height="27" rx="8" fill={suit} />
      <path d="M-11 8h21" stroke={trim} strokeWidth="4" />
      <path d="M-15 -26q0 -16 16 -16t16 16q0 15 -16 15t-16 -15z" fill={suit} />
      <path d="M-2 -34h16q3 4 3 9t-3 8h-16q-4 -8 0 -17z" fill="#1d2740" />
      {sad ? <path d="M2 -29l4 4m0 -4l-4 4M10 -29l4 4m0 -4l-4 4" stroke={trim} strokeWidth="2.500" /> : <path d="M5 -28v6M12 -28v6" stroke={trim} strokeWidth="4" />}
      <path d="M9 -5h27v9h-27z" fill="#4c9c94" />
      <path d="M34 -4h12v7h-12z" fill="#5b6478" />
      <path d="M14 4l-2 9h7l2 -9z" fill="#39435a" />
      <path d="M-3 -3l7 9 10 -3" fill="none" stroke={INK} strokeWidth="9.500" />
      <path d="M-3 -3l7 9 10 -3" fill="none" stroke={suit} strokeWidth="5" />
      <circle cx="15" cy="3" r="4.500" fill={trim} strokeWidth="2.500" />
    </g>
  );
}

function Flame({ dur }: { dur: string }) {
  return (
    <g>
      <path d="M-22 17h13q1 16 -6 32q-8 -16 -7 -32z" fill="#ff5a1f" opacity="0.9" />
      <path d="M-19 17h8q0 10 -4 20q-5 -10 -4 -20z" fill="#fff3c4" />
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 1;0 -2;0 0" dur={dur} repeatCount="indefinite" />
    </g>
  );
}

export default function LowFuelPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="lf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fb0b4" />
          <stop offset="1" stopColor="#d3efdc" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#lf-sky)" />
      <circle cx="206" cy="44" r="17" fill="#fdeec0" />
      <path d="M0 150q34 -44 72 -30q40 -46 86 -8q44 -40 102 4v84H0z" fill="#8fccc3" />
      <path d="M176 60h9v80h-9zM168 54h26v9h-26zM30 74h9v70h-9z" fill="#7dbcb7" />
      {/* hanging ledge and the ground */}
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M150 -6h116v32q-30 16 -66 8q-44 -6 -50 -40z" fill="#565f52" />
        <path d="M-6 166q50 -16 96 -4q30 10 48 44H-6zM268 146q-40 -4 -66 16q-20 16 -24 44h90z" fill="#565f52" />
      </g>
      <path d="M-6 165q50 -16 96 -4q16 5 28 18M268 145q-40 -4 -66 16q-8 6 -13 15" fill="none" stroke="#8fd13f" strokeWidth="7" strokeLinecap="round" />
      <path d="M176 32v13M184 34v20M214 38v15" stroke="#6fb243" strokeWidth="4" strokeLinecap="round" />
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <rect x="222" y="122" width="20" height="25" rx="4" fill="#d8453a" />
        <path d="M222 130h20M222 139h20" strokeWidth="2" />
      </g>

      {/* the rival takes the hits, tumbles into the gap and is back at the top of the loop */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;-4 -5;0 0;14 -8;10 130;10 130;60 -130;0 0" keyTimes="0;0.2;0.4;0.5;0.68;0.76;0.77;1" {...loop} />
        <g transform="translate(196 92) scale(-0.86 0.86)">
          <g>
            <Flame dur="0.25s" />
            <animate attributeName="opacity" values="1;0;1" keyTimes="0;0.46;0.77" calcMode="discrete" {...loop} />
          </g>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;0;-150;-150;0;0" keyTimes="0;0.44;0.68;0.76;0.77;1" {...loop} />
            <Pilot suit="#8d5bd1" trim="#ffc2e2" />
          </g>
        </g>
      </g>

      {/* shots */}
      <g stroke="#fff6c9" strokeWidth="5" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d="M118 104l18 -2" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;${0.13 + i * 0.1};${0.19 + i * 0.1};${0.2 + i * 0.1};1`} calcMode="discrete" {...loop} />
            <animateTransform attributeName="transform" type="translate" values="0 0;0 0;46 -5;46 -5" keyTimes={`0;${0.13 + i * 0.1};${0.2 + i * 0.1};1`} {...loop} />
          </path>
        ))}
      </g>
      <path d="M178 84l5 9 10 -4 -5 9 9 6 -11 1 0 10 -8 -7 -8 7 1 -11 -10 -2 9 -5z" fill="#fff" opacity="0">
        <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;0.4;0.47;1" calcMode="discrete" {...loop} />
      </path>

      {/* the player */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;3 -14;0 4;-3 -8;0 0" {...loop} />
        <g transform="translate(82 112) rotate(-4) scale(1.12)">
          <Flame dur="0.2s" />
          <Pilot suit="#ff6b35" trim="#ffd166" />
        </g>
      </g>

      {/* fuel dial */}
      <g transform="translate(31 36) scale(0.78)">
        <path d="M-24 8a24 24 0 0 1 48 0z" fill="#12212b" stroke="#12212b" strokeWidth="16" strokeLinejoin="round" />
        <path d="M-22 6a22 22 0 0 1 44 0" fill="none" stroke="#f6ead0" strokeWidth="6" strokeLinecap="round" />
        <path d="M-22 6a22 22 0 0 1 5 -14" fill="none" stroke="#ff5b4a" strokeWidth="6" strokeLinecap="round" />
        <g transform="translate(0 7)">
          <path d="M0 0V-17" stroke="#ffc53d" strokeWidth="4.500" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="-30;-66;-58;-70;40;-30" keyTimes="0;0.5;0.55;0.68;0.8;1" {...loop} />
          </path>
          <circle r="5" fill="#ffc53d" />
        </g>
      </g>
    </svg>
  );
}
