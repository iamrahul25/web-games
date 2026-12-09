/**
 * Card scene for Sprout Splash, played the way the game is: a finger digs a tunnel through the dirt from the
 * pool to the pot; the water rushes through it, picking up each flower on the way; the pot fills, the sad
 * sprout perks up and blooms. Then the dirt refills and the loop restarts.
 */
const DUR = "9s";
const f = (n: number) => n.toFixed(3);

// The tunnel: down from the pool, across under the rock, down into the pot.
const TUNNEL = "M65 52V100H160V146";
const LEN = 48 + 95 + 46;
const DIG = [0.06, 0.36] as const;
const FLOW = [0.42, 0.6] as const;
const FILLED = 0.64;
const BLOOM = 0.7;
const RESET = 0.92;
// Flowers along the tunnel, with how far along it (px) each sits.
const FLOWERS: [number, number, number][] = [
  [65, 78, 26],
  [112, 100, 95],
  [160, 124, 167],
];
const reached = (d: number) => FLOW[0] + (d / LEN) * (FLOW[1] - FLOW[0]);
/** Visible from `at` until the reset, then gone. */
const from = (at: number, a = "0", b = "1") => ({ values: `${a};${a};${b};${b};${a};${a}`, keyTimes: `0;${f(at)};${f(at + 0.015)};${f(RESET)};${f(RESET + 0.03)};1` });
/** Drawn along its length from `t0` to `t1`; fades at the reset. */
const draw = (t0: number, t1: number) => ({ values: "1;1;0;0;1;1", keyTimes: `0;${f(t0)};${f(t1)};${f(RESET + 0.03)};${f(RESET + 0.031)};1` });

function Flower({ on }: { on: boolean }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cy="-5" rx="2.8" ry="4.4" fill={on ? "#ffd23f" : "#ead8bf"} stroke={on ? "#e8a200" : "#c9b08f"} strokeWidth=".8" transform={`rotate(${a})`} />
      ))}
      <circle r="3" fill={on ? "#ff8a3d" : "#d9c3a3"} />
    </g>
  );
}

