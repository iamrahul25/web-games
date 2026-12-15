/*
 * The seven bots, weakest first: who they are, what they say and how they play.
 *
 * play.book   how many half moves they know from openings.js
 * play.human  weaker bots judge every move `depth` half moves deep with an error of about `blur` (hundredths of a
 *             pawn), and with the chance `slip` they forget to look at your answer
 * play.think  stronger bots search: `nodes` positions, or as long as `ms` allows, with an error of up to `jitter`
 *
 * The ratings are estimates. The order and the steps were tuned by letting the bots play each other, where the gaps
 * come out wider than between people:  node scripts/check-chess.mjs --ladder
 */
(function (root) {
  'use strict';
  const BOTS = [
    {
      id: 'pip', name: 'Pip', rating: 400, title: 'Beginner', color: '#f2a541',
      about: 'Learned the rules last week. Loves moving the queen and often forgets what is under attack.',
      play: { book: 1, human: { depth: 1, blur: 130, slip: 0.45 } },
      say: {
        hi: ['Hi! The horse goes in an L, right?', 'I only lost to my sister six times today.'],
        take: ['Got one!', 'Is that piece good? I hope it is.'], lose: ['Hey, I was using that!', 'Oh. I did not see that.'],
        check: ['Check! I love saying that.'], checked: ['My king! Where do I go?'], ahead: ['Wait, am I winning?'], behind: ['I still have lots of pawns.'],
        win: 'I won? I won! Mum, look!', loss: 'Good game! Can you show me how you did that?', draw: 'So nobody wins? That is fair.',
      },
    },
    {
      id: 'dana', name: 'Dana', rating: 800, title: 'Café player', color: '#e0707e',
      about: 'Plays over coffee. Takes whatever is free, but walks into simple tactics.',
      play: { book: 4, human: { depth: 2, blur: 95, slip: 0.2 } },
      say: {
        hi: ['Grab a seat. White or oat milk?', 'One quick game before my coffee gets cold.'],
        take: ['I will have that, thanks.', 'Free piece? Do not mind if I do.'], lose: ['Ouch. That one stung.', 'I need more coffee.'],
        check: ['Check. Your move.'], checked: ['Okay, okay, I see it.'], ahead: ['This is going rather well.'], behind: ['I have come back from worse.'],
        win: 'Nice game. The next cup is on you.', loss: 'Well played. Same time tomorrow?', draw: 'A draw. Coffee for both of us.',
      },
    },
    {
      id: 'otis', name: 'Otis', rating: 1200, title: 'Club regular', color: '#4f9d8f',
      about: 'Every Tuesday at the club for twenty years. Solid, patient and hard to trick in one move.',
      play: { book: 6, human: { depth: 3, blur: 60, slip: 0.07 } },
      say: {
        hi: ['Evening. Touch a piece, move a piece.', 'Develop first, attack later. Let us begin.'],
        take: ['That pawn was never safe.', 'Thank you kindly.'], lose: ['Hm. I should have seen that.', 'Good eye.'],
        check: ['Check, my friend.'], checked: ['No need to rush.'], ahead: ['Slow and steady.'], behind: ['A long game is not over yet.'],
        win: 'A good fight. Come back on Tuesday.', loss: 'Excellent. You earned that one.', draw: 'An honest draw.',
      },
    },
    {
      id: 'mei', name: 'Mei', rating: 1500, title: 'Tournament player', color: '#5b8def',
      about: 'Solves fifty puzzles before breakfast. Leave a piece loose and it is gone.',
      play: { book: 8, human: { depth: 4, blur: 34, slip: 0.015 } },
      say: {
        hi: ['I prepared something for you.', 'Good luck. You will need a little.'],
        take: ['Loose pieces drop off.', 'Calculated.'], lose: ['Interesting.', 'I allowed that. I think.'],
        check: ['Check.'], checked: ['I saw that coming.'], ahead: ['The rest is technique.'], behind: ['Now it gets interesting.'],
        win: 'Good game. Look at move twelve again.', loss: 'Strong play. I want a rematch.', draw: 'Balanced to the end.',
      },
    },
    {
      id: 'ravi', name: 'Ravi', rating: 1800, title: 'Expert', color: '#8a6fe8',
      about: 'An attacker who sees short combinations at once and punishes slow moves.',
      play: { book: 10, think: { nodes: 2000, jitter: 22 } },
      say: {
        hi: ['Let us make this one sharp.', 'I hope your king likes fresh air.'],
        take: ['The door is open.', 'One defender less.'], lose: ['A fair price.', 'Bold. I like it.'],
        check: ['Check. It starts here.'], checked: ['You attack me?'], ahead: ['I can smell the finish.'], behind: ['Then I sacrifice everything.'],
        win: 'What a game! You defended well.', loss: 'Beautiful. I have no complaints.', draw: 'Too much fire on both sides.',
      },
    },
    {
      id: 'ingrid', name: 'Ingrid', rating: 2100, title: 'Master', color: '#3f7fa6',
      about: 'Cool and exact. Collects small advantages and turns them into a won endgame.',
      play: { book: 13, think: { nodes: 20000, jitter: 8 } },
      say: {
        hi: ['Shall we?', 'Take your time. I will.'],
        take: ['Small gains add up.', 'As planned.'], lose: ['Noted.', 'You have studied.'],
        check: ['Check.'], checked: ['A useful check? We will see.'], ahead: ['This endgame is winning.'], behind: ['I can hold this.'],
        win: 'You played well. The details decided it.', loss: 'Impressive. Very few people beat me.', draw: 'A correct result.',
      },
    },
    {
      id: 'octavia', name: 'Octavia', rating: 2450, title: 'Grandmaster', color: '#c9a227',
      about: 'The last board. Looks at half a million positions for every move and forgives nothing.',
      play: { book: 18, think: { nodes: 500000, ms: 2600 } },
      say: {
        hi: ['You made it to the last board. Welcome.', 'Show me your best chess.'],
        take: ['Inevitable.', 'You will miss that one.'], lose: ['Remarkable.', 'I did not expect that from you.'],
        check: ['Check.'], checked: ['You are persistent.'], ahead: ['It is decided.'], behind: ['Can you finish it?'],
        win: 'A worthy attempt. Come back stronger.', loss: 'The board is yours, champion.', draw: 'A draw with me is an achievement.',
      },
    },
  ];
  root.ChessBots = BOTS;
  if (typeof module !== 'undefined' && module.exports) module.exports = BOTS;
})(typeof self !== 'undefined' ? self : globalThis);
