/** Card scene for Sticker Slide: the last two tiles of a honey-bear sticker spring into place, the seams vanish and the finished sticker shines and lifts a corner. Then it starts over. */
const DUR = "4.8s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const P = 82; // one cell of the board, gap included
const T = 78; // one tile
const X0 = 7;
const Y0 = -23;
const DONE = 0.48; // the seams start to fade
const AGAIN = 0.88; // the shuffled board fades back in

const FRAME = "#f7d6b8";
const SLOT = "#f3c9a6";
const SLOT_INK = "#c8875a";
const INK = "#5a2d12";
const LINE = "#5b3417";
const FUR = "#eba451";
const SNOUT = "#fbe0b8";
const EYE = "#3a2210";

/** Top-left corner of a tile in its cell. */
const cell = (r: number, c: number) => ({ x: X0 + c * P + 2, y: Y0 + r * P + 2 });
const rounded = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const CELLS = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => cell(r, c)));
const STAR = "M0-9L2.5-2.5L9 0L2.5 2.5L0 9L-2.5 2.5L-9 0L-2.5-2.5Z";

/** The sticker picture, laid out where it sits when the puzzle is solved. */
function Art() {
  return (
    <g id="ss-art">
      <rect x="-10" y="-40" width="280" height="280" fill="#fff3dc" />
      {[[24, 20, 9], [236, 26, 7], [28, 118, 6], [234, 168, 9]].map(([x, y, r]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#ffe2ad" />
      ))}
      {/* the white die-cut edge around the bear */}
      <defs>
        <g id="ss-sil">
          <circle cx="80" cy="36" r="23" />
          <circle cx="178" cy="36" r="23" />
          <ellipse cx="129" cy="84" rx="64" ry="54" />
          <ellipse cx="129" cy="172" rx="64" ry="52" />
          <ellipse cx="78" cy="190" rx="22" ry="18" />
          <ellipse cx="180" cy="190" rx="22" ry="18" />
        </g>
      </defs>
      <use href="#ss-sil" fill="#ecd9c2" stroke="#ecd9c2" strokeWidth="23" />
      <use href="#ss-sil" fill="#fff" stroke="#fff" strokeWidth="18" />
      <g fill={FUR} stroke={LINE} strokeWidth="3.5">
        <circle cx="80" cy="36" r="23" />
        <circle cx="178" cy="36" r="23" />
        <ellipse cx="129" cy="172" rx="64" ry="52" />
        <ellipse cx="78" cy="190" rx="22" ry="18" />
        <ellipse cx="180" cy="190" rx="22" ry="18" />
        <ellipse cx="129" cy="84" rx="64" ry="54" />
      </g>
      <circle cx="81" cy="39" r="11" fill="#f6a8a6" />
      <circle cx="177" cy="39" r="11" fill="#f6a8a6" />
      <path d="M80 64Q86 46 104 38" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".5" />
      {/* the face */}
      <ellipse cx="88" cy="104" rx="10" ry="6.5" fill="#f59b9b" />
      <ellipse cx="170" cy="104" rx="10" ry="6.5" fill="#f59b9b" />
      <ellipse cx="129" cy="108" rx="24" ry="17" fill={SNOUT} />
      {[104, 154].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="84" rx="8.5" ry="10" fill={EYE} />
          <circle cx={x - 3} cy="80" r="3.2" fill="#fff" />
          <circle cx={x + 3} cy="88" r="1.6" fill="#fff" />
        </g>
      ))}
      <path d="M121 107Q129 121 137 107Z" fill="#8a2f22" stroke={EYE} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="129" cy="114.5" rx="4.5" ry="2.6" fill="#f27f86" />
      <ellipse cx="129" cy="100" rx="8.5" ry="6" fill={EYE} />
      <ellipse cx="126.5" cy="98" rx="2.6" ry="1.4" fill="#fff" />
      {/* the honey pot and the paws holding it */}
      <path d="M97 141C82 160 86 200 129 202C172 200 176 160 161 141Z" fill="#c8742e" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M104 156Q99 170 106 186" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".35" />
      <path d="M129 186C112 174 114 162 122 162C126 162 129 166 129 168C129 166 132 162 136 162C144 162 146 174 129 186Z" fill="#f2ad4e" stroke="#9c531c" strokeWidth="2" />
      <ellipse cx="129" cy="140" rx="34" ry="9" fill="#a9581f" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="129" cy="140" rx="26" ry="5" fill="#ffc93c" />
      <path d="M148 140Q158 140 160 147V160A4.5 4.5 0 0 1 151 160V152Q150 146 146 144Z" fill="#ffc93c" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="96" cy="160" rx="15" ry="13" fill={FUR} stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="164" cy="160" rx="15" ry="13" fill={FUR} stroke={LINE} strokeWidth="3.5" />
    </g>
  );
}

function Num({ x, y, n, home }: { x: number; y: number; n: number; home?: number }) {
  return (
    <text x={x + 6} y={y + 20} fontSize="17" fontWeight="700" fontFamily="Fredoka, 'Baloo 2', sans-serif" fill="#fff" stroke={INK} strokeWidth="4" paintOrder="stroke">
      {n}
      {home !== undefined && <animate attributeName="fill" values="#fff;#fff;#ffe36e;#ffe36e;#fff;#fff" keyTimes={`0;${home};${home + 0.01};0.6;0.601;1`} {...loop} />}
    </text>
  );
}

