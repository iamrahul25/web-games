/** Card scene for Coil Clash: a glowing mint snake slides along a curve across a dark hexagon arena, swallowing
    the pellets in its path, while a pink bot snake circles a pellet in the corner. Each body is one stroked path whose
    dash travels along the curve; the heads and the pellets are pinned to the same curves with animateMotion. */
const DUR = "3.6s";
const PATH = "M -30 160 C 30 70, 90 200, 140 118 S 220 40, 300 96";
const BODY = 30; // visible body length, in pathLength units of 100
const BOT_PATH = "M 206 124 C 228 114, 250 130, 246 152 C 243 172, 232 190, 210 186 C 192 183, 176 172, 173 154 C 170 136, 186 133, 206 124 Z"; // closed, so it never leaves
const BOT_BODY = 48;
const PELLETS = [
  { at: 0.48, col: "#ffc93d" },
  { at: 0.66, col: "#ff5ce1" },
  { at: 0.84, col: "#3dd8ff" },
];

export default function CoilClashPreview() {
  const head = (at: number) => (at - BODY / 100) / (1 - BODY / 100); // loop time the head reaches a point
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="cc-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#141b3f" />
          <stop offset="1" stopColor="#05070f" />
        </linearGradient>
        <pattern id="cc-hex" width="30" height="17.32" patternUnits="userSpaceOnUse">
          <path d="M5 0 L15 0 L20 8.66 L15 17.32 L5 17.32 L0 8.66 Z M20 8.66 L30 8.66" fill="none" stroke="#2a3466" strokeWidth="1" opacity="0.6" />
        </pattern>
        <filter id="cc-glow" x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <path id="cc-path" d={PATH} pathLength={100} />
        <path id="cc-bot" d={BOT_PATH} pathLength={100} />
      </defs>
      <rect width="260" height="200" fill="url(#cc-bg)" />
      <rect width="260" height="200" fill="url(#cc-hex)" />

      {/* scattered pellets twinkle */}
      {[[30, 40, "#5dff6b"], [210, 160, "#ff7a3d"], [70, 30, "#9ef0ff"], [235, 30, "#c45cff"], [110, 175, "#ffc93d"], [20, 110, "#ff3b6b"]].map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5" fill={c as string} filter="url(#cc-glow)" opacity="0.8">
            <animate attributeName="opacity" values="0.4;0.9;0.4" dur={`${1.6 + i * 0.3}s`} repeatCount="indefinite" />
          </circle>
          <circle cx={x} cy={y} r="2.4" fill="#fff" />
        </g>
      ))}

      {/* a pink bot coiling round a pellet: the dash and the path are both 100 long, so the loop has no seam */}
      {[
        { w: 14, c: "#a3204d", o: 1 },
        { w: 10.5, c: "#ff5c8a", o: 1 },
        { w: 3.2, c: "#ffe3ec", o: 0.45 },
      ].map((s) => (
        <use
          key={s.w}
          href="#cc-bot"
          fill="none"
          stroke={s.c}
          strokeWidth={s.w}
          strokeLinecap="round"
          opacity={s.o}
          strokeDasharray={`${BOT_BODY} ${100 - BOT_BODY}`}
        >
          <animate attributeName="stroke-dashoffset" values={`${BOT_BODY};${BOT_BODY - 100}`} dur={DUR} repeatCount="indefinite" />
        </use>
      ))}
      <g>
        <animateMotion dur={DUR} repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
          <mpath href="#cc-bot" />
        </animateMotion>
        <circle r="8" fill="#a3204d" />
        <circle r="6.7" fill="#ff5c8a" />
        <circle cx="2" cy="-3.2" r="2.7" fill="#fff" />
        <circle cx="2" cy="3.2" r="2.7" fill="#fff" />
        <circle cx="3.1" cy="-3.2" r="1.4" fill="#131528" />
        <circle cx="3.1" cy="3.2" r="1.4" fill="#131528" />
      </g>

      {/* pellets on the snake's path vanish as the head reaches them */}
      {PELLETS.map((p) => {
        const t = head(p.at);
        return (
          <g key={p.at}>
            <animateMotion dur={DUR} repeatCount="indefinite" keyPoints={`${p.at};${p.at}`} keyTimes="0;1" calcMode="linear">
              <mpath href="#cc-path" />
            </animateMotion>
            <g>
              <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${t - 0.02};${t};0.97;1`} dur={DUR} repeatCount="indefinite" />
              <circle r="8" fill={p.col} filter="url(#cc-glow)" />
              <circle r="4" fill={p.col} />
              <circle r="1.8" fill="#fff" cx="-1" cy="-1" />
            </g>
          </g>
        );
      })}

      {/* the player's snake: the dash is the body, sliding along the curve */}
      {[
        { w: 17, c: "#0f6e4c", o: 1 },
        { w: 13, c: "#3dffb0", o: 1 },
        { w: 4, c: "#e8fff6", o: 0.45 },
      ].map((s) => (
        <use
          key={s.w}
          href="#cc-path"
          fill="none"
          stroke={s.c}
          strokeWidth={s.w}
          strokeLinecap="round"
          opacity={s.o}
          strokeDasharray={`${BODY} 200`}
        >
          <animate attributeName="stroke-dashoffset" values={`0;${BODY - 100}`} dur={DUR} repeatCount="indefinite" />
        </use>
      ))}
      <use href="#cc-path" fill="none" stroke="#3dffb0" strokeWidth="22" strokeLinecap="round" opacity="0.25" filter="url(#cc-glow)" strokeDasharray={`${BODY} 200`}>
        <animate attributeName="stroke-dashoffset" values={`0;${BODY - 100}`} dur={DUR} repeatCount="indefinite" />
      </use>
      {/* head with eyes, riding the front of the dash */}
      <g>
        <animateMotion dur={DUR} repeatCount="indefinite" rotate="auto" keyPoints={`${BODY / 100};1`} keyTimes="0;1" calcMode="linear">
          <mpath href="#cc-path" />
        </animateMotion>
        <circle r="9.5" fill="#0f6e4c" />
        <circle r="8" fill="#3dffb0" />
        <circle cx="2.5" cy="-3.8" r="3.2" fill="#fff" />
        <circle cx="2.5" cy="3.8" r="3.2" fill="#fff" />
        <circle cx="3.8" cy="-3.8" r="1.7" fill="#131528" />
        <circle cx="3.8" cy="3.8" r="1.7" fill="#131528" />
      </g>
    </svg>
  );
}
