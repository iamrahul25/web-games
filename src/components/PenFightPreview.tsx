/** Card scene for Pen Fight: the blue pen is pulled back like a slingshot, let go, and knocks the red one off the school desk. */
const LOOP = "5s";
const loop = { dur: LOOP, repeatCount: "indefinite" } as const;

/** A pen lying along x, its tip to the right. */
function Pen({ cap, barrel = "#f6f2e4" }: { cap: string; barrel?: string }) {
  return (
    <g>
      <path d="M34 -5l13 4.200v1.600L34 5z" fill="#d9b25a" />
      <path d="M43 -1.500l5 1v1l-5 1z" fill="#4a4138" />
      <rect x="-46" y="-6" width="81" height="12" rx="3" fill={barrel} />
      <rect x="-46" y="-4.500" width="81" height="2.500" fill="#fff" opacity="0.7" />
      <rect x="-46" y="3" width="81" height="3" rx="1.500" fill="#000" opacity="0.14" />
      <rect x="-48" y="-6.500" width="33" height="13" rx="4.500" fill={cap} />
      <rect x="-46" y="-4.500" width="29" height="2.500" rx="1.200" fill="#fff" opacity="0.45" />
      <rect x="-42" y="-1.200" width="25" height="3" rx="1.500" fill="#000" opacity="0.28" />
    </g>
  );
}

/** Position, turn and size of a pen over the loop. */
function Move({ at, turn, size, times, splines, children }: { at: string; turn: string; size?: string; times: string; splines: string; children: React.ReactNode }) {
  const t = { ...loop, keyTimes: times, calcMode: "spline", keySplines: splines } as const;
  const [x0] = at.split(";"), [a0] = turn.split(";");
  return (
    <g transform={`translate(${x0})`}>
      <animateTransform attributeName="transform" type="translate" values={at} {...t} />
      <g transform={`rotate(${a0})`}>
        <animateTransform attributeName="transform" type="rotate" values={turn} {...t} />
        <g>
          {size && <animateTransform attributeName="transform" type="scale" values={size} {...t} />}
          {children}
        </g>
      </g>
    </g>
  );
}

const OUT = "0.1 0.6 0.3 1", FLAT = "0 0 1 1", IN = "0.5 0 0.9 0.6";
const BLUE = { at: "62 118;62 118;129 97;150 92;150 92;150 92", turn: "-62;-62;-48;-22;-22;-22", times: "0;0.42;0.48;0.62;0.97;1", splines: [FLAT, "0.2 0.3 0.8 0.8", OUT, FLAT, FLAT].join(";") };
const RED = { at: "158 88;158 88;213 72;241 60;241 60;241 60", turn: "74;74;210;300;300;300", size: "1;1;1;0.35;0;0", times: "0;0.48;0.6;0.72;0.74;1", splines: [FLAT, "0.1 0.5 0.6 0.9", IN, FLAT, FLAT].join(";") };