/** A loose tile: it starts one cell away, springs home (overshoots, settles) and goes back while the board is hidden. */
function Tile({ n, r, c, dx, dy, t0, t1 }: { n: number; r: number; c: number; dx: number; dy: number; t0: number; t1: number }) {
  const { x, y } = cell(r, c);
  const over = (k: number) => `${dx * k} ${dy * k}`;
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={[over(1), over(1), over(-0.07), over(0.02), over(0), over(0), over(1), over(1)].join(";")}
        keyTimes={`0;${t0};${t1 - 0.04};${t1 - 0.015};${t1};0.6;0.601;1`}
        calcMode="spline"
        keySplines="0 0 1 1;.45 0 .6 1;.3 0 .6 1;.3 0 .6 1;0 0 1 1;0 0 1 1;0 0 1 1"
        {...loop}
      />
      <rect x={x} y={y + 3} width={T} height={T} rx="10" fill="#d9a27a" />
      <g clipPath={`url(#ss-c${n})`}>
        <use href="#ss-art" />
      </g>
      <rect x={x + 1} y={y + 1} width={T - 2} height={T - 2} rx="9" fill="none" stroke="#fff" strokeWidth="2" />
      <Num x={x} y={y} n={n} home={t1 - 0.04} />
    </g>
  );
}

export default function StickerSlidePreview() {
  const holes = CELLS.map(({ x, y }) => rounded(x, y, T, T, 10)).join("");
  const lips = CELLS.map(({ x, y }) => `M${x + 6} ${y + T - 3}h${T - 12}v3h${-(T - 12)}Z`).join("");
  const slots = [[1, 1, 5], [1, 2, 6], [2, 2, 9]];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {[[5, 1, 1], [6, 1, 2]].map(([n, r, c]) => {
          const { x, y } = cell(r, c);
          return (
            <clipPath key={n} id={`ss-c${n}`}>
              <rect x={x} y={y} width={T} height={T} rx="10" />
            </clipPath>
          );
        })}
      </defs>

      {/* the whole board pops once it is complete */}
      <g transform="translate(130 100)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="1;1;1.05;1;1" keyTimes={`0;${DONE + 0.04};${DONE + 0.09};${DONE + 0.15};1`} calcMode="spline" keySplines="0 0 1 1;.3 0 .4 1;.4 0 .3 1;0 0 1 1" {...loop} />
          <g transform="translate(-130 -100)">
            <Art />

            {/* the puzzle on top of the picture: seams, empty slots and the loose tiles */}
            <g>
              <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${DONE};${DONE + 0.06};${AGAIN};${AGAIN + 0.08};1`} {...loop} />
              <path d={`M-10 -40H270V240H-10Z${holes}`} fill={FRAME} fillRule="evenodd" />
              <path d={lips} fill="#7a4a2a" opacity=".14" />
              {slots.map(([r, c, n]) => {
                const { x, y } = cell(r, c);
                return (
                  <g key={n}>
                    <rect x={x} y={y} width={T} height={T} rx="10" fill={SLOT} />
                    <text x={x + T / 2} y={y + T / 2 + 10} textAnchor="middle" fontSize="28" fontWeight="700" fontFamily="Fredoka, 'Baloo 2', sans-serif" fill={SLOT_INK}>{n}</text>
                  </g>
                );
              })}
              {[[1, 0, 4], [2, 0, 7], [2, 1, 8]].map(([r, c, n]) => {
                const { x, y } = cell(r, c);
                return <Num key={n} x={x} y={y} n={n} />;
              })}
              <Tile n={5} r={1} c={1} dx={P} dy={0} t0={0.12} t1={0.26} />
              <Tile n={6} r={1} c={2} dx={0} dy={P} t0={0.3} t1={0.44} />
            </g>
          </g>
        </g>
      </g>

      {/* a glint sweeps across the finished sticker */}
      <g transform="rotate(25 130 100)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;520 0;520 0" keyTimes={`0;${DONE + 0.12};${DONE + 0.28};1`} calcMode="spline" keySplines="0 0 1 1;.4 0 .4 1;0 0 1 1" {...loop} />
          <rect x="-170" y="-120" width="34" height="440" fill="#fff" opacity=".45" />
          <rect x="-128" y="-120" width="10" height="440" fill="#fff" opacity=".6" />
        </g>
      </g>

      {/* sparkles around the finished bear */}
      {[[40, 62, 0], [222, 56, 0.03], [36, 150, 0.06]].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g transform="scale(0)">
            <animateTransform attributeName="transform" type="scale" values="0;0;1.3;1;0;0" keyTimes={`0;${DONE + 0.06 + d};${DONE + 0.11 + d};${DONE + 0.15 + d};${DONE + 0.32};1`} {...loop} />
            <path d={STAR} fill="#c8742e" transform="translate(0 2)" />
            <path d={STAR} fill="#ffc93c" />
          </g>
        </g>
      ))}

      {/* the corner of the sticker lifts, as if to peel it off */}
      <g transform="translate(260 200)">
        <g transform="scale(0)">
          <animateTransform attributeName="transform" type="scale" values="0;0;1;1;0;0" keyTimes={`0;${DONE + 0.2};${DONE + 0.27};${DONE + 0.36};${DONE + 0.4};1`} calcMode="spline" keySplines="0 0 1 1;.3 0 .3 1;0 0 1 1;.5 0 .7 1;0 0 1 1" {...loop} />
          <path d="M-34 0L0 -34V0Z" fill={SLOT} />
          <path d="M-34 0L0 -34L-30 -30Z" fill="#d9c6b2" transform="translate(0 2.5)" />
          <path d="M-34 0L0 -34L-30 -30Z" fill="#fdf9f3" />
          <path d="M-29 -9L-11 -27" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
