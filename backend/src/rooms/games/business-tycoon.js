// Business Tycoon online. The rules are the game's own (../rules/ is copied from public/ by `npm run gen:games`).
// A move is one of the engine's actions: { do, at, amount, deal }. A step is { ev, g }: what happened, in order, and the game
// after it. The page shows the one and keeps the other, so it never works anything out for itself.
import E from "../rules/business-tycoon/engine.cjs";

const LIMITS = { quick: 15, normal: 30, full: 0 };
const SKILLS = { easy: 0, medium: 1, hard: 2 };
/** How well a bot plays for a person who is gone. */
const STAND_IN = 1.5;
/** The time to put an offer together, once for every offer. */
const TRADE = 60_000;
/** Offers a player may make in one turn, so that nobody is asked again and again. */
const OFFERS = 3;
/** At an open table, people may still take a computer player's seat up to this round. */
const EARLY = 3;

const isDeed = (t) => Number.isInteger(t) && E.DEEDS.includes(t);
const isList = (l) => Array.isArray(l) && l.length <= E.DEEDS.length && l.every(isDeed) && new Set(l).size === l.length;
const canBuildAny = (g) => E.DEEDS.some((t) => E.canBuild(g, g.turn, t));
/** What a page sent, as an action for the engine, or null. The engine checks whether it is allowed right now. */
function clean(g, who, move) {
  if (!move || typeof move !== "object") return null;
  const { do: what, at, amount, deal } = move;
  if (["roll", "fine", "pass", "buy", "decline", "drop", "yes", "no", "end", "auto"].includes(what)) return { do: what };
  if (what === "bid") return Number.isInteger(amount) && amount % E.STEP === 0 ? { do: what, amount } : null;
  if (["build", "sell", "mortgage", "redeem"].includes(what)) return isDeed(at) ? { do: what, at } : null;
  if (what === "quit") return g.phase === "debt" && E.raisable(g, who) < g.dues[0].amount ? { do: what } : null;
  if (!(what === "offer" ? g.asks < OFFERS : what === "counter" && E.canCounter(g)) || !deal || typeof deal !== "object") return null;
  const { give, get, cash } = deal, b = what === "counter" ? g.deal.a : deal.b;
  if (!Number.isInteger(b) || !Number.isInteger(cash) || !isList(give) || !isList(get)) return null;
  return { do: what, deal: { a: who, b, give: [...give], get: [...get], cash } };
}
/** The cards still to come, and how well the bots play, are nobody's business. */
function view({ packs, skill, refused, ...open }) {
  return { ...open, packs: { kismat: [], khazana: [] }, refused: [] };
}

/** About how long the page takes to show each thing that happened (public/business-tycoon/game.js, SHOW). */
const SHOWS = {
  dice: () => 1000, move: (e) => 60 + Math.abs(e.steps) * (Math.abs(e.steps) > 12 ? 80 : 155), land: () => 240, gain: () => 670, card: () => 2650, sold: (e) => (e.p < 0 ? 920 : 1270), buy: () => 1070,
  pay: (e) => (e.why === "rent" ? 1070 : e.to >= 0 ? 500 : 820), auction: () => 820, bid: () => 440, drop: () => 340, build: () => 640, sell: () => 500, mortgage: () => 500, redeem: () => 500,
  third: () => 920, jail: () => 1150, free: () => 520, stay: () => 920, rest: () => 920, skip: () => 920, boom: () => 1920, short: () => 920, offer: () => 720, refuse: () => 520, counter: () => 720, deal: () => 2030, bankrupt: () => 2220,
};
/** Milliseconds a computer player takes to decide: from, and up to this much more. */
const THINK = { roll: [650, 1300], buy: [1000, 2200], auction: [800, 1700], deal: [1900, 2800], debt: [1100, 1300], end: [600, 900] };
const TIME = { roll: 20_000, buy: 25_000, auction: 15_000, deal: 30_000, debt: 45_000, end: 25_000 };

