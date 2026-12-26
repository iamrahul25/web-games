export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
const P = {
  menu: 'M4 7h16M4 12h16M4 17h16', undo: 'M9 5 4 10l5 5M4 10h9a6 6 0 0 1 0 12h-2', restart: 'M19 12a7 7 0 1 1-2.2-5.1M19 3v5h-5',
  hint: 'M12 3 19 12 12 21 5 12zM12 8.5v4M12 15.2v.4', play: 'M7 4.5 19 12 7 19.5z', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6 6 18',
  map: 'M12 3 21 8.5 12 14 3 8.5zM3 13l9 5.5L21 13', bottle: 'M10 3h4M10.5 3v5L8 11v10h8V11l-2.5-3V3', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', check: 'M4 12.5 9.5 18 20 6', walk: 'M5 19h5v-5h5V9h5V4', lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
};
export const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
// a diamond button with a line drawing in it
export const gem = (n, label, onclick, cls = '') => h('button', { class: 'gem ' + cls, 'aria-label': label, title: label, onclick }, h('i'), h('span', { html: icon(n) }));
