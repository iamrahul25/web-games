// One look per set of levels. bands: the sand layers. deep: the wall behind the sand.
const c = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const T = (id, name, set, o) => ({ id, name, set, ...o, gl: { bands: o.bands.map(c), deep: o.deep.map(c), glint: c(o.glint), rock: c(o.rock) } });
export const THEMES = [
  T('shore', 'Easy', 'Shore', { bands: ['#f3d6a2', '#ecc182', '#f8e6c3', '#dfa968'], deep: ['#1d5a5e', '#0c3238'], glint: '#fffbe8', rock: '#8d9a9b', sky: ['#bfe6e2', '#f7ecd2'], dunes: ['#e9d3a6', '#dcbb84', '#c79c63'], ink: '#123a40', accent: '#e2603b', paper: '#fdf6e6', wood: '#c08a52' }),
  T('dune', 'Medium', 'Dune', { bands: ['#f4b183', '#e98f66', '#f9d0a8', '#d9704f'], deep: ['#53264f', '#29112f'], glint: '#fff0dc', rock: '#9a8493', sky: ['#f8c9a4', '#f4e0c8'], dunes: ['#eba47c', '#d67d5c', '#a9553f'], ink: '#3c1a3b', accent: '#c13c5f', paper: '#fff2e6', wood: '#a8623f' }),
  T('canyon', 'Hard', 'Canyon', { bands: ['#d2603c', '#b04a30', '#efc79a', '#8f3626'], deep: ['#23385c', '#101b33'], glint: '#ffe0b8', rock: '#7d7f8c', sky: ['#f0a878', '#f7d6ad'], dunes: ['#cc6a45', '#a44b31', '#6f2f22'], ink: '#1b2a47', accent: '#b85c12', paper: '#fff0df', wood: '#7c4029' }),
  T('moon', 'Very hard', 'Moonlight', { bands: ['#a9a6de', '#8783c6', '#d3d2f2', '#6c66ad'], deep: ['#241c52', '#0f0b2a'], glint: '#ffffff', rock: '#6d7796', sky: ['#1f2050', '#575aa0'], dunes: ['#5d5aa3', '#454288', '#2c2a62'], ink: '#1b1645', accent: '#cf3f6c', paper: '#f1f0fd', wood: '#4a4682', dark: true }),
  T('ember', 'Elite', 'Ember', { bands: ['#3f3a40', '#2f2b31', '#575058', '#7a4a32'], deep: ['#b23c1a', '#4a120b'], glint: '#ffc36b', rock: '#8b7f7a', sky: ['#1d1216', '#7c2f1c'], dunes: ['#4a2a28', '#321c1e', '#1f1215'], ink: '#2a1213', accent: '#e8622a', paper: '#fbeee3', wood: '#4d3730', dark: true }),
];
// Marbles: coral, sea blue, leaf, sunflower, violet, tangerine.
export const MARBLES = ['#ee3f4d', '#2387ea', '#2fae5b', '#f7b718', '#9b51e0', '#f47b2a'];
export const MARBLE_NAMES = ['red', 'blue', 'green', 'yellow', 'violet', 'orange'];
export const hexOf = c => c === 8 ? '#efe9f6' : c === 9 ? '#2a2628' : MARBLES[c] || '#888';
export const rgbOf = h => c(h);
