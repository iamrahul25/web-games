/*
 * The rules of Last Card and its bots. No page in here: game.js shows what happens, scripts/check-last-card.mjs plays
 * thousands of rounds against it.
 *
 * A round `g` is a plain object, so it can be saved as JSON. Cards are numbers from 0 to 107; CARDS[id] says what each
 * one is. Seat 0 is the player and the seats go clockwise.
 */
(function (root) {
  const COLOURS = ['red', 'yellow', 'green', 'blue'];
  const WILD = 4; // the colour of a wild card in CARDS
  const HAND = 7;
  /** { c: 0..3 or WILD, v: '0'..'9', 'skip', 'turn', 'plus2', 'wild' or 'plus4', pts } */
  const CARDS = [];
  for (let c = 0; c < 4; c++) {
    for (let k = 0; k < 10; k++) for (let n = k ? 2 : 1; n; n--) CARDS.push({ c, v: String(k), pts: k });
    for (const v of ['skip', 'turn', 'plus2']) CARDS.push({ c, v, pts: 20 }, { c, v, pts: 20 });
  }
  for (let n = 0; n < 4; n++) CARDS.push({ c: WILD, v: 'wild', pts: 50 }, { c: WILD, v: 'plus4', pts: 50 });

  const LEVELS = ['easy', 'normal', 'hard'];
  /** What a win is multiplied by. */
  const TIMES = { easy: 1, normal: 2, hard: 3 };
  /** How often a bot forgets to call its last card, and how often it notices that you forgot. */
  const FORGETS = { easy: 0.4, normal: 0.22, hard: 0.1 };
  const NOTICES = { easy: 0.5, normal: 0.8, hard: 1 };

  function shuffle(list, rnd) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  /** A new round, dealt and with a number card turned up. */
  function fresh({ players = 5, stack = true, first = -1 } = {}, rnd = Math.random) {
    const deck = shuffle(CARDS.map((_, i) => i), rnd);
    const hands = Array.from({ length: players }, () => deck.splice(-HAND));
    let k = deck.length - 1;
    while (CARDS[deck[k]].v.length > 1) k--; // the first card is always a number
    const up = deck.splice(k, 1)[0];
    return {
      hands, deck, pile: [up], colour: CARDS[up].c, dir: 1, stack,
      turn: first >= 0 ? first : Math.floor(rnd() * players),
      owed: 0, // cards waiting for whoever can't add to the stack
      drawn: -1, // the card just drawn by the player whose turn it is
      called: hands.map(() => false),
      lacks: hands.map(() => [0, 0, 0, 0]), // how surely a seat has run out of a colour, from what everyone can see
      over: -1,
    };
  }

  const top = (g) => g.pile[g.pile.length - 1];
  const next = (g, from = g.turn, steps = 1) => {
    const n = g.hands.length;
    return (((from + g.dir * steps) % n) + n) % n;
  };

  function fits(g, id) {
    const a = CARDS[id], b = CARDS[top(g)];
    if (g.owed) return a.v === 'plus4' || (a.v === 'plus2' && b.v === 'plus2');
    if (g.drawn >= 0 && id !== g.drawn) return false;
    return a.c === WILD || a.c === g.colour || a.v === b.v;
  }
  /** The cards the player whose turn it is may play. */
  const options = (g) => (g.over >= 0 ? [] : g.hands[g.turn].filter((id) => fits(g, id)));

  /** Takes up to n cards from the deck into a hand, shuffling the pile back in when the deck runs out. */
  function take(g, seat, n, rnd) {
    const cards = [];
    let shuffled = false;
    while (cards.length < n) {
      if (!g.deck.length) {
        if (g.pile.length < 2) break; // every other card is in someone's hand
        g.deck = shuffle(g.pile.splice(0, g.pile.length - 1), rnd);
        shuffled = true;
      }
      cards.push(g.deck.pop());
    }
    g.hands[seat].push(...cards);
    if (g.hands[seat].length > 1) g.called[seat] = false;
    // new cards may be any colour
    g.lacks[seat] = g.lacks[seat].map((v) => v * Math.pow(0.8, cards.length));
    return { seat, cards, shuffled };
  }

  function pass(g) {
    g.drawn = -1;
    g.turn = next(g);
  }

  /**
   * Plays a card for the player whose turn it is. `colour` is the colour chosen for a wild card.
   * Returns what happened: { seat, id, colour, skipped, turned, take, owed, won }, or null if it isn't allowed.
   */
  function play(g, id, colour, rnd = Math.random) {
    const seat = g.turn, hand = g.hands[seat], card = CARDS[id];
    if (g.over >= 0 || !hand.includes(id) || !fits(g, id)) return null;
    if (card.c === WILD && !(colour >= 0 && colour < 4)) return null;
    hand.splice(hand.indexOf(id), 1);
    g.pile.push(id);
    g.colour = card.c === WILD ? colour : card.c;
    g.drawn = -1;
    const e = { seat, id, colour: g.colour, skipped: -1, turned: false, take: null, owed: 0, won: !hand.length };
    if (e.won) g.over = seat;

    if (card.v === 'turn') { g.dir = -g.dir; e.turned = true; }
    const victim = next(g);
    if (card.v === 'plus2' || card.v === 'plus4') {
      g.owed += card.v === 'plus2' ? 2 : 4;
      if (g.stack && !e.won) e.owed = g.owed;
      else {
        e.take = take(g, victim, g.owed, rnd);
        g.owed = 0;
        e.skipped = victim;
      }
    }
    if (card.v === 'skip') e.skipped = victim;
    g.turn = next(g, seat, e.skipped >= 0 ? 2 : 1);
    return e;
  }

  /**
   * The player whose turn it is takes from the deck: the stack they owe, which ends their turn, or one card, which
   * they may play at once or keep. Returns { seat, cards, shuffled, owed, ends }.
   */
  function draw(g, rnd = Math.random) {
    if (g.over >= 0 || g.drawn >= 0) return null;
    const seat = g.turn, owed = g.owed;
    if (!owed) g.lacks[seat][g.colour] = 1;
    const e = { ...take(g, seat, owed || 1, rnd), owed, ends: true };
    g.owed = 0;
    if (!owed && e.cards.length && fits(g, e.cards[0])) {
      g.drawn = e.cards[0];
      e.ends = false;
    } else pass(g);
    return e;
  }
  /** Keeps the card just drawn. */
  function keep(g) {
    if (g.drawn < 0) return false;
    pass(g);
    return true;
  }

  // ---------- the last card call ----------
  const exposed = (g, seat) => g.over < 0 && g.hands[seat].length === 1 && !g.called[seat];
  function call(g, seat) {
    if (g.hands[seat].length > 2 || g.called[seat]) return false;
    g.called[seat] = true;
    return true;
  }
  /** Someone noticed that this seat didn't call: two more cards. */
  const caught = (g, seat, rnd = Math.random) => (exposed(g, seat) ? take(g, seat, 2, rnd) : null);

  /** What the winner of a finished round gets for the cards the others still hold. */
  const points = (g, level) => g.hands.flat().reduce((sum, id) => sum + CARDS[id].pts, 0) * (TIMES[level] || 1);

  // ---------- bots ----------
  // A bot sees its own hand and what is on the table: the pile, how many cards everyone holds and who had to draw on
  // which colour. It treats every other seat the same, whether a bot or a person sits there.
  function pickColour(g, seat, level, rnd) {
    const n = [0, 0, 0, 0];
    for (const id of g.hands[seat]) if (CARDS[id].c < 4) n[CARDS[id].c] += 1 + CARDS[id].pts / 100;
    if (level === 'easy' && rnd() < 0.5) return Math.floor(rnd() * 4);
    const nxt = next(g);
    let best = 0, most = -1;
    for (let c = 0; c < 4; c++) {
      const v = n[c] + rnd() * 0.1 + (level === 'hard' ? g.lacks[nxt][c] * (g.hands[nxt].length < 4 ? 2.5 : 0.8) : 0);
      if (v > most) { most = v; best = c; }
    }
    return best;
  }
  function worth(g, seat, id, level, rnd) {
    const card = CARDS[id], hand = g.hands[seat];
    if (level === 'easy') return rnd();
    const nxt = next(g), close = g.hands[nxt].length <= 2, rush = Math.min(...g.hands.map((h, i) => (i === seat ? 99 : h.length))) <= 2;
    const same = hand.filter((x) => x !== id && CARDS[x].c === card.c).length;
    const alike = hand.filter((x) => x !== id && CARDS[x].v === card.v && CARDS[x].c < 4).length;
    let v = rnd() * 0.4;
    if (card.c === WILD) {
      // a wild card always fits, so it is worth keeping for the end
      v -= card.v === 'plus4' ? 3 : 4;
      if (hand.length <= 2) v += 2;
      if (card.v === 'plus4' && close) v += 9;
    } else {
      v += same * 0.5 + alike * 0.25; // stay where the hand is strong
      if (card.v.length > 1) v += close ? 5 : 0.8;
      if (card.v === 'turn' && close) v += g.hands[next(g, seat, -1)].length <= 2 ? -4 : 1;
      v += card.pts / (rush ? 12 : 40);
    }
    if (level === 'hard') {
      const c = card.c === WILD ? -1 : card.c;
      if (c >= 0) {
        // a colour the next player has run out of, the more so when they are close to winning
        const after = card.v === 'skip' ? next(g, seat, 2) : card.v === 'turn' ? next(g, seat, -1) : nxt;
        v += g.lacks[after][c] * (g.hands[after].length <= 3 ? 4 : 1);
        // with few cards left, keep a way out: the rest of the hand should still fit after this
        if (hand.length <= 4) v += hand.some((x) => x !== id && (CARDS[x].c === c || CARDS[x].v === card.v || CARDS[x].c === WILD)) ? 1.5 : -1.5;
      }
      if (hand.length === 2) v += CARDS[hand.find((x) => x !== id)].c === WILD ? 4 : 0;
    }
    return v;
  }
  /** What a bot does on its turn: { act: 'play', id, colour }, { act: 'draw' } or { act: 'keep' }. */
  function think(g, level, rnd = Math.random) {
    const seat = g.turn, can = options(g);
    if (!can.length) return { act: g.drawn >= 0 ? 'keep' : 'draw' };
    let id = can[0], high = -Infinity;
    for (const x of can) {
      const v = worth(g, seat, x, level, rnd);
      if (v > high) { high = v; id = x; }
    }
    const colour = CARDS[id].c === WILD ? pickColour(g, seat, level, rnd) : CARDS[id].c;
    return { act: 'play', id, colour };
  }

  const api = { COLOURS, WILD, HAND, CARDS, LEVELS, TIMES, FORGETS, NOTICES, fresh, top, next, fits, options, play, draw, keep, call, exposed, caught, points, think };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LastCardEngine = api;
})(this);
