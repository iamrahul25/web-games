/*
 * The pictures of Business Tycoon, drawn in code: a landmark for every city, the other squares, the four pieces and the
 * players' faces. Pictures of a square take the colours of its region from CSS (--g, with --gd deeper and --gl lighter),
 * those of a player --c, --d and --l.
 */
(function () {
  'use strict';
  const f = (n) => +n.toFixed(2);
  const svg = (box, inner, cls = '') => `<svg viewBox="${box}" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${inner}</svg>`;
  const ring = (n, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, q = r(i); return `${i ? 'L' : 'M'}${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`; }).join('') + 'Z';
  const STAR = ring(10, (i) => (i % 2 ? 4.6 : 10));

  // ---------- the squares (48 by 48; the ground is at 43) ----------
  // a: the region's colour, b: deeper, l: lighter, w: the colour of the square behind, s: a line in the deeper colour
  const WAVES = (y) => `<path class="s" d="M3 ${y}q3.5-3 7 0t7 0t7 0t7 0t7 0t7 0"/>`;
  const dome = (x, y, r) => `<path class="a" d="M${x - r} ${y}C${x - r * 1.15} ${y - r * 1.1} ${x - r * 0.3} ${y - r * 1.2} ${x} ${y - r * 1.9}C${x + r * 0.3} ${y - r * 1.2} ${x + r * 1.15} ${y - r * 1.1} ${x + r} ${y}Z"/>`;
  const arch = (x, y, w, h, cls = 'w') => `<path class="${cls}" d="M${x - w} ${y}V${y - h + w}Q${x - w} ${y - h + w * 0.3} ${x} ${y - h}Q${x + w} ${y - h + w * 0.3} ${x + w} ${y - h + w}V${y}Z"/>`;
  const PLACES = {
    // the round granary
    Patna: '<path class="a" d="M5 43C5 22 13 9 24 9S43 22 43 43Z"/><rect class="b" x="21" y="4" width="6" height="7" rx="1.5"/><path class="l" d="M8.500 31C13 22 22 14 31 12L34.500 15C25 17 14 26 8 35Z"/>' + arch(27, 43, 4, 11),
    // Rumi Darwaza
    Lucknow: '<path class="b" d="M3 43V25H9V43ZM39 43V25H45V43Z"/><path class="a" d="M8 43V23Q9 8 24 6Q39 8 40 23V43H33V29Q32 18 24 15Q16 18 15 29V43Z"/><path class="l" d="M15 29Q16 18 24 15Q32 18 33 29L30 30Q29 22 24 20Q19 22 18 30Z"/><path class="b" d="M22.500 7V2.500H25.500V7Z"/><circle class="b" cx="6" cy="22.500" r="2.800"/><circle class="b" cx="42" cy="22.500" r="2.800"/>',
    // temples above the ghats
    Varanasi: '<path class="a" d="M9 29C9 18 13 12 15.500 4C18 12 22 18 22 29Z"/><path class="b" d="M23 29C23 21 26 17 28.500 11C31 17 34 21 34 29Z"/><path class="a" d="M35 29V23Q38.500 17 42 23V29Z"/><path class="l" d="M6 29H43V32.500H6Z"/><path class="a" d="M4 32.500H45V36H4Z"/><path class="b" d="M2 36H47V39H2Z"/>' + WAVES(44) + arch(15.5, 29, 2.4, 8),
    // the palace in the lake
    Udaipur: '<path class="b" d="M5 24H43V37H5Z"/><path class="a" d="M13 17H35V37H13Z"/>' + dome(24, 17, 6) + dome(9, 24, 4) + dome(39, 24, 4) + arch(24, 37, 3.4, 12) + arch(16.8, 37, 2, 8) + arch(31.2, 37, 2, 8) + WAVES(41) + WAVES(45.5),
    // the fort on the rock
    Jodhpur: '<path class="l" d="M1 43L9 28H40L47 43Z"/><path class="b" d="M1 43L9 30L16 36L24 29L33 37L40 30L47 43Z"/><path class="a" d="M8 29V13H11V16H14V13H17V16H20V9H23V12H26V9H29V16H32V13H35V16H38V13H41V29Z"/>' + arch(24.5, 27, 2.6, 9) + arch(14, 26, 1.7, 6) + arch(35, 26, 1.7, 6),
    // Hawa Mahal
    Jaipur: '<path class="a" d="M4 43V28Q6.500 24 9 28V21Q12 16.500 14.500 21V14Q17.500 9 19.500 14V9Q24 2 28.500 9V14Q30.500 9 33.500 14V21Q36 16.500 39 21V28Q41.500 24 44 28V43Z"/><path class="b" d="M4 33H44V35H4ZM9 25H39V27H9Z"/>' + [9, 16.5, 24, 31.5, 39].map((x) => arch(x, 42, 2, 5.5)).join('') + [16.5, 24, 31.5].map((x) => arch(x, 33, 1.9, 5)).join('') + arch(24, 24, 2.6, 8) + arch(17, 24, 1.5, 5) + arch(31, 24, 1.5, 5),
    // pines under the peaks
    Shimla: '<path class="l" d="M1 43L17 13L25 26L31 18L47 43Z"/><path class="w" d="M17 13L22 22L18.500 20.500L15.500 23.500L12 22Z"/><path class="b" d="M12 43V39H15V43ZM33 43V39H36V43Z"/><path class="a" d="M13.500 20L20 29H17L22 36H19L23 41H4L8 36H5L10 29H7Z"/><path class="a" d="M34.500 24L40 31H37.500L42 37H40L43.500 41H25.500L29 37H27L31.500 31H29Z"/>',
    // a cup of the local tea
    Darjeeling: '<path class="s" d="M17 13q-3-3 0-6M24 13q-3-3 0-6M31 13q-3-3 0-6" stroke-width="2.400"/><path class="a" d="M8 17H38V27Q38 38 27 38H19Q8 38 8 27Z"/><path class="s" d="M38 21H41Q45 22 44 27Q42.500 32 36.500 32" stroke-width="3"/><path class="b" d="M4 40H42Q39 44 34 44H12Q7 44 4 40Z"/><path class="w" d="M16 33Q15 23 29 21.500Q30 33 16 33Z"/><path class="s" d="M17.500 32Q21 26.500 26 24" stroke-width="1.500"/>',
    // a shikara on the lake
    Srinagar: '<path class="l" d="M2 33L14 12L22 23L31 9L46 33Z"/><path class="w" d="M31 9L36 17.500L32 16L28.500 19L26.500 16ZM14 12L18 17.500L14.500 17L11.500 19L10.500 18Z"/><path class="a" d="M13 24Q24 18 35 24V27H13Z"/><path class="b" d="M15 27H17V34H15ZM23 27H25V34H23ZM31 27H33V34H31Z"/><path class="b" d="M2 31Q8 35 24 35T46 31Q42 41 30 41H18Q6 41 2 31Z"/>' + WAVES(45),
    // the fishing nets
    Kochi: '<path class="s" d="M10 42L22 14M15 43L22 14M22 14L44 5M22 14L4 24" stroke-width="2.800"/><path class="l" d="M44 5L46 27Q36 34 25 27Z"/><path class="s" d="M44 5L25 27M44 5L32 30M44 5L39 30M44 5L46 27M34.500 16Q39 19 45 16M30 21.500Q38 25.500 45.500 21.500M25 27Q36 34 46 27" stroke-width="1.500"/><circle class="a" cx="4" cy="26" r="3.600"/><path class="a" d="M2 39H26V43H2Z"/>' + '<path class="s" d="M28 40q3-3 6 0t6 0t6 0" />',
    // the lighthouse
    Vizag: '<path class="l" d="M29 10L47 3V21ZM19 10L1 3V21Z"/><path class="a" d="M18 16H30L33 41H15Z"/><path class="w" d="M17.300 22H30.700L31.300 27H16.700ZM16 33H32L32.600 38H15.400Z"/><path class="b" d="M19 7H29V14H19ZM16.500 14H31.500V17H16.500ZM24 2L30 7.500H18Z"/><path class="b" d="M9 41H39V44H9Z"/>',
    // palm, sun and sea
    Goa: '<circle class="l" cx="34" cy="21" r="10"/><path class="s" d="M19 40Q19 25 15 15" stroke-width="3.600"/><path class="a" d="M15 15Q5 7 1 18Q8 13 15 15ZM15 15Q12 3 3 6Q11 7 15 15ZM15 15Q20 3 29 8Q20 8 15 15ZM15 15Q26 10 28 21Q22 14 15 15ZM15 15Q9 17 8 25Q13 21 15 15Z"/><path class="a" d="M5 43Q19 32 34 43Z"/>' + '<path class="s" d="M27 38q3-3 6 0t6 0t6 0M33 43q3-3 6 0t6 0"/>',
    // kites of Uttarayan
    Ahmedabad: '<path class="a" d="M22 3L39 20L22 37L5 20Z"/><path class="b" d="M22 3L39 20H22ZM5 20H22V37Z"/><path class="l" d="M22 37L27 43H17Z"/><path class="s" d="M22 37Q30 47 37 40T46 36" stroke-width="2"/><path class="a" d="M40 5L46 11L40 17L34 11Z"/>',
    // Shaniwar Wada
    Pune: '<path class="b" d="M11 18H37V43H11Z"/><path class="a" d="M3 43L5 18H15L17 43ZM31 43L33 18H43L45 43Z"/><path class="a" d="M4 18V13H7V15H9V13H11V15H13V13H16V18ZM32 18V13H35V15H37V13H39V15H41V13H44V18Z"/><path class="l" d="M15.500 24H32.500V27H15.500Z"/>' + arch(24, 43, 5, 14) + '<path class="s" d="M24 18V3" stroke-width="2"/><path class="a" d="M24 3L35 6.500L24 10Z"/>',
    // Charminar
    Hyderabad: '<path class="b" d="M13 17H35V43H13Z"/><path class="a" d="M6 43V12H12.500V43ZM35.500 43V12H42V43Z"/>' + dome(9.2, 12, 3.4) + dome(38.8, 12, 3.4) + '<path class="l" d="M4.500 18H43.500V21H4.500Z"/><path class="a" d="M15 17V12H33V17Z"/><path class="w" d="M17.500 17V14.500H20.500V17ZM22.500 17V14.500H25.500V17ZM27.500 17V14.500H30.500V17Z"/>' + arch(24, 43, 6, 18),
    // Howrah Bridge
    Kolkata: '<path class="a" d="M10 34V8H14V34ZM34 34V8H38V34Z"/><path class="s" d="M1 30L12 10Q24 26 36 10L47 30M12 10L20 30M36 10L28 30M6 21V30M18 17V30M24 18.500V30M30 17V30M42 21V30" stroke-width="2"/><path class="b" d="M0 30H48V34.500H0Z"/><path class="a" d="M9 34H15V39H9ZM33 34H39V39H33Z"/>' + WAVES(43),
    // a temple gopuram
    Chennai: '<path class="a" d="M6 43V34H42V43Z"/><path class="b" d="M9 34V27H39V34Z"/><path class="a" d="M12 27V20.500H36V27Z"/><path class="b" d="M15 20.500V14.500H33V20.500Z"/><path class="a" d="M16 14.500Q16 6 24 6T32 14.500Z"/><path class="s" d="M18 7V3M24 6V1.500M30 7V3" stroke-width="2"/><path class="l" d="M12.500 29H16.500V32H12.500ZM31.500 29H35.500V32H31.500ZM15.500 22.500H19V25H15.500ZM29 22.500H32.500V25H29ZM22 9.500H26V12.500H22Z"/>' + arch(24, 43, 4, 12) + arch(24, 27, 1.9, 5),
    // Vidhana Soudha
    Bengaluru: '<path class="a" d="M3 43V24H45V43Z"/><path class="b" d="M15 24V17H33V24ZM1 41H47V44H1ZM12 24H36L24 19.500Z"/>' + dome(24, 17, 7) + dome(7, 24, 3.4) + dome(41, 24, 3.4) + '<path class="w" d="M6 28H8.500V40H6ZM11 28H13.500V40H11ZM16 28H18.500V40H16ZM29.500 28H32V40H29.500ZM34.500 28H37V40H34.500ZM39.500 28H42V40H39.500Z"/>' + arch(24, 41, 3.4, 13),
    // India Gate
    Delhi: '<path class="a" d="M9 43V13H39V43Z"/><path class="b" d="M6 13V9H42V13ZM12 9V5H36V9ZM5 41H43V44H5Z"/><path class="l" d="M9 19H39V21.500H9Z"/>' + arch(24, 43, 6.5, 19) + '<path class="w" d="M12 28H15V33H12ZM33 28H36V33H33Z"/>',
    // the Sea Link
    Mumbai: '<path class="s" d="M22 5L2 32M22 10L8 32M22 15L14 32M26 5L46 32M26 10L40 32M26 15L34 32" stroke-width="1.700"/><path class="a" d="M24 1L28 4L33 40H28L24 14L20 40H15L20 4Z"/><path class="b" d="M0 31H48V35.500H0Z"/>' + WAVES(40) + WAVES(45),
  };
  const ICONS = {
    rail: '<path class="b" d="M9 38H39L44 45H4Z"/><path class="a" d="M10 14Q10 4 24 4T38 14V36Q38 39 35 39H13Q10 39 10 36Z"/><path class="w" d="M14 14H34V24H14Z"/><path class="b" d="M10 28H38V31H10Z"/><circle class="l" cx="16" cy="35" r="2.500"/><circle class="l" cx="32" cy="35" r="2.500"/><path class="l" d="M20 7.500H28V11H20Z"/>',
    road: '<path class="a" d="M7 11Q7 6 12 6H36Q41 6 41 11V38H7Z"/><path class="w" d="M11 13H37V25H11Z"/><path class="b" d="M7 29H41V32H7ZM10 38H17V43Q17 44 16 44H11Q10 44 10 43ZM31 38H38V43Q38 44 37 44H32Q31 44 31 43ZM3 14H6V22H3ZM42 14H45V22H42Z"/><circle class="l" cx="13" cy="35" r="2.300"/><circle class="l" cx="35" cy="35" r="2.300"/><path class="l" d="M17 8H31V11H17Z"/>',
    air: '<g transform="rotate(38 24 24)"><path class="b" d="M21 19L2 31V35L21 30ZM27 19L46 31V35L27 30Z"/><path class="b" d="M22 37L14 43V46L24 43.500L34 46V43L26 37Z"/><path class="a" d="M24 1Q29 5 29 14V35Q27 41 24 44Q21 41 19 35V14Q19 5 24 1Z"/><path class="w" d="M21.500 11Q24 8.500 26.500 11V13.500H21.500Z"/></g>',
    ship: '<path class="b" d="M28 5H35V17H28ZM26 4H37V8H26Z"/><path class="l" d="M12 16H37V23H12Z"/><path class="w" d="M15 18H19V21H15ZM22 18H26V21H22ZM29 18H33V21H29Z"/><path class="a" d="M2 23H46L40 39H9Z"/><path class="b" d="M4 28H44.200L43 31H5.500Z"/>' + WAVES(43),
    power: '<path class="b" d="M17 35H31V39Q31 45 24 45T17 39Z"/><path class="a" d="M24 2Q40 2 40 17Q40 24 33 30Q31 32 31 35H17Q17 32 15 30Q8 24 8 17Q8 2 24 2Z"/><path class="w" d="M27 7L15 21H22.500L20 32L33 17H25Z"/>',
    water: '<path class="b" d="M16 5H30V9H16ZM20.500 9H25.500V16H20.500Z"/><path class="a" d="M2 16H30Q42 16 42 28V31H32V29Q32 27 29 27H2Z"/><path class="l" d="M2 16H7V27H2Z"/><path class="b" d="M30 30H44V33H30Z"/><path class="a" d="M37 35Q42 41 42 43.500A5 4.500 0 0 1 32 43.500Q32 41 37 35Z"/>',
    // the fortune teller's parrot with a card in its beak
    kismat: '<path class="b" d="M15 30L5 46L18 40Z"/><path class="a" d="M10 22Q10 5 25 5Q38 5 38 17Q38 25 32 29Q31 41 21 41Q10 39 10 22Z"/><path class="b" d="M11 22Q22 20 26 33Q22 38 17 38Q10 34 11 22Z"/><circle class="w" cx="28" cy="14" r="4.500"/><circle fill="#2a1d33" cx="29" cy="14" r="2.400"/><path fill="#f0492f" d="M35 12Q44 13 41 23Q38 20 34 20Z"/><path class="w" d="M33 23L45 20L48 32L36 35Z" stroke="var(--gd)" stroke-width="1.800" stroke-linejoin="round"/><path fill="#f0492f" d="M38.500 25.500L42.500 24.500L44 29.500L40 30.500Z"/>',
    // a pot of gold
    khazana: '<g fill="#ffc531" stroke="#b87400" stroke-width="1.600"><circle cx="16" cy="12" r="6"/><circle cx="32" cy="12" r="6"/><circle cx="24" cy="8" r="6.500"/></g><path class="b" d="M11 14H37V19H11Z"/><path class="a" d="M14 19H34Q45 25 43 34Q40 44 24 44T5 34Q3 25 14 19Z"/><path d="M7 30Q24 37 41 30" fill="none" stroke="var(--gl)" stroke-width="3" stroke-dasharray="3 3"/>',
    // the siren
    raid: '<path class="s" d="M24 1V6M7 7L11 11M41 7L37 11M1 22H6M42 22H47" stroke-width="3"/><path class="a" d="M10 34V24Q10 11 24 11T38 24V34Z"/><path d="M15 24Q15 16 23 15.500" fill="none" stroke="var(--tile)" stroke-width="3" stroke-linecap="round"/><path class="b" d="M5 34H43V43H5Z"/>',
    // a tax bill
    tax: '<path class="a" d="M9 3H39V45L34 41.500L29 45L24 41.500L19 45L14 41.500L9 45Z"/><path d="M17 11H32M17 17.500H32M18 11Q28 11 28 16.500T18 23L27 33" fill="none" stroke="var(--tile)" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>',
    start: '<path class="a" d="M46 24L24 4V15H3V33H24V44Z"/><path class="l" d="M3 15H24V19H3Z"/>',
    jail: '<path class="a" d="M5 5H43V43H5Z"/><path class="w" d="M10 10H38V38H10Z"/><path class="b" d="M13 10H16.500V38H13ZM19.500 10H23V38H19.500ZM26 10H29.500V38H26ZM32.500 10H36V38H32.500Z"/><path class="b" d="M10 22.500H38V25.500H10Z"/>',
    // tabla
    club: '<path class="a" d="M3 22H21L19.500 43H4.500Z"/><path class="b" d="M20 18H47Q47 41 33.500 43Q20 41 20 18Z"/><ellipse class="l" cx="12" cy="21" rx="9.500" ry="4"/><ellipse class="l" cx="33.500" cy="18" rx="13.500" ry="5"/><ellipse fill="#2a1d33" cx="12" cy="21" rx="4" ry="1.700"/><ellipse fill="#2a1d33" cx="35" cy="18" rx="5" ry="2"/><path class="s" d="M6 25L8 42M18 25L16 42M12 26V42" stroke-width="1.300"/><path d="M27 3V11M27 3L35 1V9" fill="none" stroke="var(--g)" stroke-width="2.200" stroke-linecap="round"/><circle class="a" cx="25" cy="11" r="2.600"/><circle class="a" cx="33" cy="9" r="2.600"/>',
    // a charpai under the moon
    rest: '<path class="l" d="M31 2A11 11 0 1 0 44 15A9 9 0 0 1 31 2Z"/><path class="b" d="M3 21H8V45H3ZM40 25H45V45H40Z"/><path class="a" d="M6 29H42V36H6Z"/><path class="w" d="M9 23H18Q20 23 20 26V29H9Z"/><path class="s" d="M12 29V36M18 29V36M24 29V36M30 29V36M36 29V36" stroke-width="1.500"/><path class="s" d="M17 9H23L17 16H23" stroke-width="2.400"/>',
  };
  const place = (t) => svg('0 0 48 48', t.kind === 'city' ? PLACES[t.name] : ICONS[t.art || t.kind], 'pic');

  // ---------- the pieces (48 by 48) ----------
  const DARK = '#2a1d33';
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${DARK}"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#fff"/>`;
  const PIECES = [
    { name: 'Rickshaw', edge: 'M6 37V16Q7 6 18 6H30Q35 6 38 15L42 25Q44 27 44 31V38Z', inner: `<path fill="var(--d)" d="M6 16Q7 6 18 6H30Q34 6 36.500 12L37 16Z"/><path fill="var(--c)" d="M6 24H42Q44 27 44 31V37H6Z"/><path fill="var(--l)" d="M6 24H25V28H6Z"/><path fill="#fff" d="M27 16H34.500L38 24H27Z"/><path fill="var(--d)" d="M6 16H9V24H6ZM23 16H26.500V24H23Z"/><path fill="#ffe9a6" d="M41 27.500H44V31.500H41Z"/>${wheel(14, 38, 5.5)}${wheel(37, 38, 5.5)}` },
    { name: 'Elephant', edge: 'M5 41V24Q6 11 20 11Q24 6 32 7Q44 9 44 22V35Q44 41 38 41L34 38V30H30V41Z', inner: `<path fill="var(--c)" d="M5 41V24Q6 11 20 11H28V41H22V33H13V41Z"/><path fill="var(--d)" d="M13 41V33H22V41H18V36H16V41Z"/><path fill="var(--c)" d="M24 14Q26 7 33 7Q44 9 44 22V34Q44 41 37 41V37Q40 37 39.500 33V27Q36 31 30 29Q24 25 24 14Z"/><path fill="var(--l)" d="M20 13Q30 11 31 20Q30 28 24 28Q17 25 20 13Z"/><path fill="#fff" d="M33 29Q37 33 42.500 30Q39 35.500 33 33Z"/><circle cx="36.500" cy="18" r="2" fill="${DARK}"/><path fill="var(--l)" d="M8 15Q13 11 18 12L17 24Q12 26 8 24Z"/>` },
    { name: 'Taxi', edge: 'M3 36V28Q3 24 8 23L14 13Q16 10 20 10H29Q33 10 35 13L39 22Q45 23 45 29V36Z', inner: `<path fill="var(--d)" d="M11 24L15.500 14.500Q17 12 20 12H29Q32 12 33.500 14.500L38 24Z"/><path fill="#fff" d="M15 23L18 15.500H23.500V23ZM26 23V15.500H30.500L34 23Z"/><path fill="var(--c)" d="M3 36V28Q3 23 10 23H38Q45 23 45 29V36Z"/><path fill="var(--l)" d="M3 29H45V31.500H3Z"/><path fill="#ffe9a6" d="M42 26H45V29H42Z"/><path fill="var(--d)" d="M21 7H28V10.500H21Z"/>${wheel(13, 37, 5.5)}${wheel(35, 37, 5.5)}` },
    { name: 'Diya', edge: 'M24 2Q33 11 31 19Q30 23 28 25H45Q44 41 31 42H17Q4 41 3 25H20Q18 23 17 19Q15 11 24 2Z', inner: `<path fill="#ffc531" d="M24 2Q34 12 31 20Q29 26 24 26T17 20Q14 12 24 2Z"/><path fill="#fff3c2" d="M24 11Q28.500 17 27 21Q26 24 24 24T21 21Q19.500 17 24 11Z"/><path fill="var(--c)" d="M3 25H45Q44 41 31 42H17Q4 41 3 25Z"/><path fill="var(--d)" d="M3 25H45L44 29Q24 34 4 29Z"/><path fill="none" stroke="#fff" stroke-width="2.600" stroke-dasharray="1 5.500" stroke-linecap="round" d="M9 35.500Q24 40 39 35.500"/><path fill="var(--d)" d="M16 42H32V45H16Z"/>` },
  ];
  const piece = (c) => svg('-3 -1 54 50', `<path d="${PIECES[c].edge}" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>${PIECES[c].inner}`);

  // ---------- the players' faces (64 by 64) ----------
  const eyes = (y = 33) => `<g class="eyes" fill="${DARK}"><ellipse cx="24.500" cy="${y}" rx="2.900" ry="3.700"/><ellipse cx="39.500" cy="${y}" rx="2.900" ry="3.700"/><circle cx="25.500" cy="${y - 1.4}" r="1" fill="#fff"/><circle cx="40.500" cy="${y - 1.4}" r="1" fill="#fff"/></g>`;
  const mouth = (y = 42) => `<g class="m calm"><path d="M27 ${y}Q32 ${y + 4.5} 37 ${y}" fill="none" stroke="${DARK}" stroke-width="2.300" stroke-linecap="round"/></g><g class="m glad"><path d="M25 ${y - 1.5}H39Q38.500 ${y + 7} 32 ${y + 7}T25 ${y - 1.5}Z" fill="#7c1f2c"/><path d="M26.500 ${y - 1.5}H37.500V${y + 1}H26.500Z" fill="#fff"/></g><g class="m hurt"><ellipse cx="32" cy="${y + 2}" rx="3.300" ry="3.800" fill="#7c1f2c"/></g>`;
  const back = '<circle cx="32" cy="32" r="30" fill="var(--c)"/><path d="M5 45A30 30 0 0 0 59 45Q46 50 32 50T5 45Z" fill="var(--d)" opacity=".5"/>';
  const shoulders = (fill) => `<path d="M10 52Q14 48 32 48T54 52A30 30 0 0 1 10 52Z" fill="${fill}"/>`;
  const FACES = [
    // Meera: a bun with jasmine, a bindi and earrings
    `${back}<circle cx="32" cy="10" r="8" fill="#2b1a1e"/><g fill="#fff"><circle cx="25.500" cy="14" r="2.300"/><circle cx="30" cy="16" r="2.300"/><circle cx="34.500" cy="16" r="2.300"/><circle cx="38.700" cy="14" r="2.300"/></g>${shoulders('#fff3d6')}<path d="M14 36Q12 14 32 14T50 36Q50 44 46 47H18Q14 44 14 36Z" fill="#2b1a1e"/><path d="M18 33Q18 24 32 19Q46 24 46 33Q46 50 32 51T18 33Z" fill="#c98656"/><circle cx="32" cy="26" r="1.900" fill="#d81b48"/><circle cx="17.500" cy="40" r="2.400" fill="#ffc531"/><circle cx="46.500" cy="40" r="2.400" fill="#ffc531"/>${eyes()}${mouth()}`,
    // Bunty: a turban and a beard
    `${back}${shoulders('#f6efe2')}<path d="M16 32H48V38Q46 54 32 55T16 38Z" fill="#33211b"/><path d="M19 28H45V36Q44 42 38 41Q32 38 26 41Q20 42 19 36Z" fill="#d89a66"/><path d="M12 30Q9 8 32 7T52 30Q44 21 32 21T12 30Z" fill="#ffb21c"/><path d="M14 26Q22 12 40 8Q50 12 52 24Q42 15 14 26Z" fill="#e08a00"/><path d="M32 21L27.500 13Q32 9 36.500 13Z" fill="#fff1c4"/>${eyes(31)}<path d="M32 38Q25 36 22 40Q28 43 32 40.500Q36 43 42 40Q39 36 32 38Z" fill="#33211b"/><g transform="translate(0 3)">${mouth()}</g>`,
    // Lalita: grey hair and big glasses
    `${back}${shoulders('#8fe0cf')}<path d="M13 38Q9 12 32 12T51 38Q52 46 45 48H19Q12 46 13 38Z" fill="#d9d6dd"/><path d="M18 34Q18 25 32 20Q46 25 46 34Q46 50 32 51T18 34Z" fill="#b87648"/><path d="M32 13V21" stroke="#b9b5c0" stroke-width="2"/><circle cx="32" cy="25.500" r="1.800" fill="#d81b48"/>${eyes()}<g fill="rgba(255,255,255,.22)" stroke="#23314d" stroke-width="2.200"><circle cx="24.500" cy="33" r="6.600"/><circle cx="39.500" cy="33" r="6.600"/><path d="M31 32Q32 31 33 32"/></g>${mouth(43.5)}`,
    // Kabir: a flat cap and a moustache
    `${back}${shoulders('#fff')}<path d="M16 30Q16 16 32 16T48 30V37H16Z" fill="#20161a"/><path d="M18 32Q18 23 32 22Q46 23 46 32Q46 50 32 51T18 32Z" fill="#a9663c"/><path d="M13 25Q14 9 33 9Q50 10 51 22Q40 20 32 22Q20 24 10 29Q8 27 13 25Z" fill="#35558f"/><path d="M13 25Q26 18 51 22L50 24.500Q32 21 10 29Q8 27 13 25Z" fill="#1f3766"/>${eyes()}<path d="M32 39Q27 36.500 22.500 41.500Q28 43 32 41Q36 43 41.500 41.500Q37 36.500 32 39Z" fill="#20161a"/><g transform="translate(0 2)">${mouth(43)}</g>`,
  ];
  const NAMES = ['Pink', 'Blue', 'Green', 'Orange'], BOTS = ['Meera', 'Bunty', 'Lalita', 'Kabir'];
  // A bot shows its face, a person the piece they move. The order of the faces suits the colours of the seats.
  const face = (c, bot) => (bot ? svg('0 0 64 64', FACES[c]) : svg('0 0 64 64', `${back}<g transform="translate(12.500 12) scale(.82)"><path d="${PIECES[c].edge}" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>${PIECES[c].inner}</g>`));

  /** The flower in the middle of the board, as on a floor of coloured powder. */
  function rangoli() {
    const ringOf = (n, r, path, cls, turn = 0) => Array.from({ length: n }, (_, i) => `<path class="${cls}" d="${path}" transform="rotate(${f((360 / n) * i + turn)}) translate(0 ${-r})"/>`).join('');
    return svg('-100 -100 200 200', `
      <circle r="97" class="r0"/><circle r="92" class="r1"/>
      ${ringOf(32, 90, 'M0 -5L4 2H-4Z', 'r2')}
      ${ringOf(16, 60, 'M0 -22C9 -14 10 -2 0 8C-10 -2 -9 -14 0 -22Z', 'r3')}
      ${ringOf(16, 60, 'M0 -13C4.500 -9 5 -2 0 3C-5 -2 -4.500 -9 0 -13Z', 'r4')}
      ${ringOf(16, 76, 'M0 -4a4 4 0 1 0 .01 0Z', 'r2', 11.25)}
      <circle r="50" class="r5"/>${ringOf(12, 34, 'M0 -15C8 -9 8 1 0 9C-8 1 -8 -9 0 -15Z', 'r3')}`, 'rangoli');
  }

  window.TycoonArt = { STAR, NAMES, BOTS, PIECES, PLACES, ICONS, svg, place, piece, face, rangoli };
})();
