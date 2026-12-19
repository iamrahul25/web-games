/* ---------- card art: everything is drawn here, as SVG on a 100 x 142 card ---------- */
const Art = (() => {
  const SUIT = [
    'M12 1.5C15 6.5 22 9.5 22 15A4.8 4.8 0 0 1 13.2 17.4C13.4 19.6 14.3 21.4 16 22.5H8C9.7 21.4 10.6 19.6 10.8 17.4A4.8 4.8 0 0 1 2 15C2 9.5 9 6.5 12 1.5Z',
    'M12 22C5 16 2 12.2 2 8A5.2 5.2 0 0 1 12 6A5.2 5.2 0 0 1 22 8C22 12.2 19 16 12 22Z',
    'M12 1.8A4.9 4.9 0 0 1 15.9 9.7A4.9 4.9 0 1 1 13.2 17.2C13.4 19.5 14.3 21.3 16 22.5H8C9.7 21.3 10.6 19.5 10.8 17.2A4.9 4.9 0 1 1 8.1 9.7A4.9 4.9 0 0 1 12 1.8Z',
    'M12 1.5C14 6 17 9.5 20.5 12C17 14.5 14 18 12 22.5C10 18 7 14.5 3.5 12C7 9.5 10 6 12 1.5Z',
  ];
  const RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const NAMES = ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'], SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
  const pip = (s, x, y, size, flip) => `<path d="${SUIT[s]}" fill="var(--sc)" transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${size / 24}) translate(-12 -12)"/>`;
  // where the pips of 2 to 10 go: x is left, middle or right, y runs from 0 (top) to 1 (bottom)
  const T = 1 / 3, L = 31, M = 50, R = 69;
  const PIPS = {
    2: [[M, 0], [M, 1]], 3: [[M, 0], [M, 0.5], [M, 1]], 4: [[L, 0], [R, 0], [L, 1], [R, 1]],
    5: [[L, 0], [R, 0], [M, 0.5], [L, 1], [R, 1]], 6: [[L, 0], [R, 0], [L, 0.5], [R, 0.5], [L, 1], [R, 1]],
    7: [[L, 0], [R, 0], [M, 0.25], [L, 0.5], [R, 0.5], [L, 1], [R, 1]],
    8: [[L, 0], [R, 0], [M, 0.25], [L, 0.5], [R, 0.5], [M, 0.75], [L, 1], [R, 1]],
    9: [[L, 0], [R, 0], [L, T], [R, T], [M, 0.5], [L, 2 * T], [R, 2 * T], [L, 1], [R, 1]],
    10: [[L, 0], [R, 0], [M, T / 2], [L, T], [R, T], [L, 2 * T], [R, 2 * T], [M, 1 - T / 2], [L, 1], [R, 1]],
  };
  // the courts: robe, lining and hair for each suit
  const DRESS = [['#2b4a8f', '#f0b840', '#3a2c2a'], ['#cd2c3e', '#f3c253', '#a3502a'], ['#23735a', '#f0b840', '#54382a'], ['#d9682b', '#2f7f95', '#c08a35']];
  const INK = '#20242f', SKIN = '#fbe3d0', GOLD = '#f3c04a';

  /** The upper half of a jack, queen or king: head at the top, cut at y = 71 where the mirrored half begins. */
  function half(r, s) {
    const [robe, trim, hair] = DRESS[s];
    const eyes = `<circle cx="46.4" cy="35" r="1.15" fill="${INK}" stroke="none"/><circle cx="53.6" cy="35" r="1.15" fill="${INK}" stroke="none"/><path d="M50 35.5l-.9 3.5h1.5M44.3 32.3q2-1.2 3.7-.2M55.7 32.3q-2-1.2-3.7-.2" fill="none" stroke-width=".8"/>`;
    const body = `<path d="M23 71C23 58 32 51 42 49h16c10 2 19 9 19 22Z" fill="${robe}"/><path d="M30.5 71c0-8 3.5-13 8.5-16M69.5 71c0-8-3.5-13-8.5-16" fill="none" stroke="${trim}" stroke-width="2.2"/><path d="M41.5 49 50 71l8.5-22Z" fill="${trim}"/>`;
    const neck = `<path d="M46 45h8v6l-4 4-4-4Z" fill="${SKIN}"/>`;
    if (r === 12) return `<path d="M69 24.5l1.8-3.5 1.8 3.5V60H69Z" fill="#dfe6ea"/><path d="M64.5 60h12.6v2.6H64.5Z" fill="${GOLD}"/>` + body + neck
      + `<path d="M39.5 30c-2.5 9-2.5 15 1.5 19h18c4-4 4-10 1.5-19Z" fill="${hair}"/><path d="M41.5 28h17v11c0 6-4 10-8.5 10s-8.5-4-8.5-10Z" fill="${SKIN}"/>`
      + `<path d="M41.5 37c1.5 4 4.5 4 8.5 4s7 0 8.5-4v7c0 8-5 14-8.5 14s-8.5-6-8.5-14Z" fill="${hair}"/><path d="M47.8 44.5h4.4" stroke="#e8707f" stroke-width="1.8"/>`
      // the king of hearts is the one without a moustache
      + (s === 1 ? '' : `<path d="M43.8 42q3-3.6 6.2-1.4 3.2-2.2 6.2 1.4-3 1.4-6.2.2-3.2 1.2-6.2-.2Z" fill="${hair}" stroke="${SKIN}" stroke-width=".7"/>`) + eyes
      + `<path d="M39.5 30 37 16.5l7.3 5.7L50 13l5.7 9.2 7.3-5.7L60.5 30Z" fill="${GOLD}"/><path d="M39 26.3h22l-.6 3.7H39.6Z" fill="${robe}"/><circle cx="50" cy="20.8" r="1.7" fill="${robe}"/><circle cx="70.8" cy="64.8" r="3.2" fill="${SKIN}"/>`;
    if (r === 11) return `<path d="M37.5 32c-5 12-4 20 1.5 24h22c5.5-4 6.500-12 1.5-24C60 20 40 20 37.5 32Z" fill="${hair}"/>` + body + neck
      + `<path d="M50 25.5c6 0 8.8 4.5 8.8 10.5S54.5 48 50 48s-8.8-6-8.8-12 2.8-10.5 8.8-10.5Z" fill="${SKIN}"/>` + eyes
      + `<path d="M47.6 42.5q1.2-1.1 2.4-.4 1.2-.7 2.4.4-2.4 2.4-4.8 0Z" fill="#d8475a" stroke="none"/>`
      + `<path d="M40.3 37c.4-7 4.2-10 9.7-10s9.3 3 9.7 10c-2.2-4.4-5.5-6.4-9.7-6.4s-7.5 2-9.7 6.4Z" fill="${hair}"/>`
      + `<path d="M41 27.5l-2-9 5.8 3.7L50 15.5l5.2 6.7 5.8-3.7-2 9q-9-2.4-18 0Z" fill="${GOLD}"/><g fill="${robe}" stroke-width=".7"><circle cx="39" cy="18" r="1.6"/><circle cx="50" cy="15" r="1.8"/><circle cx="61" cy="18" r="1.6"/></g>`
      + `<path d="M44 51.5q6 6 12 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray=".1 2.5"/>`
      + `<path d="M29.5 64V50" fill="none" stroke="#2f7a4d" stroke-width="1.6"/><g fill="${trim}"><circle cx="29.5" cy="41.5" r="2.9"/><circle cx="33.5" cy="44.6" r="2.9"/><circle cx="32" cy="49" r="2.9"/><circle cx="27" cy="49" r="2.9"/><circle cx="25.5" cy="44.6" r="2.9"/></g><circle cx="29.5" cy="45.8" r="2.3" fill="#fff"/><circle cx="29.5" cy="64.5" r="3.2" fill="${SKIN}"/>`;
    return `<path d="M29 25.5V71" stroke-width="2"/><path d="M29 30.5c5.5 5 5.5 11 0 16-5.5-5-5.5-11 0-16Z" fill="#dfe6ea"/>` + body + neck
      + `<path d="M39.8 30c-3.5 9-3.5 15-.3 18.5 3 1 5-.5 5.500-2.5h10c.5 2 2.5 3.5 5.5 2.5 3.2-3.5 3.2-9.5-.3-18.5Z" fill="${hair}"/><path d="M41.8 29h16.4v8.5c0 6-4 10-8.2 10s-8.2-4-8.2-10Z" fill="${SKIN}"/>` + eyes
      + `<path d="M47.5 42.6q2.5 1.7 5 0" fill="none" stroke="#c2394d" stroke-width="1.3"/>`
      + `<path d="M59 22c3-9 12-12 18-7-5.5.5-9.5 5-15.5 11.5Z" fill="${trim}"/><path d="M38.5 29.5C35 19 43 14.5 51.5 15.5 61.5 16 66 22 61.5 29.5Z" fill="${robe}"/><rect x="37.8" y="27" width="24.4" height="4.2" rx="2.1" fill="${GOLD}"/><circle cx="29" cy="62.5" r="3.2" fill="${SKIN}"/>`;
  }

  /**
   * One card face. Small screens get the large print: a big rank and suit, with one large picture under them.
   * `texts` lists the letters on their own, for drawing the card on a canvas.
   */
  function face(c, large) {
    const s = (c / 13) | 0, r = c % 13, court = r > 9, texts = [];
    const line = `stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round"`;
    let o = '';
    if (large) {
      texts.push({ t: RANK[r], x: 6, y: 38, size: 44, rot: 0 });
      o += pip(s, 78, 23, 31);
      if (court) o += `<rect x="9" y="71" width="82" height="80" rx="9" fill="var(--sc)" opacity=".12"/><svg x="-8" y="46" width="116" height="96" viewBox="20 12 60 49.66"><g ${line}>${half(r, s)}</g></svg>`;
      else o += pip(s, 50, 92, 72);
    } else {
      for (const rot of [0, 1]) texts.push({ t: RANK[r], x: 7, y: 25, size: 27, rot });
      const ix = r === 9 ? 39 : r === 11 ? 33 : 30, is = r === 11 ? 12 : 14;
      o += pip(s, ix, 17, is) + pip(s, 100 - ix, 125, is, true);
      if (court) {
        const g = `<g ${line}>${half(r, s)}</g>`;
        o += `<rect x="17" y="35" width="66" height="72" rx="6" fill="var(--sc)" opacity=".12"/>${g}<g transform="rotate(180 50 71)">${g}</g><path d="M23 69.2h54v3.6H23Z" fill="${GOLD}" ${line}/>`;
      } else if (r === 0) {
        o += pip(s, 50, 71, s === 0 ? 66 : 54);
        if (s === 0) o += `<circle cx="50" cy="74" r="12.500" fill="none" stroke="#fffefa" stroke-width="1.6"/><path d="${SUIT[0]}" fill="#fffefa" transform="translate(50 73.5) scale(.6) translate(-12 -12)"/>`;
      } else for (const [x, y] of PIPS[r + 1]) o += pip(s, x, 41 + y * 60, 19, y > 0.5);
    }
    return { s, art: o, texts };
  }
  const svg = (c, large) => {
    const f = face(c, large);
    const t = f.texts.map((x) => `<text x="${x.x}" y="${x.y}" font-size="${x.size}"${x.t === '10' ? ` letter-spacing="${(-x.size * 0.07).toFixed(1)}"` : ''}${x.rot ? ' transform="rotate(180 50 71)"' : ''}>${x.t}</text>`).join('');
    return `<svg viewBox="0 0 100 142" class="s${f.s}" aria-hidden="true">${f.art}<g fill="var(--sc)" style="font-family:var(--slab);font-variant-numeric:lining-nums" font-weight="700">${t}</g></svg>`;
  };
  /** The back: linked rings, after the o's of Oolo. */
  const back = (() => {
    let o = '';
    for (let y = -1; y < 8; y++) for (let x = -1; x < 6; x++) o += `<circle class="r" cx="${x * 20 + (y & 1 ? 10 : 0)}" cy="${y * 20 + 4}" r="12.5"/>`;
    return `<svg viewBox="0 0 90 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}<rect x="2.5" y="2.5" width="85" height="123" rx="3" fill="none" stroke="var(--back2)" stroke-width="1.6"/></svg>`;
  })();
  const suitIcon = (s) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT[s]}"/></svg>`;
  return { face, svg, back, suitIcon, name: (c) => `${NAMES[c % 13]} of ${SUITS[(c / 13) | 0]}` };
})();
