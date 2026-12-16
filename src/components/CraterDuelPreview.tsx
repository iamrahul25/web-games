/** Card scene for Crater Duel: the teal tank lobs a shell over the hill, it blows a crater beside the orange tank, which flinches. */
const DUR = "5.5s";
const FLY = [0.14, 0.5]; // the shell leaves the barrel and lands
const BOOM = FLY[1];
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const TANK_L = { body: "#27c49a", deep: "#0e7e63" };
const TANK_R = { body: "#ff7f45", deep: "#b9461a" };

/** A tank standing at (0, 0), its barrel pointing right. */
function Tank({ c, angle }: { c: typeof TANK_L; angle: number }) {
  return (
    <g>
      <ellipse cy="1" rx="25" ry="4" fill="#12142b" opacity=".2" />
      <rect x="-23" y="-12" width="46" height="13" rx="6.5" fill="#1d2232" />
      {[-15, -5, 5, 15].map((x) => <circle key={x} cx={x} cy="-5.5" r="3" fill="#3a4258" />)}
      <path d="M-19-10l7-14h24l7 14z" fill={c.body} stroke={c.deep} strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="-3" y="-21" width="14" height="5.4" rx="2.7" fill="#fff" opacity=".85" />
      <g transform={`translate(0 -17) rotate(${angle})`}>
        <rect x="-2" y="-4.6" width="38" height="9.2" rx="4.2" fill="#12151f" />
        <rect x="-1" y="-3" width="36" height="6" rx="3" fill="#9aa3bd" />
        <rect x="26" y="-4" width="6" height="8" rx="2" fill={c.body} />
      </g>
      <circle cy="-17" r="10" fill={c.deep} />
      <circle cx="-2" cy="-19" r="7" fill={c.body} />
    </g>
  );
}

export default function CraterDuelPreview() {
  const kt = (a: number[]) => a.map((n) => n.toFixed(3)).join(";");
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="cd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4fb0f5" /><stop offset="1" stopColor="#e2f5ff" /></linearGradient>
        <radialGradient id="cd-fire" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#ffd84a" /><stop offset=".75" stopColor="#ff7a3a" /><stop offset="1" stopColor="#ff7a3a" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#cd-sky)" />
      <circle cx="46" cy="38" r="20" fill="#fff3b0" opacity=".95" />
      <path d="M0 128Q40 96 90 118T180 100T260 118V200H0Z" fill="#9bd6c6" />
      <g fill="#fff" opacity=".9">
        <ellipse cx="170" cy="40" rx="26" ry="10" /><ellipse cx="190" cy="34" rx="18" ry="10" />
        <ellipse cx="100" cy="64" rx="20" ry="8" />
      </g>
      {/* the ground, with a hill in the middle and a crater that opens beside the orange tank */}
      <path d="M0 150Q40 138 80 126Q112 96 140 126T210 140T260 134V200H0Z" fill="#8a5a3a" />
      <path d="M0 150Q40 138 80 126Q112 96 140 126T210 140T260 134" fill="none" stroke="#62d65c" strokeWidth="6" strokeLinecap="round" />
      <g>
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={kt([0, BOOM, BOOM + 0.01, 0.94, 1])} {...loop} />
        <path d="M168 140Q190 166 214 140Z" fill="#4c2f1d" />
        <path d="M166 140Q190 150 216 140" fill="none" stroke="#2a1a10" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      </g>

      <g transform="translate(54 142)"><Tank c={TANK_L} angle={-52} /></g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;5 -4;-3 0;0 0;0 0" keyTimes={kt([0, BOOM, BOOM + 0.03, BOOM + 0.07, BOOM + 0.1, 1])} {...loop} />
        <g transform="translate(206 140) scale(-1 1)"><Tank c={TANK_R} angle={-40} /></g>
      </g>

      {/* the shell */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt([0, FLY[0], FLY[0] + 0.001, BOOM - 0.005, BOOM, 1])} {...loop} />
        <animateMotion path="M86 122 Q130 8 190 130" keyPoints="0;0;1;1" keyTimes={kt([0, FLY[0], BOOM, 1])} calcMode="linear" {...loop} />
        <circle r="6" fill="#ff7a45" stroke="#7a3a1e" strokeWidth="1.4" />
        <circle cx="-2" cy="-2" r="1.8" fill="#fff" opacity=".7" />
      </g>
      {/* the blast */}
      <g transform="translate(190 132)">
        <circle r="46" fill="url(#cd-fire)" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt([0, BOOM, BOOM + 0.005, BOOM + 0.12, 1])} {...loop} />
          <animateTransform attributeName="transform" type="scale" values="0.2;0.2;1;1.25;1.25" keyTimes={kt([0, BOOM, BOOM + 0.05, BOOM + 0.12, 1])} {...loop} />
        </circle>
        <circle r="46" fill="none" stroke="#fff3c4" strokeWidth="3" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt([0, BOOM, BOOM + 0.005, BOOM + 0.14, 1])} {...loop} />
          <animateTransform attributeName="transform" type="scale" values="0.1;0.1;0.6;1.15;1.15" keyTimes={kt([0, BOOM, BOOM + 0.04, BOOM + 0.14, 1])} {...loop} />
        </circle>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3, d = 34 + (i % 3) * 14, to = `${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d - 14).toFixed(1)}`;
          return (
            <circle key={i} r="2.6" fill={i % 2 ? "#ffd24a" : "#8a5a3a"} opacity="0">
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={kt([0, BOOM, BOOM + 0.005, BOOM + 0.15, 1])} {...loop} />
              <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${to};${to};${to}`} keyTimes={kt([0, BOOM, BOOM + 0.12, BOOM + 0.13, 1])} {...loop} />
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
