// Copied by `npm run gen:games` from public/business-tycoon/engine.js: do not edit here.
/*
 * Business Tycoon: the board, the rules and the bots. No DOM, so `npm run check:business-tycoon` can run it in Node.
 *
 * A game is plain data (`fresh`), so it can be saved as it is. Everything that happens goes through `act(g, action)`,
 * for people and bots alike: it changes the game and returns the list of things that happened, in order, for the screen
 * to show. `actor(g)` says who has to decide next, and `bot(g, skill)` gives the action a bot would take.
 * The dice are the same for everybody. A bot's level only changes how well it decides.
 */
(function () {
  'use strict';
  let rnd = Math.random;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, to) => Math.round(v / to) * to;

  const START_CASH = 15000, SALARY = 1500, FINE = 500, CLUB = 100, TAX_PART = 0.1, TAX_MAX = 2000, HOTEL = 4, STEP = 100;
  /** How often an offer may be answered with another one before it takes a yes or a no. */
  const HAGGLE = 3;

  // ---------- the board ----------
  /** The seven regions. `house` is the price of one house, and of the hotel that replaces the third. */
  const GROUPS = [
    { name: 'Ganga plains', house: 500 }, { name: 'Rajasthan', house: 900 }, { name: 'The hills', house: 1200 },
    { name: 'The coast', house: 1500 }, { name: 'Rising cities', house: 1800 }, { name: 'Big metros', house: 2200 },
    { name: 'Twin capitals', house: 2600 },
  ];
  /** Rent as parts of the price: the plain city, one, two and three houses, and a hotel. */
  const PARTS = [0.1, 0.5, 1.3, 2.7, 4];
  // the second name is the short one, for small screens
  const city = (name, code, group, price) => ({ kind: 'city', name, code, group, price, rent: PARTS.map((p, i) => round(price * p * (1.12 - group * 0.03), i ? 50 : 10)) });
  const line = (name, code, art) => ({ kind: 'line', name, code, art, price: 2000 });
  const works = (name, code, art) => ({ kind: 'works', name, code, art, price: 1500 });
  const spot = (kind, name, code) => ({ kind, name, code });
  const TILES = [
    spot('start', 'Start', 'Start'),
    city('Patna', 'Patna', 0, 800), spot('khazana', 'Khazana', 'Khazana'), city('Lucknow', 'Lucknow', 0, 1000), city('Varanasi', 'V’nasi', 0, 1200), line('Railways', 'Rail', 'rail'),
    city('Udaipur', 'Udaipur', 1, 1400), city('Jodhpur', 'Jodhpur', 1, 1500), city('Jaipur', 'Jaipur', 1, 1800),
    spot('jail', 'Jail', 'Jail'),
    city('Shimla', 'Shimla', 2, 2000), works('Power House', 'Power', 'power'), city('Darjeeling', 'Darjeeling', 2, 2100), city('Srinagar', 'Srinagar', 2, 2400), line('Roadways', 'Road', 'road'),
    city('Kochi', 'Kochi', 3, 2600), city('Vizag', 'Vizag', 3, 2700), city('Goa', 'Goa', 3, 3000),
    spot('club', 'Club House', 'Club'),
    city('Ahmedabad', 'A’bad', 4, 3200), spot('kismat', 'Kismat', 'Kismat'), city('Pune', 'Pune', 4, 3300), city('Hyderabad', 'Hyd’bad', 4, 3600), line('Airways', 'Air', 'air'),
    city('Kolkata', 'Kolkata', 5, 3800), city('Chennai', 'Chennai', 5, 4000), city('Bengaluru', 'B’luru', 5, 4400),
    spot('rest', 'Rest House', 'Rest'),
    works('Water Works', 'Water', 'water'), spot('khazana', 'Khazana', 'Khazana'), spot('raid', 'Police Raid', 'Raid'), line('Shipping', 'Ship', 'ship'),
    city('Delhi', 'Delhi', 6, 5000), spot('kismat', 'Kismat', 'Kismat'), city('Mumbai', 'Mumbai', 6, 6000), spot('tax', 'Income Tax', 'Tax'),
  ];
  const N = TILES.length, JAIL = 9;
  const LINES = [], WORKS = [], DEEDS = [];
  TILES.forEach((t, i) => {
    if (t.kind === 'city') (GROUPS[t.group].tiles = GROUPS[t.group].tiles || []).push(i);
    if (t.kind === 'line') LINES.push(i);
    if (t.kind === 'works') WORKS.push(i);
    if (t.price) DEEDS.push(i);
  });
  const LINE_RENT = [250, 500, 1000, 2000], WORKS_RENT = [50, 120]; // for one to four lines; rupees per point on the dice
  /** Everything that belongs together: the regions, the lines and the works. */
  const SETS = [...GROUPS.map((g) => g.tiles), LINES, WORKS];
  const SET_OF = TILES.map((_, i) => SETS.findIndex((s) => s.includes(i)));

  /** The two packs. cash: from or to the bank. each: from every other player (or to them, when negative). to: a square. */
  const CARDS = {
    kismat: [
      { text: 'Monsoon has flooded the road. Go back three squares.', back: 3 },
      { text: 'Your startup found an investor.', cash: 1500 },
      { text: 'A film shoot needs you. Fly to Mumbai.', to: 34 },
      { text: 'The literature festival has begun. Travel to Jaipur.', to: 8 },
      { text: 'No helmet, no mercy. Pay the challan.', cash: -300 },
      { text: 'The taxman went through your books. Go to jail.', jail: true },
      { text: 'A shortcut through the old bazaar. Go on to Start.', to: 0 },
      { text: 'You have a ticket for the next transport line. Go there.', line: true },
      { text: 'Monsoon repairs: pay for every house and hotel you own.', house: 250, hotel: 800 },
      { text: 'Your team won the gully cricket cup.', cash: 600 },
      { text: 'A good lawyer owes you a favour. Keep this card: it gets you out of jail once.', pass: true },
      { text: 'Your cousin is getting married. Give every player a gift.', each: -200 },
    ],
    khazana: [
      { text: 'Diwali bonus.', cash: 1000 },
      { text: 'It is your birthday. Every player gives you a gift.', each: 200 },
      { text: 'Your tax refund has arrived.', cash: 700 },
      { text: 'Grandmother left you her gold bangles.', cash: 1200 },
      { text: 'The doctor sends a bill.', cash: -500 },
      { text: 'New school term. Pay the fees.', cash: -800 },
      { text: 'A bumper crop of Alphonso mangoes.', cash: 600 },
      { text: 'Your uncle knows the judge. Keep this card: it gets you out of jail once.', pass: true },
      { text: 'The air cooler ran all summer. Pay the electricity bill.', cash: -400 },
      { text: 'Your chai stall went viral.', cash: 900 },
      { text: 'A holy dip is long overdue. Take the train to Varanasi.', to: 4 },
      { text: 'A shagun envelope, with the lucky extra rupee.', cash: 501 },
    ],
  };

  /** How often a turn's roll ends on each square in the long run (two dice, the raid sends you to jail). */
  const ODDS = (() => {
    let p = new Array(N).fill(1 / N);
    for (let k = 0; k < 120; k++) {
      const q = new Array(N).fill(0);
      for (let i = 0; i < N; i++) for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) { const t = (i + a + b) % N; q[TILES[t].kind === 'raid' ? JAIL : t] += p[i] / 36; }
      p = q;
    }
    return p;
  })();
  const TWO = Array.from({ length: 13 }, (_, s) => (s < 2 ? 0 : (6 - Math.abs(7 - s)) / 36));

  // ---------- a game ----------
  const shuffled = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /**
   * Three cities each to begin with, so that a short game has regions to fight for: two of one region, whose third one is
   * still for sale, and one from elsewhere. Everybody pays their price, so nobody starts richer. Whoever has the dearest
   * pair gets the cheapest third city, and so on.
   */
  function handOut(g) {
    const threes = GROUPS.map((x) => x.tiles).filter((x) => x.length === 3), order = shuffled(threes.length).map((k) => threes[k]);
    const some = (tiles) => shuffled(tiles.length).map((k) => tiles[k]), price = (t) => TILES[t].price;
    const pairs = order.slice(0, g.n).map((x) => some(x).slice(0, 2)).sort((a, b) => price(a[0]) - price(b[0]));
    const rest = GROUPS.flatMap((x) => (order.indexOf(x.tiles) >= 0 && order.indexOf(x.tiles) < g.n ? [] : x.tiles)), ones = some(rest).slice(0, g.n).sort((a, b) => price(b) - price(a));
    shuffled(g.n).forEach((i, k) => { for (const t of [...pairs[k], ones[k]]) { g.own[t] = i; g.players[i].cash -= price(t); } });
    return g;
  }
  /** humans: one true or false per player. limit: rounds until the richest wins, 0 to play until one is left. cities: everybody begins with three. */
  function fresh({ humans, limit = 0, first = 0, cities = false }) {
    const n = humans.length;
    const g = {
      n, limit, round: 1, first: first % n, turn: first % n, phase: 'roll', dice: [1, 1], dbl: 0, steps: 0, offer: -1,
      players: humans.map((human) => ({ human: !!human, cash: START_CASH, pos: 0, jail: 0, pass: 0, rest: false, out: 0, left: 0, rent: 0, hotels: 0, asked: -9 })),
      own: new Array(N).fill(-1), lv: new Array(N).fill(0), mort: new Array(N).fill(false),
      packs: { kismat: shuffled(CARDS.kismat.length), khazana: shuffled(CARDS.khazana.length) },
      dues: [], auction: null, deal: null, haggle: 0, back: '', card: null, refused: [], rank: null,
    };
    return cities ? handOut(g) : g;
  }
  const alive = (g) => g.players.map((_, i) => i).filter((i) => !g.players[i].out);
  const setOwner = (g, set) => { const o = g.own[SETS[set][0]]; return o >= 0 && SETS[set].every((t) => g.own[t] === o) ? o : -1; };
  const inSet = (g, p, at) => SETS[SET_OF[at]].filter((t) => g.own[t] === p).length;
  const built = (g, at) => SETS[SET_OF[at]].some((t) => g.lv[t] > 0);
  const houseCost = (at) => GROUPS[TILES[at].group].house;
  const loan = (at) => TILES[at].price / 2;
  const redeemCost = (at) => round(TILES[at].price * 0.55, 10);
  /** Prices go up: from round 20 on every rent grows by a quarter every ten rounds, so a game comes to an end. */
  const boom = (g) => 1 + 0.25 * Math.max(0, Math.floor(g.round / 10) - 1);
  /** The rent of a square with its region complete or not, at a level of building (cities), or for a number of squares of its kind. */
  function rentFor(g, at, n, whole, points = 7) {
    const t = TILES[at], r = t.kind === 'line' ? LINE_RENT[n - 1] : t.kind === 'works' ? WORKS_RENT[n - 1] * points : n ? t.rent[n] : t.rent[0] * (whole ? 2 : 1);
    return round(r * boom(g), 10);
  }
  /** The rent of a square as things stand. `points`: what the dice show, for the works. */
  function rent(g, at, points = 7) {
    const t = TILES[at], o = g.own[at];
    if (o < 0 || g.mort[at]) return 0;
    return rentFor(g, at, t.kind === 'city' ? g.lv[at] : inSet(g, o, at), setOwner(g, SET_OF[at]) === o, points);
  }
  /** What a player is worth: money, cities (half when mortgaged) and buildings. */
  function worth(g, p) {
    let v = g.players[p].cash;
    for (const t of DEEDS) if (g.own[t] === p) v += TILES[t].price * (g.mort[t] ? 0.5 : 1) + (g.lv[t] ? g.lv[t] * houseCost(t) : 0);
    return v;
  }
  /** The money a player could lay hands on by selling every building and mortgaging everything. */
  function raisable(g, p) {
    let v = g.players[p].cash;
    for (const t of DEEDS) if (g.own[t] === p) v += (g.mort[t] ? 0 : loan(t)) + (g.lv[t] ? (g.lv[t] * houseCost(t)) / 2 : 0);
    return v;
  }
  const actor = (g) => (g.phase === 'auction' ? g.auction.turn : g.phase === 'debt' ? g.dues[0].who : g.phase === 'deal' ? g.deal.b : g.turn);

  // ---------- what is allowed ----------
  const mine = (g, p, at) => g.own[at] === p && !g.players[p].out;
  const canBuild = (g, p, at) => TILES[at].kind === 'city' && mine(g, p, at) && setOwner(g, SET_OF[at]) === p && g.lv[at] < HOTEL
    && SETS[SET_OF[at]].every((t) => !g.mort[t] && g.lv[t] >= g.lv[at]) && g.players[p].cash >= houseCost(at);
  const canSell = (g, p, at) => mine(g, p, at) && g.lv[at] > 0 && SETS[SET_OF[at]].every((t) => g.lv[t] <= g.lv[at]);
  const canMortgage = (g, p, at) => mine(g, p, at) && !g.mort[at] && !built(g, at);
  const canRedeem = (g, p, at) => mine(g, p, at) && g.mort[at] && g.players[p].cash >= redeemCost(at);
  /** Whether a player may change buildings and loans now. In debt only what brings money. */
  const open = (g, p) => actor(g) === p && (g.phase === 'roll' || g.phase === 'end' || g.phase === 'buy' || g.phase === 'debt');
  /** A deal: player a gives `give` and `cash` (or gets it, when negative) for `get` of player b. */
  function canDeal(g, d) {
    const A = g.players[d.a], B = g.players[d.b];
    if (!A || !B || d.a === d.b || A.out || B.out || !Number.isFinite(d.cash) || (!d.give.length && !d.get.length)) return false;
    if (A.cash < d.cash || B.cash < -d.cash) return false;
    return d.give.every((t) => g.own[t] === d.a && !built(g, t)) && d.get.every((t) => g.own[t] === d.b && !built(g, t));
  }

  /** Whether an offer may still be answered with another one. */
  const canCounter = (g) => g.phase === 'deal' && (g.haggle || 0) < HAGGLE;

  // ---------- what happens ----------
  const tell = (g, ev, t, more) => ev.push(Object.assign({ t }, more, { cash: g.players.map((p) => p.cash) }));
  const owe = (g, who, to, amount, why, at) => { if (amount > 0) g.dues.push({ who, to, amount: Math.round(amount), why, at }); };
  function gain(g, ev, p, amount, why) { g.players[p].cash += amount; tell(g, ev, 'gain', { p, amount, why }); }

  function toJail(g, ev) {
    const p = g.players[g.turn], from = p.pos;
    p.pos = JAIL; p.jail = 1; g.dbl = 0; g.steps = 0;
    tell(g, ev, 'jail', { p: g.turn, from });
    g.phase = 'end';
  }
  function go(g, ev, steps, how) {
    const p = g.players[g.turn], from = p.pos, to = (((from + steps) % N) + N) % N, pass = steps > 0 && from + steps >= N;
    p.pos = to;
    tell(g, ev, 'move', { p: g.turn, from, steps, to, how });
    if (pass) gain(g, ev, g.turn, SALARY, 'salary');
    land(g, ev);
  }
  function land(g, ev) {
    const me = g.turn, p = g.players[me], at = p.pos, t = TILES[at];
    tell(g, ev, 'land', { p: me, at });
    if (t.price) {
      if (g.own[at] < 0) g.offer = at;
      else if (g.own[at] !== me) owe(g, me, g.own[at], rent(g, at, g.dice[0] + g.dice[1]), 'rent', at);
    } else if (t.kind === 'tax') owe(g, me, -1, Math.min(TAX_MAX, round(Math.max(0, p.cash) * TAX_PART, 10)), 'tax', at);
    else if (t.kind === 'club') for (const o of alive(g)) { if (o !== me) owe(g, me, o, CLUB, 'club', at); }
    else if (t.kind === 'rest') { p.rest = true; tell(g, ev, 'rest', { p: me }); }
    else if (t.kind === 'raid') return toJail(g, ev);
    else if (t.kind === 'kismat' || t.kind === 'khazana') return draw(g, ev, t.kind);
    flow(g, ev);
  }
  function draw(g, ev, pack) {
    const me = g.turn, id = g.packs[pack].shift(), c = CARDS[pack][id], p = g.players[me];
    if (!c.pass) g.packs[pack].push(id);
    g.card = { pack, id };
    tell(g, ev, 'card', { p: me, pack, id });
    if (c.pass) p.pass++;
    if (c.cash > 0) gain(g, ev, me, c.cash, 'card');
    if (c.cash < 0) owe(g, me, -1, -c.cash, 'card');
    if (c.each) for (const o of alive(g)) if (o !== me) { if (c.each > 0) owe(g, o, me, c.each, 'gift'); else owe(g, me, o, -c.each, 'gift'); }
    if (c.house) { let due = 0; for (const t of DEEDS) if (g.own[t] === me) due += g.lv[t] === HOTEL ? c.hotel : g.lv[t] * c.house; owe(g, me, -1, due, 'card'); }
    if (c.jail) return toJail(g, ev);
    if (c.back) return go(g, ev, -c.back, 'card');
    if (c.line) return go(g, ev, ((LINES.find((t) => t > p.pos) ?? LINES[0] + N) - p.pos), 'card');
    if (c.to !== undefined) return go(g, ev, ((c.to - p.pos + N - 1) % N) + 1, 'card');
    flow(g, ev);
  }
  /** Pays what is owed and goes on with the turn, until somebody has to decide. */
  function flow(g, ev) {
    while (g.dues.length) {
      const d = g.dues[0], w = g.players[d.who];
      if (w.out || (d.to >= 0 && g.players[d.to].out)) { g.dues.shift(); continue; }
      if (w.cash < d.amount) { if (g.phase !== 'debt') tell(g, ev, 'short', { p: d.who, to: d.to, amount: d.amount }); g.phase = 'debt'; return; }
      w.cash -= d.amount;
      if (d.to >= 0) { g.players[d.to].cash += d.amount; if (d.why === 'rent') g.players[d.to].rent += d.amount; }
      tell(g, ev, 'pay', { p: d.who, to: d.to, amount: d.amount, why: d.why, at: d.at });
      g.dues.shift();
    }
    const p = g.players[g.turn];
    if (p.out) return next(g, ev);
    if (g.steps) { const s = g.steps; g.steps = 0; return go(g, ev, s); }
    if (g.offer >= 0) { g.phase = 'buy'; return; }
    g.phase = g.dbl && !p.jail && !p.rest ? 'roll' : 'end';
  }
  function next(g, ev) {
    if (g.phase === 'over') return;
    g.dbl = 0; g.offer = -1; g.card = null; g.steps = 0;
    for (;;) {
      do { g.turn = (g.turn + 1) % g.n; if (g.turn === g.first) { g.round++; if (g.round >= 20 && g.round % 10 === 0 && !(g.limit && g.round > g.limit)) tell(g, ev, 'boom', { part: Math.round((boom(g) - 1) * 100) }); } } while (g.players[g.turn].out);
      if (g.limit && g.round > g.limit) { g.round = g.limit; return finish(g, ev, 'limit'); }
      const p = g.players[g.turn];
      if (!p.rest) break;
      p.rest = false;
      tell(g, ev, 'skip', { p: g.turn });
    }
    g.phase = 'roll';
    tell(g, ev, 'turn', { p: g.turn });
  }
  function finish(g, ev, why) {
    g.phase = 'over';
    g.why = why;
    // those still in by what they are worth, then the others: who lasted longer is ahead
    g.rank = g.players.map((_, i) => i).sort((a, b) => {
      const x = g.players[a].out, y = g.players[b].out;
      return x || y ? (x && y ? y - x : x ? 1 : -1) : worth(g, b) - worth(g, a);
    });
    tell(g, ev, 'over', { p: g.rank[0] });
  }
  /** A bail card goes back under its pack. */
  function givePass(g, p) {
    p.pass--;
    for (const k of ['kismat', 'khazana']) { const id = CARDS[k].findIndex((c) => c.pass); if (!g.packs[k].includes(id)) { g.packs[k].push(id); return; } }
  }
  function bankrupt(g, ev) {
    const d = g.dues[0], who = d.who, p = g.players[who], to = d.to;
    const tiles = DEEDS.filter((t) => g.own[t] === who);
    for (const t of tiles) if (g.lv[t]) { p.cash += (g.lv[t] * houseCost(t)) / 2; g.lv[t] = 0; }
    for (const t of tiles) { g.own[t] = to; if (to < 0) g.mort[t] = false; }
    if (to >= 0) g.players[to].cash += p.cash;
    while (p.pass) givePass(g, p);
    p.cash = 0;
    p.out = g.players.filter((x) => x.out).length + 1; // the first to go is 1
    p.left = g.round;
    tell(g, ev, 'bankrupt', { p: who, to, tiles });
    g.dues = g.dues.filter((x) => x.who !== who && x.to !== who);
    const left = alive(g);
    if (left.length === 1) return finish(g, ev, 'last');
    if (g.players.some((x) => x.human) && !left.some((i) => g.players[i].human)) return finish(g, ev, 'out');
    if (who === g.turn) { g.dues = []; return next(g, ev); }
    flow(g, ev);
  }

  // ---------- auctions ----------
  const least = (g) => g.auction.bid + STEP;
  function startAuction(g, ev, at) {
    const order = []; // the player after the one who said no begins
    for (let k = 1; k <= g.n; k++) { const i = (g.turn + k) % g.n; if (!g.players[i].out) order.push(i); }
    g.auction = { at, bid: 0, by: -1, turn: -1, in: order };
    g.phase = 'auction';
    tell(g, ev, 'auction', { at });
    nextBidder(g, ev, order[order.length - 1]);
  }
  function nextBidder(g, ev, after) {
    const a = g.auction;
    let i = after;
    for (let k = 0; k < g.n; k++) {
      i = (i + 1) % g.n;
      if (!a.in.includes(i) || i === a.by) continue;
      if (g.players[i].cash < least(g)) { a.in = a.in.filter((x) => x !== i); tell(g, ev, 'drop', { p: i }); continue; }
      a.turn = i;
      return;
    }
    const { at, by, bid } = a;
    g.auction = null; g.offer = -1;
    if (by >= 0) { g.players[by].cash -= bid; g.own[at] = by; }
    tell(g, ev, 'sold', { p: by, at, amount: bid });
    flow(g, ev);
  }

  // ---------- every action there is ----------
  function act(g, a) {
    const ev = [], me = actor(g), p = g.players[me], at = a.at, no = () => { throw new Error(`not allowed: ${JSON.stringify(a)} in ${g.phase}`); };
    const want = (ok) => { if (!ok) no(); };
    switch (a.do) {
      case 'roll': {
        want(g.phase === 'roll');
        const d = [1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 6)], twin = d[0] === d[1];
        g.dice = d; g.card = null;
        tell(g, ev, 'dice', { p: me, d });
        if (p.jail) {
          if (twin) { p.jail = 0; tell(g, ev, 'free', { p: me, how: 'double' }); go(g, ev, d[0] + d[1]); }
          else if (++p.jail > 3) { p.jail = 0; owe(g, me, -1, FINE, 'fine'); g.steps = d[0] + d[1]; tell(g, ev, 'free', { p: me, how: 'served' }); flow(g, ev); }
          else { tell(g, ev, 'stay', { p: me }); g.phase = 'end'; }
        } else {
          g.dbl = twin ? g.dbl + 1 : 0;
          if (g.dbl === 3) { tell(g, ev, 'third', { p: me }); toJail(g, ev); } else go(g, ev, d[0] + d[1]);
        }
        break;
      }
      case 'fine': want(g.phase === 'roll' && p.jail && p.cash >= FINE); p.jail = 0; p.cash -= FINE; tell(g, ev, 'pay', { p: me, to: -1, amount: FINE, why: 'fine' }); tell(g, ev, 'free', { p: me, how: 'fine' }); break;
      case 'pass': {
        want(g.phase === 'roll' && p.jail && p.pass);
        p.jail = 0;
        givePass(g, p);
        tell(g, ev, 'free', { p: me, how: 'card' });
        break;
      }
      case 'buy': want(g.phase === 'buy' && p.cash >= TILES[g.offer].price); p.cash -= TILES[g.offer].price; g.own[g.offer] = me; tell(g, ev, 'buy', { p: me, at: g.offer, amount: TILES[g.offer].price }); g.offer = -1; flow(g, ev); break;
      case 'decline': want(g.phase === 'buy'); startAuction(g, ev, g.offer); break;
      case 'bid': want(g.phase === 'auction' && a.amount >= least(g) && a.amount <= p.cash); g.auction.bid = a.amount; g.auction.by = me; tell(g, ev, 'bid', { p: me, amount: a.amount }); nextBidder(g, ev, me); break;
      case 'drop': want(g.phase === 'auction'); g.auction.in = g.auction.in.filter((i) => i !== me); tell(g, ev, 'drop', { p: me }); nextBidder(g, ev, me); break;
      case 'build': want(open(g, me) && g.phase !== 'debt' && canBuild(g, me, at)); p.cash -= houseCost(at); g.lv[at]++; if (g.lv[at] === HOTEL) p.hotels++; tell(g, ev, 'build', { p: me, at, lv: g.lv[at], amount: houseCost(at) }); break;
      case 'sell': want(open(g, me) && canSell(g, me, at)); p.cash += houseCost(at) / 2; g.lv[at]--; tell(g, ev, 'sell', { p: me, at, lv: g.lv[at], amount: houseCost(at) / 2 }); break;
      case 'mortgage': want(open(g, me) && canMortgage(g, me, at)); p.cash += loan(at); g.mort[at] = true; tell(g, ev, 'mortgage', { p: me, at, amount: loan(at) }); break;
      case 'redeem': want(open(g, me) && g.phase !== 'debt' && canRedeem(g, me, at)); p.cash -= redeemCost(at); g.mort[at] = false; tell(g, ev, 'redeem', { p: me, at, amount: redeemCost(at) }); break;
      case 'offer': want(open(g, me) && a.deal.a === me && canDeal(g, a.deal)); g.deal = a.deal; g.haggle = 0; g.back = g.phase; g.phase = 'deal'; p.asked = g.round; tell(g, ev, 'offer', { p: me, deal: a.deal }); break;
      // an answer that is an offer itself: now the other one has to decide
      case 'counter': want(canCounter(g) && a.deal.a === me && a.deal.b === g.deal.a && canDeal(g, a.deal)); g.deal = a.deal; g.haggle = (g.haggle || 0) + 1; tell(g, ev, 'counter', { p: me, deal: a.deal }); break;
      case 'yes': {
        want(g.phase === 'deal' && canDeal(g, g.deal));
        const d = g.deal, A = g.players[d.a], B = g.players[d.b];
        for (const t of d.give) g.own[t] = d.b;
        for (const t of d.get) g.own[t] = d.a;
        A.cash -= d.cash; B.cash += d.cash;
        g.phase = g.back; g.deal = null;
        tell(g, ev, 'deal', { deal: d });
        break;
      }
      case 'no': { want(g.phase === 'deal'); const d = g.deal; g.refused = [...g.refused, dealKey(d)].slice(-24); g.phase = g.back; g.deal = null; tell(g, ev, 'refuse', { deal: d }); break; }
      case 'quit': want(g.phase === 'debt'); bankrupt(g, ev); break;
      case 'end': want(g.phase === 'end'); next(g, ev); break;
      default: no();
    }
    // the debt is paid as soon as the money is there
    if (g.phase === 'debt' && g.players[g.dues[0].who].cash >= g.dues[0].amount) flow(g, ev);
    return ev;
  }
  const dealKey = (d) => `${d.a}>${d.b}:${[...d.give].sort((x, y) => x - y)}/${[...d.get].sort((x, y) => x - y)}`;

  // ---------- the bots ----------
  const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
  /** Skill runs from 0 (easy) to 3 (elite); in between a bot is a mix of the two levels around it. */
  const skillOf = (level) => clamp(LEVELS.indexOf(level), 0, 3);
  const mix = (s, v) => { const i = clamp(Math.floor(s), 0, 2), f = clamp(s, 0, 3) - i; return v[i] + (v[i + 1] - v[i]) * f; };
  const wobble = (s) => Math.exp(mix(s, [0.5, 0.3, 0.07, 0]) * (rnd() + rnd() + rnd() - 1.5) * 1.6);

  const horizon = (g) => clamp(g.limit ? g.limit - g.round + 1 : 26, 1, 26);
  /** Rent a square brings in one round, at a given level of building. */
  const income = (g, at, amount, rivals) => ODDS[at] * 1.17 * amount * rivals * boom(g);
  /** The value of a set for p, if `own` says who has what. `see`: how well the bot understands sets, 0 to 1. */
  function setValue(g, own, p, set, see, cash) {
    const tiles = SETS[set], have = tiles.filter((t) => own[t] === p), n = have.length;
    if (!n) return 0;
    const rivals = alive(g).length - 1, H = horizon(g);
    let v = 0;
    for (const t of have) v += TILES[t].price * (g.mort[t] ? 0.1 : 0.55);
    if (set >= GROUPS.length) {
      for (const t of have) if (!g.mort[t]) v += income(g, t, set === GROUPS.length ? LINE_RENT[n - 1] : WORKS_RENT[n - 1] * 7, rivals) * H;
      if (set === GROUPS.length && n < tiles.length) v += 160 * n * see;
      return v;
    }
    const full = () => {
      // the best plan of building up this set with the money there is
      const cost = houseCost(tiles[0]), now = Math.min(...tiles.map((t) => g.lv[t])), purse = Math.max(cash, 0) + H * 250;
      let best = 0;
      for (let L = now; L <= HOTEL; L++) {
        const pay = (L - now) * cost * tiles.length;
        if (pay > purse && L > now) break;
        let inc = 0;
        for (const t of tiles) inc += income(g, t, L ? TILES[t].rent[L] : TILES[t].rent[0] * 2, rivals);
        best = Math.max(best, inc * H * 0.75 - pay * 0.75);
      }
      return best;
    };
    let base = 0;
    for (const t of have) if (!g.mort[t]) base += income(g, t, TILES[t].rent[0], rivals) * H;
    if (n === tiles.length) return v + base * (1 - see) + full() * see;
    v += base;
    const rest = tiles.filter((t) => own[t] !== p), free = rest.filter((t) => own[t] < 0).length, holders = new Set(rest.map((t) => own[t]).filter((o) => o >= 0));
    if (n === tiles.length - 1) v += full() * see * (free ? 0.3 : 0.2);
    else if (free === rest.length) v += full() * see * 0.08;
    // holding the one city a rival needs is worth something too
    if (holders.size === 1 && !free) v += TILES[have[0]].price * 0.3 * see;
    return v;
  }
  const holdings = (g, own, p, see, cash) => SETS.reduce((v, _, s) => v + setValue(g, own, p, s, see, cash), 0);

  /** What the squares ahead can cost: the rent that 5 in 6 rolls stay under, and the average. */
  function danger(g, p) {
    const from = g.players[p].jail ? JAIL : g.players[p].pos, all = [];
    let mean = 0;
    for (let s = 2; s <= 12; s++) {
      const at = (from + s) % N, r = g.own[at] >= 0 && g.own[at] !== p ? rent(g, at, s) : TILES[at].kind === 'tax' ? 1000 : 0;
      mean += r * TWO[s];
      all.push([r, TWO[s]]);
    }
    all.sort((a, b) => b[0] - a[0]);
    let c = 0, high = 0;
    for (const [r, q] of all) { c += q; if (c > 0.16) { high = r; break; } }
    return { mean, high };
  }
  /** The money a bot likes to keep. Weak bots keep a fixed sum, good ones look at what lies ahead. */
  function reserve(g, p, s) {
    const d = danger(g, p);
    return (1 - mix(s, [0, 0.15, 0.9, 1])) * mix(s, [4200, 2800, 1000, 600]) + mix(s, [0, 0.15, 0.9, 1]) * clamp(d.high * 0.75 + d.mean * 0.4, 400, 6000);
  }
  const sight = (s) => mix(s, [0.1, 0.35, 0.95, 1]);

  /** How much p would pay to have this square, given what everybody owns. */
  function priceFor(g, p, at, s) {
    const see = sight(s), own = g.own.slice(), cash = g.players[p].cash - TILES[at].price, before = holdings(g, own, p, see, cash);
    own[at] = p;
    let v = holdings(g, own, p, see, cash) - before;
    // keep a rival from completing a region
    if (s > 1.4) for (const o of alive(g)) if (o !== p) {
      const set = SETS[SET_OF[at]], rest = set.filter((t) => t !== at);
      if (TILES[at].kind === 'city' && rest.every((t) => g.own[t] === o)) { const w = g.own.slice(); const a = setValue(g, w, o, SET_OF[at], 1, g.players[o].cash); w[at] = o; v = Math.max(v, (setValue(g, w, o, SET_OF[at], 1, g.players[o].cash) - a) * 0.45); }
    }
    return v;
  }

  /** What a deal is worth to player p (either side), in rupees. */
  function dealGain(g, d, p, s) {
    const see = sight(s), own = g.own.slice(), me = g.players[p], q = p === d.a ? d.b : d.a, cash = p === d.a ? -d.cash : d.cash;
    const mineBefore = holdings(g, own, p, see, me.cash), theirsBefore = holdings(g, own, q, see, g.players[q].cash);
    for (const t of d.give) own[t] = d.b;
    for (const t of d.get) own[t] = d.a;
    const up = holdings(g, own, p, see, me.cash + cash) - mineBefore, theirs = holdings(g, own, q, see, g.players[q].cash - cash) - theirsBefore;
    let v = up + cash;
    // giving a rival a whole region is dangerous, and more so the fewer rivals there are
    if (theirs > 0) v -= theirs * mix(s, [0, 0.12, 0.35, 0.45]) * (alive(g).length === 2 ? 1.5 : 1);
    const low = reserve(g, p, s);
    if (me.cash + cash < low && cash < 0) v -= (low - me.cash - cash) * 0.4;
    return v;
  }
  const fee = (d) => Math.max(100, 0.04 * [...d.give, ...d.get].reduce((v, t) => v + TILES[t].price, 0));
  /** A bot's answer to a deal, and how much more money it would take to say yes (0: no amount will do). */
  function answer(g, d, s) {
    const least = fee(d), v = dealGain(g, d, d.b, s);
    if (v >= least) return { yes: true, more: 0 };
    for (let more = 100; more <= g.players[d.a].cash - d.cash; more += more < 2000 ? 100 : 500) {
      const e = Object.assign({}, d, { cash: d.cash + more });
      if (dealGain(g, e, d.b, s) >= least) return { yes: false, more };
    }
    return { yes: false, more: 0 };
  }
  /** The offer on the table, with the money that would make the bot who was asked say yes: { do: 'counter', deal }, or null. */
  function haggle(g, s) {
    const d = g.deal, { yes, more } = canCounter(g) ? answer(g, d, s) : { yes: true };
    return yes || !more ? null : { do: 'counter', deal: { a: d.b, b: d.a, give: [...d.get], get: [...d.give], cash: -(d.cash + more) } };
  }
  /** Looks for a deal that helps p and that the other side should like as well. */
  function findDeal(g, p, s) {
    if (s < 0.4 || dreaming) return null;
    const me = g.players[p];
    if (g.round - me.asked < (s < 1.5 ? 4 : 2)) return null;
    let best = null, top = mix(s, [900, 700, 300, 200]);
    for (const q of alive(g)) {
      if (q === p) continue;
      const him = g.players[q];
      if (him.human && g.round - me.asked < 3) continue;
      const wants = []; // q's squares that would complete or grow one of p's sets
      SETS.forEach((set, k) => {
        const get = set.filter((t) => g.own[t] === q), have = set.filter((t) => g.own[t] === p).length;
        if (!get.length || !have || set.some((t) => g.lv[t])) return;
        if (get.length + have === set.length || k >= GROUPS.length) wants.push(k >= GROUPS.length ? [get[0]] : get);
      });
      if (!wants.length) continue;
      const gives = [[]];
      SETS.forEach((set) => {
        if (set.some((t) => g.lv[t])) return;
        const have = set.filter((t) => g.own[t] === p);
        if (have.length && have.length < set.length) { gives.push(have); if (have.length > 1) gives.push([have[0]]); }
      });
      for (const get of wants) for (const give of gives) {
        if (give.length && SET_OF[give[0]] === SET_OF[get[0]]) continue;
        const d = { a: p, b: q, give, get, cash: 0 };
        if (g.refused.includes(dealKey(d)) || !canDeal(g, d)) continue;
        // the money that makes it fair for the other side, as a good player would see it
        const v = dealGain(g, d, q, 2.5), need = fee(d) * (him.human ? 2.5 : 1.2) - v;
        d.cash = need > 0 ? Math.ceil((need * 1.1) / 100) * 100 : -Math.floor(Math.min(-need * 0.6, Math.max(0, him.cash - 1500)) / 100) * 100;
        if (!canDeal(g, d) || me.cash - d.cash < reserve(g, p, s) * 0.6) continue;
        const won = dealGain(g, d, p, s);
        if (won > top) { top = won; best = d; }
      }
    }
    return best;
  }
  /** Where the next house should go: the best rent for the money. */
  function bestBuild(g, p, s) {
    let best = -1, top = 0;
    for (const t of DEEDS) {
      if (!canBuild(g, p, t)) continue;
      const c = houseCost(t), r = TILES[t].rent, now = g.lv[t] ? r[g.lv[t]] : r[0] * 2;
      // look two steps ahead: the second and third house are the ones that pay
      const one = r[g.lv[t] + 1] - now, two = g.lv[t] + 2 <= HOTEL ? (r[g.lv[t] + 2] - now) / 2 : one;
      const v = (Math.max(one, two) * ODDS[t]) / c * (s < 1 ? wobble(s) : 1);
      if (v > top) { top = v; best = t; }
    }
    return best;
  }
  /** The next step to raise money: what hurts least first. */
  function raise(g, p, s) {
    const loans = DEEDS.filter((t) => canMortgage(g, p, t)), due = g.phase === 'debt' ? g.dues[0].amount - g.players[p].cash : 0;
    const cost = (t) => {
      const whole = setOwner(g, SET_OF[t]) === p && TILES[t].kind === 'city', near = inSet(g, p, t) === SETS[SET_OF[t]].length - 1;
      return (whole ? 6 : near ? 2 : 1) * (rent(g, t) * ODDS[t] * 100 + 40) / loan(t) + (loan(t) < due ? 0.02 : 0);
    };
    const houses = DEEDS.filter((t) => canSell(g, p, t));
    const spare = loans.filter((t) => setOwner(g, SET_OF[t]) !== p || TILES[t].kind !== 'city').sort((a, b) => (s < 0.5 ? rnd() - 0.5 : cost(a) - cost(b)));
    if (spare.length) return { do: 'mortgage', at: spare[0] };
    if (houses.length) {
      const loss = (t) => ((TILES[t].rent[g.lv[t]] - (g.lv[t] > 1 ? TILES[t].rent[g.lv[t] - 1] : TILES[t].rent[0] * 2)) * ODDS[t]) / houseCost(t);
      return { do: 'sell', at: houses.sort((a, b) => loss(a) - loss(b))[0] };
    }
    if (loans.length) return { do: 'mortgage', at: loans.sort((a, b) => cost(a) - cost(b))[0] };
    return null;
  }

  // ---------- looking ahead ----------
  // From skill 2.4 on a bot doesn't trust its rules of thumb for the decisions that matter: it plays the next rounds out
  // many times, with every choice and the same dice for each, and takes the one that leaves it best off.
  const AHEAD = { tries: 48, rounds: 10 };
  let dreaming = false;
  function seeded(a) {
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const copy = (g) => Object.assign({}, g, {
    players: g.players.map((p) => Object.assign({}, p, { human: false })), own: g.own.slice(), lv: g.lv.slice(), mort: g.mort.slice(), dice: g.dice.slice(),
    packs: { kismat: g.packs.kismat.slice(), khazana: g.packs.khazana.slice() }, dues: g.dues.map((d) => Object.assign({}, d)), auction: g.auction && Object.assign({}, g.auction, { in: g.auction.in.slice() }), refused: [],
  });
  /** How well p stands, 0 to 1: their part of everything there is, with what the regions will still bring. */
  function standing(g, p) {
    if (g.players[p].out) return 0;
    let all = 0, own = 0;
    for (const i of alive(g)) { const v = g.players[i].cash + holdings(g, g.own, i, 1, g.players[i].cash) + DEEDS.reduce((x, t) => x + (g.own[t] === i && g.lv[t] ? g.lv[t] * houseCost(t) * 0.5 : 0), 0); all += v; if (i === p) own = v; }
    return own / all;
  }
  function lookAhead(g, options, s) {
    const tries = Math.round(AHEAD.tries * clamp((s - 2.2) / 0.8, 0.1, 1)), me = actor(g), real = rnd, base = Math.floor(real() * 1e9), sum = options.map(() => 0);
    dreaming = true;
    try {
      for (let k = 0; k < tries; k++) options.forEach((a, i) => {
        rnd = seeded(base + k * 7919);
        const w = copy(g);
        // the cards still to come are unknown to the bot as well
        for (const x of ['kismat', 'khazana']) w.packs[x].sort(() => rnd() - 0.5);
        act(w, a);
        if (a.do === 'offer') act(w, { do: 'yes' });
        for (let n = 0, end = g.round + AHEAD.rounds; n < 900 && w.phase !== 'over' && w.round < end && !w.players[me].out; n++) act(w, bot(w, 2));
        sum[i] += w.phase === 'over' ? (w.rank[0] === me ? 1 : 0) : standing(w, me);
      });
    } finally { rnd = real; dreaming = false; }
    // the first option is the rule of thumb: another one has to be clearly better
    let best = 0;
    options.forEach((_, i) => { if (sum[i] > sum[best] + (best ? 0 : 0.004 * tries)) best = i; });
    return options[best];
  }
  /** The choices worth thinking about now; the first is what the rules of thumb say. */
  function choices(g, a) {
    const me = actor(g), p = g.players[me], out = [a], add = (b) => { if (!out.some((x) => JSON.stringify(x) === JSON.stringify(b))) out.push(b); };
    if (g.phase === 'deal') { if (canDeal(g, g.deal)) { add({ do: 'yes' }); } add({ do: 'no' }); }
    if (g.phase === 'buy' && a.do !== 'mortgage') { if (p.cash >= TILES[g.offer].price) add({ do: 'buy' }); add({ do: 'decline' }); }
    if (g.phase === 'auction') { if (p.cash >= g.auction.bid + STEP && g.auction.bid < TILES[g.auction.at].price * 2.5) add({ do: 'bid', amount: g.auction.bid + STEP }); add({ do: 'drop' }); }
    if (g.phase === 'roll' && p.jail) { if (p.cash >= FINE) add({ do: 'fine' }); add({ do: 'roll' }); }
    if ((g.phase === 'roll' || g.phase === 'end') && !p.jail && (a.do === 'build' || a.do === 'offer' || a.do === g.phase)) {
      const b = bestBuild(g, me, 3);
      if (b >= 0) add({ do: 'build', at: b });
      add({ do: g.phase });
    }
    return out;
  }

  /** The action of whoever has to decide now, played at skill s. */
  function bot(g, s) {
    const a = habit(g, s);
    if (dreaming || s < 2.4) return a;
    const all = choices(g, a);
    return all.length > 1 ? lookAhead(g, all, s) : a;
  }
  /** The same by rules of thumb. */
  function habit(g, s) {
    const me = actor(g), p = g.players[me];
    if (g.phase === 'deal') return { do: answer(g, g.deal, s).yes ? 'yes' : 'no' };
    if (g.phase === 'debt') return raisable(g, me) < g.dues[0].amount ? { do: 'quit' } : raise(g, me, s) || { do: 'quit' };
    if (g.phase === 'auction') {
      const a = g.auction, v = priceFor(g, me, a.at, s) * mix(s, [0.75, 0.85, 0.95, 1]) * (1 + (wobble(s) - 1) * 0.4), top = Math.min(p.cash - reserve(g, me, s) * mix(s, [1, 0.8, 0.6, 0.6]), v), least = a.bid + STEP;
      if (top < least) return { do: 'drop' };
      return { do: 'bid', amount: clamp(round(a.bid + Math.max(STEP, (top - a.bid) * (0.25 + rnd() * 0.2)), 100), least, Math.max(least, Math.floor(top / 100) * 100)) };
    }
    if (g.phase === 'buy') {
      const at = g.offer, price = TILES[at].price, keep = reserve(g, me, s), v = priceFor(g, me, at, s);
      if (p.cash >= price) {
        if (rnd() < mix(s, [0.3, 0.12, 0, 0])) return { do: 'decline' };
        const left = p.cash - price, strong = v > price * 1.6;
        // below the reserve only for a square that matters; loans can cover the rest
        if (left >= keep * (strong ? 0.35 : 0.7) || (s > 1.5 && v > price && raisable(g, me) - price > keep * 1.6)) return { do: 'buy' };
      } else if (s > 1.4 && v > price * 1.5 && raisable(g, me) * 0.8 > price + keep) {
        const r = DEEDS.filter((t) => canMortgage(g, me, t) && setOwner(g, SET_OF[t]) !== me);
        if (r.length) return { do: 'mortgage', at: r.sort((a, b) => inSet(g, me, a) - inSet(g, me, b) || TILES[b].price - TILES[a].price)[0] };
      }
      return { do: 'decline' };
    }
    // before the roll and at the end of a turn
    if (g.phase === 'roll' && p.jail) {
      const free = DEEDS.filter((t) => g.own[t] < 0).length, out = s < 0.8 ? rnd() < 0.3 : free > 6 || danger(g, me).mean < 450;
      if (out && p.pass) return { do: 'pass' };
      if (out && p.cash >= FINE + reserve(g, me, s) * 0.5) return { do: 'fine' };
      return { do: 'roll' };
    }
    if (g.dbl === 0 || g.phase === 'end') {
      const d = findDeal(g, me, s);
      if (d) return { do: 'offer', deal: d };
      const keep = reserve(g, me, s), b = bestBuild(g, me, s);
      if (b >= 0 && p.cash - houseCost(b) >= keep && (s >= 1 || g.phase === 'end') && (s >= 0.8 || rnd() < 0.35 + s * 0.6)) return { do: 'build', at: b };
      // a whole region without loans first, then the rest when there is money to spare
      const loans = DEEDS.filter((t) => canRedeem(g, me, t)).sort((a, c) => (setOwner(g, SET_OF[c]) === me) - (setOwner(g, SET_OF[a]) === me) || TILES[c].price - TILES[a].price);
      if (loans.length && p.cash - redeemCost(loans[0]) >= keep * (setOwner(g, SET_OF[loans[0]]) === me ? 1 : 1.5) + (b >= 0 ? houseCost(b) : 0)) return { do: 'redeem', at: loans[0] };
    }
    return { do: g.phase };
  }

  // ---------- the adaptive level ----------
  /**
   * The skill of a bot on the adaptive level. `base` is how strong the player has been over the last games; on top of it
   * comes how this game goes: bots play better while the person is ahead of them, and loosen up while they trail.
   */
  function adapt(g, base) {
    const left = alive(g), people = left.filter((i) => g.players[i].human), bots = left.filter((i) => !g.players[i].human);
    if (!people.length || !bots.length) return clamp(base, 0, 3);
    const top = Math.max(...people.map((i) => worth(g, i))), foe = Math.max(...bots.map((i) => worth(g, i)));
    return clamp(base + clamp(((top - foe) / (top + foe)) * 5, -1.5, 1.5), 0, 3);
  }
  /**
   * The base after a game: a step up for a win, a smaller one down for a loss (several bots share the wins). It may go past
   * both ends of the skills: against somebody who keeps winning the bots then stay at their best even while they are ahead, and
   * against a beginner they stay easy even while they trail.
   */
  const BASE_MIN = -1.5, BASE_MAX = 4.5;
  const learn = (base, won, players) => clamp(base + (won ? 0.45 : -0.45 / Math.max(1, players - 1) - 0.1), BASE_MIN, BASE_MAX);

  const API = {
    START_CASH, SALARY, FINE, CLUB, TAX_MAX, HOTEL, STEP, HAGGLE, GROUPS, TILES, N, JAIL, LINES, WORKS, DEEDS, SETS, SET_OF, LINE_RENT, WORKS_RENT, CARDS, ODDS, LEVELS,
    setRandom(f) { rnd = f; }, fresh, alive, setOwner, inSet, built, houseCost, loan, redeemCost, boom, rentFor, rent, worth, raisable, actor, canBuild, canSell, canMortgage, canRedeem, canDeal, canCounter, open, act,
    skillOf, AHEAD, BASE_MIN, BASE_MAX, bot, answer, haggle, dealGain, raise, adapt, learn, danger,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else window.TycoonEngine = API;
})();