export default function SproutSplashPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="ss-dirt" width="40" height="14" patternUnits="userSpaceOnUse">
          <rect width="40" height="14" fill="#c9703c" />
          <rect x="4" y="3" width="22" height="4" rx="2" fill="#de8c54" />
          <rect x="24" y="9" width="12" height="3" rx="1.5" fill="#b85d30" />
        </pattern>
        <clipPath id="ss-pool">
          <rect x="30" y="18" width="70" height="36" rx="8" />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#ss-dirt)" />
      <rect x="6" y="6" width="248" height="188" rx="16" fill="none" stroke="#f6ead0" strokeWidth="8" />

      {/* Rocks can't be dug. */}
      <g fill="#9aa3ad" stroke="#5c646d" strokeWidth="1.5">
        <path d="M96 76q4-14 20-14t22 12q2 8-8 10H104q-10-1-8-8z" />
        <path d="M200 44q6-10 18-8t14 12q-2 8-12 8h-14q-8-2-6-12z" />
        <path d="M24 150q4-10 16-9t14 10q-1 7-9 7H31q-8-1-7-8z" />
      </g>

      {/* The pool. */}
      <rect x="28" y="16" width="74" height="40" rx="9" fill="#1e566a" stroke="#5a2d16" strokeWidth="2" />
      <g clipPath="url(#ss-pool)">
        <rect x="30" y="20" width="70" height="40" fill="#3b9cf5">
          <animate attributeName="y" values="20;20;38;38;20;20" keyTimes={`0;${f(FLOW[0])};${f(FLOW[1])};${f(RESET)};${f(RESET + 0.03)};1`} dur={DUR} repeatCount="indefinite" />
        </rect>
        <path d="M30 22q9-4 17 0t18 0 17 0 18 0" stroke="#9fd3ff" strokeWidth="2" fill="none">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 18;0 18;0 0;0 0" keyTimes={`0;${f(FLOW[0])};${f(FLOW[1])};${f(RESET)};${f(RESET + 0.03)};1`} dur={DUR} repeatCount="indefinite" />
        </path>
      </g>

      {/* The tunnel being dug, then the water running through it. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={TUNNEL} stroke="#5e2f17" strokeWidth="20" pathLength={1} strokeDasharray="1 1">
          <animate attributeName="stroke-dashoffset" {...draw(DIG[0], DIG[1])} dur={DUR} repeatCount="indefinite" />
        </path>
        <path d={TUNNEL} stroke="#3e1d0d" strokeWidth="15" pathLength={1} strokeDasharray="1 1">
          <animate attributeName="stroke-dashoffset" {...draw(DIG[0], DIG[1])} dur={DUR} repeatCount="indefinite" />
        </path>
        <path d={TUNNEL} stroke="#3b9cf5" strokeWidth="13" pathLength={1} strokeDasharray="1 1">
          <animate attributeName="stroke-dashoffset" {...draw(FLOW[0], FLOW[1])} dur={DUR} repeatCount="indefinite" />
        </path>
        <path d={TUNNEL} stroke="#9fd3ff" strokeWidth="2.5" strokeDasharray="3 9" opacity="0">
          <animate attributeName="opacity" {...from(FLOW[1])} dur={DUR} repeatCount="indefinite" />
          <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.5s" repeatCount="indefinite" />
        </path>
      </g>

      {/* Flowers wait grey; the water collects each one as it arrives. */}
      {FLOWERS.map(([x, y, d]) => {
        const t = reached(d);
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <Flower on={false} />
            <g opacity="0">
              <animate attributeName="opacity" {...from(t)} dur={DUR} repeatCount="indefinite" />
              <circle r="11" fill="#fff6b0" opacity=".5" />
              <g>
                <animateTransform attributeName="transform" type="scale" values="1;1;1.5;1;1" keyTimes={`0;${f(t)};${f(t + 0.02)};${f(t + 0.045)};1`} dur={DUR} repeatCount="indefinite" />
                <Flower on />
              </g>
            </g>
          </g>
        );
      })}

      {/* The sprout: wilted until the pot fills, then it grows and blooms. */}
      <g transform="translate(184 150)">
        <g>
          <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${f(FILLED)};${f(FILLED + 0.02)};${f(RESET)};${f(RESET + 0.03)};1`} dur={DUR} repeatCount="indefinite" />
          <path d="M0 2q1-8-3-14" stroke="#8a7a3a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M-3-12q-9 0-11 7 7 1 11-7z" fill="#a89a4c" stroke="#6f6427" strokeWidth="1" />
        </g>
        <g opacity="0">
          <animate attributeName="opacity" {...from(FILLED)} dur={DUR} repeatCount="indefinite" />
          <g>
            <animateTransform attributeName="transform" type="scale" values="0.3;0.3;1;1" keyTimes={`0;${f(FILLED)};${f(BLOOM)};1`} dur={DUR} repeatCount="indefinite" />
            <path d="M0 4V-34" stroke="#2f8f3a" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M0-14q-12-6-14-2 6 6 14 2z" fill="#58c24a" stroke="#2a7a2e" strokeWidth="1.2" />
            <path d="M0-22q12-6 14-2-6 6-14 2z" fill="#58c24a" stroke="#2a7a2e" strokeWidth="1.2" />
          </g>
          {/* Bloom */}
          <g transform="translate(0 -36)" opacity="0">
            <animate attributeName="opacity" {...from(BLOOM)} dur={DUR} repeatCount="indefinite" />
            <g>
              <animateTransform attributeName="transform" type="scale" values="0;0;1.25;1;1" keyTimes={`0;${f(BLOOM)};${f(BLOOM + 0.03)};${f(BLOOM + 0.05)};1`} dur={DUR} repeatCount="indefinite" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse key={a} cy="-5" rx="3.4" ry="5" fill="#ff7eb6" stroke="#d94d8c" strokeWidth=".8" transform={`rotate(${a})`} />
              ))}
              <circle r="3.2" fill="#ffd23f" />
            </g>
          </g>
        </g>
      </g>

      {/* Splashes as the water pours into the pot. */}
      {[-6, 0, 6].map((dx, i) => (
        <circle key={dx} cx={160 + dx} cy="146" r="2.2" fill="#9fd3ff" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${f(FLOW[1] + i * 0.01)};${f(FLOW[1] + i * 0.01 + 0.005)};${f(FLOW[1] + i * 0.01 + 0.04)};1`} dur={DUR} repeatCount="indefinite" />
          <animate attributeName="cy" values="146;146;132;140;140" keyTimes={`0;${f(FLOW[1] + i * 0.01)};${f(FLOW[1] + i * 0.01 + 0.02)};${f(FLOW[1] + i * 0.01 + 0.04)};1`} dur={DUR} repeatCount="indefinite" />
        </circle>
      ))}

      {/* The pot, with a face that turns from sad to happy. */}
      <g transform="translate(176 150)">
        <path d="M-22 4h44l-6 30h-32z" fill="#d96a3d" stroke="#7a3115" strokeWidth="2" strokeLinejoin="round" />
        <rect x="-25" y="-2" width="50" height="9" rx="3" fill="#ea8457" stroke="#7a3115" strokeWidth="2" />
        <rect x="-21" y="-1" width="42" height="4" rx="2" fill="#5a3a26" />
        <rect x="-21" y="-1" width="42" height="4" rx="2" fill="#3b9cf5" opacity="0">
          <animate attributeName="opacity" {...from(FILLED - 0.02)} dur={DUR} repeatCount="indefinite" />
        </rect>
        <circle cx="-7" cy="16" r="2.2" fill="#3a1a0c" />
        <circle cx="7" cy="16" r="2.2" fill="#3a1a0c" />
        <path d="M-5 25q5-5 10 0" stroke="#3a1a0c" strokeWidth="2" fill="none" strokeLinecap="round">
          <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${f(FILLED)};${f(FILLED + 0.01)};${f(RESET)};${f(RESET + 0.03)};1`} dur={DUR} repeatCount="indefinite" />
        </path>
        <g opacity="0">
          <animate attributeName="opacity" {...from(FILLED)} dur={DUR} repeatCount="indefinite" />
          <path d="M-6 21q6 7 12 0" stroke="#3a1a0c" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="-13" cy="20" r="2.6" fill="#ff9a8a" />
          <circle cx="13" cy="20" r="2.6" fill="#ff9a8a" />
        </g>
      </g>

      {/* The finger digging. */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(DIG[0] - 0.02)};${f(DIG[0])};${f(DIG[1])};${f(DIG[1] + 0.02)};1`} dur={DUR} repeatCount="indefinite" />
        <animateMotion path={TUNNEL} keyPoints="0;0;1;1" keyTimes={`0;${f(DIG[0])};${f(DIG[1])};1`} calcMode="linear" dur={DUR} repeatCount="indefinite" />
        <circle cx="6" cy="8" r="10" fill="#000" opacity=".2" />
        <circle cx="6" cy="8" r="6.5" fill="#fff" stroke="#3a1a0c" strokeWidth="2" />
      </g>
    </svg>
  );
}
