// Draws the Chess pieces and the portraits of the bots into public/chess/art/.
//   node scripts/gen-chess-art.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../public/chess/art/", import.meta.url));
mkdirSync(out, { recursive: true });
const save = (name, svg) => writeFileSync(`${out}${name}.svg`, svg.replace(/\n\s*/g, ""));

// ---------- pieces, in a 100 x 100 box ----------
const BASE = "M24 90 C21 90 20 88 20.5 85.5 C21.5 80 26 77 32 76 H68 C74 77 78.5 80 79.5 85.5 C80 88 79 90 76 90 Z";
const RING = "M33 69 H67 C70 69 71 71 71 73 C71 75 70 77 67 77 H33 C30 77 29 75 29 73 C29 71 30 69 33 69 Z";
/** Each piece: its solid parts from back to front, then lines drawn inside it, and a highlight on its left side. */
const PIECES = {
  P: {
    parts: ["M41 46 C41 57 37 66 31 77 H69 C63 66 59 57 59 46 Z", "M37 42 H63 C66 42 67 44 67 46 C67 48 66 50 63 50 H37 C34 50 33 48 33 46 C33 44 34 42 37 42 Z", BASE, "M50 17 A14.5 14.5 0 1 1 49.9 17 Z"],
    shine: "M41 33 C40.5 27 44 23 48 22",
  },
  R: {
    parts: ["M36 41 L33 72 H67 L64 41 Z", "M27 20 C27 18.5 28 18 29 18 H36 C37 18 38 18.6 38 20 V25 H44 V20 C44 18.6 45 18 46 18 H54 C55 18 56 18.6 56 20 V25 H62 V20 C62 18.6 63 18 64 18 H71 C72 18 73 18.5 73 20 V33 C73 36 70 42 66 42 H34 C30 42 27 36 27 33 Z", RING, BASE],
    shine: "M32.5 23.5 V33",
  },
  B: {
    parts: ["M42 58 C42 64 38 68 34 73 H66 C62 68 58 64 58 58 Z", "M50 19 C61 27 68 36 68 46 C68 53 64 58 60 61 H40 C36 58 32 53 32 46 C32 36 39 27 50 19 Z", "M50 10 A5.6 5.6 0 1 1 49.9 10 Z", RING, BASE],
    lines: ["M57.5 30 L49 44"],
    shine: "M37.5 47 C37.5 41 40 36 43.5 32",
  },
  N: {
    parts: [
      "M34 77 C33 67 37 61 43 54.5 C45 52 45 50 44 48.5 C40 51 36 52 33 55.5 C31.5 57.5 29 59 26.5 57.5 C22.5 55 20 51 20.5 47.5 C21 44 24 41 26 37 C28 33 28.5 29 32 25.5 C34 23.5 36 22 38 21 C37.5 17.5 38 14 40 11.5 C43 13 45.5 15 47 17.5 C49 14.5 51 13 54 12 C55 15 55.2 17 55 19 C69 23 77 36 77 53 C77 62 74.5 70 72 77 Z",
      BASE,
    ],
    lines: ["M58.5 26.5 C66.5 32 70 41.5 69.5 54 C69.3 60 68 65 66.5 69"],
    dots: [[37.5, 33.5, 2.7], [26.2, 49, 1.7]],
    shine: "M43.5 25.5 C40 26.5 37 28 35 30.5",
  },
  Q: {
    parts: [
      "M36 60 L33 73 H67 L64 60 Z",
      "M21 33 L33.5 62 C38 59.5 62 59.5 66.5 62 L79 33 C79.4 32 78 31 77 32 L65 44 L62.5 26 C62.3 25 61 25 60.6 26 L50.9 42 C50.5 42.7 49.5 42.7 49.1 42 L39.4 26 C39 25 37.7 25 37.5 26 L35 44 L23 32 C22 31 20.6 32 21 33 Z",
      "M19 24.5 A5 5 0 1 1 18.9 24.5 Z", "M38.5 17.5 A5 5 0 1 1 38.4 17.5 Z", "M61.5 17.5 A5 5 0 1 1 61.4 17.5 Z", "M81 24.5 A5 5 0 1 1 80.9 24.5 Z",
      RING, BASE,
    ],
    shine: "M29.5 43.5 L36 57",
  },
  K: {
    parts: [
      "M46.5 10 C46.5 8.5 47.5 8 48.5 8 H51.5 C52.5 8 53.5 8.5 53.5 10 V14 H57.5 C59 14 59.5 15 59.5 16 V18.5 C59.5 19.5 59 20.5 57.5 20.5 H53.5 V32 H46.5 V20.5 H42.5 C41 20.5 40.5 19.5 40.5 18.5 V16 C40.5 15 41 14 42.5 14 H46.5 Z",
      "M36 62 L33 73 H67 L64 62 Z",
      "M50 35 C55 31 61 29 67 29.5 C76 30.5 81 37 79 45 C77.3 52 71 57.5 67 63.5 C62 61 38 61 33 63.5 C29 57.5 22.7 52 21 45 C19 37 24 30.5 33 29.5 C39 29 45 31 50 35 Z",
      "M50 29.5 C56.5 34 59.5 41 57.5 48 C56.3 52.5 53.5 56.5 50 60.8 C46.5 56.5 43.7 52.5 42.5 48 C40.5 41 43.5 34 50 29.5 Z",
      RING, BASE,
    ],
    shine: "M27 44 C26 39.5 29 36 33.5 35",
  },
};
const COLORS = {
  w: { top: "#ffffff", low: "#d9d3c7", edge: "#4c4740", line: "#6b655c", shine: "#ffffff", glow: 1 },
  b: { top: "#6a6560", low: "#34312e", edge: "#1c1a18", line: "#a39c92", shine: "#ffffff", glow: 0.38 },
};
for (const [side, c] of Object.entries(COLORS)) {
  for (const [kind, p] of Object.entries(PIECES)) {
    const parts = p.parts.map((d) => `<path d="${d}"/>`).join("");
    save(side + kind, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 4 94 94" width="200" height="200">
      <defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="30" y1="10" x2="66" y2="92"><stop stop-color="${c.top}"/><stop offset="1" stop-color="${c.low}"/></linearGradient></defs>
      <ellipse cx="50" cy="90.5" rx="31" ry="3.6" fill="#000" opacity=".2"/>
      <g fill="url(#g)" stroke="${c.edge}" stroke-width="2.9" stroke-linejoin="round">${parts}</g>
      ${(p.lines ?? []).map((d) => `<path d="${d}" fill="none" stroke="${c.line}" stroke-width="3" stroke-linecap="round"/>`).join("")}
      ${(p.dots ?? []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.line}"/>`).join("")}
      <path d="${p.shine}" fill="none" stroke="${c.shine}" stroke-opacity="${c.glow}" stroke-width="3" stroke-linecap="round"/>
      </svg>`);
  }
}

// ---------- portraits, in a 120 x 120 box: shoulders, neck, face, then hair and extras ----------
const INK = "#2b2430";
const eyes = (y = 57, open = 3.1) => [46, 74].map((x) => `<ellipse cx="${x}" cy="${y}" rx="2.9" ry="${open}" fill="${INK}"/><circle cx="${x + 1}" cy="${y - 1.1}" r=".95" fill="#fff"/>`).join("");
const brows = (a, b, color, w = 2.6) => `<path d="${a}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/><path d="${b}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const mouth = (d, color = "#8c3d3a") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`;
const nose = (color) => `<path d="M60 59 C58 63 57 66 60.5 67" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`;
const blush = (color) => `<ellipse cx="41" cy="67" rx="5" ry="3" fill="${color}" opacity=".45"/><ellipse cx="79" cy="67" rx="5" ry="3" fill="${color}" opacity=".45"/>`;
/** Head, ears, neck and shoulders in one skin tone and one top. */
const bust = (skin, shade, top, topShade) => `<path d="M14 124 C15 101 32 94 48 91 H72 C88 94 105 101 106 124 Z" fill="${top}"/><path d="M78 92.5 C91 96 105 102 106 124 H84 C86 112 84 100 78 92.5 Z" fill="${topShade}"/>
  <path d="M50 78 H70 V91 C70 98 50 98 50 91 Z" fill="${shade}"/><circle cx="34.5" cy="60" r="5.5" fill="${shade}"/><circle cx="85.5" cy="60" r="5.5" fill="${shade}"/>
  <path d="M35 52 C35 34 46 27 60 27 C74 27 85 34 85 52 C85 72 75 86 60 86 C45 86 35 72 35 52 Z" fill="${skin}"/>`;

const FACES = {
  // a kid in a cap
  pip: { bg: ["#ffd98a", "#f39c3d"], draw: `${bust("#f6c9a0", "#e5ac80", "#3aa3a0", "#2c8784")}
    <path d="M49 92 L60 103 L71 92" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
    <path d="M34 57 C32 46 36 40 41 38 L39 51 Z M86 57 C88 46 84 40 79 38 L81 51 Z" fill="#7a4526"/>
    <path d="M33 44 C32 26 45 17 60 17 C75 17 88 26 87 44 C70 38 50 38 33 44 Z" fill="#e2503f"/><path d="M60 17 C75 17 88 26 87 44 C82 42 77 41 72 40.3 C73 30 69 21 60 17 Z" fill="#c43d30"/>
    <path d="M30 46 C42 37 78 37 90 46 C92 48 90 50 87 49 C72 44 48 44 33 49 C30 50 28 48 30 46 Z" fill="#a83026"/><circle cx="60" cy="17" r="3" fill="#a83026"/>
    <path d="M60 24 a4 4 0 0 1 2.6 7 l2 5 h-9.2 l2-5 A4 4 0 0 1 60 24 Z" fill="#fff"/>
    ${eyes(58, 3.8)}${brows("M41 51.5 Q45 49 49 51", "M71 51 Q75 49 79 51.5", "#7a4526")}${nose("#d99a6c")}${blush("#f08a6a")}
    <path d="M52 72 Q60 80 68 72 Z" fill="#8c3d3a"/><path d="M55.5 73 H64.5 V75 H55.5 Z" fill="#fff"/>` },
  // a woman with a bun and an apron
  dana: { bg: ["#ffc9c2", "#e27a83"], draw: `<circle cx="60" cy="17" r="12" fill="#8a3b2a"/><path d="M30 78 C24 48 36 22 60 22 C84 22 96 48 90 78 C84 84 80 70 80 56 H40 C40 70 36 84 30 78 Z" fill="#8a3b2a"/>
    ${bust("#fbdcc4", "#eabd9d", "#f5efe6", "#e3d9ca")}
    <path d="M42 93 L46 124 H74 L78 93 L70 92 C69 100 51 100 50 92 Z" fill="#39655c"/>
    <path d="M34 56 C33 34 46 24 62 24 C78 24 87 36 86 56 C82 50 80 44 77 40 C66 46 50 46 43 41 C39 45 37 50 34 56 Z" fill="#a44a34"/><path d="M48 14 C53 9 63 8 68 13" fill="none" stroke="#b95c43" stroke-width="3" stroke-linecap="round"/>
    ${eyes(58)}${brows("M41 51 Q46 48 50 50.5", "M70 50.5 Q74 48 79 51", "#8a3b2a", 2.2)}${nose("#dca584")}${blush("#f0958c")}${mouth("M53 73 Q61 79 68 72", "#b5443f")}
    <circle cx="34" cy="68" r="2.4" fill="#f5c34b"/><circle cx="86" cy="68" r="2.4" fill="#f5c34b"/>` },
  // a man with a grey beard and a cardigan
  otis: { bg: ["#a9ddcf", "#3f8d80"], draw: `${bust("#8d5a3b", "#744629", "#7a3f34", "#642f27")}
    <path d="M46 91 L60 110 L74 91 L70 90 H50 Z" fill="#f2ead9"/><path d="M60 110 V124" stroke="#4d221b" stroke-width="3"/><circle cx="64.5" cy="117" r="1.8" fill="#e9c46a"/>
    <path d="M35 58 C34 78 44 92 60 92 C76 92 86 78 85 58 C82 64 78 66 73 66 C68 63 52 63 47 66 C42 66 38 64 35 58 Z" fill="#dcd8d0"/>
    <path d="M34 52 C32 34 42 25 60 25 C78 25 88 34 86 52 C83 44 80 40 76 38 C66 41 54 41 44 38 C40 40 37 44 34 52 Z" fill="#cfcac1"/>
    ${eyes(55)}${brows("M40 48.5 Q46 45.5 50 48.5", "M70 48.5 Q74 45.5 80 48.5", "#f0ece4", 3.4)}<path d="M60 56 C57.5 60 56.5 63.5 60.5 64.5" fill="none" stroke="#633b22" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M48 70 C52 66 57 66 60 68.5 C63 66 68 66 72 70 C68 73 63 73 60 71.5 C57 73 52 73 48 70 Z" fill="#f0ece4"/>${mouth("M54 76.5 Q60 80 66 76.5", "#5b2b22")}` },
  // a woman with a bob and round glasses
  mei: { bg: ["#b7d3ff", "#4d7ddb"], draw: `<path d="M27 80 C22 44 34 20 60 20 C86 20 98 44 93 80 C88 86 78 84 78 78 H42 C42 84 32 86 27 80 Z" fill="#1f2233"/>
    ${bust("#f7d7b5", "#e3b78f", "#f4c542", "#dcaa2a")}<path d="M48 91 C50 101 70 101 72 91" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <path d="M33 62 C30 36 42 23 60 23 C78 23 90 36 87 62 C84 57 83 50 82 45 C66 47 52 45 46 37 C43 46 38 52 33 62 Z" fill="#2b2f45"/><path d="M43 31 C49 26 59 25 66 27" fill="none" stroke="#4a5075" stroke-width="3" stroke-linecap="round"/>
    ${eyes(58)}<g fill="#fff" fill-opacity=".22" stroke="#d1495b" stroke-width="2.6"><circle cx="46" cy="58" r="9"/><circle cx="74" cy="58" r="9"/></g><path d="M55 57 Q60 54 65 57" fill="none" stroke="#d1495b" stroke-width="2.6"/>
    ${nose("#d3a077")}${mouth("M54 75 Q60 77.5 67 73.5", "#b5443f")}` },
  // a man with swept hair, stubble and a leather jacket
  ravi: { bg: ["#cfc0ff", "#7a5bd8"], draw: `${bust("#c98d62", "#ad744c", "#2e2b3b", "#221f2c")}
    <path d="M48 91 L60 104 L72 91 V124 H48 Z" fill="#e9e4f5"/><path d="M47 90 L38 98 L52 124 H56 Z M73 90 L82 98 L68 124 H64 Z" fill="#403c52"/>
    <path d="M36 60 C37 76 46 86 60 86 C74 86 83 76 84 60 C80 68 76 70 72 70 C66 67 54 67 48 70 C44 70 40 68 36 60 Z" fill="#3a2419" opacity=".5"/>
    <path d="M33 56 C29 34 40 19 58 18 C64 12 82 16 87 28 C91 37 88 48 86 56 C84 50 83 44 80 39 C68 41 54 38 47 32 C42 39 36 46 33 56 Z" fill="#231815"/><path d="M50 26 C59 21 71 21 79 28" fill="none" stroke="#49352c" stroke-width="3" stroke-linecap="round"/>
    ${eyes(57)}${brows("M40 50 L50 51.5", "M80 48.5 Q75 46.5 70 50.5", "#231815", 3.2)}${nose("#9c6540")}<path d="M52 74.5 Q62 79 69 71.5" fill="none" stroke="#6e2c24" stroke-width="2.8" stroke-linecap="round"/>` },
  // a woman with long silver-blond hair and a turtleneck
  ingrid: { bg: ["#bfe3f2", "#34718f"], draw: `<path d="M26 112 C22 60 30 20 60 20 C90 20 98 60 94 112 C86 116 78 108 78 96 H42 C42 108 34 116 26 112 Z" fill="#d9c48f"/>
    ${bust("#fde2d0", "#ecc3a8", "#22384a", "#182a39")}<path d="M48 84 H72 V96 C68 100 52 100 48 96 Z" fill="#2e4a60"/>
    <path d="M33 70 C28 38 42 22 60 22 C78 22 92 38 87 70 C83 60 82 48 74 36 C64 33 62 30 60 28 C58 30 56 33 46 36 C38 48 37 60 33 70 Z" fill="#efdfae"/><path d="M60 27 C49 31 42 39 39 50" fill="none" stroke="#fbf2d2" stroke-width="2.6" stroke-linecap="round"/>
    ${eyes(58, 2.7)}${brows("M41 51 Q46 48.5 51 51", "M69 51 Q74 48.5 79 51", "#b79c5e", 2.3)}${nose("#dfab8d")}${mouth("M53.5 73.5 Q60 76 66.5 73.5", "#b4484a")}
    <path d="M30 88 C34 96 33 106 36 114 M90 88 C86 96 87 106 84 114" fill="none" stroke="#c4ac72" stroke-width="2.6" stroke-linecap="round"/>` },
  // a woman with a crown of braids and gold earrings
  octavia: { bg: ["#4a3a6b", "#1d1533"], draw: `<g fill="none" stroke="#f3cf62" stroke-width="1.6" opacity=".35"><circle cx="60" cy="52" r="46"/><circle cx="60" cy="52" r="53"/></g>
    <path d="M31 64 C24 28 42 12 60 12 C78 12 96 28 89 64 Z" fill="#1c1418"/>
    ${bust("#7b4a32", "#613622", "#8f1f3b", "#73152d")}<path d="M46 91 C48 108 72 108 74 91 L80 94 C78 118 42 118 40 94 Z" fill="#f3cf62"/><circle cx="60" cy="109.5" r="3.6" fill="#fff6d8"/>
    <path d="M34 56 C31 36 44 27 60 27 C76 27 89 36 86 56 C82 47 78 42 74 40 C64 43 56 43 46 40 C42 42 38 47 34 56 Z" fill="#2a1e22"/>
    ${[33, 41, 50.5, 60.5, 70.5, 80, 87.5].map((x, i) => `<ellipse cx="${x}" cy="${[37, 28.5, 23.5, 22, 23.5, 28.5, 37][i]}" rx="7" ry="5.2" transform="rotate(${[-58, -40, -20, 0, 20, 40, 58][i]} ${x} ${[37, 28.5, 23.5, 22, 23.5, 28.5, 37][i]})" fill="${i % 2 ? "#3a2a2f" : "#2a1e22"}" stroke="#120c0f" stroke-width="1.4"/>`).join("")}
    <path d="M47 25 L50 15.5 L55.5 21 L60.5 11 L65.5 21 L71 15.5 L74 25 C65 21.5 56 21.5 47 25 Z" fill="#f3cf62" stroke="#b98b1f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60.5" cy="18.8" r="1.9" fill="#d8334a"/>
    ${eyes(57, 2.8)}${brows("M40 50.5 Q45 47 51 50", "M69 50 Q75 47 80 50.5", "#1c1418", 2.8)}<path d="M41.5 55.5 L38.5 53.5 M78.5 55.5 L81.5 53.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    ${nose("#55301f")}<path d="M52.5 73.5 C56 71.5 58.5 71.5 60 72.5 C61.5 71.5 64 71.5 67.5 73.5 C64 78 56 78 52.5 73.5 Z" fill="#a8324a"/>
    <circle cx="33.5" cy="71" r="4" fill="none" stroke="#f3cf62" stroke-width="2.2"/><circle cx="86.5" cy="71" r="4" fill="none" stroke="#f3cf62" stroke-width="2.2"/>` },
};
for (const [id, f] of Object.entries(FACES)) {
  save(id, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="${f.bg[0]}"/><stop offset="1" stop-color="${f.bg[1]}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/>${f.draw}</svg>`);
}
console.log(`Wrote ${Object.keys(COLORS).length * Object.keys(PIECES).length} pieces and ${Object.keys(FACES).length} portraits.`);
