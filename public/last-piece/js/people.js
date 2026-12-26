// Who sits at the table. A person is a way of playing; how good they are is chosen separately.
//   edge     how strongly they do the border first
//   colour   sticks to one part of the picture, chosen by colour
//   build    joins pieces off to one side, then carries the lump over
//   helper   works near you and passes you pieces
//   pocket   hides one piece so they can put in the last one
//   hop      how readily they give up on a gap and try elsewhere
//   chat     how much they talk
export const PEOPLE = [
  { id: 'bea', name: 'Nana Bea', habit: 'Always finishes the edge first', skin: '#e9b996', sleeve: '#8d5fb0', cuff: '#f3e2ff', edge: 9, colour: 0, build: 0, hop: 0.1, chat: 0.8,
    lines: {
      hello: ['Edges first, dears.', 'I brought cookies. No crumbs on the table.'], streak: ['Still got it.', 'One, two, there we are.'], edge: ['There. Now it looks like something.'],
      beaten: ['Oh! You got there first.', 'I had my eye on that one.'], wrong: ['No, that is not it at all.', 'My eyes are playing tricks.'], you: ['Look at you go!', 'Slow down, I am enjoying this.'],
      half: ['Halfway. Time to put the kettle on.'], near: ['Nearly there. Savour it.'], win: ['Now nobody bump the table.'], thanks: ['You are very kind.'], taken: ['Go on then, you have it.'],
      gift: ['This one is yours, I think.'], slow: ['Take all the time you like.'], race: ['At my age? Oh, go on.'], deny: ['A piece? Check under the cookies.'], idle: ['Try the bit with the most color.'] } },
  { id: 'otis', name: 'Otis', habit: 'Sorts by color, one patch at a time', skin: '#8a5a3c', sleeve: '#c9542f', cuff: '#ffd9a8', edge: 1.6, colour: 1, build: 0.15, hop: 0.05, chat: 0.45,
    lines: {
      hello: ['I will take one corner of color.', 'Evening. Nobody touch my pile.'], streak: ['Mm. Nice run.', 'That patch is done.'], edge: ['Good. Solid border.'],
      beaten: ['Fair enough.', 'Quick hands.'], wrong: ['Hm. Wrong shade.', 'Nope.'], you: ['You are on fire.', 'Tidy work.'],
      half: ['Half done. Good pace.'], near: ['I can see the end.'], win: ['Good table, this.'], thanks: ['Cheers.'], taken: ['All yours.'],
      gift: ['Same color as yours. Try it.'], slow: ['No rush here.'], race: ['Alright. Sleeves up.'], deny: ['Not me. I count mine.'], idle: ['Pick a color. Stay with it.'] } },
  { id: 'juno', name: 'Juno', habit: 'Fast hands, jumps all over the place', skin: '#f2c7a5', sleeve: '#17a398', cuff: '#fff27a', edge: 1, colour: 0, build: 0.1, hop: 0.5, chat: 0.7, quick: 1.25, sloppy: 1.35,
    lines: {
      hello: ['Bet I beat you.', 'Okay okay okay, go!'], streak: ['Did you see that?', 'Click. Click. Click.'], edge: ['Edge done, finally the fun part.'],
      beaten: ['Hey! I was literally holding it.', 'Rude. Impressive, but rude.'], wrong: ['It should fit. Why does it not fit?', 'So close!'], you: ['Okay, show-off.', 'How are you doing that?'],
      half: ['Halfway! Keep going!'], near: ['Last few! Nobody breathe!'], win: ['Again! Again!'], thanks: ['I know, right?'], taken: ['Fine, take it!'],
      gift: ['Quick, this one, there!'], slow: ['Ugh, fine.'], race: ['You are so on.'], deny: ['Why do you always blame me?'], idle: ['Hello? Anyone home?'] } },
  { id: 'finch', name: 'Dr. Finch', habit: 'Builds a chunk aside, then drops it in', skin: '#dba583', sleeve: '#44618f', cuff: '#e8eef8', edge: 1.4, colour: 0.3, build: 0.75, hop: 0.1, chat: 0.5,
    lines: {
      hello: ['I have a system.', 'Shall we begin?'], streak: ['As predicted.', 'The method holds.'], edge: ['The border is settled.'],
      beaten: ['Ah. Pre-empted.', 'I was about to do that.'], wrong: ['Curious. That ought to fit.', 'I withdraw the theory.'], you: ['Remarkable form.', 'What is your method?'],
      half: ['Precisely fifty percent.'], near: ['The remainder is trivial.'], win: ['A complete result.'], thanks: ['Most gracious.'], taken: ['By all means.'],
      gift: ['I believe this belongs to you.'], slow: ['Deliberation. I approve.'], race: ['A trial, then. Very well.'], deny: ['I keep careful records. No.'], idle: ['Observe the knobs, not the picture.'] } },
  { id: 'mika', name: 'Mika', habit: 'Keeps a piece back to put in the last one', skin: '#c98e62', sleeve: '#f0a202', cuff: '#ffffff', edge: 1.2, colour: 0.2, build: 0.1, hop: 0.35, chat: 0.8, pocket: true,
    lines: {
      hello: ['I call the last piece!', 'Can I do the sky? No? Fine.'], streak: ['Ha! Another one!', 'I am unstoppable.'], edge: ['The box is a box now.'],
      beaten: ['Aww, that was mine.', 'No fair!'], wrong: ['What if I push harder?', 'It nearly fits. Kind of.'], you: ['Whoa.', 'Teach me that.'],
      half: ['Are we there yet? Half? Yes!'], near: ['Remember. Last one is mine.'], win: ['Told you. Last piece. Me.'], thanks: ['Hehe.'], taken: ['Okay, okay.'],
      gift: ['Psst. Try this.'], slow: ['Snail mode on.'], race: ['Vroom!'], deny: ['Me? No. Never.'], caught: ['Okay, okay. It was in my pocket.'], reveal: ['Looking for this one?'], idle: ['Are you asleep?'] } },
  { id: 'rosa', name: 'Rosa', habit: 'Keeps you company and passes you pieces', skin: '#b87750', sleeve: '#3f8f4f', cuff: '#ffe3ea', edge: 2, colour: 0, build: 0.1, hop: 0.15, chat: 0.7, helper: true,
    lines: {
      hello: ['I will sit next to you.', 'Oh, this is a pretty one.'], streak: ['It is coming together.', 'Lovely.'], edge: ['Frame is done. Good team.'],
      beaten: ['Ha, same idea!', 'You saw it too.'], wrong: ['Oops, not there.', 'Hmm, back you go.'], you: ['You are so good at this.', 'Yes! Keep going!'],
      half: ['Halfway already?'], near: ['I almost do not want it to end.'], win: ['We should frame it.'], thanks: ['You too!'], taken: ['Here, you do it.'],
      gift: ['Try this one, just there.', 'I found one of yours.'], slow: ['Of course, no hurry.'], race: ['Oh! Alright, ready?'], deny: ['Not me, but I will help you look.'], idle: ['Stuck? Say the word and I will help.'] } },
];
export const person = (id) => PEOPLE.find((p) => p.id === id);
