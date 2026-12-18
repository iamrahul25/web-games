/** Card scene for Coil Clash: a big blue snake circles on the garden lawn, a coral bot slips into the ring just before
    the head closes it, bumps the coil and bursts into berries, and the blue head sweeps round and swallows them. */
const DUR = "4.2s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

// trig is rounded so the server and the browser print identical attribute values
// (raw Math.cos/Math.sin output can differ in its last digit between the two and trigger a hydration mismatch)
const r2 = (x: number) => Number(x.toFixed(2));
const rad = (deg: number) => (deg * Math.PI) / 180;
const PETALS = [0, 72, 144, 216, 288].map((a) => [r2(Math.cos(rad(a)) * 3), r2(Math.sin(rad(a)) * 3)]);

const TUFTS = [[22, 34], [226, 30], [18, 178], [238, 150], [96, 190], [200, 196]];
const LAWN = ["#8fcc5f", "#84c255"];
const INK = "#1e2b1f";
/** Skins from the game: base colour, band colour, and the rim (the base at half brightness). */
const OCEAN = { c: "#3dd8ff", band: "#3d7bff", rim: "#1f6c80" };
const CORAL = { c: "#ff6f61", band: "#ffb199", rim: "#803831" };

/** The player's coil: a 240° arc round C that turns once a loop, head first. */
const C = { x: 130, y: 100 };
const RT = 60;
const R = 13;
const ARC = 240;
const A0 = 10; // where the head starts, in degrees clockwise from east
const at = (deg: number, rr = RT) => ({ x: r2(C.x + Math.cos(rad(deg)) * rr), y: r2(C.y + Math.sin(rad(deg)) * rr) });
const TAIL = at(-ARC);
const COIL = `M${TAIL.x} ${TAIL.y}A${RT} ${RT} 0 1 1 ${C.x + RT} ${C.y}`;
const SHEEN_END = at(-14, RT - 2);
const SHEEN_START = at(-ARC + 4, RT - 2);
const SHEEN = `M${SHEEN_START.x} ${SHEEN_START.y}A${RT - 2} ${RT - 2} 0 1 1 ${SHEEN_END.x} ${SHEEN_END.y}`;
const spin = { attributeName: "transform", type: "rotate", values: `${A0} ${C.x} ${C.y};${A0 + 360} ${C.x} ${C.y}`, ...loop } as const;

/** The bot runs a straight line into the ring and its head meets the coil at BUMP. */
const BUMP = 0.456;
const BOT_DIR = -16;
const BOT_LEN = 50;
const BOT_R = 8;
const SPEED = 500; // px per loop
const along = (u: number) => ({ x: r2(70 + Math.cos(rad(BOT_DIR)) * u), y: r2(100 + Math.sin(rad(BOT_DIR)) * u) });
const HIT = 88.2;
const BOT_FROM = along(HIT - SPEED * BUMP);
const BOT_AT = along(HIT);
const RESET = 0.9;

/** The bot's body bursts into berries that scatter onto the coil's track, behind the tail, where the head comes round. */
const BERRIES = [
  { u: HIT, land: -75, col: "coral" },
  { u: 73, land: -98, col: "peach" },
  { u: 58, land: -121, col: "coral" },
  { u: 43, land: -144, col: "peach" },
].map((b, i) => {
  const from = along(b.u);
  const to = at(b.land);
  const pop = BUMP + 0.008 * i;
  const eat = (360 + b.land - A0) / 360 - 0.02; // the head's snout covers it
  return { ...b, from, to: { x: r2(to.x - from.x), y: r2(to.y - from.y) }, pop, eat };
});
const fmt = (ts: number[]) => ts.map((t) => r2(t)).join(";");

const BERRY_COL: Record<string, { mid: string; hi: string; lo: string; rim: string }> = {
  coral: { mid: CORAL.c, hi: "#ffbeb8", lo: "#e06255", rim: CORAL.rim },
  peach: { mid: CORAL.band, hi: "#ffdcd1", lo: "#e09c87", rim: "#80594d" },
};

