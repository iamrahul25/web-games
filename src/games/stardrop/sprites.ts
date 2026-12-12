/**
 * Veggie Drop pieces as hand-drawn SVG. Each sprite is drawn in its own frame (viewBox VB) with its
 * round body centred near (cx, cy) at radius R; leaves, stems and the crown may poke outside the body.
 * The renderer and the HUD scale a sprite so R matches the physics radius.
 */

const O = "#5a3330";
const INK = "#3a2422";

/** Kawaii eyes (two sparkles each) plus cheek blush. */
function eyes(fy: number, o: { dx?: number; ink?: string; blush?: string; blushOp?: number; sclera?: boolean; bx?: number } = {}) {
  const dx = o.dx ?? 12;
  const ink = o.ink ?? INK;
  const bx = o.bx ?? dx + 11;
  let s = "";
  for (const sx of [-1, 1]) {
    const x = sx * dx;
    if (o.sclera) {
      s += `<ellipse cx="${x}" cy="${fy}" rx="5.4" ry="6.4" fill="#fff"/><ellipse cx="${x + 0.6}" cy="${fy + 1}" rx="3.8" ry="4.8" fill="${ink}"/><circle cx="${x + 1.8}" cy="${fy - 0.8}" r="1.6" fill="#fff"/>`;
    } else {
      s += `<ellipse cx="${x}" cy="${fy}" rx="4.6" ry="5.6" fill="${ink}"/><circle cx="${x + 1.6}" cy="${fy - 2.2}" r="1.9" fill="#fff"/><circle cx="${x - 1.4}" cy="${fy + 2.2}" r=".9" fill="#fff"/>`;
    }
  }
  return `<g stroke="none">${s}${blush(fy + 9, o.blush, o.blushOp, bx)}</g>`;
}
function blush(y: number, color = "#ff7a9a", op = 0.55, bx = 23) {
  return `<ellipse cx="${-bx}" cy="${y}" rx="6.5" ry="4" fill="${color}" opacity="${op}" stroke="none"/><ellipse cx="${bx}" cy="${y}" rx="6.5" ry="4" fill="${color}" opacity="${op}" stroke="none"/>`;
}
/** Happy closed eyes (^ ^). */
function happy(fy: number, dx = 12) {
  return `<path d="M${-dx - 5} ${fy} Q${-dx} ${fy - 6} ${-dx + 5} ${fy} M${dx - 5} ${fy} Q${dx} ${fy - 6} ${dx + 5} ${fy}" fill="none" stroke="${INK}" stroke-width="2.8"/>`;
}
/** Wink: left eye closed, right eye open. */
function wink(fy: number, ink = INK) {
  return `<path d="M-17 ${fy} Q-12 ${fy - 6} -7 ${fy}" fill="none" stroke="${ink}" stroke-width="2.8"/><g stroke="none"><ellipse cx="12" cy="${fy}" rx="4.6" ry="5.6" fill="${ink}"/><circle cx="13.6" cy="${fy - 2.2}" r="1.9" fill="#fff"/><circle cx="10.6" cy="${fy + 2.2}" r=".9" fill="#fff"/></g>`;
}
const catMouth = (y: number, ink = INK) => `<path d="M-5 ${y} Q-2.5 ${y + 3.5} 0 ${y} Q2.5 ${y + 3.5} 5 ${y}" fill="none" stroke="${ink}" stroke-width="2.4"/>`;
const smile = (y: number, w = 6, ink = INK) => `<path d="M${-w} ${y} Q0 ${y + 6} ${w} ${y}" fill="none" stroke="${ink}" stroke-width="2.4"/>`;
const grin = (y: number, w = 6, ink = INK) =>
  `<path d="M${-w} ${y} Q0 ${y + w * 1.6} ${w} ${y} Z" fill="#9a2236" stroke="${ink}" stroke-width="2.2"/><path d="M${-w / 2} ${y + w * 0.9} Q0 ${y + w * 0.55} ${w / 2} ${y + w * 0.9} Q0 ${y + w * 1.3} ${-w / 2} ${y + w * 0.9} Z" fill="#ff9fb3" stroke="none"/>`;