export default function PenFightPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="pf-desk"><rect x="-10" y="20" width="222" height="154" rx="8" /></clipPath>
      </defs>
      {/* the classroom floor */}
      <rect width="260" height="200" fill="#39433f" />
      <path d="M232 0V200M0 9H260M0 192H260" stroke="#2c3431" strokeWidth="2" />
      <g fill="#5a6660">
        <path d="M222 30l5 2-3 3zM246 24l4 3-5 1zM238 96l5 1-2 4zM220 120l4 4-5 0zM250 140l5 1-3 4zM224 168l6 1-3 3zM60 5l5 1-3 3zM140 194l6 1-4 3zM30 196l5 0-2 3zM200 6l5 1-4 2z" />
      </g>
      {/* the desk */}
      <rect x="-10" y="28" width="224" height="156" rx="9" fill="#000" opacity="0.3" />
      <rect x="-10" y="20" width="222" height="160" rx="8" fill="#74431c" />
      <g clipPath="url(#pf-desk)">
        <rect x="-10" y="20" width="222" height="154" fill="#bd7d43" />
        <path d="M-10 58h222v38H-10zM-10 135h222v39H-10z" fill="#b1713a" />
        <g stroke="#7d4a20" strokeOpacity="0.35" fill="none" strokeWidth="1.200">
          <path d="M-5 34q60 7 120 0t100 3M10 47q50 -6 90 0t120 -2M-8 72q70 8 130 0t100 2M30 84q50 -6 100 0t90 1M-6 108q60 7 110 1t110 0M20 124q60 -6 100 0t100 -1M-4 149q70 8 120 1t100 1M20 163q50 -5 100 0t90 -2" />
        </g>
        <path d="M-10 58h222M-10 96h222M-10 135h222" stroke="#5e3413" strokeWidth="1.600" opacity="0.6" />
        {/* carved over the years: a heart, tic-tac-toe, a sun */}
        <g fill="none" stroke="#5e3413" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6">
          <path d="M27 46q-10 -8 -6 -13 4 -3 6 2 3 -5 6 -2 4 5 -6 13z" />
          <path d="M92 146v26M102 146v26M84 154h26M84 164h26M86 148l4 4M90 148l-4 4M95 157l4 4M99 157l-4 4" />
          <circle cx="107" cy="150" r="2.500" />
          <path d="M178 144a9 9 0 1 0 .1 0M178 138v-4M178 168v4M164 153h-4M192 153h4M168 143l-3 -3M188 143l3 -3" />
        </g>
      </g>
      <rect x="-9" y="21" width="220" height="152" rx="7" fill="none" stroke="#ffdca6" strokeOpacity="0.4" strokeWidth="1.500" />

      {/* shadows, then the pens */}
      <g fill="#000" opacity="0.26" transform="translate(3 5)">
        <Move {...BLUE}><rect x="-47" y="-6" width="92" height="12" rx="6" /></Move>
        <Move {...RED}><rect x="-47" y="-6" width="92" height="12" rx="6" /></Move>
      </g>
      {/* where the flick will go */}
      <path d="M78 113L142 93" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 9" opacity="0">
        <animate attributeName="opacity" values="0;0;0.95;0.95;0;0" keyTimes="0;0.12;0.2;0.415;0.42;1" {...loop} />
      </path>
      <Move {...RED}><Pen cap="#e23b3b" /></Move>
      <Move {...BLUE}><Pen cap="#2a62ea" /></Move>

      {/* the slingshot */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.1;0.14;0.415;0.42;1" {...loop} />
        <path d="M62 118L62 118" stroke="#1c1210" strokeWidth="8" strokeLinecap="round" opacity="0.75">
          <animate attributeName="d" values="M62 118L60 118.600;M62 118L60 118.600;M62 118L22 130.500;M62 118L22 130.500;M62 118L22 130.500" keyTimes="0;0.12;0.34;0.42;1" {...loop} />
        </path>
        <path d="M62 118L62 118" stroke="#ffcf3d" strokeWidth="5" strokeLinecap="round">
          <animate attributeName="d" values="M62 118L60 118.600;M62 118L60 118.600;M62 118L22 130.500;M62 118L22 130.500;M62 118L22 130.500" keyTimes="0;0.12;0.34;0.42;1" {...loop} />
          <animate attributeName="stroke" values="#7be07b;#7be07b;#ff5a47;#ff5a47" keyTimes="0;0.12;0.34;1" {...loop} />
        </path>
        <g transform="translate(62 118)">
          <animateTransform attributeName="transform" type="translate" values="60 118.600;60 118.600;22 130.500;22 130.500;22 130.500" keyTimes="0;0.12;0.34;0.42;1" {...loop} />
          <circle r="9" fill="#fff" stroke="#1c1210" strokeWidth="2.500" />
        </g>
        <circle cx="62" cy="118" r="4.500" fill="#fff" stroke="#1c1210" strokeWidth="2" />
      </g>

      {/* the hit */}
      <g transform="translate(153 90)" stroke="#fff3cf" strokeWidth="3" strokeLinecap="round" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.475;0.48;0.56;1" {...loop} />
        <path d="M0 -13V-25M11 -8l9 -8M-11 -8l-9 -8M13 4l12 3M-12 6l-11 5M2 13l3 12" />
      </g>
      {/* and the win */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${66 + i * 40} ${i === 1 ? 92 : 100})`}>
          <g transform="scale(0)">
            <animateTransform attributeName="transform" type="scale" values="0;0;1.35;1;1;0;0" keyTimes={`0;${0.72 + i * 0.03};${0.76 + i * 0.03};${0.79 + i * 0.03};0.95;0.98;1`} {...loop} />
            <path d="M0 -17l5 11 12 1.500 -9 8 2.500 12L0 9.500l-10.500 6L-8 3.500l-9 -8L-5 -6z" fill="#ffc928" stroke="#1c1210" strokeWidth="3" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}