/** The game's berry sprite: drop shadow, cream outline, dark rim, shaded fruit, a shine and a little leaf. */
function Berry({ x = 0, y = 0, col, br = 6.6 }: { x?: number; y?: number; col: string; br?: number }) {
  const n = br / 0.33;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={r2(n * 0.03)} cy={r2(n * 0.07)} rx={r2(br + n * 0.07)} ry={r2((br + n * 0.07) * 0.9)} fill="rgba(20,50,15,0.32)" />
      <circle r={r2(br + n * 0.065)} fill="#fffdf2" />
      <circle r={br} fill={BERRY_COL[col].rim} />
      <circle r={r2(br - n * 0.04)} fill={`url(#cc-b-${col})`} />
      <ellipse cx={r2(-br * 0.36)} cy={r2(-br * 0.38)} rx={r2(br * 0.24)} ry={r2(br * 0.15)} fill="#fff" opacity=".95" transform={`rotate(-34 ${r2(-br * 0.36)} ${r2(-br * 0.38)})`} />
      <ellipse cx={r2(br * 0.35)} cy={r2(-br * 1.02)} rx={r2(br * 0.42)} ry={r2(br * 0.18)} fill="#4caf3f" stroke="#1f5a20" strokeWidth=".5" transform={`rotate(-29 ${r2(br * 0.35)} ${r2(-br * 1.02)})`} />
    </g>
  );
}

/** A body along a path: rim, base, colour bands and a sheen, like drawBody in the game. */
function Body({ d, r, skin, sheen }: { d: string; r: number; skin: typeof OCEAN; sheen?: string }) {
  const ow = Math.max(1.4, r * 0.15);
  const band = r2(4 * 0.46 * r);
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={skin.rim} strokeWidth={r2((r + ow) * 2)} />
      <path d={d} stroke={skin.c} strokeWidth={r * 2} />
      <path d={d} stroke={skin.band} strokeWidth={r2(r * 1.86)} strokeLinecap="butt" strokeDasharray={`0 ${band} ${band} ${band}`} />
      {sheen && <path d={d} stroke="rgba(255,255,255,0.24)" strokeWidth={r * 0.5} transform={sheen} />}
    </g>
  );
}

/** The head facing +x: oval with a rim, big white eyes with dark pupils, rosy cheeks and two nostrils. */
function Head({ r, skin }: { r: number; skin: typeof OCEAN }) {
  const hr = r * 1.07;
  const ow = Math.max(1.4, r * 0.15);
  const er = hr * 0.33;
  return (
    <g>
      <ellipse cx={r2(hr * 0.14)} rx={r2(hr * 1.2 + ow)} ry={r2(hr * 1.04 + ow)} fill={skin.rim} />
      <ellipse cx={r2(hr * 0.14)} rx={r2(hr * 1.2)} ry={r2(hr * 1.04)} fill={skin.c} />
      <ellipse cx={r2(-hr * 0.25)} cy={r2(-hr * 0.2)} rx={r2(hr * 0.62)} ry={r2(hr * 0.42)} fill="rgba(255,255,255,0.22)" />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={r2(hr * 0.05)} cy={r2(hr * 0.7 * sd)} rx={r2(hr * 0.2)} ry={r2(hr * 0.13)} fill="rgba(255,105,130,0.4)" />
          <circle cx={r2(hr * 1.06)} cy={r2(hr * 0.2 * sd)} r={r2(hr * 0.065)} fill="rgba(30,45,30,0.45)" />
          <circle cx={r2(hr * 0.34)} cy={r2(hr * 0.42 * sd)} r={r2(er + hr * 0.035)} fill="#fff" stroke={INK} strokeWidth={r2(hr * 0.07)} />
          <circle cx={r2(hr * 0.34 + er * 0.36)} cy={r2(hr * 0.42 * sd)} r={r2(er * 0.58)} fill={INK} />
          <circle cx={r2(hr * 0.34 + er * 0.16)} cy={r2(hr * 0.42 * sd - er * 0.22)} r={r2(er * 0.2)} fill="#fff" />
        </g>
      ))}
    </g>
  );
}

