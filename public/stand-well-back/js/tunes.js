// Band parts. Notes are [scale step, beats]; step 1 is the key note, 8 an octave up, 0 a rest, -2 the 6th below.
// The finale tunes are all long out of copyright: Beethoven, Offenbach and two traditional songs.
const t = (s) => s.trim().split(/\s+/).map((x) => { const [n, b] = x.split(':'); return [Number(n), Number(b || 1)]; });

export const TUNES = {
  ode: { key: 62, bpm: 132, lead: t('3 3 4 5 5 4 3 2 1 1 2 3 3:1.5 2:.5 2:2  3 3 4 5 5 4 3 2 1 1 2 3 2:1.5 1:.5 1:2'), more: t('2 2 3 1 2 3:.5 4:.5 3 1 2 3:.5 4:.5 3 2 1 2 -3:2  3 3 4 5 5 4 3 2 1 1 2 3 2:1.5 1:.5 1:2'), chords: 'I V I V I V I VI', moreChords: 'V V V V I V I VI', pick: 0 },
  syne: { key: 65, bpm: 108, lead: t('-3 1:1.5 1:.5 1 3 2:1.5 1:.5 2 3 1:1.5 1:.5 3 5 6:3 6 5:1.5 3:.5 3 1 2:1.5 1:.5 2 3 1:1.5 -2:.5 -2 -3 1:3'), more: t('6 5:1.5 3:.5 3 1 2:1.5 1:.5 2 6 5:1.5 3:.5 3 5 6:3 8 5:1.5 3:.5 3 1 2:1.5 1:.5 2 3 1:1.5 -2:.5 -2 -3 1:3'), chords: 'I V I IV I V IV I', moreChords: 'I V I IV I V IV I', pick: 1 },
  cancan: { key: 62, bpm: 152, lead: t('1:2 2:.5 4:.5 3:.5 2:.5 5 5 5:.5 6:.5 3:.5 4:.5 2 2 2:.5 4:.5 3:.5 2:.5 1:.5 8:.5 7:.5 6:.5 5:.5 4:.5 3:.5 2:.5 1:2 2:.5 4:.5 3:.5 2:.5 5 5 5:.5 6:.5 3:.5 4:.5 2 2 2:.5 4:.5 3:.5 2:.5 1:.5 5:.5 2:.5 3:.5 1:2'), more: t('8:2 9:.5 11:.5 10:.5 9:.5 12 12 12:.5 13:.5 10:.5 11:.5 9 9 9:.5 11:.5 10:.5 9:.5 8:.5 15:.5 14:.5 13:.5 12:.5 11:.5 10:.5 9:.5 8:2 9:.5 11:.5 10:.5 9:.5 12 12 12:.5 13:.5 10:.5 11:.5 9 9 9:.5 11:.5 10:.5 9:.5 8:.5 12:.5 9:.5 10:.5 8:2'), chords: 'I I V I I I V I', moreChords: 'I I V I I I V I', pick: 0 },
  saints: { key: 65, bpm: 144, lead: t('1 3 4 5:5 1 3 4 5:5 1 3 4 5:2 3:2 1:2 3:2 2:5'), more: t('3 3 2 1:3 1 3:2 5 5 4:5 3 3 4 5:2 3:2 1:2 2:2 1:4'), chords: 'I I I I I I V V', moreChords: 'I I IV IV I V I I', pick: 3 },
};
export const beats = (notes) => notes.reduce((a, n) => a + n[1], 0);

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
// Scale step to semitones. Steps below 1 count down: 0 is a rest, -1 the 7th, -2 the 6th, -3 the 5th.
export const step = (n) => { const i = n > 0 ? n - 1 : n; return MAJOR[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); };

// While you play: a small bandstand march in D, 16 bars, an eighth note per slot.
const N = { D: 62, E: 64, 'F#': 66, G: 67, A: 69, B: 71, C: 72, 'C#': 73, d: 74, '-': 0 };
const line = (s) => s.trim().split(/\s+/).map((x) => N[x]);
export const MARCH = {
  bpm: 112,
  chords: [[50, [62, 66, 69]], [45, [61, 64, 67]], [45, [61, 64, 67]], [50, [62, 66, 69]], [50, [60, 66, 69]], [43, [59, 62, 67]], [45, [61, 64, 67]], [50, [62, 66, 69]], [47, [62, 66, 71]], [42, [61, 66, 69]], [43, [59, 62, 67]], [50, [62, 66, 69]], [40, [59, 64, 67]], [45, [61, 64, 69]], [50, [62, 66, 69]], [45, [61, 64, 67]]],
  tune: line(`F# - A - d - A -  G - E F# G - - -  E - G - C# - A -  F# - D E F# - - -  F# - A - d - C -  B - G A B - - -  A G F# E C# - E -  D - F# - D - - -
    d - B - F# - B -  C# - A - F# - - -  B - G - D - G -  A - F# - D - - -  G A B - E - G -  A B C# - A - - -  d - C# B A - F# -  E - A - C# - - -`),
};
