/**
 * Checks River Rats (public/river-rats) without a browser: hand scoring against the known odds of a full deck, the betting rules, 20,000
 * random hands without a chip lost or invented, rivals that play legally and never look at your cards, venues that get harder, and the save.
 *
 *   npm run check:river-rats
 */
import assert from "node:assert/strict";
import { isPart, runParts } from "./parts.mjs";
import { decide, equity, handRank } from "../public/river-rats/js/ai.js";
import { bestFive, category, handName, RANKS, score, seeded } from "../public/river-rats/js/cards.js";
import { LEVELS, prize, RIVALS, TELLS, TOURNEY, VENUES } from "../public/river-rats/js/data.js";
import { act, bust, deal, makeTable, options, potSize, sidePots } from "../public/river-rats/js/engine.js";

let failed = 0;
const check = (name, ok, info = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`); };
const test = (name, fn) => { try { fn(); check(name, true); } catch (e) { check(name, false, e.message.split("\n")[0]); } };

function rules() {
  const c = (s) => s.split(' ').map((x) => RANKS.indexOf(x.slice(0, -1).replace('T', '10')) * 4 + 'cdhs'.indexOf(x.at(-1)));
  const sc = (s) => score(c(s));

  test('names every kind of hand', () => {
    const cases = [
      ['As Ks Qs Js Ts 2d 3c', 'Royal flush'], ['5h 4h 3h 2h Ah Kd Kc', 'Straight flush, five high'],
      ['9c 9d 9h 9s Ad Ac As', 'Four nines'], ['6c 6d 6h Ks Kd 2c 2d', 'Full house, sixes over kings'],
      ['8c 8d 8h 5s 5d 5c Ah', 'Full house, eights over fives'], ['Ac 9c 7c 4c 2c Kd Qd', 'Flush, ace high'],
      ['Ah 2d 3c 4s 5h 9d 9c', 'Straight, five high'], ['Ah Kd Qc Js Th 9d 8c', 'Straight, ace high'],
      ['4c 4d 4h As 9d 7c 2h', 'Three fours'], ['Kc Kd 4h 4s 3d 3c Ah', 'Two pair, kings and fours'],
      ['Jc Jd 4h 9s 3d 2c Ah', 'Pair of jacks'], ['Qc Jd 9h 7s 5d 3c 2h', 'Queen high'],
    ];
    for (const [cards, name] of cases) assert.equal(handName(sc(cards)), name, cards);
  });

  test('kickers decide, and the board can tie', () => {
    assert.ok(sc('Ah Kd 7c 7d 2s 3h 9c') > sc('Ah Qd 7c 7d 2s 3h 9c'));
    assert.ok(sc('Ac Ad Kc Kd Qh 2s 3s') > sc('Ac Ad Kc Kd Jh 2s 3s'));
    assert.equal(sc('2c 3d Ah Kh Qs Js Ts'), sc('4c 5d Ah Kh Qs Js Ts'));
    assert.equal(sc('Ah Kd 7c 7d 9s 3h 2c'), sc('Ah Kd 7c 7d 9s 5h 4c'));
    assert.equal(category(sc('Kc Ad 2h 3s 4d 9c 8c')), 0, 'straights do not wrap');
  });

  test('five-card counts match the known odds of a full deck', () => {
    const n = new Array(9).fill(0), h = [0, 0, 0, 0, 0];
    for (h[0] = 0; h[0] < 48; h[0]++) for (h[1] = h[0] + 1; h[1] < 49; h[1]++) for (h[2] = h[1] + 1; h[2] < 50; h[2]++)
      for (h[3] = h[2] + 1; h[3] < 51; h[3]++) for (h[4] = h[3] + 1; h[4] < 52; h[4]++) n[category(score(h))]++;
    assert.deepEqual(n, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]);
  });

  test('seven-card score equals the best of its 21 five-card hands', () => {
    const rng = seeded(3);
    for (let k = 0; k < 4000; k++) {
      const d = [...Array(52).keys()].sort(() => rng() - 0.5).slice(0, 7);
      assert.equal(score(bestFive(d)), score(d));
    }
  });

  const table = (stacks, over = {}) => {
    const t = makeTable({ who: stacks.map((_, i) => 'p' + i), stack: 0, sb: 50, bb: 100, ...over });
    stacks.forEach((s, i) => { t.seats[i].stack = s; });
    return t;
  };

  test('blinds, first to act and the big blind option', () => {
    const t = table([1000, 1000, 1000, 1000]);
    deal(t, seeded(1));
    assert.deepEqual([t.sbSeat, t.bbSeat, t.toAct], [1, 2, 3]);
    act(t, { type: 'call' }); act(t, { type: 'call' }); act(t, { type: 'call' });
    assert.equal(t.street, 0); assert.equal(t.toAct, 2);
    assert.ok(options(t).canCheck && options(t).canRaise);
    act(t, { type: 'check' });
    assert.equal(t.street, 1); assert.equal(t.board.length, 3); assert.equal(t.toAct, 1);
  });

  test('heads-up the button posts the small blind and acts first, then last', () => {
    const t = table([1000, 1000]);
    deal(t, seeded(1));
    assert.deepEqual([t.sbSeat, t.toAct], [0, 0]);
    act(t, { type: 'call' }); act(t, { type: 'check' });
    assert.equal(t.toAct, 1);
  });

  test('minimum raise follows the last full raise', () => {
    const t = table([5000, 5000, 5000]);
    deal(t, seeded(1));
    assert.equal(options(t).minTo, 200);
    act(t, { type: 'raise', to: 350 });
    assert.equal(options(t).minTo, 600);
    act(t, { type: 'raise', to: 10 });
    assert.equal(t.currentBet, 600, 'a raise below the minimum becomes the minimum');
  });

  test('a short all-in does not reopen the betting', () => {
    const t = table([5000, 5000, 480]);
    deal(t, seeded(1));
    act(t, { type: 'raise', to: 400 });
    act(t, { type: 'call' });
    act(t, { type: 'raise', to: 480 });
    assert.equal(t.toAct, 0);
    assert.equal(options(t).toCall, 80);
    assert.equal(options(t).canRaise, false);
  });

  test('unmatched chips are returned and side pots split correctly', () => {
    const t = table([300, 1000, 5000]);
    deal(t, seeded(5));
    act(t, { type: 'raise', to: 300 });
    act(t, { type: 'raise', to: 1000 });
    const ev = act(t, { type: 'call' });
    assert.ok(t.over);
    assert.deepEqual(t.result.pots.map((p) => p.amt), [900, 1400]);
    assert.equal(ev.filter((e) => e.t === 'street').length, 3);
    assert.equal(ev.filter((e) => e.t === 'reveal').length, 1);
    assert.equal(t.seats.reduce((a, s) => a + s.stack, 0), 6300);
  });

  test('everyone folding gives the pot to the last player, unseen', () => {
    const t = table([1000, 1000, 1000]);
    deal(t, seeded(1));
    act(t, { type: 'fold' }); const ev = act(t, { type: 'fold' });
    assert.ok(t.over && !t.result.showdown);
    assert.equal(t.seats[2].stack, 1050);
    assert.ok(!ev.some((e) => e.t === 'reveal'));
  });

  test('20,000 random hands never lose or invent a chip, and always finish', () => {
    const rng = seeded(99);
    for (let g = 0; g < 800; g++) {
      const n = 2 + Math.floor(rng() * 5);
      const t = table(Array.from({ length: n }, () => 1 + Math.floor(rng() * 3000)));
      const total = t.seats.reduce((a, s) => a + s.stack, 0);
      for (let h = 0; h < 25 && t.seats.filter((s) => !s.out && s.stack > 0).length > 1; h++) {
        deal(t, rng);
        let guard = 0;
        while (!t.over) {
          const o = options(t), r = rng();
          assert.ok(t.seats[t.toAct].stack > 0 && !t.seats[t.toAct].folded);
          assert.ok(!o.canRaise || (o.minTo > t.currentBet && o.minTo <= o.maxTo));
          act(t, r < 0.2 ? { type: 'fold' } : r < 0.65 ? { type: o.canCheck ? 'check' : 'call' } : { type: 'raise', to: o.minTo + Math.floor(rng() ** 3 * (o.maxTo - o.minTo)) });
          assert.equal(t.seats.reduce((a, s) => a + s.stack, 0) + (t.over ? 0 : potSize(t)), total);
          assert.ok(guard++ < 300);
        }
        assert.equal(t.result.pots.reduce((a, p) => a + p.amt, 0), sidePots(t).reduce((a, p) => a + p.amt, 0));
        if (t.result.showdown) assert.equal(new Set([...t.board, ...t.seats.flatMap((s) => s.hole)]).size, 5 + t.seats.reduce((a, s) => a + s.hole.length, 0));
        bust(t);
      }
    }
  });

  test('a saved table picks up exactly where it was', () => {
    const t = table([1000, 1000, 1000]);
    deal(t, seeded(4)); act(t, { type: 'call' });
    const u = JSON.parse(JSON.stringify(t));
    for (const x of [t, u]) while (!x.over) act(x, { type: options(x).canCheck ? 'check' : 'call' });
    assert.deepEqual(t, u);
  });
}
function rivals() {
  test('rivals only make legal moves, in every venue', () => {
    for (const v of VENUES) {
      const rng = seeded(11), t = makeTable({ who: ['you', ...v.cast], stack: 1500, sb: 10, bb: 20 });
      for (let h = 0; h < 60 && t.seats.filter((s) => s.stack > 0).length > 1; h++) {
        deal(t, rng);
        while (!t.over) {
          const o = options(t), a = decide(t, RIVALS[t.seats[t.toAct].who] || RIVALS.rat, v.skill, rng);
          if (a.type === 'check') assert.ok(o.canCheck);
          if (a.type === 'raise') assert.ok(o.canRaise && a.to >= o.minTo && a.to <= o.maxTo, JSON.stringify([a, o]));
          if (a.type === 'fold') assert.ok(!o.canCheck, 'never folds for free');
          act(t, a);
        }
        bust(t);
      }
    }
  });

  test('rivals do not look at your cards or the deck', () => {
    const rng = seeded(21), t = makeTable({ who: ['you', ...VENUES[3].cast], stack: 5000, sb: 10, bb: 20 });
    for (let h = 0; h < 40; h++) {
      for (const s of t.seats) { s.stack = 5000; s.out = false; }
      deal(t, rng);
      while (!t.over) {
        const who = RIVALS[t.seats[t.toAct].who] || RIVALS.rat, blind = structuredClone(t);
        blind.deck = []; blind.seats.forEach((s, i) => { if (i !== t.toAct) s.hole = []; });
        const a = decide(t, who, 1, seeded(h)), b = decide(blind, who, 1, seeded(h));
        assert.deepEqual(a, b);
        act(t, a);
      }
    }
  });

  test('win chances match known odds', () => {
    const rng = seeded(5), any = [{ cap: 1, ag: 0 }];
    assert.ok(Math.abs(equity([48, 49], [], any, 20000, rng) - 0.852) < 0.012, 'aces against one random hand');
    assert.ok(Math.abs(equity([0, 21], [], any, 20000, rng) - 0.346) < 0.015, 'seven-two against one random hand');
    assert.ok(handRank([48, 49]) < 0.01 && handRank([0, 5]) > 0.8);
  });

  test('every rival has a tell, and prizes add up', () => {
    for (const r of Object.values(RIVALS)) assert.ok(TELLS[r.tell]);
    for (const v of VENUES) assert.equal(prize(v, 1) + prize(v, 2) + prize(v, 3), v.buyin * 6);
    assert.equal(prize(VENUES[0], 4), 0);
    assert.equal(TOURNEY.share.reduce((a, b) => a + b), 1);
  });

}

// ---------- does skill matter? A steady, skilled player and one who calls everything, 100 blinds deep at every venue. ----------
// Poker swings: 4,000 hands at one venue can be 40 blinds per 100 hands off, so all four are counted together.
const HANDS = 4000, STEADY = [{ loose: 0.3, aggr: 0.6, bluff: 0.18, sticky: 0.4 }, 1], CALLER = [{ loose: 0.7, aggr: 0.1, bluff: 0.02, sticky: 1 }, 0];
function winnings(venue, [hero, heroSkill]) {
  const rng = seeded(5), t = makeTable({ who: ["you", ...venue.cast], stack: 2000, sb: 10, bb: 20 });
  let net = 0;
  for (let h = 0; h < HANDS; h++) {
    for (const s of t.seats) { s.stack = 2000; s.out = false; }
    deal(t, rng);
    while (!t.over) { const me = t.toAct === 0; act(t, decide(t, me ? hero : RIVALS[t.seats[t.toAct].who], me ? heroSkill : venue.skill, rng)); }
    net += (t.seats[0].stack - 2000) / 20;
  }
  return (net / HANDS) * 100;
}
const both = (player) => VENUES.reduce((a, v) => a + winnings(v, player), 0) / VENUES.length;
function skill() {
  const [steady, caller] = [both(STEADY), both(CALLER)];
  check("playing well beats calling everything", steady > caller + 20, `${Math.round(steady)} against ${Math.round(caller)} big blinds per 100 hands`);
}
function tournaments() {
  const place = (seed) => {
    const v = VENUES[3], rng = seeded(seed), t = makeTable({ who: ["you", ...v.cast], stack: TOURNEY.stack, sb: 10, bb: 20, button: seed % 6 });
    let left = 6;
    while (left > 1 && t.handNo < 400) {
      [t.sb, t.bb] = TOURNEY.blinds[Math.min(TOURNEY.blinds.length - 1, Math.floor(t.handNo / TOURNEY.handsPerLevel))];
      deal(t, rng);
      while (!t.over) act(t, decide(t, t.toAct ? RIVALS[t.seats[t.toAct].who] : STEADY[0], t.toAct ? v.skill : 0.9, rng));
      left -= bust(t).length;
    }
    return { won: !t.seats[0].out, left, hands: t.handNo };
  };
  const all = Array.from({ length: 60 }, (_, i) => place(i + 1)), won = all.filter((r) => r.won).length;
  check("tournaments at the last venue end, and can be won", all.every((r) => r.left === 1) && won >= 6, `${won} of 60 won, ${Math.round(all.reduce((a, r) => a + r.hands, 0) / 60)} hands on average`);
}
async function saves() {
  test("the numbers in the texts are right", () => { assert.equal(Object.keys(RIVALS).length, 10); assert.equal(VENUES.length, 4); assert.equal(Object.keys(LEVELS).length, 3); assert.ok(VENUES.every((v, i) => !i || v.skill > VENUES[i - 1].skill)); });
  const { openDevice, checkSave } = await import("./save-check.mjs"), file = "../public/river-rats/js/save.js", { isOpen, numberOf, record, starsFor } = await import(file), KEY = "river-rats-v1";
  await checkSave({
    file, slug: "river-rats", check, levels: 4,
    play: (d, i) => { d.bank -= 500; d.bank += 900 + i; d.stats.hands += 12 + i; d.stats.won += 3; d.stats.played++; d.stats.first += i; d.stats.big = 700 + i; d.stats.best = 5e6 + i; d.tells[i ? "rat" : "otter"] = 1; d.met.duck = 1; },
    all: (d) => { d.bank = 9e9; d.bank -= 0; for (const k in d.stats) d.stats[k] = 9e6; for (const k of Object.keys(RIVALS)) { d.tells[k] = 1; d.met[k] = 1; } },
    same: (d) => [d.bank, d.stats, Object.keys(d.tells).sort(), Object.keys(d.met).sort()],
  });
  const load = async (o) => (await openDevice(file, new Map([[KEY, JSON.stringify(o)]]))).d;
  const t = makeTable({ who: ["you", ...VENUES[0].cast], stack: 1500, sb: 10, bb: 20 }); deal(t, seeded(2));
  const good = JSON.parse(JSON.stringify({ bank: 777, session: { mode: "t", venue: "bait", level: "hard", skill: 0.2, t, told: {} } }));
  const kept = await load(good); check("save: a game in progress is kept", kept.bank === 777 && kept.session?.t.handNo === 1);
  good.session.t.seats[2].hole = [99, 1]; const cut = await load(good); check("save: a damaged game goes, the chips stay", cut.session === null && cut.bank === 777);
  const bad = await load({ bank: -4, venue: "moon", set: { gfx: "ultra", vol: 7, level: "god" }, tells: { cat: 3, rat: -1 }, stats: { hands: -2 } });
  check("save: values that can't be are put right", bad.bank === 2000 && bad.venue === "bait" && bad.set.gfx === "auto" && bad.set.vol === 1 && bad.set.level === "normal" && !Object.keys(bad.tells).length && bad.stats.hands === 0);
  const st = { won: 0, big: 0, best: 0 }, hand = (scores, w) => record(st, { scores, pots: [{ winners: [{ i: w, amt: 90 }] }] });
  hand([], 0); check("a hand won without a showdown leaves the best hand alone", st.won === 1 && st.big === 90 && st.best === 0);
  hand([500, 700], 1); check("a hand lost at the showdown can still be the best one", st.won === 1 && st.best === 500);
  const a = await openDevice(file), open = () => [1, 2, 3, 4].filter((n) => isOpen(a.d, n)).join();
  check("a tournament won opens the next venue; harder rivals give more stars", open() === "1" && (a.star(1, starsFor("easy")), open()) === "1,2" && [starsFor("easy"), starsFor("normal"), starsFor("hard")].join() === "1,2,3" && numberOf("light") === 4);
}

await runParts(import.meta.url, [rules, rivals, skill, tournaments, saves]);
if (isPart) process.exitCode = failed ? 1 : 0; else if (!process.exitCode) console.log("\nPASS  river-rats");
