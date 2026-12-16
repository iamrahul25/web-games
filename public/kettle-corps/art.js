/* Kettle Corps: every picture in the game, drawn in code. Sprites are small character grids; nothing is loaded. */
(function () {
  const PAL = {
    o: '#14202b', k: '#1d2c38', g: '#5d6f7d', G: '#a9bcc2', b: '#c98a34', B: '#f3c766', w: '#8a5238', W: '#bd7b4d',
    r: '#d94f3d', R: '#ff8a5c', c: '#f6e7c8', C: '#d8c19a', t: '#8fd6b4', T: '#4c9c8a', p: '#b58ad6', e: '#fff6dc',
  };
  // main, shade, light
  const COATS = {
    coral: ['#e8644a', '#a83c3d', '#ff9a72'], mint: ['#6cc4a0', '#3a8578', '#b4f0cf'], brass: ['#e2a93f', '#a36a2b', '#ffdb7d'],
    sky: ['#5fa8d8', '#37689f', '#a6dcf5'], cream: ['#e9d8b4', '#b09a7d', '#fff6dc'], plum: ['#a673c2', '#69458c', '#d8aeea'],
    mug: ['#9fb6bd', '#64808c', '#d5e4e4'], pot: ['#5c9ec4', '#386691', '#a0d4ea'], moka: ['#d18a3c', '#8c5029', '#f5c071'],
    samovar: ['#b5384a', '#742541', '#ea6e68'], teapot: ['#9a6cc4', '#5c4290', '#cfa6ee'], sack: ['#d9c08f', '#a08459', '#f2e2b8'],
  };
  const BODY = {
    kettle: [
      '......obo.......',
      '.....obBbo......',
      '...ooolmmooo....',
      '..ollmmmmmmso.oo',
      '.ollmmmmmmmssoms',
      'oolmkkkkkkkkommo',
      'o.omkkekkkekkso.',
      'o.omkkekkkekkso.',
      'oommkkkkkkkksso.',
      '.olmmmmmmmmmsso.',
      '.ommmmmmmmmssso.',
      '..omsssssssso...',
      '...oooooooooo...'],
    mug: [
      '................',
      '...oooooooooo...',
      '..ollllllllllo..',
      '..obwwwwwwwwbo..',
      'oolmmmmmmmmmso..',
      'omommkkkkkkkso..',
      'o.ommkekkkeko...',
      'o.ommkkkkkkkso..',
      'omomccccccccso..',
      'oolmmmmmmmmsso..',
      '..ommmmmmmmsso..',
      '..oosssssssoo...',
      '....ooooooo.....'],
    pot: [
      '.......oo.......',
      '......obbo......',
      '..oooolllloooo..',
      '.ollllllllllmso.',
      '.oooooooooooooo.',
      'oolmmmmmmmmmsso.',
      'oomkkkkkkkkkksoo',
      '..okkeekkkeekso.',
      '..omkkkkkkkksso.',
      '..olmmmmmmmmsso.',
      '..ommmmmmmmssso.',
      '..oossssssssoo..',
      '....oooooooo....'],
    moka: [
      '......obo.......',
      '....ooobooo.....',
      '...ollmmmsso.oo.',
      'oo.olmmmmmssoso.',
      'okoolkkkkkkkso..',
      'ok.okrkkkkrkso..',
      'ok..olmmmmsso...',
      'oko.obBBBBbo....',
      '.oo.oobbbboo....',
      '...olmmmmmsso...',
      '..olmmmmmmmsso..',
      '..ommmmmmmssso..',
      '..oooooooooooo..'],
    samovar: [
      '...o..obo..o....',
      '..obooBBBoobo...',
      '...obbbbbbbo....',
      '...ollmmmsso....',
      'oboolmmmmmssobo.',
      'obolkkkkkkkksbo.',
      'obolkBBkkkBBsbo.',
      '.oolkkkkkkkkso..',
      '..olmmmmmmmsso..',
      '..ommmmbbmmssoo.',
      '...ommmbbmssobo.',
      '...obbbbbbbbo...',
      '..oooooooooooo..'],
    teapot: [
      '.......oo.......',
      '......otto......',
      '.....oooooo.....',
      '.oo.ollmmmso..oo',
      'ossollmmmmmsooms',
      'os.olkkkkkkkkmso',
      'os.okktkkkktkso.',
      'os.okkktkktkkso.',
      'ossolkkkkkkksso.',
      '.oolmmmmmmmmsso.',
      '..olmmmmmmmssso.',
      '...oosssssssoo..',
      '.....ooooooo....'],
    sack: [
      '.....o....o.....',
      '.....ooooooo....',
      '......obbo......',
      '....oolmmsoo....',
      '...olmmmmmmso...',
      '..olmmrrrrmmso..',
      '..omrrmmmmrrso..',
      '..omrmmrrmmrso..',
      '..omrrmmmmrrso..',
      '..ommmrrrrmsso..',
      '..omsmmmmmssso..',
      '...osssssssso...',
      '....oooooooo....'],
  };
  // px,py is the grip that sits in the hand; mx,my is the muzzle
  const GUN = {
    popper: { px: 3, py: 3, mx: 11, my: 2, d: [
      '.ooooooooo.', 'oGGGGGGggoo', 'obbggggggBo', 'ooowwoooooo', '..owwo.....', '..oooo.....'] },
    stitcher: { px: 5, py: 4, mx: 15, my: 2, d: [
      '...ooooooo.....', '.ooGGGGGGGoooo.', 'oggggrrgggggGGo', 'ogooogoogooooo.', 'oo.owwooggo....', '...owwo.ogo....', '...oooo.ooo....'] },
    ticker: { px: 6, py: 4, mx: 20, my: 2, d: [
      '......ooooooo.......', 'oooooobBBBBBboooooo.', 'owWWWoggggggggGGGGGo', 'owwwwogggogoooooooo.', 'oooooowwoobbo.......', '.....owwo.obBo......', '.....oooo..ooo......'] },
    pepper: { px: 5, py: 4, mx: 18, my: 2, d: [
      '......ooooooooooo.', 'oooooWWWWWWWogGGGo', 'owWWowwwwwwwbkkkko', 'owwwoowwwwwwogGGGo', 'ooooowwooooooooooo', '....owwo..........', '....oooo..........'] },
    needle: { px: 6, py: 5, mx: 28, my: 3, d: [
      '.......oooooooo.............', '.......oTttttTo.............', 'ooooo..oooooooo.............', 'owWWoooGGGGGGGGGGGGGGGGGGGGo', 'owwwwwogggggggggggooooooooo.', 'ooooooowwoooooooo...........', '......owwo..................', '......oooo..................'] },
    cutter: { px: 5, py: 5, mx: 17, my: 3, d: [
      '..........ooooo..', '.........oGGGGGo.', 'oooooooooGGccGGGo', 'orRRRRRoGGcbbcGGo', 'orrrrrroGGcbbcGGo', 'ooowwoooogGccGggo', '..owwo...oggggoo.', '..oooo....oooo...'] },
    beater: { px: 6, py: 5, mx: 24, my: 4, d: [
      '...oooo.................', '..obBBbo.oooooooooooooo.', 'oooobboooGGGGGGGGGGGGGGo', 'obBBBBbbooooooooooooooo.', 'obbbbbbbogggggggggggggGo', 'ooooowwooooooooooooooooo', '....owwooGGGGGGGGGGGGGGo', '....oooo.oooooooooooooo.'] },
    torch: { px: 5, py: 4, mx: 19, my: 2, d: [
      '.oooo.......ooooo..', 'orRRrooooooogGGGoo.', 'orrrrogggggggggokko', 'orrrrooowwooooooo..', '.oooo..owwo........', '.......oooo........'] },
    cooker: { px: 8, py: 6, mx: 23, my: 3, d: [
      '......oooo.............', '.....obBBbo............', 'oooooooooooooooooooooo.', 'oTtttttttttttttttttokko', 'oTTTTTTTTTTTTTTTTTTokko', 'oTTTTTTTTTTTTTTTTTTokko', 'ooooooowwoooooooooooooo', '......owwo.............', '......oooo.............'] },
    lobber: { px: 5, py: 5, mx: 18, my: 3, d: [
      '......oooooo......', '.....occccccoooooo', 'ooooocCCCCCcoGGGGo', 'owWWobbbbbbbbkkkko', 'owwwocCCCCCcoggggo', 'oooowwoooooooooooo', '...owwo...........', '...oooo...........'] },
    arc: { px: 4, py: 4, mx: 19, my: 3, d: [
      '..........oooooooo.', '.oooooooootoooootoo', 'opppppoBBotottototo', 'opkkkpobbototttooto', 'oooowwoooootooootoo', '...owwo...oooooooo.', '...oooo............'] },
    whistler: { px: 5, py: 5, mx: 23, my: 3, d: [
      '.........oo....oo......', '........obBo..obBo.....', 'oooooooooBBooooBBoooooo', 'ocCCCoRRRRRRRRRRRRRRRBo', 'occccorrrrrrrrrrrrrrrbo', 'ooooowwoooooooooooooooo', '....owwo...............', '....oooo...............'] },
  };
  const ITEM = {
    timer: ['...oo...', '..obbo..', '.occcco.', 'occrccco', 'occrrcco', 'occccCCo', '.oCCCCo.', '..oooo..'],
    jam: ['.oooooo.', '.orrrro.', '.oooooo.', 'oRrRrrro', 'orcccrro', 'orcccrro', 'orrrrrro', '.oooooo.'],
    tea: ['...oooco', '..ooo..c', '.oCcCoc.', 'oCcccCo.', 'octTtco.', 'octttco.', 'oCcccCo.', '.ooooo..'],
    health: ['..oooooo..', '.occcccco.', 'occcrrccco', 'occcrrccco', 'ocrrrrrrco', 'ocrrrrrrco', 'occcrrccco', 'oCCCrrCCCo', '.oCCCCCCo.', '..oooooo..'],
    pack: ['..oooo....', '.oo..oo...', 'oooooooooo', 'oTttttttTo', 'oTbbbbbbTo', 'oTTTBBTTTo', 'oTTTTTTTTo', 'oooooooooo'],
    dash: ['.......oo.....', 'cc.cc.oBBo....', '......oBBBo...', 'ccc.cc.oBBBo..', '.......oBBBBo.', 'cc.ccc.oBBBo..', '......obbbo...', 'ccc.c.obbo....', '.......oo.....'],
    star: ['.....o.....', '....oBo....', '....oBo....', 'ooooBeBoooo', 'oBBBeeBBBbo', '.obBBBBBbo.', '..oBBBBBo..', '..oBBbBBo..', '.oBBoooBBo.', '.oboo.oobo.', '..oo...oo..'],
    unstar: ['.....o.....', '....ogo....', '....ogo....', 'oooogggoooo', 'oggggggggko', '.okgggggko.', '..ogggggo..', '..oggkggo..', '.oggoooggo.', '.okoo.ooko.', '..oo...oo..'],
    skillet: ['.............ooooo.', '............oggGggo', 'oooooooooooogkkkkgo', 'owWWWWWoGGGogkkkkgo', 'oooooooooooogkkkkgo', '............oggggoo', '.............ooooo.'],
  };
  const URN = ['....oooo....', '...obBBbo...', '..oooooooo..', '.orRrrrrrro.', '.orRrrrrrro.', 'obBBBBBBBBbo', '.orRccccrro.', '.orRckkcrro.', '.orRccccrro.', 'obbbbbbbbbbo', '.orrrrrrrro.', '.orrrrrrrro.', '..oooooooo..'];

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function grid(rows, pal) {
    const w = Math.max(...rows.map((r) => r.length)), c = mk(w, rows.length), x = c.getContext('2d');
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
    return c;
  }
  function silhouette(src, color) {
    const c = mk(src.width, src.height), x = c.getContext('2d');
    x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  const cache = new Map();
  const memo = (k, f) => { let v = cache.get(k); if (!v) cache.set(k, v = f()); return v; };
  const body = (kind, coat) => memo('b' + kind + coat, () => {
    const [m, s, l] = COATS[coat] || COATS.coral;
    const n = grid(BODY[kind], { ...PAL, m, s, l });
    return { n, hit: silhouette(n, '#fff6dc'), m, s, l };
  });
  const gun = (id) => memo('g' + id, () => ({ n: grid(GUN[id].d, PAL), ...GUN[id] }));
  const item = (id) => memo('i' + id, () => grid(ITEM[id], PAL));
  const urn = () => memo('urn', () => { const n = grid(URN, PAL); return { n, hit: silhouette(n, '#fff6dc') }; });

  // ---------- tiles ----------
  const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const S = 16;
  /** Draw one tile and what is behind it. at(x,y) gives the tile type, wall(x,y) says if there is a back wall. */
  function tile(g, x, y, at, wall) {
    const X = x * S, Y = y * S, t = at(x, y), solid = (a, b) => { const v = at(a, b); return v === 1 || v === 2 || v === 5; };
    const P = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(X + a, Y + b, w, h); };
    g.clearRect(X, Y, S, S);
    const win = wall(x, y);
    if (win) {
      if (win === 2) { // window pane in the back wall
        P('#2b5560', 0, 0, S, S); P('#3b6f74', 2, 2, 5, 12); P('#3b6f74', 9, 2, 5, 12); P('#5d9a92', 3, 3, 2, 6); P('#1a2f3c', 7, 0, 2, S); P('#1a2f3c', 0, 7, S, 1);
      } else {
        P('#1f3846', 0, 0, S, S);
        for (let r = 0; r < 4; r++) { P('#192e3b', 0, r * 4 + 3, S, 1); P('#192e3b', ((r % 2) * 4 + (x % 2) * 8) % S, r * 4, 1, 3); }
        if (hash(x, y) > .72) P('#284656', 5, 4, 5, 3);
        if (hash(x, y, 3) > .86) P('#284656', 1, 12, 4, 3);
      }
    }
    if (!t) return;
    const up = !solid(x, y - 1), dn = !solid(x, y + 1), lf = !solid(x - 1, y), rt = !solid(x + 1, y);
    if (t === 1 || t === 5) {
      const deep = !up && !dn && !lf && !rt && solid(x - 1, y - 1) && solid(x + 1, y - 1);
      const A = t === 5 ? ['#a8664c', '#c98560', '#6b3b3b'] : deep ? ['#4a2f3a', '#553642', '#38232f'] : ['#7c483f', '#99594a', '#54303a'];
      P(A[2], 0, 0, S, S);
      for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) {
        const bx = i * 8 + (r % 2) * 4, a = Math.max(0, bx), b = Math.min(S, bx + 7);
        if (b <= a) continue;
        const v = hash(x * 2 + i + (r % 2 ? .5 : 0), y * 4 + r, 1);
        P(v > .8 ? A[1] : A[0], a, r * 4, b - a, 3);
        if (!deep) P(A[1], a, r * 4, Math.min(3, b - a), 1);
      }
      if (t === 5) { [[3, 2], [4, 3], [5, 4], [5, 5], [6, 6], [7, 7], [8, 7], [9, 8], [9, 9], [10, 10], [11, 11], [6, 7], [5, 8], [4, 9], [4, 10], [10, 6], [11, 5], [12, 4]].forEach(([a, b]) => P('#3a2230', a, b)); }
      if (dn) P('#2c1b28', 0, 15, S, 1);
      if (lf) P('#2c1b28', 0, 0, 1, S);
      if (rt) P('#2c1b28', 15, 0, 1, S);
      if (up && t === 1) { // loose tea leaves grown over the top
        P('#2f6b58', 0, 0, S, 4); P('#5fae7f', 0, 0, S, 2); P('#9be0a8', 0, 0, S, 1);
        for (let i = 0; i < S; i += 2) { const d = hash(x * 8 + i, y, 5); if (d > .4) P('#2f6b58', i, 4, 2, 1 + (d * 3 | 0)); }
        if (hash(x, y, 8) > .6) { P('#5fae7f', 4, -2, 1, 2); P('#9be0a8', 5, -3, 1, 3); P('#5fae7f', 7, -1, 1, 1); }
      } else if (up) P('#e0a47a', 0, 0, S, 1);
    } else if (t === 2) {
      P('#3d5f6c', 0, 0, S, S); P('#4d7683', 1, 2, 14, 10); P('#35525f', 0, 13, S, 3);
      P('#203643', 0, 0, 1, S); if (up) { P('#f3c766', 0, 0, S, 1); P('#c98a34', 0, 1, S, 2); P('#203643', 0, 3, S, 1); } if (dn) P('#16232e', 0, 15, S, 1); if (rt) P('#16232e', 15, 0, 1, S);
      [[3, 5], [12, 5], [3, 11], [12, 11]].forEach(([a, b]) => { P('#7fa7ad', a, b); P('#2a4450', a, b + 1); });
    } else if (t === 3) {
      P('#3a2230', 0, 0, S, S); P('#bd7b4d', 1, 1, 14, 14); P('#8a5238', 3, 3, 10, 10); P('#a5673f', 4, 4, 8, 2); P('#a5673f', 4, 7, 8, 2); P('#a5673f', 4, 10, 8, 2);
      for (let i = 0; i < 8; i++) { P('#d89a63', 4 + i, 4 + i); P('#bd7b4d', 5 + i > 11 ? 11 : 5 + i, 4 + i); }
      P('#e2ad78', 1, 1, 14, 1); [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([a, b]) => P('#f3c766', a, b));
    } else if (t === 4) {
      g.globalAlpha = .55; P('#8fd6d4', 0, 0, S, S); g.globalAlpha = 1; P('#d8fbf0', 0, 0, S, 1); P('#d8fbf0', 3, 4, 2, 6); P('#d8fbf0', 6, 3, 1, 4); P('#3d7f86', 0, 15, S, 1); P('#d8fbf0', 0, 0, 1, S); P('#3d7f86', 15, 0, 1, S);
    } else if (t === 6) {
      P('#f3c766', 0, 0, S, 1); P('#c98a34', 0, 1, S, 2); P('#14202b', 0, 4, S, 1);
      for (let i = 1; i < S; i += 4) { P('#14202b', i, 1, 2, 3); P('#7a4f28', i + 2, 3, 2, 1); }
    }
  }

  // ---------- backdrop ----------
  function backdrop(h) {
    const W = 640, sky = mk(W, h), x = sky.getContext('2d');
    const bands = ['#16283a', '#1a3244', '#203e4f', '#2a4d5a', '#3c5f64', '#5d716c', '#8a7f6c', '#b98d69'];
    const bh = h / bands.length;
    for (let j = 0; j < h; j++) {
      const f = j / bh, i = Math.min(bands.length - 1, f | 0), fr = f - i;
      x.fillStyle = bands[i]; x.fillRect(0, j, W, 1);
      if (i < bands.length - 1 && fr > .45) { // checker dither into the next band
        x.fillStyle = bands[i + 1]; const step = fr > .8 ? 2 : 4;
        for (let a = (j % 2) * (step / 2); a < W; a += step) x.fillRect(a, j, 1, 1);
      }
    }
    for (let i = 0; i < 70; i++) { x.fillStyle = hash(i, 1) > .7 ? '#f6e7c8' : '#5d8a92'; x.fillRect(hash(i, 2) * W | 0, hash(i, 3) * h * .5 | 0, 1, 1); }
    // the moon is a slice of lemon
    const moon = mk(64, 64), m = moon.getContext('2d');
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
      const a = i - 31.5, b = j - 31.5, d = Math.hypot(a, b); if (d > 30) continue;
      let c = d > 27 ? '#e2a93f' : d > 24 ? '#fff6dc' : '#f7d774';
      if (d <= 24) { const an = ((Math.atan2(b, a) + Math.PI * 2 + .2) % (Math.PI / 4)); if (d < 3 || an * d < 1.3 || (Math.PI / 4 - an) * d < 1.3) c = '#fff6dc'; else if (hash(i, j) > .86) c = '#ffe9a3'; }
      m.fillStyle = c; m.fillRect(i, j, 1, 1);
    }
    const skyline = (seed, col, edge, lit, lo, hi) => {
      const c = mk(W, h), g = c.getContext('2d'); let a = 0, n = 0;
      while (a < W) {
        const w = Math.min(W - a, 18 + (hash(n, seed) * 46 | 0)), top = h - (lo + hash(n, seed, 1) * (hi - lo)) | 0, kind = hash(n, seed, 2);
        g.fillStyle = col; g.fillRect(a, top, w, h - top); g.fillStyle = edge; g.fillRect(a, top, w, 1);
        if (kind > .62) { // chimney
          const cw = 7, cx = a + (w / 2 | 0) - 3, ch = 34 + hash(n, seed, 4) * 40 | 0; g.fillStyle = col; g.fillRect(cx, top - ch, cw, ch); g.fillRect(cx - 1, top - ch, cw + 2, 4); g.fillStyle = edge; g.fillRect(cx - 1, top - ch, cw + 2, 1); g.fillRect(cx, top - ch + 10, cw, 1);
        } else if (kind > .34) { // saw-tooth roof
          for (let i = 0; i + 12 <= w; i += 12) for (let k = 0; k < 9; k++) { g.fillStyle = col; g.fillRect(a + i + k, top - k, 12 - k, 1); g.fillStyle = edge; g.fillRect(a + i + k, top - k, 1, 1); }
        } else { // water tank
          const tw = Math.min(18, w - 2); g.fillStyle = col; g.fillRect(a + 3, top - 8, 2, 8); g.fillRect(a + tw - 2, top - 8, 2, 8); g.fillRect(a + 1, top - 22, tw, 14); g.fillStyle = edge; g.fillRect(a + 1, top - 22, tw, 1);
        }
        for (let r = top + 6; r < h - 4; r += 9) for (let i = a + 4; i < a + w - 5; i += 8) if (hash(i, r, seed) < lit) { g.fillStyle = hash(i, r, 9) > .5 ? '#f3c766' : '#c98a34'; g.fillRect(i, r, 3, 4); }
        a += w; n++;
      }
      return c;
    };
    return { w: W, sky, moon, far: skyline(11, '#335a63', '#47737a', .05, 50, 92), mid: skyline(29, '#1f3c49', '#2e5460', .13, 22, 60) };
  }

  // ---------- 3x5 lettering for inside the arena ----------
  const F = { A: 25755, B: 65656, C: 34443, D: 65556, E: 74647, F: 74644, G: 34553, H: 55755, I: 72227, J: 11152, K: 55655, L: 44447, M: 57755, N: 65555, O: 25552, P: 65644, Q: 25563, R: 65655, S: 34216, T: 72222, U: 55557, V: 55552, W: 55775, X: 55255, Y: 55222, Z: 71247, 0: 75557, 1: 26227, 2: 61247, 3: 61216, 4: 55711, 5: 74616, 6: 34757, 7: 71222, 8: 75757, 9: 75716, '+': '02720', '-': '00700', '!': 22202, '.': '00002', "'": 22000 };
  function text(g, str, x, y, color, shadow = '#14202b') {
    str = String(str).toUpperCase(); x = Math.round(x - (str.length * 4 - 1) / 2); y = Math.round(y);
    for (const pass of shadow ? [1, 0] : [0]) {
      g.fillStyle = pass ? shadow : color;
      for (let i = 0; i < str.length; i++) {
        const q = F[str[i]]; if (q === undefined) continue; const d = String(q);
        for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+d[r] & (4 >> b)) { if (pass) g.fillRect(x + i * 4 + b - 1, y + r - 1, 3, 3); else g.fillRect(x + i * 4 + b, y + r, 1, 1); }
      }
    }
  }

  /** Put a sprite in a page canvas at a whole-number zoom. */
  function stamp(cv, src, zoom, pad = 0) {
    cv.width = src.width + pad * 2; cv.height = src.height + pad * 2;
    cv.style.width = cv.width * zoom + 'px'; cv.style.height = cv.height * zoom + 'px';
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(src, pad, pad);
  }
  /** A whole standing character (body and boots), for menus. */
  function figure(kind, coat) {
    return memo('f' + kind + coat, () => {
      const c = mk(16, 19), g = c.getContext('2d'); g.drawImage(body(kind, coat).n, 0, 0);
      for (const q of [4, 9]) { g.fillStyle = '#6d8592'; g.fillRect(q, 13, 2, 3); g.fillStyle = PAL.w; g.fillRect(q - 1, 16, 5, 3); g.fillStyle = PAL.W; g.fillRect(q - 1, 16, 5, 1); }
      return c;
    });
  }
  window.Art = { PAL, COATS, body, gun, item, urn, tile, backdrop, text, stamp, figure, hash, mk, GUN };
})();
