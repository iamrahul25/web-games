// Small pieces of page: icons, fleet strips, weapon patterns, sheets.
import { orient, WEAPONS } from './boards.js';

export const $ = id => document.getElementById(id);
export const icons = {
  help: '<path d="M9 9a3 3 0 1 1 4.200 2.700C12.300 12.200 12 12.800 12 14"/><path d="M12 17.500v.01"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',
  back: '<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>', menu: '<path d="M8.500 6v12M15.500 6v12"/>',
};
export const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;

export function shipIcon(def, unit = 8, hurt = 0, cls = '') {
  const pts = orient(def.shape), w = Math.max(...pts.map(p => p[0])) + 1, h = Math.max(...pts.map(p => p[1])) + 1;
  return `<svg class="${cls}${def.decoy ? ' duck' : ''}" width="${w * unit}" height="${h * unit}" viewBox="0 0 ${w * 10} ${h * 10}" role="img" aria-label="${def.name}"><title>${def.name}</title>${pts.map(([x, y], i) => `<rect x="${x * 10 + .7}" y="${y * 10 + .7}" width="8.600" height="8.600" rx="2"${i < hurt ? ' class="hurt"' : ''}/>`).join('')}</svg>`;
}
// The icon of a weapon is the pattern it makes: solid squares are hit, hollow ones only looked at.
export function pattern(id) {
  const W = WEAPONS[id], scan = W.kind === 'scan', out = [];
  const inside = (x, y) => W.area === 'one' ? x === 2 && y === 2 : W.area === 'plus' ? Math.abs(x - 2) + Math.abs(y - 2) < 2 : W.area === 'three' ? Math.max(Math.abs(x - 2), Math.abs(y - 2)) < 2 : W.area === 'line' ? y === 2 : id === 'barrage' ? [1, 5, 8, 12, 19, 21].includes(y * 5 + x) : id === 'seeker' ? x === 3 && y === 1 : true;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const on = inside(x, y) && !(id === 'torpedo' && x === 4), X = x * 4.8 + .4, Y = y * 4.8 + .4;
    out.push(on ? scan ? `<rect class="r" x="${X + .5}" y="${Y + .5}" width="3" height="3" rx=".8"/>` : `<rect class="${id === 'torpedo' && x < 3 ? 't' : 'x'}" x="${X}" y="${Y}" width="4" height="4" rx="1"${id === 'torpedo' && x < 3 ? ` opacity="${.3 + x * .2}"` : ''}/>` : `<rect class="o" x="${X}" y="${Y}" width="4" height="4" rx="1"/>`);
  }
  if (id === 'seeker') out.push('<path d="M12 12 17 7.500" stroke="currentColor" stroke-width="1.600" stroke-dasharray="1.500 1.500"/>');
  if (W.count) out.push('<circle cx="19.500" cy="5" r="4.500" fill="currentColor"/><path d="M18 5h3M19.500 3.500v3" stroke="var(--panel)" stroke-width="1.300"/>');
  return `<svg class="pat" viewBox="0 0 24 24" aria-hidden="true">${out.join('')}</svg>`;
}

export function sheet(html, { solid = false, low = false } = {}) {
  const v = $('veil'); v.className = solid ? 'solid' : low ? 'low' : ''; v.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; v.hidden = false;
  v.querySelector('button.go')?.focus({ preventScroll: true });
}
export const closeSheet = () => { $('veil').hidden = true; $('veil').innerHTML = ''; };

let sayT;
export function say(text, cls = '', ms = 1300, el) {
  const s = $('say'); clearTimeout(sayT);
  if (el) { const r = el.getBoundingClientRect(); s.style.left = r.left + r.width / 2 + 'px'; s.style.top = Math.max(44, r.top + 2) + 'px'; }
  s.textContent = text; s.className = 'on ' + cls; sayT = setTimeout(() => { s.className = cls; }, ms);
}