export const businessTycoon = {
  max: 4,
  /** The avatars to choose from. Each is one player's colour as well. */
  looks: 4,
  /** The avatar that goes with the name of a computer player at an open table (names.js). */
  kinds: ["she", "he", "she", "he"],
  /** Lines and emoji to say (PHRASES in public/business-tycoon/game.js). */
  phrases: 16,
  options: (o) => ({
    length: Object.hasOwn(LIMITS, o.length) ? o.length : "quick",
    bots: [0, 1, 2, 3].includes(o.bots) ? o.bots : 0,
    level: Object.hasOwn(SKILLS, o.level) ? o.level : "medium",
  }),
  /** The settings of an open table: everyone who wants to play online meets at the same kind. */
  quick: () => ({ length: "quick", bots: 0, level: "medium" }),
  start({ chairs, people = new Array(chairs).fill(true), options, open, random }) {
    E.setRandom(random);
    const g = E.fresh({ humans: people, limit: LIMITS[options.length], first: Math.floor(random() * chairs), cities: options.length === "quick" });
    // At an open table the computer players differ, as people do.
    return { ...g, asks: 0, more: "", skill: people.map(() => (open ? [1, 1.5, 2][Math.floor(random() * 3)] : SKILLS[options.level])) };
  },
  turn: (g) => (g.phase === "over" ? [] : [E.actor(g)]),
  act(g, who, move, { person, random }) {
    const a = clean(g, who, move);
    if (!a) return null;
    E.setRandom(random);
    g.players.forEach((p, i) => { p.human = person(i); });
    const ev = [], turn = `${g.round} ${g.turn}`;
    try {
      if (a.do === "auto") {
        while (g.phase === "debt" && E.actor(g) === who) {
          const r = E.raise(g, who, 3);
          if (!r) break;
          ev.push(...E.act(g, r));
        }
        if (!ev.length) return null;
      } else ev.push(...E.act(g, a));
      if (a.do === "offer") g.asks++;
      // With nothing left to build, the turn passes on by itself.
      while (g.phase === "end" && !canBuildAny(g)) ev.push(...E.act(g, { do: "end" }));
    } catch (error) {
      if (!/^not allowed/.test(error.message)) console.error("Business Tycoon:", error);
      return null;
    }
    if (`${g.round} ${g.turn}` !== turn) { g.asks = 0; g.more = ""; }
    return { ev, g: structuredClone(view(g)) };
  },
  auto(g, who, random, late) {
    E.setRandom(random);
    // Someone who only let the time run out gets the plainest move, and no deals or houses they didn't ask for.
    if (late) {
      if (g.phase === "roll" || g.phase === "end") return { do: g.phase };
      if (g.phase === "auction") return { do: "drop" };
      if (g.phase === "deal") return { do: "no" };
    }
    const skill = g.players[who].human ? STAND_IN : g.skill[who], a = E.bot(g, skill);
    // A computer player who says no to a person names the price it would take.
    if (a.do === "no" && g.players[g.deal.a].human) return E.haggle(g, skill) ?? a;
    return a.do === "offer" && g.asks >= OFFERS ? { do: g.phase } : a;
  },
  view,
  over: (g) => (g.phase === "over" ? g.players.map((_, i) => g.rank.indexOf(i)) : null),
  pause: ({ ev }) => ev.reduce((ms, e) => ms + (SHOWS[e.t]?.(e) ?? 0), 0),
  time: (g) => TIME[g.phase] ?? 25_000,
  /** Someone opened the trade window: they get more time, once before and once after the roll, and again after every offer. */
  more(g, who) {
    const answers = g.phase === "deal";
    if (E.actor(g) !== who || (answers ? !E.canCounter(g) : !E.open(g, who) || g.asks >= OFFERS)) return 0;
    const now = `${who} ${g.phase} ${g.asks} ${answers ? g.haggle : ""}`;
    if (g.more === now) return 0;
    g.more = now;
    return TRADE;
  },
  think: (g, random) => { const [least, more] = THINK[g.phase] ?? [700, 0]; return (least + random() * more) * (random() < 0.1 ? 1.6 : 1); },
  intro: 3200,
  /** Someone who comes in later may take this bot's chair. */
  free: (g, i) => g.phase !== "over" && !g.players[i].out,
  early: (g) => g.round <= EARLY,
  join(g, i) { g.players[i].human = true; },
};
