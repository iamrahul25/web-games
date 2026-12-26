// The cast, drawn in code. Each part that can move has a class: hd head, er ears, ey eyes, pu pupils, ht hat, bd body.
// Mouths come in three moods: m0 neutral, m1 pleased, m2 sad. CSS shows the one that fits.

// A rounded form with a shadow crescent on the lower right, as the light comes from the upper left.
const ball = (x, y, rx, ry, base, shade) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${shade}"/><ellipse cx="${x - rx * 0.07}" cy="${y - ry * 0.06}" rx="${rx * 0.93}" ry="${ry * 0.94}" fill="${base}"/>`;
const eyes = (x1, x2, y, r, white = '#fff', dark = '#1b1a22') => {
  const one = (x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${white}"/>`;
  const pu = (x) => `<circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="${dark}"/><circle cx="${x - r * 0.22}" cy="${y - r * 0.24}" r="${r * 0.2}" fill="#fff"/>`;
  return `<g class="ey">${one(x1)}${one(x2)}<g class="pu">${pu(x1)}${pu(x2)}</g></g>`;
};
const beads = (x1, x2, y, r, dark = '#1b1a22') => {
  const pu = (x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark}"/><circle cx="${x - r * 0.32}" cy="${y - r * 0.34}" r="${r * 0.32}" fill="#fff"/>`;
  return `<g class="ey"><g class="pu">${pu(x1)}${pu(x2)}</g></g>`;
};
const mouth = (x, y, w, c = '#2a1c1c', sw = 3) => {
  const p = (d, k) => `<path class="${k}" d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
  return p(`M${x - w} ${y}Q${x} ${y + w * 0.35} ${x + w} ${y}`, 'm0')
    + `<path class="m1" d="M${x - w} ${y - 1}Q${x} ${y + w * 0.3} ${x + w} ${y - 1}Q${x + w * 0.7} ${y + w * 1.25} ${x} ${y + w * 1.25}Q${x - w * 0.7} ${y + w * 1.25} ${x - w} ${y - 1}Z" fill="${c}"/>`
    + p(`M${x - w * 0.8} ${y + w * 0.5}Q${x} ${y - w * 0.35} ${x + w * 0.8} ${y + w * 0.5}`, 'm2');
};
const body = (base, shade, inner = '') =>
  `<g class="bd"><path d="M14 152C14 118 42 104 80 104s66 14 66 48Z" fill="${shade}"/><path d="M14 152C14 118 42 104 78 104c34 0 54 14 56 48Z" fill="${base}"/>${inner}</g>`;
const head = (inner) => `<g class="hd">${inner}</g>`;

const ART = {
  otter: () => body('#2f6f8f', '#245671', '<path d="M62 105q18 22 36 0l6 10q-24 26-48 0Z" fill="#f2c230"/>')
    + head(`<g class="er">${ball(38, 58, 11, 11, '#7d4f33', '#60391f')}${ball(122, 58, 11, 11, '#7d4f33', '#60391f')}</g>
      ${ball(80, 74, 45, 40, '#96613f', '#7a4a2d')}
      <path d="M80 72c22 0 37 10 36 22-1 14-17 20-36 20s-35-6-36-20c-1-12 14-22 36-22Z" fill="#f3dfc2"/>
      ${beads(61, 99, 66, 6)}
      <path d="M68 78q12-8 24 0-2 12-12 13-10-1-12-13Z" fill="#33211c"/><ellipse cx="76" cy="80" rx="4" ry="2" fill="#7a625b"/>
      ${mouth(80, 97, 10)}
      <g stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M50 90 30 86M50 96 31 99M110 90l20-4M110 96l19 3"/></g>
      <g class="ht"><path d="M22 56q58-26 116 0 5 5-3 7-55-20-110 0-8-2-3-7Z" fill="#d9a417"/><path d="M42 50C42 22 62 14 80 14s38 8 38 36q-38-13-76 0Z" fill="#f7cb3c"/><path d="M96 18q22 7 22 32-9-3-16-4 3-18-6-28Z" fill="#d9a417"/></g>`),
  frog: () => body('#e58aa0', '#c96c84', '<g fill="#fff"><circle cx="54" cy="113" r="4.5"/><circle cx="64" cy="118" r="4.5"/><circle cx="75" cy="121" r="5"/><circle cx="86" cy="121" r="5"/><circle cx="97" cy="118" r="4.5"/><circle cx="107" cy="113" r="4.5"/></g>')
    + head(`${ball(50, 42, 20, 20, '#7dbb4f', '#5c9636')}${ball(110, 42, 20, 20, '#7dbb4f', '#5c9636')}
      ${ball(80, 76, 54, 35, '#7dbb4f', '#5c9636')}
      <path d="M28 82q52 30 103 0-6 29-51 29T28 82Z" fill="#d9ecb0"/>
      ${eyes(50, 110, 40, 13, '#fff6c9')}
      <g fill="#4d7f2c"><circle cx="75" cy="68" r="2"/><circle cx="85" cy="68" r="2"/></g>
      <g fill="#ee9b8d" opacity=".75"><ellipse cx="38" cy="76" rx="8" ry="5"/><ellipse cx="122" cy="76" rx="8" ry="5"/></g>
      ${mouth(80, 86, 25, '#3d5e22')}
      <g class="ht" transform="translate(6 18)"><path d="M116 22q14-14 20 0 10 10-6 13-4 11-14 3-14-4 0-16Z" fill="#f2f0ff"/><circle cx="125" cy="27" r="5" fill="#f3b63a"/></g>`),
  duck: () => body('#8c5a3a', '#6e4229', '<path d="M50 107q30 16 60 0l-6 45H56Z" fill="#e8e2d6"/><path d="M80 112l-14 9 14 8 14-8Z" fill="#c7402f"/>')
    + head(`<path d="M56 98q24 12 48 0v12q-24 12-48 0Z" fill="#fff"/>
      ${ball(80, 66, 37, 40, '#1f7a57', '#125a40')}
      <path d="M50 52q10-18 26-17-18 5-22 22Z" fill="#4fae7f"/>
      ${eyes(64, 96, 58, 8)}
      <g class="bk"><path d="M46 80q34-18 68 0 6 8-4 12-30 10-60 0-10-4-4-12Z" fill="#f4ae2b"/><path d="M50 90q30 9 60 0-4 14-30 14T50 90Z" fill="#cf8516"/><g fill="#a5660c"><circle cx="72" cy="79" r="1.8"/><circle cx="88" cy="79" r="1.8"/></g></g>
      <path class="m1" d="M48 90q32 11 64 0-8 20-32 20T48 90Z" fill="#a33a26"/>
      <g class="ht"><path d="M46 34q34-14 68 0l-3 12q-31-11-62 0Z" fill="#1f2c4d"/><path d="M40 30c0-16 24-20 40-20s40 4 40 20q-6 8-14 5-26-8-52 0-8 3-14-5Z" fill="#fff"/><path d="M100 12q20 4 20 18-6 8-14 5 6-12-6-23Z" fill="#d8dbe6"/></g>`),
  turtle: () => `<g class="bd"><path d="M6 152C6 96 38 76 80 76s74 20 74 76Z" fill="#6b4a2b"/><path d="M6 152C6 96 38 76 76 76c40 0 60 20 62 76Z" fill="#8c6538"/><g fill="none" stroke="#6b4a2b" stroke-width="4"><path d="M40 90 28 118l10 34M120 90l12 28-10 34M28 118H8M132 118h20"/></g></g>`
    + head(`<path d="M58 92h44l6 60H52Z" fill="#7f9146"/><path d="M88 92h14l6 60H94Z" fill="#657536"/><g fill="none" stroke="#657536" stroke-width="3" stroke-linecap="round"><path d="M60 122q20 7 38 0M58 134q22 8 42 0"/></g>
      ${ball(80, 66, 40, 37, '#a3b45c', '#7f9146')}
      <g fill="#8a9b4b"><circle cx="66" cy="38" r="5"/><circle cx="82" cy="34" r="4"/><circle cx="96" cy="40" r="5"/></g>
      ${beads(62, 98, 64, 5)}
      <g fill="#fff" fill-opacity=".28" stroke="#4a2f1a" stroke-width="3.5"><circle cx="62" cy="64" r="15"/><circle cx="98" cy="64" r="15"/><path d="M77 62q3-4 6 0" fill="none"/></g>
      <g fill="#657536"><circle cx="76" cy="80" r="1.7"/><circle cx="84" cy="80" r="1.7"/></g>
      ${mouth(80, 88, 14, '#4b5723')}
      <path d="M46 52q8-8 18-6M96 46q10-2 18 6" stroke="#f0eee2" stroke-width="5" stroke-linecap="round" fill="none"/>`),
  rat: () => body('#5b4a86', '#443567', '<path d="M56 106q24 14 48 0l-24 40Z" fill="#e9e2f2"/>')
    + head(`<g class="er">${ball(32, 46, 24, 25, '#a7a3ad', '#85808c')}<ellipse cx="32" cy="47" rx="15" ry="16" fill="#eaa9a6"/>${ball(128, 46, 24, 25, '#a7a3ad', '#85808c')}<ellipse cx="127" cy="47" rx="15" ry="16" fill="#eaa9a6"/></g>
      <path d="M38 62c0-24 20-34 42-34s42 10 42 34c0 28-26 52-42 52S38 90 38 62Z" fill="#8f8a97"/><path d="M38 62c0-24 20-34 40-34 22 0 37 10 37 33 0 28-23 50-37 50S38 90 38 62Z" fill="#b3aeb9"/>
      <path d="M60 86q20-14 40 0-6 26-20 27-14-1-20-27Z" fill="#dcd8df"/>
      ${eyes(62, 98, 66, 8)}
      <ellipse cx="80" cy="91" rx="8" ry="6" fill="#e2817f"/><ellipse cx="77" cy="89" rx="3" ry="1.6" fill="#f7c3bf"/>
      ${mouth(80, 101, 8)}
      <g stroke="#6d6875" stroke-width="1.6" stroke-linecap="round"><path d="M62 94 36 90M62 99 38 104M98 94l26-4M98 99l24 5"/></g>
      <g class="ht"><path d="M38 54Q44 18 80 18t42 36Q80 34 38 54Z" fill="#d13f3a"/><path d="M100 22q20 8 22 32-10-5-20-8 5-14-2-24Z" fill="#a92d2c"/><g fill="#fff"><circle cx="62" cy="34" r="3"/><circle cx="80" cy="28" r="3"/><circle cx="98" cy="35" r="3"/></g></g>`),
  beaver: () => body('#c23f34', '#9d2e27', '<g stroke="#7d211d" stroke-width="5" opacity=".6"><path d="M48 112v40M80 106v46M112 112v40M22 128h118"/></g>')
    + head(`<g class="er">${ball(40, 50, 12, 12, '#6a3d22', '#4f2b16')}${ball(120, 50, 12, 12, '#6a3d22', '#4f2b16')}</g>
      ${ball(80, 72, 47, 41, '#84502c', '#693c1f')}
      ${ball(63, 88, 21, 17, '#c08a58', '#a87446')}${ball(97, 88, 21, 17, '#c08a58', '#a87446')}
      ${beads(60, 100, 64, 6)}
      <path d="M67 74q13-8 26 0-2 12-13 13-11-1-13-13Z" fill="#2c1a13"/><ellipse cx="75" cy="76" rx="4" ry="2" fill="#7a5f52"/>
      ${mouth(80, 95, 13, '#3c2012')}
      <path d="M71 97h18v14q-9 4-18 0Z" fill="#fff6dc"/><path d="M80 97v15" stroke="#cbb98e" stroke-width="2"/>
      <g class="ht"><path d="M38 48C38 20 58 14 80 14s42 6 42 34q-42-14-84 0Z" fill="#2e8b84"/><path d="M34 46q46-17 92 0l-2 11q-44-15-88 0Z" fill="#f2ead7"/><circle cx="80" cy="12" r="9" fill="#f2ead7"/></g>`),
  heron: () => body('#6c86a6', '#526a88', '<path d="M54 106q26 20 52 0l10 12q-36 26-72 0Z" fill="#f5f3ee"/><circle cx="80" cy="126" r="7" fill="#3fae9c"/><circle cx="78" cy="124" r="2.4" fill="#c9f2ea"/>')
    + head(`<path d="M64 76h32l4 38H60Z" fill="#d9dfe8"/><path d="M86 76h10l4 38H88Z" fill="#b7c1cf"/>
      <g class="er"><path d="M96 34q34-10 52 14-26-6-46 6Z" fill="#26324a"/><path d="M98 42q30 2 38 26-20-14-40-12Z" fill="#26324a"/></g>
      ${ball(80, 56, 31, 32, '#eef1f5', '#c6cfdb')}
      <path d="M52 40q12-18 34-15 22 3 26 20-20-10-36-6-12 3-24 1Z" fill="#26324a"/>
      ${eyes(65, 93, 54, 7.5, '#ffd95e')}
      <g class="bk"><path d="M70 64h20l-7 50q-3 6-6 0Z" fill="#f0a32c"/><path d="M81 64h9l-7 50q-1 3-3 2Z" fill="#c97d14"/></g>
      <path class="m1" d="M58 76q6 6 11 3M91 79q6 3 11-3" stroke="#8d9bb0" stroke-width="3" fill="none" stroke-linecap="round"/><path class="m2" d="M59 80q4-5 9-4M92 76q6-1 9 4" stroke="#8d9bb0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="93" cy="54" r="11" fill="none" stroke="#c99a2e" stroke-width="2.6"/><path d="M103 60q8 22 0 46" stroke="#c99a2e" stroke-width="1.8" fill="none"/>`),
  hedgehog: () => body('#3e7d5a', '#2d5f43', '<path d="M54 106q26 18 52 0l-26 46Z" fill="#f4efe2"/><path d="M80 118 62 109v18ZM80 118l18-9v18Z" fill="#e3a52f"/><circle cx="80" cy="118" r="4" fill="#b87d17"/>')
    + head(`<g class="er sp"><path d="M80 6 90 18 104 9 108 24 124 20 122 36 138 38 130 51 145 60 132 69 143 82 128 86 133 100 116 98 80 112 44 98 27 100 32 86 17 82 28 69 15 60 30 51 22 38 38 36 36 20 52 24 56 9 70 18Z" fill="#5d4030"/><path d="M80 18 88 28 98 22 102 34 114 32 112 45 124 50 116 60 126 70 80 100 34 70 44 60 36 50 48 45 46 32 58 34 62 22 72 28Z" fill="#7c5a43"/></g>
      ${ball(80, 78, 38, 33, '#f0d3aa', '#d8b487')}
      <path d="M46 66q8-20 22-12 12-14 24 0 14-8 22 12-14-8-22-2-12-8-24 0-8-6-22 2Z" fill="#7c5a43"/>
      ${beads(64, 96, 76, 6)}
      <ellipse cx="80" cy="87" rx="8" ry="6.5" fill="#2b1d1a"/><ellipse cx="77" cy="85" rx="2.8" ry="1.6" fill="#83706a"/>
      <g fill="#e89a7c" opacity=".7"><ellipse cx="54" cy="90" rx="7" ry="4.5"/><ellipse cx="106" cy="90" rx="7" ry="4.5"/></g>
      ${mouth(80, 97, 9)}`),
  badger: () => body('#26354f', '#1a263b', '<path d="M56 106q24 14 48 0l-24 30Z" fill="#fff"/><path d="M76 116h8l4 30-8 6-8-6Z" fill="#a5322f"/><g fill="#dfb649"><circle cx="50" cy="132" r="3.5"/><circle cx="110" cy="132" r="3.5"/></g>')
    + head(`<g class="er">${ball(40, 46, 12, 12, '#2a2a30', '#18181d')}<circle cx="39" cy="45" r="5" fill="#fff"/>${ball(120, 46, 12, 12, '#2a2a30', '#18181d')}<circle cx="119" cy="45" r="5" fill="#fff"/></g>
      <path d="M36 66c0-24 20-36 44-36s44 12 44 36c0 26-24 48-44 48S36 92 36 66Z" fill="#ccccd4"/><path d="M36 66c0-24 20-36 42-36 24 0 40 12 40 35 0 26-22 46-40 46S36 92 36 66Z" fill="#f7f6f3"/>
      <path d="M48 42q16-10 22 0 4 22-2 40-8 12-16 8-14-26-4-48ZM112 42q-16-10-22 0-4 22 2 40 8 12 16 8 14-26 4-48Z" fill="#2a2a30"/>
      ${eyes(60, 100, 66, 6.5)}
      <path d="M68 88q12-8 24 0-2 11-12 12-10-1-12-12Z" fill="#1c1a1f"/><ellipse cx="76" cy="90" rx="3.6" ry="1.8" fill="#77727c"/>
      ${mouth(80, 104, 8)}
      <g class="ht"><path d="M34 40q46-20 92 0l-4 13q-42-16-84 0Z" fill="#172238"/><path d="M34 30c0-16 26-20 46-20s46 4 46 20l-6 12q-40-15-80 0Z" fill="#2c4470"/><path d="M102 12q24 4 24 18l-6 12-14-4q6-14-4-26Z" fill="#1f3256"/><path d="M80 18l4 7 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1Z" fill="#dfb649"/></g>`),
  pike: () => body('#22262e', '#14171d', '<path d="M50 104q30 14 60 0l6 16q-36 16-72 0Z" fill="#363c48"/>')
    + head(`<g class="er"><path d="M36 84 12 70l6 24-8 18 30-8ZM124 84l24-14-6 24 8 18-30-8Z" fill="#4e6f55"/></g>
      <path d="M42 58c0-22 18-32 38-32s38 10 38 32c0 34-14 58-38 58S42 92 42 58Z" fill="#4e6f55"/><path d="M42 58c0-22 18-32 36-32 20 0 33 10 33 31 0 34-12 56-33 56S42 92 42 58Z" fill="#6d9270"/>
      <path d="M54 84q26-12 52 0-4 32-26 32T54 84Z" fill="#dfe6c8"/>
      <g fill="#c7d79b"><ellipse cx="54" cy="76" rx="3" ry="4.5"/><ellipse cx="106" cy="76" rx="3" ry="4.5"/><ellipse cx="80" cy="54" rx="3" ry="4"/><ellipse cx="72" cy="66" rx="2.5" ry="3.5"/><ellipse cx="88" cy="66" rx="2.5" ry="3.5"/></g>
      ${eyes(58, 102, 62, 8.5, '#ffe27a')}
      <path d="M46 56 70 60M114 56 90 60" stroke="#4e6f55" stroke-width="6" stroke-linecap="round"/>
      <g fill="#4e6f55"><circle cx="75" cy="82" r="1.8"/><circle cx="85" cy="82" r="1.8"/></g>
      ${mouth(80, 94, 20, '#2f4534')}
      <g class="m0" fill="#fff"><path d="M66 98l3 6 3-5ZM88 99l3 5 3-6Z"/></g>
      <g class="ht"><path d="M18 44q62-24 124 0 4 8-6 8-56-20-112 0-10 0-6-8Z" fill="#7d2438"/><path d="M44 40q-2-28 14-30 22 8 44 0 16 2 14 30-36-12-72 0Z" fill="#a5314b"/><path d="M44 31q36-12 72 0v9q-36-12-72 0Z" fill="#f0c04a"/></g>`),
};

export const portrait = (id, cls = '') =>
  `<svg class="pt ${cls}" viewBox="0 0 160 150" aria-hidden="true" focusable="false">${ART[id]()}</svg>`;