const tongue = (y: number, ink = INK) => `${smile(y, 6, ink)}<path d="M-1 ${y + 3} Q1.5 ${y + 10} 4.5 ${y + 2.5}" fill="#ff8aa0" stroke="${ink}" stroke-width="1.8"/>`;
const shine = (d: string, w = 4.5, op = 0.8) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" opacity="${op}"/>`;
const dot = (x: number, y: number, r = 2.5, op = 0.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${op}" stroke="none"/>`;

export interface Sprite {
  name: string;
  /** Body centre and radius in the sprite's own frame. */
  cx: number;
  cy: number;
  R: number;
  /** [light, main, dark] for juice, rings and the drop beam. */
  colors: [string, string, string];
  svg: string;
}

const RADISH_BODY = "M0 -32 C 28 -32 42 -12 40 8 C 38 28 18 40 0 44 C -18 40 -38 28 -40 8 C -42 -12 -28 -32 0 -32 Z";
const BEET_BODY = "M0 -32 C 26 -32 40 -12 38 8 C 36 28 18 38 0 42 C -18 38 -36 28 -38 8 C -40 -12 -26 -32 0 -32 Z";
const GARLIC_BODY = "M0 -44 C 8 -34 16 -30 30 -22 C 48 -12 50 14 40 30 C 30 44 14 48 0 48 C -14 48 -30 44 -40 30 C -50 14 -48 -12 -30 -22 C -16 -30 -8 -34 0 -44 Z";
const ONION_BODY = "M0 -38 C 6 -28 20 -26 32 -18 C 48 -6 48 22 34 36 C 24 44 12 46 0 46 C -12 46 -24 44 -34 36 C -48 22 -48 -6 -32 -18 C -20 -26 -6 -28 0 -38 Z";
const PEPPER_BODY = "M -40 -18 C -46 12 -40 36 -22 42 C -12 46 -6 38 0 44 C 6 38 12 46 22 42 C 40 36 46 12 40 -18 C 34 -36 14 -38 0 -32 C -14 -38 -34 -36 -40 -18 Z";
const POTATO_BODY = "M -44 -4 C -46 -28 -22 -40 4 -38 C 30 -36 48 -22 46 4 C 44 28 26 42 0 42 C -26 42 -42 22 -44 -4 Z";
const CABBAGE_OUTER = "M -48 2 C -52 -20 -40 -36 -26 -32 C -20 -46 20 -46 26 -32 C 40 -36 52 -20 48 2 C 54 24 40 46 20 46 C 10 54 -10 54 -20 46 C -40 46 -54 24 -48 2 Z";
const CABBAGE_VEINS = "M 0 -32 Q -6 4 0 40 M 0 -4 Q -14 -12 -26 -8 M 0 -4 Q 14 -12 26 -8 M 0 18 Q -16 14 -28 20 M 0 18 Q 16 14 28 20";
/** A pattypan squash: a slightly flat disc with ten scallops round the edge, and the creases between them. */
const PATTYPAN_BODY = (() => {
  const n = 10;
  const at = (a: number, r: number) => `${(Math.sin(a) * r).toFixed(1)} ${(3 - Math.cos(a) * r * 0.93).toFixed(1)}`;
  let d = `M ${at(0, 37)}`;
  for (let i = 0; i < n; i++) d += ` Q ${at(((i + 0.5) * 2 * Math.PI) / n, 47)} ${at(((i + 1) * 2 * Math.PI) / n, 37)}`;
  return `${d} Z`;
})();
const PATTYPAN_CREASES = Array.from({ length: 10 }, (_, i) => {
  const a = (i * 2 * Math.PI) / 10;
  const p = (r: number) => `${(Math.sin(a) * r).toFixed(1)} ${(3 - Math.cos(a) * r * 0.93).toFixed(1)}`;
  return `M ${p(29)} L ${p(36)}`;
}).join(" ");
const FLORETS = (fill: string, inner: string) =>
  `<g fill="${fill}"><circle cx="-26" cy="-8" r="19"/><circle cx="26" cy="-8" r="19"/><circle cx="-12" cy="-28" r="17"/><circle cx="14" cy="-28" r="17"/><circle cx="-24" cy="16" r="19"/><circle cx="24" cy="16" r="19"/><circle cx="0" cy="22" r="19"/></g><circle cx="0" cy="-1" r="30" fill="${inner}" stroke="none"/>`;
const ribs = (outer: string, mid: string, core: string, ry: number) =>
  `<ellipse cx="-26" cy="4" rx="24" ry="${ry - 3}" fill="${outer}"/><ellipse cx="26" cy="4" rx="24" ry="${ry - 3}" fill="${outer}"/><ellipse cx="-12" cy="4" rx="22" ry="${ry - 1}" fill="${mid}"/><ellipse cx="12" cy="4" rx="22" ry="${ry - 1}" fill="${mid}"/><ellipse cx="0" cy="4" rx="18" ry="${ry}" fill="${core}"/>`;

/** The 20 pieces, smallest first. */
export const SPRITES: Sprite[] = [
  {
    name: "Pea",
    cx: 0, cy: 4, R: 38,
    colors: ["#d4f5a8", "#9be05a", "#62b53a"],
    svg: `<path d="M 4 -32 C 4 -46 16 -50 20 -43 C 23 -38 17 -34 14 -38" fill="none" stroke="#4a9e33" stroke-width="2.8"/>
<ellipse cx="-11" cy="-37" rx="11" ry="5.5" transform="rotate(-28 -11 -37)" fill="#7ccd47"/>
<circle cx="0" cy="4" r="38" fill="#9be05a"/>
<path d="M 30 -14 C 44 12 30 40 0 42 C 26 34 38 12 30 -14 Z" fill="#7bc846" stroke="none"/>
<circle cx="0" cy="4" r="38" fill="none"/>
${shine("M -27 -6 A 30 30 0 0 1 -10 -24")}${dot(-29, 5, 2.6)}
${eyes(12)}${catMouth(19)}`,
  },
  {
    name: "Radish",
    cx: 0, cy: 6, R: 40,
    colors: ["#ffc2d9", "#ff6fa3", "#ec4d86"],
    svg: `<path d="M -4 -30 C -22 -38 -24 -56 -12 -60 C -2 -56 -2 -42 -4 -30 Z" fill="#5cc24a"/>
<path d="M 4 -30 C 22 -38 26 -56 14 -60 C 4 -56 2 -42 4 -30 Z" fill="#48ae3a"/>
<path d="M -6 -34 Q -10 -46 -12 -54 M 6 -34 Q 10 -46 13 -54" fill="none" stroke="#3a8a30" stroke-width="1.8"/>
<path d="M 0 40 Q 4 48 -1 54" fill="none" stroke-width="2.6"/>
<path d="${RADISH_BODY}" fill="#ff6fa3"/>
<path d="M 26 -18 C 40 4 32 30 6 40 C 26 28 32 6 26 -18 Z" fill="#ec4d86" stroke="none"/>
<path d="M -20 30 C -10 36 10 36 20 30 C 12 38 6 42 0 44 C -6 42 -12 38 -20 30 Z" fill="#fff3f7"/>
<path d="${RADISH_BODY}" fill="none"/>
${shine("M -28 -8 A 28 28 0 0 1 -12 -24")}${dot(-30, 2, 2.5)}
${eyes(6, { blush: "#ff3d78", blushOp: 0.45 })}${grin(13)}`,
  },
  {
    name: "Garlic",
    cx: 0, cy: 4, R: 45,
    colors: ["#ffffff", "#fff8ec", "#e8d6b4"],
    svg: `<path d="M -3 -44 C -6 -52 -2 -58 2 -60 M 1 -44 C 2 -52 8 -56 12 -56" fill="none" stroke="#c9b48c" stroke-width="2.6"/>
<path d="${GARLIC_BODY}" fill="#fff8ec"/>
<path d="M 34 -14 C 50 8 40 40 10 47 C 34 36 42 12 34 -14 Z" fill="#f1e3c8" stroke="none"/>
<path d="M -2 -36 Q -20 4 -12 46 M 2 -36 Q 20 4 12 46" fill="none" stroke="#e8d6b4" stroke-width="2.4"/>
<path d="M -5 -32 Q -12 -22 -22 -17 M 5 -32 Q 12 -22 22 -17" fill="none" stroke="#c7a0e0" stroke-width="2.6"/>
<path d="${GARLIC_BODY}" fill="none"/>
${shine("M -38 2 A 36 36 0 0 1 -28 -16", 5, 0.95)}
${blush(27)}${happy(19)}<path d="M-4 25 Q0 31 4 25 Z" fill="#9a2236" stroke-width="2.2"/>`,
  },
  {
    name: "Pattypan squash",
    cx: 0, cy: 3, R: 40,
    colors: ["#fff6c2", "#ffe14a", "#f2bf1a"],
    svg: `<path d="${PATTYPAN_BODY}" fill="#ffe14a"/>
<path d="M 32 -16 C 46 4 40 30 6 38 C 30 28 40 6 32 -16 Z" fill="#f5c823" stroke="none"/>
<path d="${PATTYPAN_CREASES}" fill="none" stroke="#e9b416" stroke-width="2.2"/>
<path d="${PATTYPAN_BODY}" fill="none"/>
<path d="M -4 -30 L -4 -42 C -4 -47 4 -47 4 -42 L 4 -30 Z" fill="#6cbf45"/>
<path d="M 4 -41 C 10 -50 21 -49 21 -42 C 18 -37 11 -40 5 -38" fill="#5cb444"/>
<path d="M -16 -30 Q -8 -37 0 -32 Q 8 -37 16 -30 Q 8 -26 0 -28 Q -8 -26 -16 -30 Z" fill="#7ccd47"/>
${shine("M -32 -2 A 32 30 0 0 1 -20 -21")}${dot(-33, 9, 2.5)}
${eyes(6, { dx: 12, blush: "#ff9a4a", blushOp: 0.5 })}${tongue(13)}`,
  },
  {
    name: "Red onion",
    cx: 0, cy: 5, R: 43,
    colors: ["#ffd0ee", "#c95aab", "#a7408c"],
    svg: `<path d="M -1 -38 C -4 -48 2 -54 10 -58 M -1 -38 C -6 -46 -12 -48 -16 -46" fill="none" stroke="#a5703f" stroke-width="3.4"/>
<path d="${ONION_BODY}" fill="#c95aab"/>
<path d="M 34 -10 C 50 12 38 40 10 45 C 32 34 42 12 34 -10 Z" fill="#a7408c" stroke="none"/>
<path d="M 0 -34 Q -26 0 -14 44 M 0 -34 Q 26 0 14 44" fill="none" stroke="#e48ccb" stroke-width="2.4"/>
<path d="${ONION_BODY}" fill="none"/>
<path d="M -6 46 L -9 53 M 0 46 L 0 54 M 6 46 L 9 53" fill="none" stroke="#a5703f" stroke-width="2.4"/>
${shine("M -36 -2 A 34 34 0 0 1 -24 -18")}${dot(-38, 8)}
${eyes(12, { blush: "#ffc0e0", blushOp: 0.75 })}${catMouth(19)}`,
  },
  {
    name: "Mushroom",
    cx: 0, cy: 1, R: 46,
    colors: ["#fff2dc", "#d98e55", "#bd7240"],
    svg: `<path d="M -26 6 C -28 30 -20 46 0 46 C 20 46 28 30 26 6 Z" fill="#fff6e8"/>
<path d="M 14 8 C 22 26 18 42 2 46 C 16 38 18 24 14 8 Z" fill="#efdcc0" stroke="none"/>
<path d="M -26 6 C -28 30 -20 46 0 46 C 20 46 28 30 26 6" fill="none"/>
<path d="M -48 6 C -50 -28 -24 -44 0 -44 C 24 -44 50 -28 48 6 C 30 14 -30 14 -48 6 Z" fill="#d98e55"/>
<path d="M 30 -32 C 48 -18 50 0 46 6 C 40 -6 36 -20 30 -32 Z" fill="#bd7240" stroke="none"/>
<g fill="#fff2dc" stroke="none"><ellipse cx="-22" cy="-20" rx="7" ry="5"/><ellipse cx="8" cy="-32" rx="6" ry="4"/><ellipse cx="26" cy="-12" rx="5" ry="4"/><ellipse cx="-4" cy="-10" rx="4" ry="3"/></g>
<path d="M -48 6 C -50 -28 -24 -44 0 -44 C 24 -44 50 -28 48 6 C 30 14 -30 14 -48 6 Z" fill="none"/>
${shine("M -40 -12 A 36 36 0 0 1 -32 -26", 4.5, 0.7)}
<g stroke="none"><ellipse cx="-10" cy="24" rx="4" ry="5" fill="${INK}"/><ellipse cx="10" cy="24" rx="4" ry="5" fill="${INK}"/><circle cx="-8.6" cy="22" r="1.7" fill="#fff"/><circle cx="11.4" cy="22" r="1.7" fill="#fff"/><ellipse cx="-17" cy="32" rx="4.5" ry="3" fill="#ff7a9a" opacity=".55"/><ellipse cx="17" cy="32" rx="4.5" ry="3" fill="#ff7a9a" opacity=".55"/></g>
<path d="M-4 31 Q0 36 4 31" fill="none" stroke-width="2.3"/>`,
  },
  {
    name: "Tomato",
    cx: 0, cy: 4, R: 43,
    colors: ["#ffc4bd", "#ff5545", "#df3a2c"],
    svg: `<ellipse cx="0" cy="4" rx="46" ry="41" fill="#ff5545"/>
<path d="M 34 -18 C 52 8 36 40 6 45 C 34 34 44 10 34 -18 Z" fill="#df3a2c" stroke="none"/>
<ellipse cx="0" cy="4" rx="46" ry="41" fill="none"/>
<path d="M0 -38 C 4 -32 10 -30 24 -34 C 18 -26 16 -22 20 -14 C 10 -18 4 -18 0 -12 C -4 -18 -10 -18 -20 -14 C -16 -22 -18 -26 -24 -34 C -10 -30 -4 -32 0 -38 Z" fill="#46b84f"/>
<path d="M 0 -36 C 0 -44 4 -50 10 -52" fill="none" stroke="#3a8a3a" stroke-width="4.5"/>
${shine("M -38 -2 A 38 36 0 0 1 -28 -20", 5)}${dot(-40, 10, 2.8)}
${eyes(12, { dx: 13, blush: "#ffb7ad", blushOp: 0.85, bx: 25 })}${grin(19, 7)}`,
  },
  {
    name: "Turnip",
    cx: 0, cy: 4, R: 38,
    colors: ["#f3e4ff", "#a65bd4", "#8742b6"],
    svg: `<path d="M -4 -32 C -18 -42 -20 -58 -10 -60 C -2 -56 -2 -44 -4 -32 Z" fill="#5cc24a"/>
<path d="M 4 -32 C 18 -42 22 -58 12 -60 C 4 -56 2 -44 4 -32 Z" fill="#48ae3a"/>
<path d="M 0 -32 C -2 -44 0 -54 2 -60" fill="none" stroke="#3a8a30" stroke-width="2.6"/>
<path d="M 0 42 Q 4 50 0 56" fill="none" stroke-width="2.6"/>
<circle cx="0" cy="4" r="38" fill="#fdf9fd"/>
<path d="M -37 -4 A 38 38 0 0 1 37 -4 C 22 4 -22 4 -37 -4 Z" fill="#a65bd4" stroke="none"/>
<path d="M 30 8 C 40 26 28 42 6 42 C 24 34 32 22 30 8 Z" fill="#ece4f2" stroke="none"/>
<path d="M -37 -4 C -22 4 22 4 37 -4" fill="none" stroke="#c493e8" stroke-width="2.2"/>
<circle cx="0" cy="4" r="38" fill="none"/>
${shine("M -30 -10 A 30 30 0 0 1 -16 -26")}
${eyes(14, { dx: 11 })}<path d="M-5 21 Q0 29 5 21 Z" fill="#9a2236" stroke-width="2.2"/>`,
  },
  {
    name: "Bell pepper",
    cx: 0, cy: 5, R: 42,
    colors: ["#fff1b3", "#ffcd2e", "#f4a80e"],
    svg: `<path d="${PEPPER_BODY}" fill="#ffcd2e"/>
<path d="M 34 -24 C 48 4 40 34 20 42 C 34 26 40 4 34 -24 Z" fill="#f4a80e" stroke="none"/>
<path d="M 10 -32 Q 22 4 14 42 M -10 -32 Q -22 4 -14 42" fill="none" stroke="#f0a20c" stroke-width="2.4"/>
<path d="${PEPPER_BODY}" fill="none"/>
<ellipse cx="0" cy="-33" rx="13" ry="5.5" fill="#46a84a"/>
<path d="M 0 -36 C 0 -46 6 -52 15 -51" fill="none" stroke="#3a8a3a" stroke-width="5.5"/>
${shine("M -33 4 A 34 34 0 0 1 -28 -18", 5, 0.85)}
${blush(17, "#ff8a5c")}${happy(9)}${smile(15)}`,
  },
  {
    name: "Beetroot",
    cx: 0, cy: 5, R: 39,
    colors: ["#ffb3cc", "#c92a5e", "#a01a48"],
    svg: `<path d="M -3 -30 C -6 -42 -14 -46 -16 -52" fill="none" stroke="#d6386c" stroke-width="3"/>
<path d="M 3 -30 C 6 -42 14 -46 18 -52" fill="none" stroke="#d6386c" stroke-width="3"/>
<ellipse cx="-20" cy="-54" rx="9" ry="6" transform="rotate(-30 -20 -54)" fill="#5cc24a" stroke-width="2.6"/>
<ellipse cx="21" cy="-54" rx="9" ry="6" transform="rotate(30 21 -54)" fill="#48ae3a" stroke-width="2.6"/>
<path d="M 0 40 Q 6 50 2 58" fill="none" stroke-width="2.6"/>
<path d="${BEET_BODY}" fill="#c92a5e"/>
<path d="M 26 -18 C 40 4 32 30 6 40 C 26 28 32 6 26 -18 Z" fill="#a01a48" stroke="none"/>
<path d="${BEET_BODY}" fill="none"/>
${shine("M -28 -8 A 28 28 0 0 1 -12 -24", 4.5, 0.75)}${dot(-30, 2, 2.4, 0.75)}
${eyes(8, { dx: 11, sclera: true, ink: "#2a1418", blush: "#ff9cc0", blushOp: 0.8, bx: 22 })}${catMouth(17, "#2a1418")}`,
  },
  {
    name: "Potato",
    cx: 0, cy: 1, R: 43,
    colors: ["#f6dcb6", "#e0b07a", "#c8945a"],
    svg: `<path d="M 2 -38 C 0 -46 2 -50 6 -52" fill="none" stroke="#4a9e33" stroke-width="2.6"/>
<ellipse cx="-3" cy="-48" rx="7" ry="3.8" transform="rotate(25 -3 -48)" fill="#7ccd47" stroke-width="2.4"/>
<ellipse cx="13" cy="-52" rx="7" ry="3.8" transform="rotate(-30 13 -52)" fill="#6cc23c" stroke-width="2.4"/>
<path d="${POTATO_BODY}" fill="#e0b07a"/>
<path d="M 40 -14 C 50 10 32 40 -2 42 C 26 34 42 14 40 -14 Z" fill="#c8945a" stroke="none"/>
<path d="${POTATO_BODY}" fill="none"/>
<g fill="#b4834e" stroke="none"><ellipse cx="-30" cy="16" rx="2.6" ry="2"/><ellipse cx="28" cy="-20" rx="3" ry="2.2"/><ellipse cx="-14" cy="-26" rx="2.4" ry="1.8"/><ellipse cx="32" cy="18" rx="2.4" ry="1.8"/><ellipse cx="18" cy="-30" rx="2" ry="1.6"/></g>
${shine("M -34 -12 A 32 30 0 0 1 -18 -28", 4.5, 0.65)}
${blush(17, "#ff7a9a", 0.5)}
<path d="M-17 7 Q-12 11 -7 7 M7 7 Q12 11 17 7" fill="none" stroke="${INK}" stroke-width="2.8"/>
<path d="M-4 15 Q0 19 4 15" fill="none" stroke="${INK}" stroke-width="2.4"/>
<path d="M 24 -4 Q 27 1 24 3 Q 21 1 24 -4 Z" fill="#8fd3ff" stroke-width="1.6"/>`,
  },
  {
    name: "Kohlrabi",
    cx: 0, cy: 2, R: 40,
    colors: ["#eef9c4", "#cdea6e", "#acd24a"],
    svg: `<path d="M -20 -30 C -30 -42 -36 -48 -42 -46 M 0 -38 L 0 -54 M 20 -30 C 30 -42 36 -48 42 -46" fill="none" stroke="#8ccf4e" stroke-width="3.6"/>
<ellipse cx="-44" cy="-48" rx="8" ry="5.5" transform="rotate(-20 -44 -48)" fill="#5cc24a" stroke-width="2.6"/>
<ellipse cx="0" cy="-58" rx="6" ry="8" fill="#48ae3a" stroke-width="2.6"/>
<ellipse cx="44" cy="-48" rx="8" ry="5.5" transform="rotate(20 44 -48)" fill="#5cc24a" stroke-width="2.6"/>
<path d="M 0 40 Q 3 46 0 50" fill="none" stroke-width="2.6"/>
<circle cx="0" cy="2" r="40" fill="#cdea6e"/>
<path d="M 30 -22 C 46 4 34 36 4 42 C 30 32 40 6 30 -22 Z" fill="#acd24a" stroke="none"/>
<path d="M -34 -18 Q -28 -12 -22 -18 M 24 -26 Q 30 -20 34 -26 M -36 16 Q -30 22 -24 16" fill="none" stroke="#a6cc48" stroke-width="2.2"/>
<circle cx="0" cy="2" r="40" fill="none"/>
${shine("M -32 -4 A 32 32 0 0 1 -16 -26")}
${eyes(10, { blushOp: 0.5 })}${grin(17)}`,
  },
  {
    name: "Round brinjal",
    cx: 0, cy: 4, R: 44,
    colors: ["#dcc6ff", "#9a6ad8", "#7a4cbc"],
    svg: `<circle cx="0" cy="4" r="44" fill="#9a6ad8"/>
<path d="M 32 -24 C 52 4 40 40 6 48 C 34 34 42 4 32 -24 Z" fill="#7a4cbc" stroke="none"/>
<circle cx="0" cy="4" r="44" fill="none"/>
<path d="M 0 -40 C 8 -38 14 -32 28 -36 C 22 -28 20 -24 22 -16 C 12 -22 6 -22 0 -20 C -6 -22 -12 -22 -22 -16 C -20 -24 -22 -28 -28 -36 C -14 -32 -8 -38 0 -40 Z" fill="#5fb045"/>
<path d="M 0 -38 L 0 -52" fill="none" stroke="#3a8a3a" stroke-width="6"/>
${shine("M -38 2 A 38 38 0 0 1 -30 -18", 5, 0.75)}${dot(-40, 14, 2.8, 0.75)}
${eyes(12, { dx: 13, ink: "#24142e", blush: "#ffa6dc", blushOp: 0.8, bx: 25 })}${catMouth(19, "#24142e")}`,
  },
  {
    name: "Lotus root",
    cx: 0, cy: 0, R: 44,
    colors: ["#fff4ea", "#f2c7a4", "#e0a87e"],
    svg: `<circle cx="0" cy="0" r="44" fill="#f2c7a4"/>
<circle cx="0" cy="0" r="38" fill="#fde8d6" stroke="none"/>
<path d="M 26 -26 C 42 0 32 30 6 38 C 28 26 36 2 26 -26 Z" fill="#f8d9be" stroke="none"/>
<g fill="#f0c09a" stroke-width="2.4"><ellipse cx="0" cy="-27" rx="6.5" ry="7"/><ellipse cx="22" cy="-17" rx="6" ry="6.5"/><ellipse cx="-22" cy="-17" rx="6" ry="6.5"/><ellipse cx="28" cy="8" rx="5.5" ry="6"/><ellipse cx="-28" cy="8" rx="5.5" ry="6"/><ellipse cx="14" cy="28" rx="5" ry="5.5"/><ellipse cx="-14" cy="28" rx="5" ry="5.5"/></g>
<circle cx="0" cy="0" r="44" fill="none"/>
${shine("M -38 -14 A 40 40 0 0 1 -30 -28", 4.5, 0.85)}
<g stroke="none"><ellipse cx="-10" cy="2" rx="4.4" ry="5.4" fill="${INK}"/><ellipse cx="10" cy="2" rx="4.4" ry="5.4" fill="${INK}"/><circle cx="-8.4" cy="-0.1" r="1.8" fill="#fff"/><circle cx="11.6" cy="-0.1" r="1.8" fill="#fff"/><circle cx="-11.4" cy="4.2" r=".9" fill="#fff"/><circle cx="8.6" cy="4.2" r=".9" fill="#fff"/><ellipse cx="-17" cy="12" rx="5" ry="3.2" fill="#ff7a9a" opacity=".55"/><ellipse cx="17" cy="12" rx="5" ry="3.2" fill="#ff7a9a" opacity=".55"/></g>
<path d="M-4 10 Q-2 13 0 10 Q2 13 4 10" fill="none" stroke-width="2.2"/>`,
  },
  {
    name: "Broccoli",
    cx: 0, cy: -2, R: 44,
    colors: ["#c8f0c4", "#55b95a", "#3c9a45"],
    svg: `<path d="M -9 30 L -11 50 Q 0 55 11 50 L 9 30 Z" fill="#b2e07c"/>
${FLORETS("#55b95a", "#55b95a")}
<g fill="#3c9a45" stroke="none"><circle cx="-32" cy="-16" r="3"/><circle cx="-6" cy="-38" r="2.6"/><circle cx="22" cy="-36" r="3"/><circle cx="36" cy="-2" r="3"/><circle cx="-34" cy="22" r="3"/><circle cx="32" cy="26" r="3"/></g>
${shine("M -34 -14 A 18 18 0 0 1 -22 -24 M -20 -34 A 16 16 0 0 1 -6 -42", 4, 0.7)}
${eyes(4, { ink: "#2a1a18", blush: "#ffb0c0", blushOp: 0.75 })}${grin(11, 6, "#2a1a18")}`,
  },
  {
    name: "Purple cabbage",
    cx: 0, cy: 3, R: 48,
    colors: ["#e6d6ff", "#8456cc", "#6a40b0"],
    svg: `<path d="M 6 -40 C 14 -52 26 -52 30 -44 C 22 -44 14 -40 8 -36" fill="#a77be0" stroke-width="2.6"/>
<path d="${CABBAGE_OUTER}" fill="#8456cc"/>
<circle cx="0" cy="4" r="36" fill="#b691ea"/>
<path d="M 24 -22 C 40 2 32 32 6 40 C 26 28 32 4 24 -22 Z" fill="#9f78dc" stroke="none"/>
<path d="${CABBAGE_VEINS}" fill="none" stroke="#d2b8f4" stroke-width="2.4"/>
<circle cx="0" cy="4" r="36" fill="none"/>
${shine("M -30 -8 A 32 32 0 0 1 -16 -26")}${dot(-32, 4)}
${blush(19, "#ff9ccf", 0.75, 24)}${wink(10, "#24142e")}${tongue(17, "#24142e")}`,
  },
  {
    name: "Cauliflower",
    cx: 0, cy: 0, R: 46,
    colors: ["#ffffff", "#fff8e8", "#eedcb6"],
    svg: `<path d="M -48 8 C -54 34 -28 52 -12 46 C -6 54 6 54 12 46 C 28 52 54 34 48 8 C 36 30 -36 30 -48 8 Z" fill="#72c860"/>
<path d="M -44 22 Q -30 30 -20 22 M 44 22 Q 30 30 20 22" fill="none" stroke="#4aa63c" stroke-width="2.4"/>
<g fill="#fff8e8"><circle cx="-26" cy="-10" r="19"/><circle cx="26" cy="-10" r="19"/><circle cx="-12" cy="-28" r="17"/><circle cx="14" cy="-28" r="17"/><circle cx="-26" cy="12" r="18"/><circle cx="26" cy="12" r="18"/><circle cx="0" cy="16" r="19"/></g>
<circle cx="0" cy="-4" r="30" fill="#fff8e8" stroke="none"/>
<g fill="#eedcb6" stroke="none"><circle cx="-32" cy="-18" r="2.6"/><circle cx="-4" cy="-40" r="2.4"/><circle cx="22" cy="-36" r="2.6"/><circle cx="36" cy="-6" r="2.6"/><circle cx="-36" cy="16" r="2.6"/><circle cx="34" cy="20" r="2.6"/></g>
${blush(13)}${wink(4)}${tongue(11)}`,
  },
  {
    name: "Cabbage",
    cx: 0, cy: 3, R: 48,
    colors: ["#eefbd8", "#a4dc7a", "#8fcf6a"],
    svg: `<path d="M 6 -40 C 14 -52 26 -52 30 -44 C 22 -44 14 -40 8 -36" fill="#8fd16a" stroke-width="2.6"/>
<path d="${CABBAGE_OUTER}" fill="#a4dc7a"/>
<circle cx="0" cy="4" r="36" fill="#cbf0a0"/>
<path d="${CABBAGE_VEINS}" fill="none" stroke="#97d470" stroke-width="2.4"/>
${shine("M -30 -8 A 32 32 0 0 1 -16 -26")}${dot(-32, 4)}
${eyes(10, { dx: 13, bx: 24 })}${smile(17)}`,
  },
  {
    name: "Kabocha",
    cx: 0, cy: 4, R: 44,
    colors: ["#c9ecb0", "#46994f", "#2f6e3a"],
    svg: `<path d="M 0 -30 C 0 -38 2 -44 8 -46" fill="none" stroke="#7a6a3a" stroke-width="7"/>
${ribs("#3f8f4c", "#46994f", "#4ea457", 36)}
<g fill="#a9dc84" stroke="none"><circle cx="-34" cy="-14" r="2.2"/><circle cx="-40" cy="20" r="2"/><circle cx="36" cy="-10" r="2.2"/><circle cx="40" cy="22" r="2"/><circle cx="-6" cy="-26" r="1.8"/><circle cx="22" cy="30" r="1.8"/></g>
<g fill="#ffb24f" stroke="none"><circle cx="-26" cy="30" r="2"/><circle cx="30" cy="-24" r="2"/><circle cx="8" cy="-28" r="1.8"/></g>
${shine("M -42 -6 A 22 32 0 0 1 -32 -22", 5, 0.6)}
${eyes(8, { sclera: true, ink: "#1c2a1e", blush: "#ff8fa8", blushOp: 0.7, bx: 24 })}${grin(17, 7, "#1c2a1e")}`,
  },
  {
    name: "Pumpkin",
    cx: 0, cy: 4, R: 46,
    colors: ["#ffe2b8", "#ffa940", "#f07c12"],
    svg: `<path d="M 0 -32 C 0 -40 4 -44 10 -46" fill="none" stroke="#6b7f2a" stroke-width="7"/>
<path d="M 8 -40 C 20 -52 34 -46 34 -38 C 24 -40 16 -38 8 -40 Z" fill="#5cb84a" stroke-width="2.4"/>
<path d="M -10 -36 C -20 -44 -28 -40 -26 -34 C -24 -30 -20 -32 -21 -35" fill="none" stroke="#5cb84a" stroke-width="2.4"/>
${ribs("#ff9a2e", "#ffa940", "#ffb24f", 39)}
<path d="M -14 -46 L -14 -58 L -7 -52 L 0 -62 L 7 -52 L 14 -58 L 14 -46 Z" fill="#ffd84a" stroke-width="2.6"/>
<circle cx="0" cy="-53" r="2.2" fill="#ff6f91" stroke="none"/>
${shine("M -42 -8 A 22 34 0 0 1 -32 -26", 5, 0.7)}
${eyes(10, { blush: "#ff5c6c", blushOp: 0.5, bx: 24 })}${grin(17, 7)}`,
  },
];

/** The sprite frame: every sprite fits inside it. */
export const VB = { x: -70, y: -72, w: 140, h: 140 };

/** Full SVG document for one piece. */
export function spriteSvg(tier: number): string {
  const s = SPRITES[tier];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}"><g stroke="${O}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${s.svg}</g></svg>`;
}

const urls: string[] = [];
export function spriteUrl(tier: number): string {
  return (urls[tier] ??= `data:image/svg+xml;charset=utf-8,${encodeURIComponent(spriteSvg(tier))}`);
}

/** Inner markup (no <svg> wrapper) for embedding a piece inside another SVG. */
export function spriteMarkup(tier: number): string {
  return `<g stroke="${O}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${SPRITES[tier].svg}</g>`;
}

let images: HTMLImageElement[] | null = null;
/** Decoded sprite images (browser only). Starts loading on first call. */
export function spriteImages(): HTMLImageElement[] {
  if (!images) {
    images = SPRITES.map((_, i) => {
      const img = new Image();
      img.decoding = "async";
      img.src = spriteUrl(i);
      return img;
    });
  }
  return images;
}
