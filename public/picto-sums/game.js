/* Picto Sums: work out what each picture is worth, then solve the last line. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.PICTO_LEVELS, TOTAL = LEVELS.length;
  const KEY = 'picto-sums-v1';

  let prog = { unlocked: 1, stars: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null;
  function A() { if (!soundOn) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const sfx = {
    key: (d) => tone(520 + d * 40, 0.08, 'triangle', 0.06),
    del: () => tone(300, 0.08, 'triangle', 0.05, 0, 200),
    bad: () => { tone(220, 0.16, 'square', 0.04, 0, 150); tone(160, 0.22, 'square', 0.035, 0.1, 110); },
    win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, i * 0.07)),
    hint: () => [880, 1175, 1568].forEach((f, i) => tone(f, 0.22, 'sine', 0.06, i * 0.07)),
    pop: (i) => tone(700 + i * 90, 0.07, 'sine', 0.04),
    tap: () => tone(660, 0.05, 'sine', 0.05),
  };

  // ---------- icon art (100×100) ----------
  const O = 'stroke="#2d2142" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
  const HL = (x, y, rx, ry, r = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(${r} ${x} ${y})"/>`;
  const face = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-8" cy="0" r="3.4" fill="#2d2142"/><circle cx="8" cy="0" r="3.4" fill="#2d2142"/><circle cx="-7" cy="-1.2" r="1.1" fill="#fff"/><circle cx="9" cy="-1.2" r="1.1" fill="#fff"/><path d="M-4 5q4 4 8 0" fill="none" stroke="#2d2142" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="-14" cy="5" rx="3.4" ry="2" fill="#ff7a9a" opacity=".6"/><ellipse cx="14" cy="5" rx="3.4" ry="2" fill="#ff7a9a" opacity=".6"/></g>`;
  const ART = {
    apple: `<path d="M50 32C34 20 12 28 14 54c2 26 20 40 36 34 16 6 34-8 36-34 2-26-20-34-36-22z" fill="#ff4d5e" ${O}/><path d="M50 32c0-10 2-16 8-22" fill="none" ${O} stroke="#7a4a22"/><path d="M54 24c6-12 18-14 26-8-6 10-16 12-26 8z" fill="#5bd06a" ${O}/>${HL(30, 48, 6, 11)}`,
    banana: `<path d="M24 20c-6 34 10 62 60 62l4-10c-34 0-52-20-50-52z" fill="#ffd93b" ${O}/><path d="M32 30c0 24 14 40 44 44" fill="none" stroke="#e0a91a" stroke-width="3" stroke-linecap="round"/><path d="M24 20l2-10 12 2-2 8z" fill="#8bc34a" ${O}/><circle cx="87" cy="77" r="3" fill="#2d2142"/>`,
    strawberry: `<path d="M50 92C22 74 12 44 26 34c10-6 18-2 24 0 6-2 14-6 24 0 14 10 4 40-24 58z" fill="#ff3b5c" ${O}/>${[[36, 48], [50, 46], [64, 48], [42, 62], [58, 62], [50, 76], [32, 60], [68, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.8" fill="#ffe38a"/>`).join('')}<path d="M28 32l10-10 6 8 6-14 6 14 6-8 10 10c-12 8-32 8-44 0z" fill="#4cc35a" ${O}/>${HL(34, 46, 4, 8)}`,
    orange: `<circle cx="50" cy="56" r="34" fill="#ff9f1c" ${O}/><g fill="#ffbe55">${[0, 1, 2, 3, 4].map((k) => `<circle cx="${50 + Math.cos(k * 1.3) * 20}" cy="${56 + Math.sin(k * 1.3) * 20}" r="2"/>`).join('')}</g><path d="M50 22c-2-6 0-10 4-12" fill="none" ${O} stroke="#7a4a22"/><path d="M52 18c8-10 22-8 26 0-8 8-18 8-26 0z" fill="#5bd06a" ${O}/>${HL(36, 42, 6, 10)}`,
    donut: `<path fill-rule="evenodd" d="M50 14a38 38 0 1 0 .01 0zM50 42a10 10 0 1 0 .01 0z" fill="#e6a255" ${O}/><path fill-rule="evenodd" d="M50 20c14 0 26 6 30 18 4 10-2 12 0 20-2 10-14 18-30 18-14 0-26-6-30-16-4-8 2-14 0-22 2-12 16-18 30-18zM50 40a12 12 0 1 0 .01 0z" fill="#ff7eb6" stroke="#2d2142" stroke-width="2.5"/>${[[30, 34, '#fff', 20], [64, 30, '#ffe066', -30], [72, 54, '#7bd3ff', 40], [32, 62, '#a0f0a0', -10], [54, 70, '#fff', 60], [40, 26, '#7bd3ff', 70]].map(([x, y, c, r]) => `<rect x="${x - 4}" y="${y - 1.6}" width="8" height="3.2" rx="1.6" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}`,
    cupcake: `<path d="M24 56h52l-8 36H32z" fill="#4fc3f7" ${O}/><path d="M38 58l2 32M50 58v32M62 58l-2 32" stroke="#2a8fc4" stroke-width="3"/><path d="M20 58c-10-8 2-22 12-18-2-16 18-22 24-10 10-8 28 2 20 14 14 4 10 16 0 14z" fill="#ffb3d1" ${O}/><path d="M34 48c8 4 20 4 30-2" fill="none" stroke="#ff8fbd" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="22" r="7" fill="#ff3b5c" ${O}/><path d="M57 15q2-8 8-10" fill="none" stroke="#2d2142" stroke-width="2.5" stroke-linecap="round"/>`,
    icecream: `<path d="M30 52h40L50 96z" fill="#f2b056" ${O}/><path d="M38 60l18 18M48 56l12 12M36 56l22 22M62 58 44 80" stroke="#c9822b" stroke-width="2.4"/><path d="M26 54c-8-20 8-38 24-38s32 18 24 38c-4 4-8-2-12 2s-6 8-12 4-10 0-14-2-8 0-10-4z" fill="#8ff0c8" ${O}/>${HL(38, 32, 5, 9)}<circle cx="60" cy="26" r="2" fill="#ff5c8a"/><circle cx="48" cy="40" r="2" fill="#7b4dff"/>`,
    lollipop: `<path d="M50 62v32" stroke="#2d2142" stroke-width="9" stroke-linecap="round"/><path d="M50 62v32" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="38" r="28" fill="#c77dff" ${O}/><path d="M50 38c0-4 6-4 6 0 0 8-12 8-12 0 0-12 18-12 18 0 0 16-24 16-24 0 0-18 30-18 30 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    cat: `<path d="M18 44l2-30 20 16q10-3 20 0l20-16 2 30c6 26-12 42-32 42S12 70 18 44z" fill="#ffb35c" ${O}/><path d="M26 22l2 12 8-6zM74 22l-2 12-8-6z" fill="#ff8fa8"/><path d="M36 30l-2-8M50 28v-8M64 30l2-8" stroke="#e08a2c" stroke-width="3.5" stroke-linecap="round"/>${face(50, 56, 1.1)}<path d="M47 58l3 3 3-3z" fill="#ff5c8a"/><path d="M14 58h12M14 64l12-2M86 58H74M86 64l-12-2" stroke="#2d2142" stroke-width="2" stroke-linecap="round"/>`,
    frog: `<circle cx="30" cy="34" r="13" fill="#6fdc6f" ${O}/><circle cx="70" cy="34" r="13" fill="#6fdc6f" ${O}/><path d="M12 64c0-24 14-30 38-30s38 6 38 30-16 26-38 26-38-2-38-26z" fill="#6fdc6f" ${O}/><circle cx="30" cy="34" r="7" fill="#fff"/><circle cx="70" cy="34" r="7" fill="#fff"/><circle cx="31" cy="35" r="4" fill="#2d2142"/><circle cx="69" cy="35" r="4" fill="#2d2142"/><path d="M30 64q20 16 40 0" fill="none" ${O}/><ellipse cx="22" cy="62" rx="5" ry="3" fill="#ff7a9a" opacity=".6"/><ellipse cx="78" cy="62" rx="5" ry="3" fill="#ff7a9a" opacity=".6"/><circle cx="44" cy="52" r="1.6" fill="#2d2142"/><circle cx="56" cy="52" r="1.6" fill="#2d2142"/>`,
    chick: `<path d="M46 20c-2-8 6-12 8-4 2-6 10-4 6 4" fill="#ffd93b" ${O}/><circle cx="50" cy="56" r="34" fill="#ffd93b" ${O}/><path d="M16 60c-6 0-10 8-4 12 6 2 10-2 10-6M84 60c6 0 10 8 4 12-6 2-10-2-10-6" fill="#ffc21a" ${O}/><circle cx="38" cy="50" r="4" fill="#2d2142"/><circle cx="62" cy="50" r="4" fill="#2d2142"/><circle cx="39" cy="48.6" r="1.3" fill="#fff"/><circle cx="63" cy="48.6" r="1.3" fill="#fff"/><path d="M42 58h16l-8 9z" fill="#ff8a1e" ${O}/><ellipse cx="30" cy="62" rx="5" ry="3" fill="#ff7a9a" opacity=".6"/><ellipse cx="70" cy="62" rx="5" ry="3" fill="#ff7a9a" opacity=".6"/>${HL(34, 34, 5, 8)}`,
    panda: `<circle cx="24" cy="26" r="12" fill="#2d2142"/><circle cx="76" cy="26" r="12" fill="#2d2142"/><circle cx="50" cy="56" r="35" fill="#fff" ${O}/><ellipse cx="35" cy="52" rx="9" ry="12" fill="#2d2142" transform="rotate(30 35 52)"/><ellipse cx="65" cy="52" rx="9" ry="12" fill="#2d2142" transform="rotate(-30 65 52)"/><circle cx="36" cy="50" r="3.4" fill="#fff"/><circle cx="64" cy="50" r="3.4" fill="#fff"/><ellipse cx="50" cy="64" rx="5" ry="3.5" fill="#2d2142"/><path d="M44 72q6 5 12 0" fill="none" stroke="#2d2142" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="26" cy="68" rx="5" ry="3" fill="#ff7a9a" opacity=".55"/><ellipse cx="74" cy="68" rx="5" ry="3" fill="#ff7a9a" opacity=".55"/>`,
    gift: `<rect x="18" y="46" width="64" height="44" rx="4" fill="#ff5c8a" ${O}/><rect x="13" y="34" width="74" height="16" rx="4" fill="#ff86a8" ${O}/><rect x="44" y="34" width="12" height="56" fill="#ffd23f" ${O}/><path d="M50 34c-10-14-26-14-24-4 2 6 14 6 24 4zM50 34c10-14 26-14 24-4-2 6-14 6-24 4z" fill="#ffd23f" ${O}/>${HL(28, 60, 3, 8, 0)}`,
    balloon: `<path d="M50 72q-6 10 2 16t-2 10" fill="none" stroke="#2d2142" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="50" cy="40" rx="28" ry="32" fill="#4d9dff" ${O}/><path d="M45 72h10l-5-6z" fill="#4d9dff" ${O}/>${HL(38, 28, 6, 11)}`,
    crown: `<path d="M14 78l-4-46 22 18 18-30 18 30 22-18-4 46z" fill="#ffc93c" ${O}/><rect x="14" y="70" width="72" height="14" rx="3" fill="#ffb020" ${O}/><circle cx="10" cy="30" r="5" fill="#ff5c8a" ${O}/><circle cx="50" cy="18" r="5" fill="#4d9dff" ${O}/><circle cx="90" cy="30" r="5" fill="#ff5c8a" ${O}/><path d="M50 56l6 8-6 8-6-8z" fill="#7b4dff" ${O}/>${HL(30, 56, 3, 7, 10)}`,
    star: `<path d="M50 8l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#ff9f1c" ${O}/>${face(50, 52, 1)}${HL(40, 30, 3, 7, 30)}`,
    mushroom: `<path d="M36 54h28c2 14 2 26-4 34H40c-6-8-6-20-4-34z" fill="#fff3dd" ${O}/><path d="M10 56C10 28 28 14 50 14s40 14 40 42c-26 6-54 6-80 0z" fill="#ff4d5e" ${O}/><circle cx="32" cy="36" r="6" fill="#fff"/><circle cx="56" cy="26" r="5" fill="#fff"/><circle cx="70" cy="44" r="6" fill="#fff"/><circle cx="48" cy="46" r="3.5" fill="#fff"/><circle cx="44" cy="70" r="2.4" fill="#2d2142"/><circle cx="56" cy="70" r="2.4" fill="#2d2142"/>`,
    cactus: `<path d="M24 74h52l-6 20H30z" fill="#e47a4a" ${O}/><path d="M38 74V26c0-14 24-14 24 0v48z" fill="#4cc35a" ${O}/><path d="M38 52H28c-8 0-10-6-10-14v-6c0-6 8-6 8 0v8h12M62 44h10V30c0-6 8-6 8 0v8c0 10-4 14-12 14h-6" fill="#4cc35a" ${O}/><path d="M46 30v4M54 40v4M46 54v4M54 62v4" stroke="#2b8a3a" stroke-width="2.6" stroke-linecap="round"/><circle cx="50" cy="12" r="5" fill="#ff7eb6" ${O}/>`,
    flower: `<path d="M50 56v38" stroke="#2b8a3a" stroke-width="5" stroke-linecap="round"/><path d="M50 82c-4-12-20-14-24-8 8 8 18 10 24 8z" fill="#5bd06a" ${O}/>${[0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${50 + Math.cos(a) * 19}" cy="${38 + Math.sin(a) * 19}" r="14" fill="#ff7eb6" ${O}/>`; }).join('')}<circle cx="50" cy="38" r="13" fill="#ffd23f" ${O}/>${face(50, 38, 0.6)}`,
    tree: `<rect x="43" y="64" width="14" height="28" rx="3" fill="#a0612f" ${O}/><path d="M50 8l26 30H62l20 24H18l20-24H24z" fill="#3fbf6a" ${O}/><circle cx="40" cy="44" r="3" fill="#ff5c8a"/><circle cx="60" cy="52" r="3" fill="#ffd23f"/><circle cx="52" cy="28" r="3" fill="#4d9dff"/>`,
  };
  const NAMES = { apple: 'apple', banana: 'banana', strawberry: 'strawberry', orange: 'orange', donut: 'donut', cupcake: 'cupcake', icecream: 'ice cream', lollipop: 'lollipop', cat: 'cat', frog: 'frog', chick: 'chick', panda: 'panda', gift: 'gift', balloon: 'balloon', crown: 'crown', star: 'star', mushroom: 'mushroom', cactus: 'cactus', flower: 'flower', tree: 'tree' };
  // shared sprite so each picture is defined once
  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sprite.setAttribute('style', 'position:absolute;width:0;height:0');
  sprite.innerHTML = Object.entries(ART).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 100 100" overflow="visible">${v}</symbol>`).join('');
  document.body.prepend(sprite);
  const LAYOUT = {
    1: [[0, 0, 100]],
    2: [[-8, 2, 74], [34, 24, 74]],
    3: [[17, -8, 66], [-10, 38, 66], [44, 38, 66]],
    4: [[-4, -4, 56], [48, -4, 56], [-4, 48, 56], [48, 48, 56]],
  };
  const pic = (name, count = 1) => `<svg viewBox="0 0 100 100">${LAYOUT[count].map(([x, y, s]) => `<use href="#i-${name}" x="${x}" y="${y}" width="${s}" height="${s}"/>`).join('')}</svg>`;

  // ---------- state ----------
  let L = null, levelId = 1, input = '', mistakes = 0, hints = 0, solved = false, wrongTips = {};
  const DIFF = (id) => (id <= 20 ? 'Easy' : id <= 40 ? 'Medium' : id <= 60 ? 'Hard' : id <= 80 ? 'Expert' : 'Genius');

  function fit() {
    if (!L) return;
    const root = document.documentElement.style;
    const b = $('rows').getBoundingClientRect();
    const rows = L.rows.length + 1;
    const byH = (b.height - 12) / (rows * 1.3);
    let s = Math.min(byH, 92);
    root.setProperty('--s', s + 'px');
    // measure the widest line and shrink to fit
    for (let pass = 0; pass < 2; pass++) {
      let w = 0;
      for (const eq of $('rows').children) { const f = eq.firstElementChild.getBoundingClientRect(), l = eq.lastElementChild.getBoundingClientRect(); w = Math.max(w, l.right - f.left); }
      const avail = b.width - 20;
      if (w > avail) { s = Math.max(26, s * (avail / w) * 0.98); root.setProperty('--s', s + 'px'); }
    }
  }
  window.addEventListener('resize', fit);
  GS.onResize(fit);

  const OPC = { '+': '', '−': 'm', '×': 'x' };
  function rowHTML(terms, ops, res, isQ, delay) {
    let h = `<div class="eq${isQ ? ' q' : ''}" style="animation-delay:${delay}s">`;
    terms.forEach(([t, k], i) => {
      if (i) h += `<span class="op ${OPC[ops[i - 1]]}">${ops[i - 1]}</span>`;
      h += `<span class="ic" data-t="${t}" style="animation-delay:${-(Math.random() * 3).toFixed(2)}s" role="img" aria-label="${k} ${NAMES[L.icons[t]]}${k > 1 ? 's' : ''}">${pic(L.icons[t], k)}</span>`;
    });
    h += '<span class="op">=</span>';
    h += isQ ? `<span class="slot" id="slot"><span class="ph">?</span></span>` : `<span class="res">${res}</span>`;
    return h + '</div>';
  }

  function load(id) {
    levelId = id; L = LEVELS[id - 1];
    GS.level(id);
    input = ''; mistakes = 0; hints = 0; solved = false; wrongTips = {};
    document.body.dataset.theme = L.th;
    $('endSheet').hidden = true;
    GS.head({ eyebrow: `Level ${id} of ${TOTAL}`, title: `Level ${id}` });
    const d = DIFF(id); $('diff').textContent = d; $('diff').dataset.d = d;
    $('rows').innerHTML = L.rows.map((r, i) => rowHTML(r.t, r.o, r.r, false, i * 0.09)).join('') + rowHTML(L.q.t, L.q.o, null, true, L.rows.length * 0.09 + 0.05);
    $('known').innerHTML = '';
    $('bHint').disabled = false;
    prog.last = id; save();
    setBg(); updateSlot(); showTip(); fit();
    $('rows').querySelectorAll('.ic').forEach((el, i) => setTimeout(() => sfx.pop(i % 6), 80 + i * 35));
  }

  function setBg() {
    const bg = $('bg'); bg.innerHTML = '';
    const th = [['apple', 'banana', 'strawberry', 'orange'], ['donut', 'cupcake', 'icecream', 'lollipop'], ['cat', 'frog', 'chick', 'panda'], ['gift', 'balloon', 'crown', 'star'], ['mushroom', 'cactus', 'flower', 'tree']][L.th];
    for (let k = 0; k < 14; k++) {
      const s = 40 + Math.random() * 60;
      const el = document.createElement('div');
      el.innerHTML = pic(th[k % 4]);
      const svg = el.firstChild;
      Object.assign(svg.style, { left: `${Math.random() * 100}%`, width: s + 'px', height: s + 'px', top: '0', animationDuration: `${18 + Math.random() * 20}s`, animationDelay: `${-Math.random() * 30}s` });
      bg.appendChild(svg);
    }
  }

  const TIPS = {
    1: ['Picture maths', 'Each picture stands for a number. Use the lines above to work it out, then type the answer to the last line.'],
    7: ['Three pictures', 'Solve one picture at a time. Start with the line that has only one kind.'],
    11: ['Times comes first', 'Remember: do × before + and −.'],
    21: ['Count carefully!', 'A picture showing two of something is worth twice as much as one. Check how many are in every picture.'],
    41: ['Lines are shuffled', 'Find the line with only one kind of picture first.'],
    61: ['Expert mode', 'Now the lines use − and × too. Take it one picture at a time.'],
    81: ['Genius mode', 'Every trick at once. The number of items can change from line to line!'],
  };
  let tipTimer = 0;
  function hideTip() { if ($('tip').hidden) return; $('tip').hidden = true; fit(); }
  function showTip() {
    clearTimeout(tipTimer);
    const t = TIPS[levelId];
    // the tutorial goes in the header's tip line, so the equations keep their full size
    hideTip();
    if (t) GS.note(t[0], t[1]); else GS.note();
  }
  let toastTimer = 0;
  function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2200); }

  function updateSlot(cls) {
    const s = $('slot'); if (!s) return;
    s.className = 'slot' + (cls ? ' ' + cls : '');
    s.innerHTML = input ? [...input].map((d, i) => `<span class="d"${i < input.length - 1 ? ' style="animation:none"' : ''}>${d}</span>`).join('') : '<span class="ph">?</span>';
    $('bGo').disabled = !input || solved;
  }

  // ---------- keypad ----------
  $('board').addEventListener('pointerdown', () => { hideTip(); });
  const pad = $('pad');
  pad.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button class="key" type="button" data-d="${d}">${d}</button>`).join('') +
    '<button class="key del" type="button" id="bDel" aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M12 9l6 6M18 9l-6 6"/></svg></button>' +
    '<button class="key go" type="button" id="bGo"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>Check</button>';
  function press(d) {
    if (solved) return;
    hideTip();
    if (input.length >= 3) return;
    if (input === '0') input = '';
    input += d; sfx.key(+d); updateSlot();
  }
  function del() { if (solved || !input) return; input = input.slice(0, -1); sfx.del(); updateSlot(); }
  pad.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    A();
    if (b.dataset.d) press(b.dataset.d); else if (b.id === 'bDel') del(); else if (b.id === 'bGo') check();
  });
  window.addEventListener('keydown', (e) => {
    if (!$('levelSheet').hidden || !$('endSheet').hidden) { if (e.key === 'Enter' && !$('endSheet').hidden) $('bNext').click(); return; }
    let el = null;
    if (/^[0-9]$/.test(e.key)) { press(e.key); el = pad.querySelector(`[data-d="${e.key}"]`); }
    else if (e.key === 'Backspace') { del(); el = $('bDel'); }
    else if (e.key === 'Enter') { check(); el = $('bGo'); }
    if (el) { el.classList.add('press'); setTimeout(() => el.classList.remove('press'), 110); }
  });

  function check() {
    if (solved || !input) return;
    const v = +input;
    if (v === L.a) return win();
    mistakes++; sfx.bad();
    updateSlot('bad');
    if (navigator.vibrate) navigator.vibrate(60);
    let msg = 'Not quite. Try again!';
    if (L.ltr !== null && v === L.ltr) msg = 'So close! Do × before + and −.';
    else if (L.naive !== null && v === L.naive) msg = 'Look again: count how many are in each picture!';
    else if (mistakes >= 3 && hints < L.icons.length) msg = 'Stuck? Tap Hint to reveal a picture.';
    toast(msg);
    setTimeout(() => { if (!solved) { input = ''; updateSlot(); } }, 650);
  }

  function hint() {
    if (solved || hints >= L.icons.length) return;
    // reveal pictures in the order they can be solved
    GS.hint(); const t = hints++;
    sfx.hint();
    const chip = document.createElement('span');
    chip.innerHTML = `${pic(L.icons[t])}= ${L.u[t]}`;
    $('known').appendChild(chip);
    $('rows').querySelectorAll(`.ic[data-t="${t}"]`).forEach((el, i) => { const b = document.createElement('span'); b.className = 'badge'; b.style.animationDelay = `${i * 0.05}s`; const k = +el.getAttribute('aria-label').split(' ')[0]; b.textContent = k * L.u[t]; el.appendChild(b); });
    if (hints >= L.icons.length) $('bHint').disabled = true;
    toast(`Each ${NAMES[L.icons[t]]} is worth ${L.u[t]}.`);
  }
  $('bHint').onclick = () => { A(); hint(); };

  function win() {
    solved = true;
    updateSlot('good');
    sfx.win();
    const q = $('rows').querySelector('.eq.q'); q.classList.add('win');
    q.querySelectorAll('.ic').forEach((el, i) => { el.style.animationDelay = `${i * 0.08}s`; });
    const r = $('slot').getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(confetti, 250);
    const stars = hints === 0 && mistakes <= 1 ? 3 : hints <= 1 && mistakes <= 3 ? 2 : 1;
    prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
    GS.win(stars);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
    save();
    setTimeout(() => showEnd(stars), 1300);
  }

  // ---------- effects ----------
  const fx = $('fx'), fc = fx.getContext('2d');
  let parts = [], fxOn = false;
  function sizeFx() { const d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; fc.setTransform(d, 0, 0, d, 0, 0); }
  sizeFx(); window.addEventListener('resize', sizeFx);
  const COLS = ['#ff5c8a', '#ffd23f', '#4d9dff', '#5bd06a', '#c77dff', '#ff9f1c'];
  function burst(x, y) {
    for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, v = 160 + Math.random() * 160; parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7, t: 0, r: 3 + Math.random() * 3, col: COLS[k % 6] }); }
    parts.push({ k: 'ring', x, y, life: 0.6, t: 0 });
    run();
  }
  function confetti() {
    for (let k = 0; k < 140; k++) parts.push({ k: 'conf', x: innerWidth * (0.1 + Math.random() * 0.8), y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 160, life: 3.2, t: 0, r: 6 + Math.random() * 6, col: COLS[k % 6], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, sh: k % 3 });
    run();
  }
  function run() { if (fxOn) return; fxOn = true; let last = performance.now(); const step = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; tick(dt); if (parts.length) requestAnimationFrame(step); else { fxOn = false; fc.clearRect(0, 0, innerWidth, innerHeight); } }; requestAnimationFrame(step); }
  function tick(dt) {
    fc.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => (p.t += dt) < p.life);
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      fc.save(); fc.globalAlpha = Math.min(1, a * 2);
      if (p.k === 'spark') { p.vx *= 0.92; p.vy = p.vy * 0.92 + 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; fc.fillStyle = p.col; fc.beginPath(); fc.arc(p.x, p.y, p.r * a + 1, 0, 7); fc.fill(); }
      else if (p.k === 'ring') { fc.strokeStyle = '#2fb36a'; fc.lineWidth = 5 * a; fc.beginPath(); fc.arc(p.x, p.y, 20 + (1 - a) * 90, 0, 7); fc.stroke(); }
      else { p.vy += 60 * dt; p.x += (p.vx + Math.sin(p.t * 3 + p.rot) * 40) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; fc.translate(p.x, p.y); fc.rotate(p.rot); fc.fillStyle = p.col;
        if (p.sh === 0) fc.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else if (p.sh === 1) { fc.beginPath(); fc.arc(0, 0, p.r / 3, 0, 7); fc.fill(); } else { fc.scale(Math.cos(p.t * 8), 1); fc.fillRect(-p.r / 2, -p.r / 2, p.r, p.r); } }
      fc.restore();
    }
  }

  // ---------- end + levels ----------
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffc93c' : '#e8dfcc'}" stroke="${on ? '#e09400' : '#d4c7ab'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const WINS = ['Brilliant!', 'Genius!', 'Nailed it!', 'Big brain!', 'Spot on!', 'Superb!'];
  function showEnd(stars) {
    $('endKicker').textContent = `Level ${levelId} · ${DIFF(levelId)}`;
    $('endTitle').textContent = levelId === TOTAL ? 'You solved them all!' : WINS[levelId % WINS.length];
    $('endStars').innerHTML = [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.18}s" `)).join('');
    $('endValues').innerHTML = L.icons.map((n, i) => `<span style="animation-delay:${0.5 + i * 0.1}s">${pic(n)}= ${L.u[i]}</span>`).join('');
    $('endNote').textContent = stars === 3 ? `The answer was ${L.a}.` : hints ? `The answer was ${L.a}. Solve it without hints for 3 stars.` : `The answer was ${L.a}. Get it in one or two tries for 3 stars.`;
    $('bNext').textContent = levelId === TOTAL ? 'All levels' : 'Next level';
    $('endSheet').hidden = false;
  }
  $('bNext').onclick = () => { sfx.tap(); $('endSheet').hidden = true; if (levelId < TOTAL) load(levelId + 1); else openLevels(); };
  $('bAgain').onclick = () => { sfx.tap(); load(levelId); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); };
  syncSound();
  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    const box = $('levelGroups'); box.innerHTML = '';
    let got = 0;
    const blurb = { Easy: 'Simple sums', Medium: '× first, count carefully', Hard: 'Four pictures, shuffled lines', Expert: '− and × everywhere', Genius: 'Every trick at once' };
    for (let g = 0; g < 5; g++) {
      const name = DIFF(g * 20 + 1);
      const sec = document.createElement('div'); sec.className = 'grp';
      sec.innerHTML = `<h3><span class="pill" data-d="${name}">${name}</span><small>${blurb[name]}</small></h3><div class="grid"></div>`;
      const grid = sec.lastChild;
      for (let id = g * 20 + 1; id <= g * 20 + 20; id++) {
        const st = prog.stars[id] || 0; got += st;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'cell' + (id === levelId ? ' cur' : '');
        b.disabled = id > prog.unlocked && !unlockAll();
        b.innerHTML = `<b>${id}</b><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
        b.setAttribute('aria-label', `Level ${id}${b.disabled ? ', locked' : `, ${st} stars`}`);
        b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; load(id); };
        grid.appendChild(b);
      }
      box.appendChild(sec);
    }
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
    const cur = box.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
  }

  window.__picto = { answer: () => L.a, level: () => levelId, solved: () => solved };
  load(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
}
