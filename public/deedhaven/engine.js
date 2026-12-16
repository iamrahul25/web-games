/*
 * Deedhaven: the harbour, the rules and the bots. No DOM, so `npm run check:deedhaven` can run it in Node.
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

  // Money is counted in clams. WIND is the number of wind tokens at the start, WIND_MAX the most a player can hold.
  const START_CASH = 1200, SALARY = 120, PILOT = 60, DUES_PART = 0.1, DUES_MAX = 120, TOP = 4, WIND = 2, WIND_MAX = 3, CLEAR = 8, FESTIVAL = 1.5;

  // ---------- the harbour ----------
  /** The six districts. `floor` is the price of one floor. */
  const DISTRICTS = [
    { name: 'Old Nets', floor: 40 }, { name: 'Gull Hill', floor: 60 }, { name: 'The Ropeworks', floor: 80 },
    { name: 'Glass Gardens', floor: 105 }, { name: 'Clock Quarter', floor: 130 }, { name: 'Pearl Shore', floor: 165 },
  ];
  /** Rent as parts of the price: the plain cottage, then one to four floors on top of it. */
  const PARTS = [0.13, 0.45, 1.1, 1.95, 2.9];
  /** What owning one, two or three plots of a district does to the rent of a plain cottage, and how high they may go. */
  const SHARE = [0, 1, 1.5, 2], CAP = [0, 0, 2, 4];
  // the second name is the short one, for small screens
  const plot = (name, code, group, price) => ({ kind: 'plot', name, code, group, price, rent: PARTS.map((p, i) => round(price * p * (1.1 - group * 0.025), i ? 5 : 1)) });
  const ferry = (name, code) => ({ kind: 'ferry', name, code, price: 150 });
  const spot = (kind, name, code) => ({ kind, name, code: code || name });
  const TILES = [
    spot('gate', 'Harbour Gate', 'Gate'),
    plot('Eel Alley', 'Eel', 0, 60), plot('Cork Lane', 'Cork', 0, 70), spot('bottle', 'Bottle'), plot('Barnacle Steps', 'Barnacle', 0, 80), spot('dues', 'Harbour Dues', 'Dues'), plot('Feather Rise', 'Feather', 1, 100),
    spot('break', 'Breakwater', 'Breeze'),
    plot('Crumb Corner', 'Crumb', 1, 110), plot('Weathervane Walk', 'Vane', 1, 120), ferry('Heron Ferry', 'Heron'), plot('Twine Yard', 'Twine', 2, 140), plot('Hemp Street', 'Hemp', 2, 150), plot('Bosun’s Loft', 'Bosun', 2, 165),
    spot('lantern', 'Lantern Square', 'Lantern'),
    plot('Fern House', 'Fern', 3, 185), plot('Orchid Arcade', 'Orchid', 3, 195), ferry('Turtle Ferry', 'Turtle'), plot('Dewdrop Court', 'Dewdrop', 3, 210), spot('bottle', 'Bottle'), plot('Pendulum Place', 'Pendulum', 4, 235),
    spot('fog', 'Fog Bank', 'Fog'),
    plot('Brass Mews', 'Brass', 4, 245), plot('Midnight Tower', 'Midnight', 4, 265), plot('Coral Crescent', 'Coral', 5, 290), ferry('Narwhal Ferry', 'Narwhal'), plot('Opal Terrace', 'Opal', 5, 310), plot('Admiral’s Folly', 'Admiral', 5, 340),
  ];
  const N = TILES.length, FOG = 21, SIDE = 7;
  const FERRIES = [], DEEDS = [];
  TILES.forEach((t, i) => {
    if (t.kind === 'plot') (DISTRICTS[t.group].tiles = DISTRICTS[t.group].tiles || []).push(i);
    if (t.kind === 'ferry') FERRIES.push(i);
    if (t.price) DEEDS.push(i);
  });
  const FERRY_RENT = [0, 30, 75, 150];
  /** Everything that belongs together: the districts and the ferries. */
  const SETS = [...DISTRICTS.map((d) => d.tiles), FERRIES], ROUTES = DISTRICTS.length;
  const SET_OF = TILES.map((_, i) => SETS.findIndex((s) => s.includes(i)));

  /** Messages in bottles. cash: from or to the bank. each: from every other player (or to them, when negative). to: a square. */
  const CARDS = [
    { text: 'A mermaid pays back an old debt, with interest.', cash: 80 },
    { text: 'Your kite wins the rooftop race.', cash: 60 },
    { text: 'The pocket watch in your attic turns out to be gold.', cash: 100 },
    { text: 'Your pickled seaweed is suddenly in fashion.', cash: 70 },
    { text: 'The lamplighters are on strike. Buy your own oil.', cash: -50 },
    { text: 'A whale sneezed on your washing line.', cash: -40 },
    { text: 'Your cellar has sprung a leak. Call the plumber.', cash: -70 },
    { text: 'The map in this bottle leads to Admiral’s Folly.', to: 27 },
    { text: 'Fresh buns! Follow your nose to Crumb Corner.', to: 8 },
    { text: 'The harbour master waves you through to the Harbour Gate.', to: 0 },
    { text: 'The tide turns. Drift back three squares.', back: 3 },
    { text: 'You hear a horn. Board the next ferry.', ferry: true },
    { text: 'Thick fog rolls in, and you end up on the Fog Bank.', fog: true },
    { text: 'A fair wind fills your sails.', wind: 1 },
    { text: 'You run the harbour raffle. Every player buys a ticket.', each: 30 },
    { text: 'You bet on the wrong seagull. Pay every player.', each: -25 },
    { text: 'Storm damage. Pay for every floor you have built.', floor: 15 },
    { text: 'The lantern keeper hands you the ladder.', lantern: true },
  ];

  /** How often a turn ends on each square in the long run. */
  const TWO = Array.from({ length: 13 }, (_, s) => (s < 2 ? 0 : (6 - Math.abs(7 - s)) / 36));
  const ODDS = (() => {
    let p = new Array(N).fill(1 / N);
    for (let k = 0; k < 120; k++) {
      const q = new Array(N).fill(0);
      for (let i = 0; i < N; i++) for (let s = 2; s <= 12; s++) q[(i + s) % N] += p[i] * TWO[s];
      p = q;
    }
    return p;
  })();

  // ---------- a game ----------
  const shuffled = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /** humans: one true or false per player. limit: rounds until the richest wins, 0 to play until one is left. */
  function fresh({ humans, limit = 0, first = 0 }) {
    const n = humans.length;
    return {
      n, limit, round: 1, first: first % n, turn: first % n, phase: 'roll', dice: [3, 4], offer: -1, hang: false, lantern: -1,
      players: humans.map((human) => ({ human: !!human, cash: START_CASH, pos: 0, fog: 0, wind: WIND, out: 0, left: 0, rent: 0, tops: 0, asked: -9 })),
      own: new Array(N).fill(-1), lv: new Array(N).fill(0), pawn: new Array(N).fill(false),
      pack: shuffled(CARDS.length), dues: [], auction: null, deal: null, back: '', refused: [], rank: null,
    };
  }
  const alive = (g) => g.players.map((_, i) => i).filter((i) => !g.players[i].out);
  const count = (g, p, set, own = g.own) => SETS[set].reduce((n, t) => n + (own[t] === p), 0);
  const floorCost = (at) => DISTRICTS[TILES[at].group].floor;
  const loan = (at) => TILES[at].price / 2;
  const redeemCost = (at) => Math.ceil(TILES[at].price * 0.55);
  /** Prices go up: from round 15 on every rent grows by 30% every eight rounds, so a game comes to an end. */
  const boom = (g) => 1 + 0.3 * Math.max(0, Math.floor((g.round - 7) / 8));
  /** The rent of a square when its owner has n of its set and it has lv floors. */
  function rentFor(g, at, n, lv = 0, lit = g.lantern === TILES[at].group) {
    const t = TILES[at];
    if (t.kind === 'ferry') return Math.round(FERRY_RENT[n] * boom(g));
    return Math.round((lv ? t.rent[lv] : t.rent[0] * SHARE[n]) * (lit ? FESTIVAL : 1) * boom(g));
  }
  const rent = (g, at) => (g.own[at] < 0 || g.pawn[at] ? 0 : rentFor(g, at, count(g, g.own[at], SET_OF[at]), g.lv[at]));
  /** What a player is worth: money, squares (half when pawned) and floors. */
  function worth(g, p) {
    let v = g.players[p].cash;
    for (const t of DEEDS) if (g.own[t] === p) v += TILES[t].price * (g.pawn[t] ? 0.5 : 1) + (g.lv[t] ? g.lv[t] * floorCost(t) : 0);
    return Math.round(v);
  }
  /** What one floor brings when it is sold. */
  const salvage = (at) => Math.floor(floorCost(at) / 2);
  /** The money a player could lay hands on by selling every floor and pawning everything. */
  function raisable(g, p) {
    let v = g.players[p].cash;
    for (const t of DEEDS) if (g.own[t] === p) v += (g.pawn[t] ? 0 : Math.floor(loan(t))) + (g.lv[t] ? g.lv[t] * salvage(t) : 0);
    return v;
  }
  const bidder = (g) => g.auction.order.find((i) => g.auction.bids[i] === undefined);
  const actor = (g) => (g.phase === 'auction' ? bidder(g) : g.phase === 'debt' ? g.dues[0].who : g.phase === 'deal' ? g.deal.b : g.turn);

  // ---------- what is allowed ----------
  const mine = (g, p, at) => g.own[at] === p && !g.players[p].out;
  const floors = (g, p, set) => SETS[set].some((t) => g.own[t] === p && g.lv[t] > 0);
  const cap = (g, p, at) => (TILES[at].kind === 'plot' ? CAP[count(g, p, SET_OF[at])] : 0);
  const canBuild = (g, p, at) => mine(g, p, at) && !g.pawn[at] && g.lv[at] < cap(g, p, at) && g.players[p].cash >= floorCost(at);
  const canSell = (g, p, at) => mine(g, p, at) && g.lv[at] > 0;
  const canPawn = (g, p, at) => mine(g, p, at) && !g.pawn[at] && !g.lv[at];
  const canRedeem = (g, p, at) => mine(g, p, at) && g.pawn[at] && g.players[p].cash >= redeemCost(at);
  /** A square can change hands unless its owner has floors in that district. */
  const loose = (g, at) => g.own[at] >= 0 && !floors(g, g.own[at], SET_OF[at]);
  /** Whether a player may change floors and loans now. In debt only what brings money. */
  const open = (g, p) => actor(g) === p && (g.phase === 'roll' || g.phase === 'end' || g.phase === 'buy' || g.phase === 'debt');
  /** A deal: player a gives `give` and `cash` (or gets it, when negative) for `get` of player b. */
  function canDeal(g, d) {
    const A = g.players[d.a], B = g.players[d.b];
    if (!A || !B || d.a === d.b || A.out || B.out || !Number.isInteger(d.cash) || (!d.give.length && !d.get.length)) return false;
    if (A.cash < d.cash || B.cash < -d.cash) return false;
    return d.give.every((t) => g.own[t] === d.a && loose(g, t)) && d.get.every((t) => g.own[t] === d.b && loose(g, t));
  }

  // ---------- what happens ----------
  const tell = (g, ev, t, more) => ev.push(Object.assign({ t }, more, { cash: g.players.map((p) => p.cash) }));
  const owe = (g, who, to, amount, why, at) => { if (amount > 0) g.dues.push({ who, to, amount: Math.round(amount), why, at }); };
  function gain(g, ev, p, amount, why) { g.players[p].cash += amount; tell(g, ev, 'gain', { p, amount, why }); }
  function blow(g, ev, p, why) { if (g.players[p].wind >= WIND_MAX) return; g.players[p].wind++; tell(g, ev, 'wind', { p, why }); }

  function go(g, ev, steps, how) {
    const p = g.players[g.turn], from = p.pos, to = (((from + steps) % N) + N) % N, pass = steps > 0 && from + steps >= N;
    p.pos = to;
    tell(g, ev, 'move', { p: g.turn, from, steps, to, how });
    if (pass) gain(g, ev, g.turn, SALARY, 'salary');
    land(g, ev);
  }
  function intoFog(g, ev) {
    const p = g.players[g.turn], from = p.pos;
    p.pos = FOG; p.fog = 1;
    tell(g, ev, 'fog', { p: g.turn, from });
    flow(g, ev);
  }
  function land(g, ev) {
    const me = g.turn, p = g.players[me], at = p.pos, t = TILES[at];
    tell(g, ev, 'land', { p: me, at });
    if (t.price) {
      if (g.own[at] < 0) g.offer = at;
      else if (g.own[at] !== me) owe(g, me, g.own[at], rent(g, at), 'rent', at);
    } else if (t.kind === 'dues') owe(g, me, -1, Math.min(DUES_MAX, Math.round(p.cash * DUES_PART)), 'dues', at);
    else if (t.kind === 'break') blow(g, ev, me, 'break');
    else if (t.kind === 'lantern') g.hang = true;
    else if (t.kind === 'fog') return intoFog(g, ev);
    else if (t.kind === 'bottle') return draw(g, ev);
    flow(g, ev);
  }
  function draw(g, ev) {
    const me = g.turn, id = g.pack.shift(), c = CARDS[id], p = g.players[me];
    g.pack.push(id);
    tell(g, ev, 'card', { p: me, id });
    if (c.cash > 0) gain(g, ev, me, c.cash, 'card');
    if (c.cash < 0) owe(g, me, -1, -c.cash, 'card');
    if (c.each) for (const o of alive(g)) if (o !== me) { if (c.each > 0) owe(g, o, me, c.each, 'gift'); else owe(g, me, o, -c.each, 'gift'); }
    if (c.floor) owe(g, me, -1, c.floor * DEEDS.reduce((n, t) => n + (g.own[t] === me ? g.lv[t] : 0), 0), 'card');
    if (c.wind) blow(g, ev, me, 'card');
    if (c.lantern) g.hang = true;
    if (c.fog) return intoFog(g, ev);
    if (c.back) return go(g, ev, -c.back, 'card');
    if (c.ferry) return go(g, ev, (FERRIES.find((t) => t > p.pos) ?? FERRIES[0] + N) - p.pos, 'card');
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
    if (g.players[g.turn].out) return next(g, ev);
    g.phase = g.hang ? 'lantern' : g.offer >= 0 ? 'buy' : 'end';
  }
  function next(g, ev) {
    if (g.phase === 'over') return;
    g.offer = -1; g.hang = false;
    do { g.turn = (g.turn + 1) % g.n; if (g.turn === g.first) { g.round++; if (g.round >= 15 && g.round % 8 === 7 && !(g.limit && g.round > g.limit)) tell(g, ev, 'boom', { part: Math.round((boom(g) - 1) * 100) }); } } while (g.players[g.turn].out);
    if (g.limit && g.round > g.limit) { g.round = g.limit; return finish(g, ev, 'limit'); }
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
  function bankrupt(g, ev) {
    const d = g.dues[0], who = d.who, p = g.players[who], to = d.to, tiles = DEEDS.filter((t) => g.own[t] === who);
    for (const t of tiles) {
      if (g.lv[t]) { p.cash += g.lv[t] * salvage(t); g.lv[t] = 0; }
      g.own[t] = to;
      if (to < 0) g.pawn[t] = false;
    }
    if (to >= 0) g.players[to].cash += p.cash;
    p.cash = 0; p.wind = 0;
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
  // Everybody writes down one bid, nobody sees the others', and the highest one pays what it says.
  const LEAST = 10;
  function startAuction(g, ev, at) {
    const order = []; // the player after the one who said no begins; equal bids go to who was first
    for (let k = 1; k <= g.n; k++) { const i = (g.turn + k) % g.n; if (!g.players[i].out) order.push(i); }
    g.auction = { at, order, bids: {} };
    for (const i of order) if (g.players[i].cash < LEAST) g.auction.bids[i] = 0;
    g.phase = 'auction';
    tell(g, ev, 'auction', { at });
    if (bidder(g) === undefined) closeAuction(g, ev);
  }
  function closeAuction(g, ev) {
    const { at, order, bids } = g.auction;
    let by = -1, best = 0;
    for (const i of order) if (bids[i] > best) { best = bids[i]; by = i; }
    g.auction = null; g.offer = -1;
    tell(g, ev, 'open', { at, order, bids, by });
    if (by >= 0) { g.players[by].cash -= best; g.own[at] = by; }
    tell(g, ev, 'sold', { p: by, at, amount: best });
    flow(g, ev);
  }

  // ---------- every action there is ----------
  function act(g, a) {
    const ev = [], me = actor(g), p = g.players[me], at = a.at, no = () => { throw new Error(`not allowed: ${JSON.stringify(a)} in ${g.phase}`); };
    const want = (ok) => { if (!ok) no(); };
    switch (a.do) {
      case 'roll': {
        want(g.phase === 'roll');
        const d = [1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 6)], sum = d[0] + d[1];
        g.dice = d;
        tell(g, ev, 'dice', { p: me, d });
        if (p.fog) {
          if (sum >= CLEAR) { p.fog = 0; tell(g, ev, 'clear', { p: me, how: 'roll' }); go(g, ev, sum); }
          else if (++p.fog > 2) { p.fog = 0; tell(g, ev, 'clear', { p: me, how: 'lift' }); g.phase = 'end'; }
          else { tell(g, ev, 'stay', { p: me }); g.phase = 'end'; }
        } else {
          if (d[0] === d[1]) blow(g, ev, me, 'double');
          if (p.wind) g.phase = 'shift'; else go(g, ev, sum);
        }
        break;
      }
      // after the roll: go as far as the dice say, or spend a wind token on one square more or less
      case 'go': want(g.phase === 'shift' && [-1, 0, 1].includes(a.by)); if (a.by) { p.wind--; tell(g, ev, 'shift', { p: me, by: a.by }); } go(g, ev, g.dice[0] + g.dice[1] + a.by); break;
      case 'pilot': want(g.phase === 'roll' && p.fog && p.cash >= PILOT); p.fog = 0; p.cash -= PILOT; tell(g, ev, 'pay', { p: me, to: -1, amount: PILOT, why: 'pilot' }); tell(g, ev, 'clear', { p: me, how: 'pilot' }); break;
      case 'breeze': want(g.phase === 'roll' && p.fog && p.wind); p.fog = 0; p.wind--; tell(g, ev, 'clear', { p: me, how: 'wind' }); break;
      case 'hang': want(g.phase === 'lantern' && a.set >= 0 && a.set < ROUTES); g.lantern = a.set; g.hang = false; tell(g, ev, 'hang', { p: me, set: a.set }); flow(g, ev); break;
      case 'buy': want(g.phase === 'buy' && p.cash >= TILES[g.offer].price); p.cash -= TILES[g.offer].price; g.own[g.offer] = me; tell(g, ev, 'buy', { p: me, at: g.offer, amount: TILES[g.offer].price }); g.offer = -1; flow(g, ev); break;
      case 'decline': want(g.phase === 'buy'); startAuction(g, ev, g.offer); break;
      case 'bid': want(g.phase === 'auction' && Number.isInteger(a.amount) && (a.amount === 0 || a.amount >= LEAST) && a.amount <= p.cash); g.auction.bids[me] = a.amount; tell(g, ev, 'sealed', { p: me }); if (bidder(g) === undefined) closeAuction(g, ev); break;
      case 'build': want(open(g, me) && g.phase !== 'debt' && canBuild(g, me, at)); p.cash -= floorCost(at); g.lv[at]++; if (g.lv[at] === TOP) p.tops++; tell(g, ev, 'build', { p: me, at, lv: g.lv[at], amount: floorCost(at) }); break;
      case 'sell': want(open(g, me) && canSell(g, me, at)); p.cash += salvage(at); g.lv[at]--; tell(g, ev, 'sell', { p: me, at, lv: g.lv[at], amount: salvage(at) }); break;
      case 'pawn': want(open(g, me) && canPawn(g, me, at)); p.cash += Math.floor(loan(at)); g.pawn[at] = true; tell(g, ev, 'pawn', { p: me, at, amount: Math.floor(loan(at)) }); break;
      case 'redeem': want(open(g, me) && g.phase !== 'debt' && canRedeem(g, me, at)); p.cash -= redeemCost(at); g.pawn[at] = false; tell(g, ev, 'redeem', { p: me, at, amount: redeemCost(at) }); break;
      case 'offer': want(open(g, me) && a.deal.a === me && canDeal(g, a.deal)); g.deal = a.deal; g.back = g.phase; g.phase = 'deal'; p.asked = g.round; tell(g, ev, 'offer', { p: me, deal: a.deal }); break;
      case 'yes': {
        want(g.phase === 'deal' && canDeal(g, g.deal));
        const d = g.deal;
        for (const t of d.give) g.own[t] = d.b;
        for (const t of d.get) g.own[t] = d.a;
        g.players[d.a].cash -= d.cash; g.players[d.b].cash += d.cash;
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
  const sight = (s) => mix(s, [0.1, 0.4, 0.95, 1]);

  const horizon = (g) => clamp(g.limit ? g.limit - g.round + 1 : 24, 1, 24);
  /** The best that can be made of these plots when `n` of the district are owned: rent to come, less what the floors cost. */
  function plan(g, tiles, n, purse, flow) {
    const cost = floorCost(tiles[0]);
    let best = 0;
    for (let L = 0; L <= CAP[n]; L++) {
      let pay = 0, inc = 0;
      for (const t of tiles) { const lv = Math.max(L, g.lv[t]); pay += (lv - g.lv[t]) * cost; if (!g.pawn[t]) inc += ODDS[t] * rentFor(g, t, n, lv, false); }
      if (L && pay > purse) break;
      best = Math.max(best, inc * flow - pay * 0.7);
    }
    return best;
  }
  /** The value of a set for p, if `own` says who has what. `see`: how well the bot understands districts, 0 to 1. */
  function setValue(g, own, p, set, see, cash) {
    const tiles = SETS[set], have = tiles.filter((t) => own[t] === p), n = have.length;
    if (!n) return 0;
    // rent to come: rounds left times rivals; some of them will step aside with a wind token
    const H = horizon(g), flow = (alive(g).length - 1) * H * 0.85;
    let v = 0, plain = 0;
    for (const t of have) v += TILES[t].price * (g.pawn[t] ? 0.1 : 0.5);
    if (set === ROUTES) {
      for (const t of have) if (!g.pawn[t]) v += ODDS[t] * rentFor(g, t, n) * flow;
      return n < 3 ? v + 14 * n * see : v;
    }
    for (const t of have) if (!g.pawn[t]) plain += ODDS[t] * rentFor(g, t, 1, g.lv[t], false) * flow;
    const purse = Math.max(cash, 0) + H * 18, now = plan(g, have, n, purse, flow);
    v += plain * (1 - see) + now * see;
    if (n < 3) {
      const rest = tiles.filter((t) => own[t] !== p), free = rest.filter((t) => own[t] < 0).length, rival = rest.length === 2 && own[rest[0]] >= 0 && own[rest[0]] === own[rest[1]];
      v += Math.max(0, plan(g, [...have, rest[0]], n + 1, purse, flow) - now) * see * (free ? (n === 1 && free === 1 ? 0.14 : 0.22) : 0.1);
      // the one plot that keeps a rival from the top floors
      if (rival) v += TILES[have[0]].price * 0.3 * see;
    }
    return v;
  }
  const holdings = (g, own, p, see, cash) => SETS.reduce((v, _, s) => v + setValue(g, own, p, s, see, cash), 0);

  /** What the squares ahead can cost: the rent that 5 in 6 rolls stay under, and the average. */
  function danger(g, p) {
    const from = g.players[p].pos, all = [];
    let mean = 0;
    for (let s = 2; s <= 12; s++) {
      const at = (from + s) % N, r = g.own[at] >= 0 && g.own[at] !== p ? rent(g, at) : TILES[at].kind === 'dues' ? 60 : 0;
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
    const d = danger(g, p), k = mix(s, [0, 0.15, 0.9, 1]);
    return (1 - k) * mix(s, [380, 230, 90, 60]) + k * clamp(d.high * 0.75 + d.mean * 0.4, 35, 520);
  }

  /** How much p would pay to have this square, given what everybody owns. */
  function priceFor(g, p, at, s) {
    const see = sight(s), own = g.own.slice(), set = SET_OF[at], cash = g.players[p].cash - TILES[at].price, before = setValue(g, own, p, set, see, cash);
    own[at] = p;
    let v = setValue(g, own, p, set, see, cash) - before;
    // keep a rival from a second or third plot of a district
    if (s > 1.4 && set < ROUTES) for (const o of alive(g)) if (o !== p && count(g, o, set)) {
      const c = g.players[o].cash, w = g.own.slice(), had = setValue(g, w, o, set, 1, c);
      w[at] = o;
      v = Math.max(v, (setValue(g, w, o, set, 1, c) - had) * 0.45);
    }
    return v;
  }
  /** What p writes down for the square on auction. */
  function bidOf(g, p, s) {
    const at = g.auction.at, me = g.players[p], v = priceFor(g, p, at, s) * mix(s, [0.7, 0.8, 0.9, 0.92]) * wobble(s), top = Math.min(v, me.cash - reserve(g, p, s) * 0.6);
    let bid = top * mix(s, [0.95, 0.9, 0.85, 0.85]);
    // good bots guess what the others will pay, and don't go far above it
    if (s > 1.4) {
      let rival = 0;
      for (const o of alive(g)) if (o !== p) rival = Math.max(rival, Math.min(priceFor(g, o, at, 1.5) * 0.85, g.players[o].cash));
      bid = Math.min(bid, rival * (1.04 + rnd() * 0.14) + 5);
    }
    bid = round(bid, 5);
    return bid >= LEAST ? Math.min(bid, me.cash) : 0;
  }

  /** What a deal is worth to player p (either side), in clams. */
  function dealGain(g, d, p, s) {
    const see = sight(s), own = g.own.slice(), me = g.players[p], q = p === d.a ? d.b : d.a, cash = p === d.a ? -d.cash : d.cash;
    const mineBefore = holdings(g, own, p, see, me.cash), theirsBefore = holdings(g, own, q, see, g.players[q].cash);
    for (const t of d.give) own[t] = d.b;
    for (const t of d.get) own[t] = d.a;
    const up = holdings(g, own, p, see, me.cash + cash) - mineBefore, theirs = holdings(g, own, q, see, g.players[q].cash - cash) - theirsBefore;
    let v = up + cash;
    // making a rival strong is dangerous, and more so the fewer rivals there are
    if (theirs > 0) v -= theirs * mix(s, [0, 0.12, 0.35, 0.45]) * (alive(g).length === 2 ? 1.5 : 1);
    const low = reserve(g, p, s);
    if (me.cash + cash < low && cash < 0) v -= (low - me.cash - cash) * 0.4;
    return v;
  }
  const fee = (d) => Math.max(8, 0.04 * [...d.give, ...d.get].reduce((v, t) => v + TILES[t].price, 0));
  /** A bot's answer to a deal, and how much more money it would take to say yes (0: no amount will do). */
  function answer(g, d, s) {
    const least = fee(d);
    if (dealGain(g, d, d.b, s) >= least) return { yes: true, more: 0 };
    for (let more = 10; more <= g.players[d.a].cash - d.cash; more += more < 200 ? 10 : 50) {
      if (dealGain(g, Object.assign({}, d, { cash: d.cash + more }), d.b, s) >= least) return { yes: false, more };
    }
    return { yes: false, more: 0 };
  }
  /** Looks for a deal that helps p and that the other side should like as well. */
  function findDeal(g, p, s) {
    if (s < 0.4 || dreaming) return null;
    const me = g.players[p];
    if (g.round - me.asked < (s < 1.5 ? 4 : 2)) return null;
    let best = null, top = mix(s, [80, 60, 26, 18]);
    for (const q of alive(g)) {
      if (q === p) continue;
      const him = g.players[q];
      if (him.human && g.round - me.asked < 3) continue;
      const wants = [], gives = [[]];
      SETS.forEach((set, k) => {
        const get = set.filter((t) => g.own[t] === q), have = set.filter((t) => g.own[t] === p);
        if (get.length && !floors(g, q, k)) { if (have.length) wants.push([get[0]]); if (get.length > 1) wants.push(get); }
        if (have.length && !floors(g, p, k)) { gives.push([have[0]]); if (have.length > 1) gives.push(have); }
      });
      for (const get of wants) for (const give of gives) {
        if (give.length && SET_OF[give[0]] === SET_OF[get[0]]) continue;
        const d = { a: p, b: q, give, get, cash: 0 };
        if (g.refused.includes(dealKey(d)) || !canDeal(g, d)) continue;
        // the money that makes it fair for the other side, as a good player would see it
        const need = fee(d) * (him.human ? 2.5 : 1.2) - dealGain(g, d, q, 2.5);
        d.cash = need > 0 ? Math.ceil((need * 1.1) / 10) * 10 : -Math.floor(Math.min(-need * 0.6, Math.max(0, him.cash - 120)) / 10) * 10;
        if (!canDeal(g, d) || me.cash - d.cash < reserve(g, p, s) * 0.6) continue;
        const won = dealGain(g, d, p, s);
        if (won > top) { top = won; best = d; }
      }
    }
    return best;
  }
  /** Where the next floor should go: the best rent for the money. */
  function bestBuild(g, p, s) {
    let best = -1, top = 0;
    for (const t of DEEDS) {
      if (!canBuild(g, p, t)) continue;
      const n = count(g, p, SET_OF[t]), lv = g.lv[t], now = rentFor(g, t, n, lv);
      // look two steps ahead: the second and third floor are the ones that pay
      const one = rentFor(g, t, n, lv + 1) - now, two = lv + 2 <= CAP[n] ? (rentFor(g, t, n, lv + 2) - now) / 2 : one;
      const v = ((Math.max(one, two) * ODDS[t]) / floorCost(t)) * (s < 1 ? wobble(s) : 1);
      if (v > top) { top = v; best = t; }
    }
    return best;
  }
  /** The next step to raise money: what hurts least first. */
  function raise(g, p, s) {
    const pawns = DEEDS.filter((t) => canPawn(g, p, t)), due = g.phase === 'debt' ? g.dues[0].amount - g.players[p].cash : 0;
    const cost = (t) => ((rent(g, t) * ODDS[t] * 100 + 4) * count(g, p, SET_OF[t])) / loan(t) + (loan(t) < due ? 0.2 : 0);
    const built = DEEDS.filter((t) => canSell(g, p, t)), spare = pawns.filter((t) => !floors(g, p, SET_OF[t]) && count(g, p, SET_OF[t]) < 3);
    const cheap = (list) => list.sort((a, b) => (s < 0.5 ? rnd() - 0.5 : cost(a) - cost(b)))[0];
    if (spare.length) return { do: 'pawn', at: cheap(spare) };
    if (pawns.length) return { do: 'pawn', at: cheap(pawns) };
    if (built.length) {
      const loss = (t) => { const n = count(g, p, SET_OF[t]); return ((rentFor(g, t, n, g.lv[t]) - rentFor(g, t, n, g.lv[t] - 1)) * ODDS[t]) / floorCost(t); };
      return { do: 'sell', at: built.sort((a, b) => loss(a) - loss(b))[0] };
    }
    return null;
  }
  /** How good it is for p to end a move of so many steps where it ends, in clams. */
  function landing(g, p, steps, s) {
    const me = g.players[p], at = (me.pos + steps) % N, t = TILES[at];
    let v = me.pos + steps >= N ? SALARY : 0;
    if (t.price) {
      const o = g.own[at];
      if (o < 0) { if (me.cash >= t.price) v += Math.max(0, priceFor(g, p, at, s) - t.price) * 0.6 + 4; }
      else if (o !== p) v -= rent(g, at) * (rent(g, at) > me.cash ? 2 : 1);
    } else v += { gate: 0, bottle: 12, dues: -Math.min(DUES_MAX, me.cash * DUES_PART), break: me.wind < WIND_MAX ? 25 : 0, lantern: 15 + 0.6 * Math.max(0, lanternGain(g, p, bestLantern(g, p))), fog: -45 }[t.kind];
    return v;
  }
  /** What the lanterns in a district bring p over the next rounds: more rent for p's plots, less for dear ones of others. */
  function lanternGain(g, p, set) {
    const others = alive(g).length - 1;
    let v = 0;
    for (const t of SETS[set]) if (g.own[t] >= 0 && !g.pawn[t]) v += ODDS[t] * rentFor(g, t, count(g, g.own[t], set), g.lv[t], false) * (g.own[t] === p ? others : -1);
    return v * (FESTIVAL - 1) * Math.min(8, horizon(g));
  }
  const bestLantern = (g, p) => DISTRICTS.reduce((b, _, k) => (lanternGain(g, p, k) > lanternGain(g, p, b) ? k : b), 0);

  // ---------- looking ahead ----------
  // From skill 2.4 on a bot doesn't trust its rules of thumb for the decisions that matter: it plays the next rounds out
  // many times, with every choice and the same dice for each, and takes the one that leaves it best off.
  const AHEAD = { tries: 40, rounds: 9 };
  let dreaming = false;
  function seeded(a) {
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const copy = (g) => Object.assign({}, g, {
    players: g.players.map((p) => Object.assign({}, p, { human: false })), own: g.own.slice(), lv: g.lv.slice(), pawn: g.pawn.slice(), dice: g.dice.slice(), pack: g.pack.slice(),
    dues: g.dues.map((d) => Object.assign({}, d)), auction: g.auction && Object.assign({}, g.auction, { bids: Object.assign({}, g.auction.bids) }), refused: [],
  });
  /** How well p stands, 0 to 1: their part of everything there is, with what the districts will still bring. */
  function standing(g, p) {
    if (g.players[p].out) return 0;
    let all = 0, own = 0;
    for (const i of alive(g)) { const v = g.players[i].cash + holdings(g, g.own, i, 1, g.players[i].cash) + DEEDS.reduce((x, t) => x + (g.own[t] === i && g.lv[t] ? g.lv[t] * floorCost(t) * 0.5 : 0), 0); all += v; if (i === p) own = v; }
    return own / all;
  }
  function lookAhead(g, options, s) {
    const tries = Math.round(AHEAD.tries * clamp((s - 2.2) / 0.8, 0.1, 1)), me = actor(g), real = rnd, base = Math.floor(real() * 1e9), sum = options.map(() => 0);
    dreaming = true;
    try {
      for (let k = 0; k < tries; k++) options.forEach((a, i) => {
        rnd = seeded(base + k * 7919);
        const w = copy(g);
        // what the bot can't know: the bottles still to come, and bids that are sealed already
        w.pack = shuffled(CARDS.length);
        if (w.auction) for (const o of w.auction.order) if (o !== me && w.auction.bids[o] !== undefined && w.players[o].cash >= LEAST) w.auction.bids[o] = bidOf(w, o, 2);
        act(w, a);
        if (a.do === 'offer') act(w, { do: 'yes' });
        for (let n = 0, end = g.round + AHEAD.rounds; n < 900 && w.phase !== 'over' && w.round < end && !w.players[me].out; n++) act(w, habit(w, 2));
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
    if (g.phase === 'deal') { if (canDeal(g, g.deal)) add({ do: 'yes' }); add({ do: 'no' }); }
    if (g.phase === 'shift') for (const by of [0, -1, 1]) add({ do: 'go', by });
    if (g.phase === 'lantern') [bestLantern(g, me), ...DISTRICTS.keys()].slice(0, 3).forEach((set) => add({ do: 'hang', set }));
    if (g.phase === 'buy' && a.do !== 'pawn') { if (p.cash >= TILES[g.offer].price) add({ do: 'buy' }); add({ do: 'decline' }); }
    if (g.phase === 'auction') for (const k of [0, 0.75, 1.3]) { const x = round(a.amount * k, 5); if (!x || (x >= LEAST && x <= p.cash)) add({ do: 'bid', amount: x }); }
    if (g.phase === 'roll' && p.fog) { if (p.cash >= PILOT) add({ do: 'pilot' }); add({ do: 'roll' }); }
    if ((g.phase === 'roll' || g.phase === 'end') && !p.fog && (a.do === 'build' || a.do === 'offer' || a.do === g.phase)) {
      const b = bestBuild(g, me, 3);
      if (b >= 0) add({ do: 'build', at: b });
      add({ do: g.phase });
    }
    return out;
  }

  /** The action of whoever has to decide now, played at skill s. */
  function bot(g, s) {
    const a = habit(g, s);
    if (s < 2.4) return a;
    const all = choices(g, a);
    return all.length > 1 ? lookAhead(g, all, s) : a;
  }
  /** The same by rules of thumb. */
  function habit(g, s) {
    const me = actor(g), p = g.players[me];
    if (g.phase === 'deal') return { do: answer(g, g.deal, s).yes ? 'yes' : 'no' };
    if (g.phase === 'debt') return raisable(g, me) < g.dues[0].amount ? { do: 'quit' } : raise(g, me, s) || { do: 'quit' };
    if (g.phase === 'auction') return { do: 'bid', amount: bidOf(g, me, s) };
    if (g.phase === 'shift') {
      if (rnd() < mix(s, [0.7, 0.35, 0, 0])) return { do: 'go', by: 0 };
      const steps = g.dice[0] + g.dice[1], keep = mix(s, [20, 25, 22, 22]);
      let by = 0, top = landing(g, me, steps, s);
      for (const k of [-1, 1]) { const v = landing(g, me, steps + k, s) - keep; if (v > top) { top = v; by = k; } }
      return { do: 'go', by };
    }
    if (g.phase === 'lantern') {
      if (rnd() < mix(s, [0.6, 0.2, 0, 0])) return { do: 'hang', set: Math.floor(rnd() * ROUTES) };
      return { do: 'hang', set: bestLantern(g, me) };
    }
    if (g.phase === 'buy') {
      const at = g.offer, price = TILES[at].price, keep = reserve(g, me, s), v = priceFor(g, me, at, s);
      if (p.cash >= price) {
        if (rnd() < mix(s, [0.35, 0.12, 0, 0])) return { do: 'decline' };
        const left = p.cash - price, strong = v > price * 1.6;
        // below the reserve only for a square that matters; loans can cover the rest
        if (left >= keep * (strong ? 0.35 : 0.7) || (s > 1.5 && v > price && raisable(g, me) - price > keep * 1.6)) return { do: 'buy' };
      } else if (s > 1.4 && v > price * 1.5 && raisable(g, me) * 0.8 > price + keep) {
        const r = DEEDS.filter((t) => canPawn(g, me, t) && SET_OF[t] !== SET_OF[at] && count(g, me, SET_OF[t]) === 1);
        if (r.length) return { do: 'pawn', at: r.sort((a, b) => TILES[b].price - TILES[a].price)[0] };
      }
      return { do: 'decline' };
    }
    // before the roll and at the end of a turn
    if (g.phase === 'roll' && p.fog) {
      const free = DEEDS.filter((t) => g.own[t] < 0).length, out = s < 0.8 ? rnd() < 0.3 : free > 5 || danger(g, me).mean < 45;
      if (out && p.wind > 1) return { do: 'breeze' };
      if (out && p.cash >= PILOT + reserve(g, me, s) * 0.5) return { do: 'pilot' };
      return { do: 'roll' };
    }
    const d = findDeal(g, me, s);
    if (d) return { do: 'offer', deal: d };
    const keep = reserve(g, me, s), b = bestBuild(g, me, s);
    if (b >= 0 && p.cash - floorCost(b) >= keep && (s >= 1 || g.phase === 'end') && (s >= 0.8 || rnd() < 0.35 + s * 0.6)) return { do: 'build', at: b };
    // plots of a growing district first, then the rest when there is money to spare
    const part = (t) => count(g, me, SET_OF[t]), pawned = DEEDS.filter((t) => canRedeem(g, me, t)).sort((x, y) => part(y) - part(x) || TILES[y].price - TILES[x].price);
    if (pawned.length && p.cash - redeemCost(pawned[0]) >= keep * (part(pawned[0]) > 1 ? 1 : 1.5) + (b >= 0 ? floorCost(b) : 0)) return { do: 'redeem', at: pawned[0] };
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
  /** The base after a game. It may go past both ends of the skills, so that a strong streak or a hard start counts for longer. */
  const BASE_MIN = -1.5, BASE_MAX = 4.5;
  const learn = (base, won, players) => clamp(base + (won ? 0.45 : -0.45 / Math.max(1, players - 1) - 0.1), BASE_MIN, BASE_MAX);

  const API = {
    START_CASH, SALARY, PILOT, DUES_MAX, TOP, WIND, WIND_MAX, CLEAR, FESTIVAL, LEAST, DISTRICTS, TILES, N, SIDE, FOG, FERRIES, DEEDS, SETS, SET_OF, ROUTES, CAP, CARDS, ODDS, LEVELS,
    setRandom(f) { rnd = f; }, fresh, alive, count, floors, loose, cap, floorCost, salvage, loan, redeemCost, boom, rentFor, rent, worth, raisable, actor, canBuild, canSell, canPawn, canRedeem, canDeal, open, act,
    skillOf, AHEAD, BASE_MIN, BASE_MAX, bot, answer, dealGain, raise, adapt, learn, danger, priceFor, bestLantern,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else window.HavenEngine = API;
})();
