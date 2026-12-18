/** Card scene for Patchlands: a thread spool runs a loop out of its gingham patch on a cutting mat. When the loop closes, the land inside it drops in as new fabric and sews itself down. Everything loops on one clock. */
const DUR = "6s";
/** The spool's way: out of the patch, around and back in. */
const LOOP = "M112 112C150 84 176 34 214 46S238 128 196 146 138 150 112 130";
/** The land that loop closes off, and the patch it belongs to. */
const NEW = "M106 106C150 84 176 34 214 46S238 128 196 146 138 152 100 136Z";
const HOME = "M-12 84C18 62 54 68 84 78S128 100 122 130 92 190 60 212H-12Z";

function Fabric({ d, id, inset }: { d: string; id: string; inset?: boolean }) {
  return (
    <>
      <path d={d} fill="#06342f" opacity="0.4" transform="translate(5 9)" />
      <path d={d} fill="#a51c36" transform="translate(0 5)" />
      <path d={d} fill={`url(#${id})`} />
      {inset ? null : <path d={d} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" />}
    </>
  );
}

const Eye = ({ x }: { x: number }) => (
  <g transform={`translate(${x} -24)`}>
    <circle r="7.2" fill="#fff" stroke="#d5dbe8" strokeWidth="0.8" />
    <circle cx="1" cy="1.2" r="4.1" fill="#151a30" />
    <circle cx="-0.4" cy="-0.6" r="1.4" fill="#fff" />
  </g>
);

function Spool({ thread, dark }: { thread: string; dark: string }) {
  return (
    <g>
      <ellipse cx="6" cy="7" rx="21" ry="8" fill="#06342f" opacity="0.4" />
      <ellipse cy="2" rx="19" ry="7.5" fill="#b97c3b" />
      <ellipse cy="-1" rx="19" ry="7.5" fill="#d9a35f" />
      <path d="M-14 -22V-2q14 6 28 0V-22Z" fill={thread} />
      <path d="M-14 -16q14 6 28 0M-14 -11q14 6 28 0M-14 -6q14 6 28 0" fill="none" stroke={dark} strokeWidth="1.6" />
      <ellipse cy="-23" rx="19" ry="7.5" fill="#b97c3b" />
      <ellipse cy="-26" rx="19" ry="7.5" fill="#e8b878" />
      <ellipse cy="-28.5" rx="6" ry="2.2" fill="#5d3413" />
      <Eye x={-7.5} />
      <Eye x={8.5} />
    </g>
  );
}

export default function PatchlandsPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="pl-mat" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#179486" />
          <stop offset="1" stopColor="#0c625b" />
        </linearGradient>
        <pattern id="pl-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 0H26M0 0V26" stroke="#d3fff0" strokeOpacity="0.28" />
          <path d="M13 0V26M0 13H26" stroke="#d3fff0" strokeOpacity="0.1" />
        </pattern>
        <pattern id="pl-ging" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="#fff4f4" />
          <path d="M0 0h11v22H0z" fill="#ee2f4b" fillOpacity="0.58" />
          <path d="M0 0h22v11H0z" fill="#ee2f4b" fillOpacity="0.58" />
        </pattern>
        <pattern id="pl-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#ffb81f" />
          <circle cx="4.5" cy="4.5" r="3" fill="#fffbe9" />
          <circle cx="13.5" cy="13.5" r="3" fill="#fffbe9" />
        </pattern>
        <pattern id="pl-stripe" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
          <rect width="16" height="16" fill="#2f66f2" />
          <path d="M2 0h4v16H2z" fill="#eef3ff" />
        </pattern>
      </defs>
      <rect width="260" height="200" fill="url(#pl-mat)" />
      <rect width="260" height="200" fill="url(#pl-grid)" />

      {/* the neighbours */}
      <path d="M110 -12C120 22 88 34 52 30S2 18 -12 34V-12Z" fill="#06342f" opacity="0.4" transform="translate(4 8)" />
      <path d="M110 -12C120 22 88 34 52 30S2 18 -12 34V-12Z" fill="#b57400" transform="translate(0 5)" />
      <path d="M110 -12C120 22 88 34 52 30S2 18 -12 34V-12Z" fill="url(#pl-dots)" />
      <path d="M102 -12C108 14 84 26 54 22S8 12 -12 25" fill="none" stroke="#fff" strokeWidth="2.2" strokeDasharray="6 4" strokeLinecap="round" />
      <path d="M272 168C244 158 214 170 204 184S196 206 190 214H272Z" fill="#1c3fa8" transform="translate(0 5)" />
      <path d="M272 168C244 158 214 170 204 184S196 206 190 214H272Z" fill="url(#pl-stripe)" />
      <path d="M272 176C246 167 220 177 211 190S204 208 200 214" fill="none" stroke="#fff" strokeWidth="2.2" strokeDasharray="6 4" strokeLinecap="round" />

      {/* the new land drops in when the loop closes */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.56;0.58;0.93;0.98;1" dur={DUR} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 -34;0 -34;0 0;0 -4;0 0;0 0" keyTimes="0;0.56;0.62;0.645;0.67;1" dur={DUR} repeatCount="indefinite" />
          <Fabric d={NEW} id="pl-ging" inset />
        </g>
      </g>
      <Fabric d={HOME} id="pl-ging" />
      <path d="M-12 94C18 73 52 78 80 87S118 106 113 128 88 182 54 212" fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="7 4.5" strokeLinecap="round" />
      {/* its stitches run around the edge */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.66;0.67;0.93;0.98;1" dur={DUR} repeatCount="indefinite" />
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d="M124 108C156 88 182 46 210 56S226 120 191 136 144 141 122 132" pathLength={220} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="6 214" strokeDashoffset={-i * 10} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${(0.67 + i * 0.006).toFixed(3)};${(0.675 + i * 0.006).toFixed(3)};1`} dur={DUR} repeatCount="indefinite" />
          </path>
        ))}
      </g>

      {/* buttons lying on the mat */}
      {[[150, 24, "#7fb2ff"], [244, 112, "#ffd23e"], [150, 180, "#c9a2ff"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx="3" cy="6" rx="8" ry="5" fill="#06342f" opacity="0.4" />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2s" begin={`${i * -0.6}s`} repeatCount="indefinite" />
            <circle r="8" fill={c as string} stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
            <path d="M-2.4 -2.4h.01M2.4 -2.4h.01M-2.4 2.4h.01M2.4 2.4h.01" stroke="#1b2340" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      ))}

      {/* the thread: it follows the spool out and is gone once the land is sewn */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.6;0.62;0.999;1" dur={DUR} repeatCount="indefinite" />
        {[
          { w: 9, c: "#06342f", o: 0.35, y: 4 },
          { w: 7.5, c: "#8e1b30", o: 1, y: 0 },
          { w: 5.2, c: "#ee2f4b", o: 1, y: 0 },
        ].map((s) => (
          <path key={s.w} d={LOOP} pathLength={100} transform={`translate(0 ${s.y})`} fill="none" stroke={s.c} strokeWidth={s.w} opacity={s.o} strokeDasharray="100 200" strokeDashoffset="100">
            <animate attributeName="stroke-dashoffset" values="100;100;0;0" keyTimes="0;0.06;0.56;1" dur={DUR} repeatCount="indefinite" />
          </path>
        ))}
      </g>

      {/* scraps fly when the patch lands */}
      {[[-1, -1], [1, -0.8], [0.4, -1.3], [-0.5, -1.2], [1.2, -0.2], [-1.2, -0.3]].map(([x, y], i) => (
        <rect key={i} x="-3.5" y="-3.5" width="7" height="7" fill={i % 2 ? "#fff" : "#ee2f4b"} opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.62;0.63;0.76;1" dur={DUR} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`172 100;172 100;${172 + x * 62} ${100 + y * 52};${172 + x * 62} ${100 + y * 52}`} keyTimes="0;0.62;0.76;1" dur={DUR} repeatCount="indefinite" />
        </rect>
      ))}

      {/* the spool rides the front of the thread, then hops for joy at home */}
      <g>
        <animateMotion path={LOOP} dur={DUR} repeatCount="indefinite" keyPoints="0;0;1;1;0" keyTimes="0;0.06;0.56;0.96;1" calcMode="linear" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 8;0 5;0 8;0 5;0 8;0 5;0 8;0 5;0 8;0 8;0 -6;0 8;0 -2;0 8;0 8" keyTimes="0;0.06;0.12;0.18;0.24;0.3;0.36;0.44;0.52;0.64;0.69;0.74;0.78;0.82;1" dur={DUR} repeatCount="indefinite" />
          <Spool thread="#e2283f" dark="#8e1b30" />
        </g>
      </g>
    </svg>
  );
}
