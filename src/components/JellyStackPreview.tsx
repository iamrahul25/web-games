/** Card scene for Jelly Stack: an orange block of jelly drops into the last gap at the wall and melts into its band, which lights up and bursts. The jelly on top flops down, and new orange pours in as the loop starts over. */
const DUR = "5s";
const L = 78, R = 182, TOP = 30, BOT = 186; // inside of the jar

const RED = "#ec1f49", ORANGE = "#ff8a14", BLUE = "#27bfe0", GREEN = "#6fd02a";

const DROPS = [
  [92, 128, -20, -52], [106, 122, -12, -70], [120, 126, -4, -58], [134, 120, 6, -76], [148, 126, 14, -56], [162, 122, 18, -68], [172, 130, 24, -44], [100, 134, -26, -34],
];

/** A lump of jelly with a shine along its top. */
function Lump({ d, color, shine }: { d: string; color: string; shine: string }) {
  return (
    <>
      <path d={d} fill={color} />
      <path d={d} fill="url(#js-body)" />
      <path d={shine} stroke="#fff" strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  );
}

const once = { dur: DUR, repeatCount: "indefinite" } as const;

export default function JellyStackPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="js-wall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a2a45" />
          <stop offset="0.55" stopColor="#4a1230" />
          <stop offset="1" stopColor="#210615" />
        </linearGradient>
        <radialGradient id="js-lamp" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#ffa64d" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffa64d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="js-body" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#30001a" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="js-curtain" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5d0a20" />
          <stop offset="0.5" stopColor="#dd3550" />
          <stop offset="1" stopColor="#4a0719" />
        </linearGradient>
        <linearGradient id="js-lid" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" />
          <stop offset="0.4" stopColor="#f5b02e" />
          <stop offset="1" stopColor="#b8741a" />
        </linearGradient>
        <clipPath id="js-in">
          <path d={`M${L} ${TOP}H${R}V${BOT - 8}Q${R} ${BOT} ${R - 8} ${BOT}H${L + 8}Q${L} ${BOT} ${L} ${BOT - 8}Z`} />
        </clipPath>
      </defs>

      <rect width="260" height="200" fill="url(#js-wall)" />
      <rect y="178" width="260" height="22" fill="#5c2a16" />
      <rect width="260" height="200" fill="url(#js-lamp)" />
      {[0, 14, 28].map((x) => (
        <g key={x} fill="url(#js-curtain)">
          <path d={`M${x} 0H${x + 15}L${x + 13} 184Q${x + 7} 189 ${x} 184Z`} />
          <path d={`M${260 - x} 0H${245 - x}L${247 - x} 184Q${253 - x} 189 ${260 - x} 184Z`} />
        </g>
      ))}

      <ellipse cx="130" cy="192" rx="66" ry="6" fill="#000" opacity="0.4" />
      <path d={`M${L} ${TOP}H${R}V${BOT - 8}Q${R} ${BOT} ${R - 8} ${BOT}H${L + 8}Q${L} ${BOT} ${L} ${BOT - 8}Z`} fill="#33091f" />

      <g clipPath="url(#js-in)">
        {/* the floor of the pile, which stays */}
        <Lump d="M76 190V160Q76 152 84 152H104Q112 152 112 160V190Z" color={BLUE} shine="M85 158H98" />
        <Lump d="M112 190V160Q112 152 120 152H140Q148 152 148 160V190Z" color={GREEN} shine="M121 158H134" />
        <Lump d="M148 190V160Q148 152 156 152H186V190Z" color={RED} shine="M157 158H171" />

        {/* the orange band: a gap at the right wall, closed by the block. It swells, lights up and is gone, then a new one grows */}
        <g>
          <animate attributeName="opacity" values="1;1;0;0;0;1" keyTimes="0;0.5;0.505;0.86;0.9;1" {...once} />
          <Lump d="M74 153V130Q74 123 82 123Q108 120 134 123H146Q153 123 153 131V145Q153 153 145 153Z" color={ORANGE} shine="M86 129H116" />
        </g>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.27;0.28;0.5;0.505;1" {...once} />
          <path d="M140 153V123H186V153Z" fill={ORANGE} />
          <path d="M140 153V123H186V153Z" fill="url(#js-body)" />
          <path d="M150 129H170" stroke="#fff" strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" />
        </g>
        <path d="M74 153V130Q74 122 82 122Q130 119 186 122V153Z" fill="#fff8f0" opacity="0">
          <animate attributeName="opacity" values="0;0;0.95;0.55;1;0;0" keyTimes="0;0.36;0.42;0.45;0.5;0.53;1" {...once} />
        </path>

        {/* the falling block: it stretches on the way down and goes flat as it lands */}
        <g>
          <animate attributeName="opacity" values="1;1;0;0;0;1" keyTimes="0;0.275;0.28;0.94;0.95;1" {...once} />
          <animateTransform attributeName="transform" type="translate" values="0 0;0 12;0 78;0 78;0 -40;0 0" keyTimes="0;0.14;0.24;0.94;0.95;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.6 0 1 1;0 0 1 1;0 0 1 1;0.3 0 0.6 1" {...once} />
          <path fill={ORANGE} d="M161 45H176Q182 45 182 51V70Q182 76 176 76H161Q155 76 155 70V51Q155 45 161 45Z">
            <animate
              attributeName="d"
              values="M161 45H176Q182 45 182 51V70Q182 76 176 76H161Q155 76 155 70V51Q155 45 161 45Z;M161 45H176Q182 45 182 51V70Q182 76 176 76H161Q155 76 155 70V51Q155 45 161 45Z;M163 40H175Q180 40 180 47V69Q180 75 175 75H163Q158 75 158 69V47Q158 40 163 40Z;M158 52H178Q184 52 184 58V69Q184 75 178 75H158Q150 75 150 69V58Q150 52 158 52Z;M158 52H178Q184 52 184 58V69Q184 75 178 75H158Q150 75 150 69V58Q150 52 158 52Z"
              keyTimes="0;0.14;0.23;0.265;1"
              {...once}
            />
          </path>
          <path d="M162 52H171" stroke="#fff" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* what lies on the band: down it goes when the band bursts, and up again as the new one grows */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 32;0 26;0 30;0 30;0 0" keyTimes="0;0.51;0.6;0.64;0.68;0.88;1" {...once} />
          <Lump d="M80 124V106Q80 98 88 98H104V92Q104 84 112 84H114Q122 84 122 92V116Q122 124 114 124Z" color={GREEN} shine="M88 104H98" />
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 30;0 25;0 30;0 30;0 0" keyTimes="0;0.52;0.62;0.66;0.7;0.88;1" {...once} />
          <Lump d="M122 124V107Q122 99 130 99H143Q151 99 151 107V116Q151 124 143 124Z" color={RED} shine="M131 105H141" />
        </g>

        {DROPS.map(([x, y, dx, dy], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 4 : 5.5} fill={ORANGE} stroke="#fff" strokeOpacity="0.5" strokeWidth="1" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.51;0.68;0.76;1" {...once} />
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${dx} ${dy};${dx * 1.5} ${40}`} keyTimes="0;0.5;0.61;0.76" calcMode="spline" keySplines="0 0 1 1;0.1 0.6 0.5 1;0.5 0 0.9 0.5" dur={DUR} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      {/* glass and lid */}
      <path d={`M${L} ${TOP}H${R}V${BOT - 8}Q${R} ${BOT} ${R - 8} ${BOT}H${L + 8}Q${L} ${BOT} ${L} ${BOT - 8}Z`} fill="none" stroke="#ffe9dc" strokeOpacity="0.6" strokeWidth="4" />
      <path d={`M${L + 8} ${TOP + 10}V${BOT - 40}`} stroke="#fff" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round" />
      <rect x={L - 8} y="12" width={R - L + 16} height="19" rx="6" fill="url(#js-lid)" />
      <path d={`M${L + 2} 18H${R - 2}`} stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