export default function CoilClashPreview() {
  const gulpTimes = [0, ...BERRIES.flatMap((b) => [b.eat, b.eat + 0.02, b.eat + 0.045]), 1];
  const gulpVals = ["1", ...BERRIES.flatMap(() => ["1", "1.14", "1"]), "1"];
  const botShadow = { x: r2(4.5 * Math.cos(rad(-BOT_DIR)) - 8.15 * Math.sin(rad(-BOT_DIR))), y: r2(4.5 * Math.sin(rad(-BOT_DIR)) + 8.15 * Math.cos(rad(-BOT_DIR))) };
  const botSheen = { x: r2(-1.2 * Math.cos(rad(-BOT_DIR)) + 2.25 * Math.sin(rad(-BOT_DIR))), y: r2(-1.2 * Math.sin(rad(-BOT_DIR)) - 2.25 * Math.cos(rad(-BOT_DIR))) };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="cc-lawn" width="84" height="200" patternUnits="userSpaceOnUse" x="-6">
          <rect width="42" height="200" fill={LAWN[0]} />
          <rect x="42" width="42" height="200" fill={LAWN[1]} />
        </pattern>
        {Object.entries(BERRY_COL).map(([k, v]) => (
          <radialGradient key={k} id={`cc-b-${k}`} cx=".32" cy=".3" r=".75">
            <stop stopColor={v.hi} />
            <stop offset=".45" stopColor={v.mid} />
            <stop offset="1" stopColor={v.lo} />
          </radialGradient>
        ))}
      </defs>

      {/* the mown lawn: stripes, grass tufts and a daisy */}
      <rect width="260" height="200" fill="url(#cc-lawn)" />
      <path
        d={TUFTS.map(([x, y]) => `M${x - 2} ${y}q.5-6 -2.5-8M${x} ${y}q0-7 0-11M${x + 2} ${y}q-.5-6 2.5-8`).join("")}
        stroke="rgba(62,128,38,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      <g transform="translate(232 92)">
        <path d={PETALS.map(([px, py]) => `M${px - 2.4} ${py}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0`).join("")} fill="#fff" />
        <circle r="1.9" fill="#ffc23d" />
      </g>

      {/* the coil's shadow and the bot's, on the grass */}
      <g transform="translate(5.4 10)">
        <g>
          <animateTransform {...spin} />
          <path d={COIL} fill="none" stroke="rgba(28,66,22,0.22)" strokeWidth={R * 2} strokeLinecap="round" />
        </g>
      </g>

      {/* the bot: slithers in, and its body bursts the moment its head meets the coil */}
      <g transform={`translate(${BOT_FROM.x} ${BOT_FROM.y})`}>
        <animateTransform attributeName="transform" type="translate" values={`${BOT_FROM.x} ${BOT_FROM.y};${BOT_AT.x} ${BOT_AT.y};${BOT_AT.x} ${BOT_AT.y};${BOT_FROM.x} ${BOT_FROM.y};${BOT_FROM.x} ${BOT_FROM.y}`} keyTimes={`0;${BUMP};${RESET};${RESET + 0.001};1`} {...loop} />
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${BUMP};${r2(BUMP + 0.035)};${RESET};${RESET + 0.01};1`} {...loop} />
        <g transform={`rotate(${BOT_DIR})`}>
          <path d={`M${-BOT_LEN + botShadow.x} ${botShadow.y}H${botShadow.x}`} stroke="rgba(28,66,22,0.22)" strokeWidth={BOT_R * 2} strokeLinecap="round" />
          <Body d={`M${-BOT_LEN} 0H0`} r={BOT_R} skin={CORAL} sheen={`translate(${botSheen.x} ${botSheen.y})`} />
          <Head r={BOT_R} skin={CORAL} />
        </g>
      </g>
      {/* a ring of coral light where it burst */}
      <circle cx={BOT_AT.x} cy={BOT_AT.y} r="9" fill="none" stroke={CORAL.c} strokeWidth="4" opacity="0">
        <animate attributeName="r" values="9;9;50;50" keyTimes={`0;${BUMP};${r2(BUMP + 0.12)};1`} {...loop} />
        <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes={`0;${BUMP};${r2(BUMP + 0.01)};${r2(BUMP + 0.12)};1`} {...loop} />
      </circle>

      {/* berries fly out of the body onto the track; each is gone the moment the head covers it */}
      {BERRIES.map((b) => (
        <g key={b.u} transform={`translate(${b.from.x} ${b.from.y})`}>
          <g transform="scale(0)">
            <animateTransform
              attributeName="transform"
              type="scale"
              values="0;0;1.12;1;1;0;0"
              keyTimes={fmt([0, b.pop, b.pop + 0.06, b.pop + 0.085, b.eat, b.eat + 0.001, 1])}
              calcMode="spline"
              keySplines="0 0 1 1;.2 .7 .4 1;.4 0 .6 1;0 0 1 1;0 0 1 1;0 0 1 1"
              {...loop}
            />
            <Berry x={b.to.x} y={b.to.y} col={b.col} />
          </g>
        </g>
      ))}

      {/* the player's coil, turning once a loop */}
      <g>
        <animateTransform {...spin} />
        <Body d={COIL} r={R} skin={OCEAN} />
        <path d={SHEEN} fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth={R * 0.5} strokeLinecap="round" transform="translate(-1 -2)" />
        <g transform={`translate(${C.x + RT} ${C.y}) rotate(90)`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values={gulpVals.join(";")} keyTimes={fmt(gulpTimes)} {...loop} />
            <Head r={R} skin={OCEAN} />
          </g>
        </g>
      </g>
    </svg>
  );
}
