/** Card scene for Helix Drop: the ball bounces twice on a yellow floor while the tower swings a red slab past it and
    brings the gap round, then drops through onto the next floor and the tower scrolls up. Every floor is the same
    floor turned a third further, so the loop is seamless. */
const DUR = "3.6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const SAFE = "#ffd23f";
const SAFE_SIDE = "#d29a0e";
const DANGER = "#ff2d55";
const DANGER_SIDE = "#b8173a";
const BALL = "#ff4757";
const BALL_EDGE = "#c81e33";

const CX = 130;
const TILT = 0.3; // how flat the floors look from the camera
const POLE = 30;
const OUTER = 105;
const MID = (POLE + OUTER) / 2;
const RING = OUTER - POLE;
const THICK = 12;
const STEP = 72; // floor spacing
const FLOORS = [-14, 58, 130, 202, 274];
const TURN = 120; // how far the tower turns in a loop
const CIRC = 2 * Math.PI * MID;
const arc = (deg: number) => Number(((deg / 360) * CIRC).toFixed(2));

/** Bounce timing, as fractions of the loop: lands, lands, falls through the gap, lands, lands. */
const LAND = [0, 0.245, 0.565, 0.783, 1];
const FACE = (y: number) => y + MID * TILT; // where the ball sits on a floor's front edge
const UP = 28;

/** A floor in its own frame: yellow all round but for a gap at -30° and one red slab. */
function Floor({ side }: { side?: boolean }) {
  const piece = (from: number, to: number, color: string) => (
    <circle r={MID} fill="none" stroke={color} strokeWidth={RING} strokeDasharray={`${arc(to - from)} ${CIRC}`} transform={`rotate(${from})`} />
  );
  return (
    <>
      {piece(0, 300, side ? SAFE_SIDE : SAFE)}
      {piece(20, 56, side ? DANGER_SIDE : DANGER)}
    </>
  );
}

/** The pole between two floors: down to the front edge of its hole in the lower one. */
const poleSeg = (top: number, y: number) => `M${CX - POLE} ${top}V${y}A${POLE} ${POLE * TILT} 0 0 0 ${CX + POLE} ${y}V${top}Z`;

/** Floor k of the tower, each turned a third further back than the one above, with the pole above it. */
function FloorAt({ k }: { k: number }) {
  const y = FLOORS[k];
  const turn = -TURN * (k - 1);
  return (
    <g>
      <g clipPath="url(#hd-front)">
        <use href="#hd-side" transform={`translate(${CX} ${y + THICK}) scale(1 ${TILT}) rotate(${turn})`} />
      </g>
      <use href="#hd-top" transform={`translate(${CX} ${y}) scale(1 ${TILT}) rotate(${turn})`} />
      <path d={poleSeg(k ? FLOORS[k - 1] : -80, y)} fill="url(#hd-pole)" />
    </g>
  );
}

export default function HelixDropPreview() {
  const ballY = [FACE(58), FACE(58) - UP, FACE(58), FACE(58) - UP, FACE(130), FACE(130) - UP, FACE(130), FACE(130) - UP, FACE(130)];
  const ballT = [0, 0.1225, 0.245, 0.3675, 0.565, 0.674, 0.783, 0.8915, 1];
  const rise = ".2 .6 .4 1";
  const fall = ".6 0 .8 .4";
  const squashT: number[] = [];
  const squashV: string[] = [];
  LAND.forEach((t) => {
    if (t > 0) {
      squashT.push(t - 0.025);
      squashV.push(".9 1.1");
    }
    squashT.push(t);
    squashV.push("1.25 .78");
    if (t < 1) {
      squashT.push(t + 0.035, t + 0.07);
      squashV.push(".9 1.12", "1 1");
    }
  });
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hd-bg" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#8b7bff" />
          <stop offset="1" stopColor="#2b1d63" />
        </linearGradient>
        <linearGradient id="hd-pole" x1="0" x2="1">
          <stop offset=".1" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#f6f2ff" />
          <stop offset="1" stopColor="#c9c0f2" />
        </linearGradient>
        {/* the tower turns: every floor shares these two turning groups */}
        <g id="hd-top">
          <animateTransform attributeName="transform" type="rotate" values={`0;0;${TURN};${TURN}`} keyTimes="0;0.245;0.45;1" calcMode="spline" keySplines="0 0 1 1;.45 0 .25 1;0 0 1 1" {...loop} />
          <Floor />
        </g>
        <g id="hd-side">
          <animateTransform attributeName="transform" type="rotate" values={`0;0;${TURN};${TURN}`} keyTimes="0;0.245;0.45;1" calcMode="spline" keySplines="0 0 1 1;.45 0 .25 1;0 0 1 1" {...loop} />
          <Floor side />
        </g>
        {/* a floor's rim only shows on its near half */}
        <clipPath id="hd-front">
          {FLOORS.map((y) => <rect key={y} x="0" y={y} width="260" height={OUTER * TILT + THICK + 2} />)}
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#hd-bg)" />

      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${-STEP};0 ${-STEP}`} keyTimes="0;0.6;0.9;1" calcMode="spline" keySplines="0 0 1 1;.45 0 .3 1;0 0 1 1" {...loop} />
        {/* bottom floor first, so each floor and the pole above it cover the one below */}
        {[4, 3, 2, 1, 0].map((k) => <FloorAt key={k} k={k} />)}
        {/* the ball: bounce, bounce, drop through the gap, bounce, with a squash on every landing */}
        <g transform={`translate(${CX} ${ballY[0]})`}>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={ballY.map((y) => `${CX} ${y}`).join(";")}
            keyTimes={ballT.join(";")}
            calcMode="spline"
            keySplines={[rise, fall, rise, fall, rise, fall, rise, fall].join(";")}
            {...loop}
          />
          <g>
            <animateTransform attributeName="transform" type="scale" values={squashV.join(";")} keyTimes={squashT.map((t) => Number(t.toFixed(3))).join(";")} {...loop} />
            <circle cx="1.5" cy="-10.5" r="12" fill={BALL_EDGE} />
            <circle cy="-12" r="12" fill={BALL} />
            <ellipse cx="-4.4" cy="-16.8" rx="3.9" ry="2.6" fill="#fff" opacity=".85" transform="rotate(-30 -4.4 -16.8)" />
          </g>
        </g>
      </g>
    </svg>
  );
}
