/*
 * Moon Market: the deck, the rules and the bots. No DOM in here, so scripts/check-moon-market.mjs can run it in Node.
 *
 * A game is a plain object that can be saved as JSON. `act(g, action)` carries out one action and returns what happened as a
 * list of events for the page to show. `actor(g)` says who has to decide next, and `bot(g, skill)` gives the action a bot
 * would take. Cards are numbers: CARDS[id] says what a card is.
 *
 * The rules in short: first to open `goal` full lanes wins. A turn draws two cards and has three plays. Coins and any action
 * card can go into the till. What you owe is paid from till and stalls, never from the hand, and nobody gives change.
 * The moon grows from round to round; under the full moon (every fourth round) everybody draws one card more and fees are
 * two moons higher.
 */
(function () {
  'use strict';
  let rnd = Math.random;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- the lanes ----------
  /** size: stalls in a full lane. fee: what visitors pay with 1, 2, … stalls open. value: what a stall counts for when you pay with it. */
  const LANES = [
    { name: 'Kettle Steps', fee: [1, 3], value: 1, stalls: ['Moss Tea', 'Copper Kettles'] },
    { name: 'Sugar Corner', fee: [1, 2, 4], value: 1, stalls: ['Star Candy', 'Plum Tarts', 'Cloud Floss'] },
    { name: 'Paper Alley', fee: [1, 2, 4], value: 2, stalls: ['Secondhand Spells', 'Moth Kites', 'Old Letters'] },
    { name: 'Bloom Walk', fee: [1, 3, 5], value: 2, stalls: ['Night Roses', 'Grumpy Cacti', 'Glowcaps'] },
    { name: 'Fiddle Yard', fee: [2, 3, 5], value: 3, stalls: ['Cat Fiddles', 'Rain Drums', 'Brass Horns'] },
    { name: 'Clock Court', fee: [2, 3, 6], value: 3, stalls: ['Pocket Watches', 'Slow Sand', 'Owl Clocks'] },
    { name: 'Noodle Bend', fee: [1, 2, 4, 7], value: 2, stalls: ['Long Noodles', 'Moon Dumplings', 'Dragon Peppers', 'River Fish'] },
    { name: 'Gem Arcade', fee: [3, 7], value: 4, stalls: ['Comet Rings', 'Wishing Crystals'] },
  ];
  for (const l of LANES) l.size = l.stalls.length;
  const NL = LANES.length;

  // ---------- the deck ----------
  /** The action cards. value: what they count for in the till. n: how many are in the deck. */
  const ACTIONS = {
    spender: { name: 'Big Spender', value: 3, n: 3, text: 'One rival pays the fee of any one of your lanes.' },
    toll: { name: 'Moon Toll', value: 3, n: 3, text: 'One rival pays you 5.' },
    fair: { name: 'Street Fair', value: 2, n: 3, text: 'Every rival pays you 2.' },
    magpie: { name: 'Magpie', value: 3, n: 2, text: 'Take the best card out of one rival’s till.' },
    sneak: { name: 'Sneak', value: 3, n: 3, text: 'Take a stall from a rival. Full lanes are safe.' },
    swap: { name: 'Odd Swap', value: 3, n: 3, text: 'Swap one of your stalls for a rival’s. Full lanes are safe.' },
    flit: { name: 'Moonlight Flit', value: 5, n: 2, text: 'A rival’s whole full lane moves in with you.' },
    shoo: { name: 'Shoo!', value: 4, n: 4, text: 'Chase off a card played against you. Costs no play.' },
    restock: { name: 'Restock', value: 1, n: 8, text: 'Draw two cards.' },
    rummage: { name: 'Rummage', value: 2, n: 2, text: 'Take one of the last five cards on the discard pile.' },
    lamps: { name: 'String Lights', value: 3, n: 3, text: 'Hang over a lane with two stalls or more: its fee goes up by 3.' },
    guard: { name: 'Night Guard', value: 3, n: 3, text: 'Stands in one lane and sends the next thief home, then leaves.' },
  };
  const COINS = [[1, 5], [2, 5], [3, 4], [5, 3], [8, 1]];
  const SHARED = [[0, 3], [1, 2], [4, 5], [6, 1], [2, 7], [3, 6], [0, 4]];
  const RUSH = [[0, 7], [0, 7], [1, 2], [1, 2], [3, 6], [3, 6], [4, 5], [4, 5], [0, 3], [1, 7], [2, 4], [5, 6]];
  const WAGONS = 3;

  /** kind: stall, shared (two lanes), wagon (any lane), coin, rush (the fee of one of two lanes, from everyone) or an action. */
  const CARDS = [];
  LANES.forEach((l, lane) => l.stalls.forEach((name, k) => CARDS.push({ kind: 'stall', lane, k, lanes: [lane], name, value: l.value })));
  for (const lanes of SHARED) CARDS.push({ kind: 'shared', lanes, name: 'Shared Stall', value: Math.max(1, Math.min(...lanes.map((l) => LANES[l].value))) });
  for (let i = 0; i < WAGONS; i++) CARDS.push({ kind: 'wagon', lanes: LANES.map((_, l) => l), name: 'Wandering Wagon', value: 1 });
  for (const [value, n] of COINS) for (let i = 0; i < n; i++) CARDS.push({ kind: 'coin', name: value === 1 ? '1 moon' : `${value} moons`, value });
  for (const lanes of RUSH) CARDS.push({ kind: 'rush', lanes, name: 'Rush Hour', value: 1 });
  for (const [kind, a] of Object.entries(ACTIONS)) for (let i = 0; i < a.n; i++) CARDS.push({ kind, name: a.name, value: a.value });
  const N = CARDS.length;
  const isStall = (id) => id < 33; // stalls, shared stalls and wagons come first
  const isWagon = (id) => CARDS[id].kind === 'wagon';

  const PLAYS = 3, HAND = 7, DEAL = 5, DRAW = 2, TOLL = 5, FAIR = 2, LAMPS = 3, FULL_FEE = 2, RUMMAGE = 5, LAST_ROUND = 60;

  // ---------- a game ----------
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /** humans: which seats are people. goal: full lanes needed. first: the seat that begins. */
  function fresh({ humans, goal = 3, first = 0 }) {
    const deck = shuffle(CARDS.map((_, i) => i)), n = humans.length;
    const players = humans.map((human) => ({ human, hand: deck.splice(0, DEAL), till: [], lanes: LANES.map(() => []), lamps: new Array(NL).fill(-1), guard: new Array(NL).fill(-1), fees: 0, raids: 0 }));
    return { n, goal, first, round: 1, turn: first, phase: 'start', left: 0, players, deck, discard: [], ask: null, over: -1, why: '' };
  }
  /** 0 to 3: new, crescent, half, full. */
  const moon = (g) => (g.round - 1) % 4;
  const fullMoon = (g) => moon(g) === 3;
  const real = (lane) => lane.some((c) => !isWagon(c));
  /** A lane is full with enough stalls in it. Wagons alone don't make a lane. */
  const isFull = (p, l) => p.lanes[l].length >= LANES[l].size && real(p.lanes[l]);
  const fullLanes = (p) => LANES.reduce((s, _, l) => s + (isFull(p, l) ? 1 : 0), 0);
  function feeOf(g, p, l) {
    const n = Math.min(p.lanes[l].length, LANES[l].size);
    if (!n || !real(p.lanes[l])) return 0;
    return LANES[l].fee[n - 1] + (p.lamps[l] >= 0 ? LAMPS : 0) + (fullMoon(g) ? FULL_FEE : 0);
  }
  const sum = (ids) => ids.reduce((s, c) => s + CARDS[c].value, 0);
  const tillOf = (p) => sum(p.till);
  /** The lane this card stands in, or -1. */
  const laneOf = (p, c) => p.lanes.findIndex((l) => l.includes(c));
  /** A stall that can be taken with Sneak or Odd Swap. One too many in a full lane is loose as well. */
  const loose = (p, l) => p.lanes[l].length > 0 && (!isFull(p, l) || p.lanes[l].length > LANES[l].size);
  const looseStalls = (p) => p.lanes.flatMap((lane, l) => (loose(p, l) ? lane : []));
  /** Everything a player can pay with: till, stalls, lights and guards. */
  const assets = (p) => [...p.till, ...p.lanes.flat(), ...p.lamps.filter((c) => c >= 0), ...p.guard.filter((c) => c >= 0)];
  const rivals = (g, s) => Array.from({ length: g.n - 1 }, (_, i) => (s + 1 + i) % g.n);
  const worth = (g, s) => { const p = g.players[s]; return fullLanes(p) * 100 + sum(assets(p)); };
  /** Who has to decide now. */
  function actor(g) {
    const a = g.ask;
    if (!a) return g.turn;
    return a.step === 'pay' ? a.who : a.chain % 2 ? a.from : a.who;
  }

  // ---------- moving cards ----------
  const out = (list, c) => { const i = list.indexOf(c); if (i >= 0) list.splice(i, 1); return i >= 0; };
  function draw(g, s, n, ev) {
    const got = [];
    let mixed = false;
    for (let i = 0; i < n; i++) {
      if (!g.deck.length) {
        if (!g.discard.length) break;
        g.deck = shuffle(g.discard);
        g.discard = [];
        mixed = true;
      }
      got.push(g.deck.pop());
    }
    g.players[s].hand.push(...got);
    ev.push({ t: 'draw', who: s, cards: got, mixed });
  }
  /** Lights need two stalls below them and a guard needs one. Without them they go to the discard pile. */
  function tidy(g, ev) {
    g.players.forEach((p, s) => {
      for (let l = 0; l < NL; l++) {
        for (const [key, least] of [['lamps', 2], ['guard', 1]]) {
          if (p[key][l] < 0 || p.lanes[l].length >= least) continue;
          g.discard.push(p[key][l]);
          ev.push({ t: 'fall', who: s, card: p[key][l], lane: l });
          p[key][l] = -1;
        }
      }
    });
  }
  /** The best lane for a stall that arrives on somebody else's turn. Its owner can move it later for free. */
  function bestLane(p, c) {
    const open = CARDS[c].lanes;
    if (open.length === 1) return open[0];
    let best = open[0], top = -Infinity;
    for (const l of open) {
      const have = p.lanes[l].length, size = LANES[l].size;
      if (isWagon(c) && !have) continue;
      const v = have >= size ? -5 - have : ((have + 1) / size) * 10 + LANES[l].fee[have] * 0.3;
      if (v > top) { top = v; best = l; }
    }
    return best;
  }
  function settle(p, c, lane) {
    const l = lane === undefined ? bestLane(p, c) : lane;
    p.lanes[l].push(c);
    return l;
  }
  /** Takes a card off the table, wherever it lies. */
  function lift(p, c) {
    if (out(p.till, c)) return;
    for (let l = 0; l < NL; l++) {
      if (out(p.lanes[l], c)) return;
      if (p.lamps[l] === c) { p.lamps[l] = -1; return; }
      if (p.guard[l] === c) { p.guard[l] = -1; return; }
    }
  }
  function pay(g, from, to, cards, ev) {
    const a = g.players[from], b = g.players[to], places = [];
    for (const c of cards) lift(a, c);
    for (const c of cards) { if (isStall(c)) places.push(settle(b, c)); else { b.till.push(c); places.push(-1); } }
    b.fees += sum(cards);
    ev.push({ t: 'pay', from, to, cards, places, amount: sum(cards) });
    tidy(g, ev);
  }

  // ---------- what may be played ----------
  function canHang(p, l) { return p.lamps[l] < 0 && p.lanes[l].length >= 2; }
  function canGuard(p, l) { return p.guard[l] < 0 && p.lanes[l].length >= 1; }
  /** Every way to play card c from the hand of the player whose turn it is, as actions. Banking comes last. */
  function uses(g, c) {
    const s = g.turn, me = g.players[s], k = CARDS[c], list = [], add = (a) => list.push(Object.assign({ card: c }, a));
    const foes = rivals(g, s), rich = foes.filter((r) => assets(g.players[r]).length);
    switch (k.kind) {
      case 'stall': case 'shared': case 'wagon':
        for (const l of k.lanes) add({ do: 'open', lane: l });
        return list;
      case 'rush': if (rich.length) for (const l of k.lanes) if (feeOf(g, me, l)) add({ do: 'rush', lane: l }); break;
      case 'spender': for (let l = 0; l < NL; l++) if (feeOf(g, me, l)) for (const r of rich) add({ do: 'spender', lane: l, who: r }); break;
      case 'toll': for (const r of rich) add({ do: 'toll', who: r }); break;
      case 'fair': if (rich.length) add({ do: 'fair' }); break;
      case 'magpie': for (const r of foes) if (g.players[r].till.length) add({ do: 'magpie', who: r }); break;
      case 'sneak': for (const r of foes) for (const x of looseStalls(g.players[r])) add({ do: 'sneak', who: r, take: x }); break;
      case 'swap': {
        const mine = looseStalls(me);
        for (const r of foes) for (const x of looseStalls(g.players[r])) for (const y of mine) add({ do: 'swap', who: r, take: x, give: y });
        break;
      }
      case 'flit': for (const r of foes) for (let l = 0; l < NL; l++) if (isFull(g.players[r], l)) add({ do: 'flit', who: r, lane: l }); break;
      case 'restock': if (g.deck.length + g.discard.length) add({ do: 'restock' }); break;
      case 'rummage': for (const x of g.discard.slice(-RUMMAGE)) add({ do: 'rummage', pick: x }); break;
      case 'lamps': for (let l = 0; l < NL; l++) if (canHang(me, l)) add({ do: 'lamps', lane: l }); break;
      case 'guard': for (let l = 0; l < NL; l++) if (canGuard(me, l)) add({ do: 'guard', lane: l }); break;
    }
    add({ do: 'bank' });
    return list;
  }
  /** The free moves of shared stalls and wagons between lanes. */
  function moves(g, s = g.turn) {
    const p = g.players[s], list = [];
    p.lanes.forEach((lane, l) => { for (const c of lane) if (CARDS[c].lanes.length > 1) for (const to of CARDS[c].lanes) if (to !== l) list.push({ do: 'move', card: c, to }); });
    return list;
  }
  const same = (a, b) => ['do', 'card', 'lane', 'who', 'take', 'give', 'pick', 'to'].every((k) => a[k] === b[k]);
  const need = (ok, why) => { if (!ok) throw new Error(why); };

  // ---------- attacks ----------
  // A card against others waits in g.ask until everybody it is aimed at has answered: { kind, from, card, list: who is still
  // to come, who: whose answer is wanted, chain: how many Shoo! cards lie on it, step: 'answer' or 'pay', amount, lane, … }.
  function attack(g, ask, ev) {
    g.ask = Object.assign({ from: g.turn, chain: 0, step: 'answer', who: -1 }, ask);
    next(g, ev);
  }
  function next(g, ev) {
    const a = g.ask;
    if (!a.list.length) { g.ask = null; return; }
    a.who = a.list.shift();
    a.chain = 0;
    a.step = 'answer';
    const p = g.players[a.who], l = guardedLane(g, a);
    if (l >= 0) {
      // the guard deals with it alone
      g.discard.push(p.guard[l]);
      ev.push({ t: 'guarded', who: a.who, from: a.from, card: p.guard[l], lane: l, kind: a.kind });
      p.guard[l] = -1;
      next(g, ev);
      return;
    }
    if (a.kind === 'fee' && !assets(p).length) { ev.push({ t: 'broke', who: a.who, to: a.from }); next(g, ev); return; }
    ev.push({ t: 'ask', who: a.who, from: a.from, kind: a.kind, amount: a.amount });
    wait(g, ev);
  }
  function guardedLane(g, a) {
    const p = g.players[a.who], l = a.kind === 'flit' ? a.lane : a.kind === 'sneak' || a.kind === 'swap' ? laneOf(p, a.take) : -1;
    return l >= 0 && p.guard[l] >= 0 ? l : -1;
  }
  const shooIn = (p) => p.hand.find((c) => CARDS[c].kind === 'shoo');
  /** Whoever has no Shoo! can't answer, so nobody asks. */
  function wait(g, ev) { if (shooIn(g.players[actor(g)]) === undefined) accept(g, ev); }
  function accept(g, ev) {
    const a = g.ask;
    if (a.chain % 2) { ev.push({ t: 'chased', who: a.who, from: a.from }); next(g, ev); return; }
    if (a.kind !== 'fee') { strike(g, a, ev); next(g, ev); return; }
    a.step = 'pay';
    const all = assets(g.players[a.who]);
    // no choice: everything has to go
    if (sum(all) <= a.amount) { pay(g, a.who, a.from, all, ev); next(g, ev); }
  }
  function strike(g, a, ev) {
    const me = g.players[a.from], p = g.players[a.who];
    me.raids++;
    if (a.kind === 'magpie') {
      const c = p.till.reduce((b, x) => (CARDS[x].value > CARDS[b].value ? x : b), p.till[0]);
      if (c !== undefined) { out(p.till, c); me.till.push(c); ev.push({ t: 'magpie', from: a.who, to: a.from, card: c }); }
    } else if (a.kind === 'sneak') {
      lift(p, a.take);
      ev.push({ t: 'sneak', from: a.who, to: a.from, card: a.take, lane: settle(me, a.take) });
    } else if (a.kind === 'swap') {
      lift(p, a.take);
      lift(me, a.give);
      const lane = settle(me, a.take), back = settle(p, a.give);
      ev.push({ t: 'swap', from: a.who, to: a.from, card: a.take, lane, give: a.give, back });
    } else {
      const cards = p.lanes[a.lane], lamps = p.lamps[a.lane];
      p.lanes[a.lane] = [];
      p.lamps[a.lane] = -1;
      me.lanes[a.lane].push(...cards);
      if (lamps >= 0) { if (me.lamps[a.lane] < 0) me.lamps[a.lane] = lamps; else g.discard.push(lamps); }
      ev.push({ t: 'flit', from: a.who, to: a.from, cards: cards.slice(), lane: a.lane });
    }
    tidy(g, ev);
  }

  // ---------- the turn ----------
  function finish(g, winner, why, ev) {
    g.over = winner;
    g.why = why;
    g.phase = 'over';
    g.ask = null;
    ev.push({ t: 'over', who: winner, why });
  }
  function won(g, ev) {
    if (g.phase !== 'over' && !g.ask && fullLanes(g.players[g.turn]) >= g.goal) finish(g, g.turn, 'lanes', ev);
    return g.phase === 'over';
  }
  function pass(g, ev) {
    g.turn = (g.turn + 1) % g.n;
    if (g.turn === g.first) {
      g.round++;
      if (g.round > LAST_ROUND) { finish(g, g.players.map((_, s) => s).sort((a, b) => worth(g, b) - worth(g, a))[0], 'late', ev); return; }
      ev.push({ t: 'moon', phase: moon(g), round: g.round });
    }
    g.phase = 'start';
    ev.push({ t: 'turn', who: g.turn });
  }
  function act(g, a) {
    const ev = [], s = actor(g), p = g.players[s];
    need(g.phase !== 'over', 'The game is over');
    if (g.ask) { answer(g, a, s, ev); won(g, ev); return ev; }
    if (g.phase === 'start') {
      need(a.do === 'start', 'The turn starts with drawing');
      if (won(g, ev)) return ev; // full lanes that came in on somebody else's turn
      draw(g, s, (p.hand.length ? DRAW : DEAL) + (fullMoon(g) ? 1 : 0), ev);
      g.phase = 'play';
      g.left = PLAYS;
      return ev;
    }
    if (g.phase === 'discard') {
      need(a.do === 'discard' && a.cards.length === p.hand.length - HAND && new Set(a.cards).size === a.cards.length && a.cards.every((c) => p.hand.includes(c)), 'Discard down to seven');
      for (const c of a.cards) { out(p.hand, c); g.discard.push(c); }
      ev.push({ t: 'discard', who: s, cards: a.cards });
      pass(g, ev);
      return ev;
    }
    if (a.do === 'end') {
      if (p.hand.length > HAND) { g.phase = 'discard'; ev.push({ t: 'toomany', who: s }); } else pass(g, ev);
      return ev;
    }
    if (a.do === 'move') {
      const from = laneOf(p, a.card);
      need(from >= 0 && from !== a.to && CARDS[a.card].lanes.includes(a.to), 'This stall can’t move there');
      out(p.lanes[from], a.card);
      p.lanes[a.to].push(a.card);
      ev.push({ t: 'move', who: s, card: a.card, lane: a.to, from });
      tidy(g, ev);
      won(g, ev);
      return ev;
    }
    need(g.left > 0 && p.hand.includes(a.card), 'No such card, or no plays left');
    need(uses(g, a.card).some((u) => same(u, a)), 'This card can’t be played like that');
    out(p.hand, a.card);
    g.left--;
    if (a.do === 'open') {
      p.lanes[a.lane].push(a.card);
      ev.push({ t: 'open', who: s, card: a.card, lane: a.lane });
    } else if (a.do === 'bank') {
      p.till.push(a.card);
      ev.push({ t: 'bank', who: s, card: a.card });
    } else if (a.do === 'lamps' || a.do === 'guard') {
      p[a.do][a.lane] = a.card;
      ev.push({ t: a.do, who: s, card: a.card, lane: a.lane });
    } else {
      ev.push({ t: 'play', who: s, card: a.card, do: a.do, lane: a.lane, to: a.who, take: a.take, give: a.give });
      if (a.do === 'rummage') {
        out(g.discard, a.pick);
        p.hand.push(a.pick);
        ev.push({ t: 'rummage', who: s, card: a.pick });
      }
      g.discard.push(a.card);
      if (a.do === 'restock') draw(g, s, 2, ev);
      else if (a.do === 'rush') attack(g, { kind: 'fee', list: rivals(g, s), amount: feeOf(g, p, a.lane), lane: a.lane, card: a.card }, ev);
      else if (a.do === 'spender') attack(g, { kind: 'fee', list: [a.who], amount: feeOf(g, p, a.lane), lane: a.lane, card: a.card }, ev);
      else if (a.do === 'toll') attack(g, { kind: 'fee', list: [a.who], amount: TOLL, card: a.card }, ev);
      else if (a.do === 'fair') attack(g, { kind: 'fee', list: rivals(g, s), amount: FAIR, card: a.card }, ev);
      else if (a.do !== 'rummage') attack(g, { kind: a.do, list: [a.who], card: a.card, take: a.take, give: a.give, lane: a.lane }, ev);
    }
    won(g, ev);
    return ev;
  }
  function answer(g, a, s, ev) {
    const q = g.ask, p = g.players[s];
    if (q.step === 'pay') {
      const all = assets(p);
      need(a.do === 'pay' && new Set(a.cards).size === a.cards.length && a.cards.every((c) => all.includes(c)) && sum(a.cards) >= q.amount, 'Pay what you owe');
      pay(g, s, q.from, a.cards, ev);
      next(g, ev);
      return;
    }
    if (a.do === 'shoo') {
      const c = shooIn(p);
      need(c !== undefined, 'No Shoo! in hand');
      out(p.hand, c);
      g.discard.push(c);
      q.chain++;
      ev.push({ t: 'shoo', who: s, at: s === q.who ? q.from : q.who, card: c });
      wait(g, ev);
      return;
    }
    need(a.do === 'accept', 'Answer first');
    accept(g, ev);
  }

  // ---------- the bots ----------
  // Every bot weighs its choices with the same picture of the table (`standing`). The levels differ in how blurred that
  // picture is, in what they notice, and in looking ahead: from skill 2.4 on a bot plays the next turns out, with the cards
  // it can't see dealt at random, before it decides.
  const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
  const skillOf = (level) => clamp(LEVELS.indexOf(level), 0, 3);
  /** Between the values for the skills 0, 1, 2 and 3. */
  const mix = (s, v) => { const i = Math.min(2, Math.floor(s)); return v[i] + (v[i + 1] - v[i]) * (s - i); };

  /** The weights of that picture. They come from thousands of games between bots, each with slightly different ones. */
  const W = {
    till: 9, tillHalf: 5, coin: 0.35, full: 34, part: 15, some: 1.5, fee: 1.11, spare: 1.54, lamps: 4.71, guardFull: 6, guard: 1.78, near: 14, wagon: 10, stall: 2.5,
    stallPart: 6.38, coinHand: 0.55, coinValue: 0.38, rush: 0.55, spender: 0.6, shoo: 7.44, shooFull: 3.24, flit: 9, flitNow: 6.56, sneak: 7.5, swap: 3.51, toll: 4.6, magpie: 2.68, fair: 3.2,
    restock: 2.19, rummage: 4.9, guardHand: 3.4, lampsHand: 2.29, top: 0.5, rest: 0.26, hand: 2, fend: 9.68, stop: -0.73, drawn: 9.5,
  };
  /** What the till protects: the first moons count most, since they keep stalls from being used to pay. */
  const tillWorth = (v) => W.till * (1 - Math.exp(-v / W.tillHalf)) + v * W.coin;
  function laneWorth(g, p, l) {
    const n = p.lanes[l].length, size = LANES[l].size;
    if (!n) return 0;
    const full = isFull(p, l), part = Math.min(1, n / size);
    let v = full ? W.full : W.part * part * part + W.some;
    if (!real(p.lanes[l])) v *= 0.4;
    v += LANES[l].fee[Math.min(n, size) - 1] * W.fee;
    if (n > size) v += (n - size) * W.spare;
    if (p.lamps[l] >= 0) v += W.lamps;
    if (p.guard[l] >= 0) v += full ? W.guardFull : W.guard * part + 0.8;
    return v;
  }
  /** What everybody can see of a player. */
  function tableWorth(g, s) {
    const p = g.players[s], full = fullLanes(p);
    let v = tillWorth(tillOf(p));
    for (let l = 0; l < NL; l++) v += laneWorth(g, p, l);
    if (full >= g.goal) v += 1000;
    else if (full === g.goal - 1) v += W.near;
    return v;
  }
  /** What a card in the hand is worth to its owner, before it is played. */
  function handWorth(g, s, c) {
    const p = g.players[s], k = CARDS[c];
    if (isStall(c)) return k.kind === 'wagon' ? W.wagon : Math.max(...k.lanes.map((l) => (p.lanes[l].length >= LANES[l].size ? 0.5 : W.stall + (p.lanes[l].length / LANES[l].size) * W.stallPart)));
    switch (k.kind) {
      case 'coin': return W.coinHand + k.value * W.coinValue;
      case 'rush': return 1 + Math.max(...k.lanes.map((l) => feeOf(g, p, l))) * W.rush * Math.min(2, g.n - 1);
      case 'spender': return 2 + Math.max(...LANES.map((_, l) => feeOf(g, p, l))) * W.spender;
      case 'shoo': return W.shoo + fullLanes(p) * W.shooFull;
      case 'flit': return W.flit + (rivals(g, s).some((r) => fullLanes(g.players[r])) ? W.flitNow : 0);
      case 'sneak': return W.sneak;
      case 'swap': return W.swap;
      case 'toll': return W.toll;
      case 'magpie': return W.magpie;
      case 'fair': return W.fair;
      case 'restock': return W.restock;
      case 'rummage': return W.rummage;
      case 'guard': return W.guardHand;
      default: return W.lampsHand;
    }
  }
  /** What s has on the table and in the hand. */
  function side(g, s) {
    const p = g.players[s];
    let v = tableWorth(g, s);
    for (const c of p.hand) v += handWorth(g, s, c);
    return p.hand.length > HAND ? v - (p.hand.length - HAND) * 2.5 : v;
  }
  /** How well s stands: their own side, less what the rivals have, most of all the strongest. */
  function standing(g, s) {
    if (g.phase === 'over') return g.over === s ? 2000 : -2000;
    let v = side(g, s), top = 0, rest = 0;
    for (const r of rivals(g, s)) { const w = tableWorth(g, r) + g.players[r].hand.length * W.hand; rest += w; top = Math.max(top, w); }
    return v - top * W.top - (rest / (g.n - 1)) * W.rest;
  }
  const copyOf = (p) => ({ human: p.human, hand: p.hand.slice(), till: p.till.slice(), lanes: p.lanes.map((l) => l.slice()), lamps: p.lamps.slice(), guard: p.guard.slice(), fees: p.fees, raids: p.raids });
  const copy = (g) => Object.assign({}, g, {
    players: g.players.map(copyOf),
    deck: g.deck.slice(), discard: g.discard.slice(), ask: g.ask && Object.assign({}, g.ask, { list: g.ask.list.slice() }),
  });

  // paying
  /** What it hurts to give this card away. */
  function pain(g, s, c, skill) {
    const p = g.players[s], v = CARDS[c].value;
    if (skill < 0.7) return v + (isStall(c) ? 2 : 0);
    const l = laneOf(p, c);
    if (l < 0) return p.till.includes(c) ? v * 1.25 + 0.3 : 4.5;
    const n = p.lanes[l].length, size = LANES[l].size;
    if (n > size) return 1.5;
    const full = isFull(p, l), w = full ? 30 : 4 + (n / size) * 9;
    return w + (isWagon(c) ? 5 : CARDS[c].lanes.length > 1 ? 1.5 : 0);
  }
  /** The cards that cover the amount and hurt least. */
  function cheapest(g, s, amount, skill = 3) {
    const all = assets(g.players[s]), total = sum(all);
    if (total <= amount) return all;
    // best[v]: the least pain for cards worth v, where the last place stands for "amount or more"
    const best = new Array(amount + 1).fill(null);
    best[0] = { hurt: 0, cards: [] };
    for (const c of all) {
      const hurt = pain(g, s, c, skill), v = CARDS[c].value;
      for (let k = amount; k >= 0; k--) {
        if (!best[k] || k === amount) continue;
        const to = Math.min(amount, k + v), sumHurt = best[k].hurt + hurt;
        if (!best[to] || sumHurt < best[to].hurt) best[to] = { hurt: sumHurt, cards: [...best[k].cards, c] };
      }
    }
    const cards = best[amount].cards;
    // nothing in there that isn't needed
    for (const c of cards.slice().sort((a, b) => CARDS[a].value - CARDS[b].value)) if (sum(cards) - CARDS[c].value >= amount) out(cards, c);
    return cards;
  }

  /** Lets everybody else answer in the simplest way, so that the position after a card can be judged. */
  function calm(g) {
    for (let i = 0; i < 12 && g.ask; i++) act(g, g.ask.step === 'pay' ? { do: 'pay', cards: cheapest(g, g.ask.who, g.ask.amount, 2) } : { do: 'accept' });
    return g;
  }
  /** The chance that a rival has a Shoo! in hand, from the cards s has seen. */
  function shooChance(g, s, r) {
    const seen = g.discard.filter((c) => CARDS[c].kind === 'shoo').length + g.players[s].hand.filter((c) => CARDS[c].kind === 'shoo').length + g.players.reduce((n, p) => n + p.till.filter((c) => CARDS[c].kind === 'shoo').length, 0);
    const left = ACTIONS.shoo.n - seen, hidden = g.deck.length + rivals(g, s).reduce((n, x) => n + g.players[x].hand.length, 0);
    return hidden ? clamp((left / hidden) * g.players[r].hand.length, 0, 1) : 0;
  }
  const AGAINST = ['rush', 'spender', 'toll', 'fair', 'magpie', 'sneak', 'swap', 'flit'];
  /** How good an action looks at once: the position after it against the one before. */
  function gain(g, a, s, skill, before) {
    const c = a.card, me = g.players[s];
    if (a.do === 'restock') return -handWorth(g, s, c) + (me.hand.length > HAND + 1 ? 3 : W.drawn);
    if (a.do === 'rummage') return handWorth(g, s, a.pick) - handWorth(g, s, c);
    if (!AGAINST.includes(a.do)) {
      // only this player's side changes
      const p = copyOf(me), w = Object.assign({}, g, { players: g.players.slice() });
      w.players[s] = p;
      out(p.hand, c);
      if (a.do === 'open') p.lanes[a.lane].push(c); else if (a.do === 'bank') p.till.push(c); else p[a.do][a.lane] = c;
      return side(w, s) - before.side;
    }
    // hidden cards stay hidden: nobody has a Shoo! in this picture
    const w = Object.assign({}, g, { players: g.players.map(copyOf), discard: [] });
    for (const r of rivals(g, s)) w.players[r].hand = w.players[r].hand.map(() => 33);
    w.players[s].hand = w.players[s].hand.filter((x) => CARDS[x].kind !== 'shoo');
    const held = me.hand.reduce((v, x) => (CARDS[x].kind === 'shoo' ? v + handWorth(g, s, x) : v), 0);
    act(w, a);
    calm(w);
    const v = standing(w, s) + held - before.all;
    if (w.phase === 'over') return v;
    const r = a.who === undefined ? rivals(g, s)[0] : a.who, risk = mix(skill, [0, 0.3, 1, 1]) * shooChance(g, s, r) * (a.who === undefined ? 1 / (g.n - 1) : 1);
    return v * (1 - risk) - handWorth(g, s, c) * risk;
  }
  /** A free move of a shared stall or a wagon that leaves s better off, or null. */
  function arrange(g, s) {
    let best = null, top = side(g, s) + 0.6;
    for (const a of moves(g, s)) {
      const p = copyOf(g.players[s]), w = Object.assign({}, g, { players: g.players.slice() });
      w.players[s] = p;
      out(p.lanes[laneOf(p, a.card)], a.card);
      p.lanes[a.to].push(a.card);
      for (let l = 0; l < NL; l++) { if (p.lanes[l].length < 2) p.lamps[l] = -1; if (!p.lanes[l].length) p.guard[l] = -1; }
      const v = side(w, s);
      if (v > top) { top = v; best = a; }
    }
    return best;
  }
  /** All plays worth a look with their gains, best first. */
  function ranked(g, s, skill) {
    const before = { side: side(g, s), all: standing(g, s) };
    const list = [], seen = new Set(), blur = mix(skill, [13, 5, 0.2, 0.2]);
    for (const c of g.players[s].hand) {
      const k = CARDS[c], twin = k.kind + (k.lanes ? k.lanes.join() : '') + (k.kind === 'coin' ? k.value : '') + (k.kind === 'stall' ? k.lane : '');
      if (seen.has(twin)) continue;
      seen.add(twin);
      let use = uses(g, c);
      if (k.kind === 'wagon') use = use.filter((a) => g.players[s].lanes[a.lane].length || a.do !== 'open');
      if (k.kind === 'swap' && use.length > 24) {
        // give away only what hurts least
        const least = looseStalls(g.players[s]).sort((a, b) => pain(g, s, a, 3) - pain(g, s, b, 3)).slice(0, 2);
        use = use.filter((a) => a.do === 'bank' || least.includes(a.give));
      }
      for (const a of use) {
        // an easy bot doesn't see every chance, and plays its action cards as they come
        if (a.do === 'flit' && skill < 1 && rnd() < 0.5 - skill * 0.4) continue;
        list.push({ a, v: gain(g, a, s, skill, before) + (rnd() + rnd() - 1) * blur });
      }
    }
    return list.sort((x, y) => y.v - x.v);
  }
  /** Is an attack worth a Shoo!? */
  function fend(g, s, skill) {
    const q = g.ask, was = copy(g);
    for (const p of was.players) p.hand = p.hand.filter((c) => CARDS[c].kind !== 'shoo');
    const now = standing(was, s), then = copy(was);
    // my card was chased off: is it worth a Shoo! of my own? Otherwise: what does it cost me to let the card through?
    then.ask.chain = 0;
    calm(then);
    const worthIt = standing(then, s) - now;
    if (s !== q.who) return worthIt > mix(skill, [4, W.fend, W.fend + 2, W.fend + 2]);
    if (rnd() < mix(skill, [0.45, 0.1, 0, 0])) return rnd() < 0.5;
    return -worthIt > mix(skill, [3, W.fend - 3, W.fend, W.fend]) - (q.kind === 'flit' ? 5 : 0);
  }

  /** The action of whoever has to decide now, by rules of thumb. */
  function habit(g, skill) {
    const s = actor(g), p = g.players[s];
    if (g.ask) {
      if (g.ask.step === 'pay') return { do: 'pay', cards: cheapest(g, s, g.ask.amount, skill) };
      return { do: fend(g, s, skill) ? 'shoo' : 'accept' };
    }
    if (g.phase === 'start') return { do: 'start' };
    if (g.phase === 'discard') return { do: 'discard', cards: p.hand.slice().sort((a, b) => handWorth(g, s, a) - handWorth(g, s, b)).slice(0, p.hand.length - HAND) };
    if (skill >= 0.8) { const m = arrange(g, s); if (m) return m; }
    if (!g.left) return { do: 'end' };
    const list = ranked(g, s, skill);
    if (!list.length) return { do: 'end' };
    const many = p.hand.length - g.left > HAND - 1;
    return list[0].v > (many ? -6 : mix(skill, [-4, -0.5, W.stop, W.stop])) ? list[0].a : { do: 'end' };
  }

  /** tries: how often the next turns are played out with each choice. turns: how many, for each player. wide: how many choices. ms: the time it may take. */
  const AHEAD = { tries: 30, turns: 3, wide: 6, ms: Infinity };
  function seeded(a) {
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** A copy in which the cards that s can't see are dealt again at random. */
  function imagine(g, s) {
    const w = copy(g), hidden = [...w.deck];
    for (const r of rivals(g, s)) hidden.push(...w.players[r].hand);
    shuffle(hidden);
    for (const r of rivals(g, s)) w.players[r].hand = hidden.splice(0, w.players[r].hand.length);
    w.deck = hidden;
    return w;
  }
  function lookAhead(g, options, skill) {
    const s = actor(g), tries = Math.max(3, Math.round(AHEAD.tries * clamp((skill - 2.2) / 0.8, 0.1, 1))), real0 = rnd, base = Math.floor(real0() * 1e9), total = options.map(() => 0);
    const end = Math.round(g.n * AHEAD.turns), stop = Date.now() + AHEAD.ms;
    let done = 0;
    try {
      for (let k = 0; k < tries && (k < 3 || Date.now() < stop); k++, done++) options.forEach((a, i) => {
        rnd = seeded(base + k * 7919);
        const w = imagine(g, s);
        let turns = 0, at = w.turn;
        act(w, a);
        for (let n = 0; n < 200 && w.phase !== 'over' && turns < end; n++) {
          act(w, habit(w, 2));
          if (w.turn !== at) { at = w.turn; turns++; }
        }
        total[i] += w.phase === 'over' ? (w.over === s ? 160 : -160) : clamp(standing(w, s), -120, 120);
      });
    } finally { rnd = real0; }
    // the first option is the rule of thumb: another one has to be clearly better
    let best = 0;
    options.forEach((_, i) => { if (total[i] > total[best] + (best ? 0 : 1.2 * done)) best = i; });
    return options[best];
  }
  /** The action of whoever has to decide now, played at this skill (0 to 3). */
  function bot(g, skill) {
    const s = actor(g);
    if (skill < 2.4 || g.phase === 'start' || g.phase === 'discard' || (g.ask && g.ask.step === 'pay')) return habit(g, skill);
    if (g.ask) {
      const a = habit(g, 2);
      return lookAhead(g, [a, { do: a.do === 'shoo' ? 'accept' : 'shoo' }], skill);
    }
    const m = arrange(g, s);
    if (m) return m;
    if (!g.left) return { do: 'end' };
    const list = ranked(g, s, 2);
    if (!list.length) return { do: 'end' };
    const win = list.find((x) => x.v > 900);
    if (win) return win.a;
    const first = list[0].v > 0 || g.players[s].hand.length - g.left > HAND - 1 ? list[0].a : { do: 'end' };
    const options = [first];
    for (const x of list) if (options.length < AHEAD.wide && x.a !== first && x.v > list[0].v - 14) options.push(x.a);
    if (first.do !== 'end' && options.length < AHEAD.wide + 1) options.push({ do: 'end' });
    return options.length > 1 ? lookAhead(g, options, skill) : first;
  }

  // ---------- the adaptive level ----------
  /**
   * The skill of a bot on the adaptive level. `base` is how strong the player has been over the last games; on top of it
   * comes how this game goes: bots play better while the person is ahead of them, and loosen up while they trail.
   */
  function adapt(g, base) {
    const me = g.players.findIndex((p) => p.human), foe = Math.max(...rivals(g, Math.max(0, me)).map((r) => tableWorth(g, r)));
    const lead = me < 0 ? 0 : (tableWorth(g, me) - foe) / 45;
    return clamp(base + clamp(lead, -1, 1), 0, 3);
  }
  /** The base after a game. It may go past both ends of the skills, so that a strong streak or a hard start counts for longer. */
  const BASE_MIN = -1, BASE_MAX = 4;
  const learn = (base, win, players) => clamp(base + (win ? 0.45 : -0.45 / Math.max(1, players - 1) - 0.05), BASE_MIN, BASE_MAX);

  const API = {
    LANES, NL, ACTIONS, CARDS, N, PLAYS, HAND, DEAL, DRAW, TOLL, FAIR, LAMPS, FULL_FEE, RUMMAGE, LAST_ROUND, LEVELS, AHEAD, BASE_MIN, BASE_MAX,
    setRandom(f) { rnd = f; }, fresh, act, actor, uses, moves, moon, fullMoon, isFull, fullLanes, feeOf, sum, tillOf, laneOf, loose, looseStalls, assets, rivals, worth, isStall, isWagon, shooIn, bestLane,
    skillOf, bot, habit, cheapest, standing, tableWorth, adapt, learn, copy, W,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else window.MoonEngine = API;
})();
