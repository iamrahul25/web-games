/** Card scene for Full Send Racing: an orange hatch chases a pack down the coast at sunset, slides out to pass a rival on each side, then hits the nitro. */
const LOOP = "6s";
const DARK = "#1c1a22";

/** The back of a car, standing on y = 0. */
function Car({ paint, stripe, glass = "#1b2230" }: { paint: string; stripe?: string; glass?: string }) {
  return (
    <g stroke={DARK} strokeLinejoin="round" strokeWidth="1.6">
      <path d="M-27 -9h13V1h-13zM14 -9h13V1H14z" fill={DARK} />
      <path d="M-19 -29q1 -10 5 -11h28q4 1 5 11z" fill={paint} />
      <path d="M-15.500 -29l3 -8h25l3 8z" fill={glass} />
      <path d="M-28 -24q0 -5 5 -6h46q5 1 5 6v14q0 4 -4 4h-48q-4 0 -4 -4z" fill={paint} />
      {stripe && <path d="M-9 -40h6v3h-6zM3 -40h6v3H3zM-10 -30h7v11h-7zM3 -30h7v11H3z" fill={stripe} stroke="none" />}
      <path d="M-26 -24h12v6h-12zM14 -24h12v6H14z" fill="#ff2b1c" />
      <path d="M-24 -22.500h8v3h-8zM16 -22.500h8v3h-8z" fill="#ffc7a8" stroke="none" />
      <path d="M-17 -13h34l-3 7h-28z" fill="#2a2830" />
      <circle cx="-9" cy="-8" r="2.200" fill="#8d8a93" />
      <circle cx="9" cy="-8" r="2.200" fill="#8d8a93" />
    </g>
  );
}

/** Something beside or on the road: it comes from the horizon at x 130 to `to` at the bottom edge, growing on the way, between two moments of the loop. */
function Coming({ to, from = 0, till = 1, dur = LOOP, begin = "0s", size = 1.35, children }: { to: number; from?: number; till?: number; dur?: string; begin?: string; size?: number; children: React.ReactNode }) {
  const times = from > 0 ? `0;${from};${till};1` : `0;${till};1`, first = from > 0;
  const ease = first ? "0 0 1 1;0.65 0 0.95 0.7;0 0 1 1" : "0.65 0 0.95 0.7;0 0 1 1";
  const far = `${130 + (to - 130) * 0.05} 91`, near = `${to} 290`;
  return (
    <g transform="translate(-200 0)">
      <animateTransform attributeName="transform" type="translate" dur={dur} begin={begin} repeatCount="indefinite" calcMode="spline" keyTimes={times} keySplines={ease} values={first ? `${far};${far};${near};${near}` : `${far};${near};${near}`} />
      <g>
        <animateTransform attributeName="transform" type="scale" dur={dur} begin={begin} repeatCount="indefinite" calcMode="spline" keyTimes={times} keySplines={ease} values={first ? `0;0.07;${size};${size}` : `0.07;${size};${size}`} />
        {children}
      </g>
    </g>
  );
}

const Palm = () => (
  <g>
    <path d="M-3 0q5 -34 1 -66h6q3 34 2 66z" fill="#6b4438" />
    <path d="M1 -66q-14 -16 -34 -4q16 -2 20 8q-16 0 -20 16q14 -12 34 -16q18 0 32 14q-2 -16 -18 -16q6 -10 20 -8q-18 -12 -34 6z" fill="#2f6b57" />
  </g>
);

