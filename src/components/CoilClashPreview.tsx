/** Card scene for Coil Clash: a cartoon green snake slides along a curve across a sunny mown lawn, eating the
    berries in its path, while a coral bot snake idles by the pond in the corner. The body is a stack of stroked
    paths whose dash travels along the curve; the head and the berries are pinned to the same curve with
    animateMotion. */
const DUR = "3.6s";
const PATH = "M -30 160 C 30 70, 90 200, 140 118 S 220 40, 300 96";
const BODY = 30; // visible body length, in pathLength units of 100
// petal offsets for the lawn flowers, rounded so the server and the browser print identical attribute values
// (raw Math.cos/Math.sin output can differ in its last digit between the two and trigger a hydration mismatch)
const PETALS = [0, 72, 144, 216, 288].map((a) => [
  Number((Math.cos((a * Math.PI) / 180) * 3).toFixed(2)),
  Number((Math.sin((a * Math.PI) / 180) * 3).toFixed(2)),
]);
const BERRIES = [
  { at: 0.48, col: "#ffb92e" },
  { at: 0.66, col: "#ff5a6e" },
  { at: 0.84, col: "#9b6bff" },
];

function Berry({ col, r = 5 }: { col: string; r?: number }) {
  return (
    <g>
      <circle r={r} fill={col} stroke="#2a3a20" strokeOpacity="0.45" strokeWidth="1.4" />
      <ellipse cx={-r * 0.35} cy={-r * 0.38} rx={r * 0.24} ry={r * 0.15} fill="#fff" opacity="0.9" />
      <ellipse cx={r * 0.32} cy={-r * 0.98} rx={r * 0.38} ry={r * 0.16} fill="#4caf3f" transform={`rotate(-28 ${r * 0.32} ${-r * 0.98})`} />
    </g>
  );
}

