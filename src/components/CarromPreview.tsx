/** Card scene for Carrom: the striker is pulled back, flies at a white coin and sends it down the corner pocket. Then it starts over. */
const DUR = "4.6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const WOOD = "#f2d09a";
const INK = "#3a1c10";
const RED = "#c8283a";
const BACK = 0.95; // everything fades out and goes back to its place

/** Where the striker waits, is pulled to, meets the coin and stops. The coin lies in line with the pocket. */
const STRIKER = { from: "70 154", pulled: "57 164", hit: "117 117", end: "133 104" };
const COIN = { from: "138 100", pocket: "211 43" };

function Coin({ x, y, fill, edge, mark }: { x: number; y: number; fill: string; edge: string; mark: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="3" r="13" fill={edge} />
      <circle r="13" fill={fill} />
      <circle r="8" fill="none" stroke={mark} strokeWidth="2" />
      <circle r="2.4" fill={mark} />
    </g>
  );
}

export default function CarromPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#7a3b22" />
      <rect x="-20" y="22" width="252" height="200" fill={WOOD} />
      <path d="M-20 14H240V220" fill="none" stroke="#d99b4c" strokeWidth="2.5" />
      {/* the flower in the middle and the lines of the board */}
      <g transform="translate(30 92)">
        <circle r="40" fill="none" stroke={INK} strokeWidth="3" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
          <path key={a} transform={`rotate(${a})`} d="M9 0Q22-10 35 0Q22 10 9 0Z" fill={i % 2 ? INK : RED} />
        ))}
        <circle r="7" fill={RED} />
      </g>
      <path d="M178 66V230M194 66V230" stroke={INK} strokeWidth="2.5" />
      <circle cx="186" cy="66" r="8" fill={RED} stroke={INK} strokeWidth="2.5" />
      {/* the pocket, and a ring of light when the coin drops */}
      <circle cx="211" cy="43" r="21" fill="#1a0c07" stroke="#d99b4c" strokeWidth="3" />
      <circle cx="211" cy="43" r="22" fill="none" stroke="#ffd75e" strokeWidth="6" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.435;0.45;0.58;1" {...loop} />
        <animate attributeName="r" values="22;22;40;40" keyTimes="0;0.44;0.58;1" {...loop} />
      </circle>
      <Coin x={84} y={40} fill="#3a2e2c" edge="#120b09" mark="#8d7a70" />
      <Coin x={150} y={168} fill={RED} edge="#6d0a1c" mark="#ffd9a0" />
      {/* the aim, while the striker is pulled back */}
      <path d="M70 154L117 117" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 9" opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.06;0.12;0.27;0.28;1" {...loop} />
      </path>
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;0.445;0.46;${BACK};1`} {...loop} />
        <g transform={`translate(${COIN.from})`}>
          <animateTransform attributeName="transform" type="translate" values={`${COIN.from};${COIN.from};${COIN.pocket};${COIN.pocket};${COIN.from};${COIN.from}`} keyTimes={`0;0.315;0.43;0.9;0.901;1`} {...loop} />
          <Coin x={0} y={0} fill="#fff3d8" edge="#a27f4d" mark="#b98f57" />
        </g>
      </g>
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;0.84;0.89;${BACK};1`} {...loop} />
        <g transform={`translate(${STRIKER.from})`}>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`${STRIKER.from};${STRIKER.from};${STRIKER.pulled};${STRIKER.pulled};${STRIKER.hit};${STRIKER.end};${STRIKER.end};${STRIKER.from};${STRIKER.from}`}
            keyTimes="0;0.06;0.2;0.27;0.315;0.48;0.9;0.901;1"
            calcMode="spline"
            keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;.5 0 1 1;0 .6 .3 1;0 0 1 1;0 0 1 1;0 0 1 1"
            {...loop}
          />
          <circle cy="4" r="17" fill="#0b6f6b" />
          <circle r="17" fill="#22c3b5" />
          <circle r="12.5" fill="none" stroke="#f3fffb" strokeWidth="2.4" />
          <path d="M0-9L2.6-2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6-2.6Z" fill="#f3fffb" />
        </g>
      </g>
    </svg>
  );
}