export default function FullSendRacingPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="fs-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5b5b97" />
          <stop offset="0.55" stopColor="#f0855f" />
          <stop offset="1" stopColor="#ffd08a" />
        </linearGradient>
        <linearGradient id="fs-road" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a6472" />
          <stop offset="0.4" stopColor="#4c4152" />
          <stop offset="1" stopColor="#38323f" />
        </linearGradient>
        <linearGradient id="fs-flame" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#7cd0ff" />
          <stop offset="1" stopColor="#2f7bff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="260" height="95" fill="url(#fs-sky)" />
      <circle cx="176" cy="74" r="20" fill="#fff0c2" />
      <path d="M0 91l26 -20 18 9 30 -26 30 24 20 -8 26 21z" fill="#9c5a6d" />
      <path d="M0 91l20 -9 26 4 24 -11 34 16z" fill="#7c4a63" />
      <rect y="90" width="260" height="110" fill="#d9a05c" />
      <path d="M140 90h120v52z" fill="#3f8fa8" />
      <path d="M140 90h120v9z" fill="#ffd9a0" opacity="0.6" />

      {/* the road, with red and white curbs that run towards you */}
      <path d="M126 90h8l186 110H-60z" fill="url(#fs-road)" />
      <g fill="none" strokeWidth="9">
        <path d="M126 90L-60 200M134 90l186 110" stroke="#f4efe2" />
        <path d="M126 90L-60 200M134 90l186 110" stroke="#ff4b1f" strokeDasharray="14 14">
          <animate attributeName="stroke-dashoffset" values="28;0" dur="0.16s" repeatCount="indefinite" />
        </path>
      </g>
      <path d="M130 90L84 200M130 90l46 110" fill="none" stroke="#f4efe2" strokeWidth="3" strokeDasharray="16 22" opacity="0.75">
        <animate attributeName="stroke-dashoffset" values="38;0" dur="0.2s" repeatCount="indefinite" />
      </path>

      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Coming to={-150} dur="1.8s" till={0.98} begin={`${-0.6 * i}s`} size={2.6}><Palm /></Coming>
          <Coming to={410} dur="1.8s" till={0.98} begin={`${-0.6 * i - 0.3}s`} size={2.6}><Palm /></Coming>
        </g>
      ))}

      {/* rivals, one passed on each side */}
      <Coming to={222} from={0.02} till={0.36}><Car paint="#1c62e0" stripe="#f4efe2" /></Coming>
      <Coming to={36} from={0.3} till={0.68}><Car paint="#f3efe4" /></Coming>
      <Coming to={232} from={0.72} till={0.93} size={1.4}><Car paint="#ffc21a" /></Coming>

      {/* the player's car: left, right, then straight on with nitro */}
      <g transform="translate(130 184)">
        <animateTransform attributeName="transform" type="translate" dur={LOOP} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.14;0.3;0.46;0.62;0.76;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0 0 1 1" values="130 184;92 184;86 184;174 184;178 184;122 180;130 184" />
        <ellipse cy="1" rx="37" ry="5" fill="#000" opacity="0.3" />
        {/* nitro */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.72;0.74;0.95;1" dur={LOOP} repeatCount="indefinite" />
          <g fill="url(#fs-flame)">
            <animateTransform attributeName="transform" type="scale" values="1 1;1.1 1.35;0.95 0.9;1 1" dur="0.12s" repeatCount="indefinite" />
            <path d="M-17 -9h10l-5 26zM7 -9h10l-5 26z" />
          </g>
        </g>
        <g>
          <animateTransform attributeName="transform" type="rotate" dur={LOOP} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.08;0.2;0.36;0.5;0.68;0.8;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0 0 1 1" values="0;-7;2;8;-2;-6;0;0" />
          <g transform="scale(1.35)">
            <Car paint="#ff4b1f" stripe="#f4efe2" />
          </g>
        </g>
        {/* tire smoke and sparks while it slides */}
        {[-1, 1].map((s) => (
          <g key={s} opacity="0">
            <animate attributeName="opacity" values={s < 0 ? "0;0.9;0.9;0;0" : "0;0;0.9;0.9;0;0"} keyTimes={s < 0 ? "0;0.03;0.15;0.2;1" : "0;0.29;0.32;0.47;0.52;1"} dur={LOOP} repeatCount="indefinite" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle cx={-s * 34} cy="-2" r="4" fill="#f6e3d6" opacity="0.7">
                  <animate attributeName="r" values="3;13" dur="0.5s" begin={`${-0.17 * i}s`} repeatCount="indefinite" />
                  <animate attributeName="cx" values={`${-s * 32};${-s * 62}`} dur="0.5s" begin={`${-0.17 * i}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.7;0" dur="0.5s" begin={`${-0.17 * i}s`} repeatCount="indefinite" />
                </circle>
                <path d="M0 0l7 -2" stroke={i === 1 ? "#ffc21a" : "#5cc4ff"} strokeWidth="2.500" strokeLinecap="round" transform={`translate(${-s * 34} 0)`}>
                  <animateTransform attributeName="transform" type="translate" values={`${-s * 30} 0;${-s * (52 + i * 9)} ${-14 + i * 9}`} dur="0.28s" begin={`${-0.09 * i}s`} repeatCount="indefinite" />
                </path>
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* speed lines with the nitro */}
      <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0">
        <animate attributeName="opacity" values="0;0;0.75;0.75;0" keyTimes="0;0.72;0.75;0.94;1" dur={LOOP} repeatCount="indefinite" />
        <path d="M100 74L20 16M88 92L-10 70M160 74l80 -58M172 92l98 -22M112 66L74 -6M148 66l38 -72" strokeDasharray="22 60" fill="none">
          <animate attributeName="stroke-dashoffset" values="82;0" dur="0.22s" repeatCount="indefinite" />
        </path>
      </g>
    </svg>
  );
}