export default function CoilClashPreview() {
  const head = (at: number) => (at - BODY / 100) / (1 - BODY / 100); // loop time the head reaches a point
  const body = [
    { w: 19, c: "#1f6e2b", o: 1, dash: undefined as string | undefined },
    { w: 15, c: "#5ccf4a", o: 1, dash: undefined },
    { w: 14, c: "#ffd34d", o: 1, dash: "1.6 3.2" },
    { w: 4, c: "#ffffff", o: 0.3, dash: undefined },
  ];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="cc-lawn" width="52" height="200" patternUnits="userSpaceOnUse">
          <rect width="26" height="200" fill="#86c457" />
          <rect x="26" width="26" height="200" fill="#8fcc5f" />
        </pattern>
        <path id="cc-path" d={PATH} pathLength={100} />
      </defs>
      <rect width="260" height="200" fill="url(#cc-lawn)" />

      {/* the pond in the corner, with a sandy shore */}
      <circle cx="262" cy="214" r="64" fill="#f2d898" />
      <circle cx="262" cy="214" r="54" fill="#58b9df" />
      <path d="M 222 196 q 8 -5 16 0 M 236 178 q 8 -5 16 0" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* grass tufts and flowers */}
      {[[40, 30], [120, 24], [200, 70], [24, 120], [96, 168], [170, 150], [236, 24]].map(([x, y], i) => (
        <path key={i} d={`M ${x - 3} ${y} q 0 -5 -2 -8 M ${x} ${y} q 0 -6 0 -10 M ${x + 3} ${y} q 0 -5 2 -8`} stroke="#5f9e3c" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      ))}
      {[[70, 60, "#fff"], [210, 120, "#ffc4d6"], [30, 180, "#fff3a6"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {PETALS.map(([px, py]) => (
            <circle key={`${px},${py}`} cx={px} cy={py} r="2.4" fill={c as string} />
          ))}
          <circle r="1.8" fill="#ffc23d" />
        </g>
      ))}

      {/* scattered berries bob */}
      {[[34, 46, "#ff5a6e"], [208, 150, "#ffb92e"], [76, 30, "#3ea9d6"], [232, 52, "#9b6bff"], [116, 178, "#ff5a6e"], [16, 98, "#ffb92e"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${x} ${(y as number) - 2};${x} ${y}`} dur={`${1.6 + i * 0.3}s`} repeatCount="indefinite" />
          <Berry col={c as string} r={4.5} />
        </g>
      ))}

      {/* a coral bot resting by the pond */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;3 -2;0 0" dur="2.4s" repeatCount="indefinite" />
        <path d="M 196 118 C 172 110, 162 140, 180 150 S 212 160, 206 186" fill="none" stroke="#8a2a2a" strokeWidth="14" strokeLinecap="round" />
        <path d="M 196 118 C 172 110, 162 140, 180 150 S 212 160, 206 186" fill="none" stroke="#ff6f61" strokeWidth="10.5" strokeLinecap="round" />
        <path d="M 196 118 C 172 110, 162 140, 180 150 S 212 160, 206 186" fill="none" stroke="#ffb199" strokeWidth="10" strokeDasharray="4 5" />
        <ellipse cx="198" cy="117" rx="9.5" ry="8.4" fill="#8a2a2a" transform="rotate(-20 198 117)" />
        <ellipse cx="198" cy="117" rx="8" ry="7" fill="#ff6f61" transform="rotate(-20 198 117)" />
        <circle cx="195" cy="113.5" r="2.8" fill="#fff" stroke="#1e2b1f" strokeWidth="0.9" />
        <circle cx="201.5" cy="113" r="2.8" fill="#fff" stroke="#1e2b1f" strokeWidth="0.9" />
        <circle cx="195.2" cy="113" r="1.5" fill="#1e2b1f" />
        <circle cx="201.7" cy="112.5" r="1.5" fill="#1e2b1f" />
      </g>

      {/* berries on the snake's path vanish as the head reaches them */}
      {BERRIES.map((p) => {
        const t = head(p.at);
        return (
          <g key={p.at}>
            <animateMotion dur={DUR} repeatCount="indefinite" keyPoints={`${p.at};${p.at}`} keyTimes="0;1" calcMode="linear">
              <mpath href="#cc-path" />
            </animateMotion>
            <g>
              <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${t - 0.02};${t};0.97;1`} dur={DUR} repeatCount="indefinite" />
              <Berry col={p.col} r={6} />
            </g>
          </g>
        );
      })}

      {/* the player's snake: rim, base, yellow bands and a sheen, all sliding along the curve */}
      <use href="#cc-path" fill="none" stroke="#1c4a16" strokeOpacity="0.22" strokeWidth="15" strokeLinecap="round" strokeDasharray={`${BODY} 200`} transform="translate(4 7)">
        <animate attributeName="stroke-dashoffset" values={`0;${BODY - 100}`} dur={DUR} repeatCount="indefinite" />
      </use>
      {body.map((s) => (
        <g key={s.c}>
          <use
            href="#cc-path"
            fill="none"
            stroke={s.c}
            strokeWidth={s.w}
            strokeLinecap={s.dash ? "butt" : "round"}
            opacity={s.o}
            strokeDasharray={s.dash ?? `${BODY} 200`}
            mask={s.dash ? "url(#cc-band)" : undefined}
          >
            <animate attributeName="stroke-dashoffset" values={`0;${BODY - 100}`} dur={DUR} repeatCount="indefinite" />
          </use>
        </g>
      ))}
      <mask id="cc-band" maskUnits="userSpaceOnUse" x="-40" y="-40" width="360" height="300">
        <use href="#cc-path" fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="butt" strokeDasharray={`${BODY - 4} 200`}>
          <animate attributeName="stroke-dashoffset" values={`-2;${BODY - 102}`} dur={DUR} repeatCount="indefinite" />
        </use>
      </mask>
      {/* head with big eyes and rosy cheeks, riding the front of the dash */}
      <g>
        <animateMotion dur={DUR} repeatCount="indefinite" rotate="auto" keyPoints={`${BODY / 100};1`} keyTimes="0;1" calcMode="linear">
          <mpath href="#cc-path" />
        </animateMotion>
        <ellipse cx="1.4" rx="12" ry="10.4" fill="#1f6e2b" />
        <ellipse cx="1.4" rx="10.4" ry="8.9" fill="#5ccf4a" />
        <ellipse cx="0" cy="-6.6" rx="2" ry="1.3" fill="#ff6982" opacity="0.5" />
        <ellipse cx="0" cy="6.6" rx="2" ry="1.3" fill="#ff6982" opacity="0.5" />
        <circle cx="3.4" cy="-4.2" r="3.6" fill="#fff" stroke="#1e2b1f" strokeWidth="1" />
        <circle cx="3.4" cy="4.2" r="3.6" fill="#fff" stroke="#1e2b1f" strokeWidth="1" />
        <circle cx="4.6" cy="-4.2" r="2" fill="#1e2b1f" />
        <circle cx="4.6" cy="4.2" r="2" fill="#1e2b1f" />
        <circle cx="10.4" cy="-2" r="0.7" fill="#1e2b1f" opacity="0.5" />
        <circle cx="10.4" cy="2" r="0.7" fill="#1e2b1f" opacity="0.5" />
      </g>
    </svg>
  );
}
