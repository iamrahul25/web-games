// The shelf. tone colours the band on the box.
export const PICTURES = [
  { id: 'sky-isles', name: 'Sky Isles', shape: 'wide', tone: '#d9452f' },
  { id: 'viaduct', name: 'Viaduct Express', shape: 'wide', tone: '#8e2433' },
  { id: 'lantern-canal', name: 'Lantern Canal', shape: 'wide', tone: '#e2622b' },
  { id: 'turtle-reef', name: 'Turtle Reef', shape: 'wide', tone: '#0f7f94' },
  { id: 'balloon-valley', name: 'Balloon Valley', shape: 'wide', tone: '#c4661f' },
  { id: 'peacock-window', name: 'Peacock Window', shape: 'classic', tone: '#5b3f9e' },
  { id: 'firefly-wood', name: 'Firefly Wood', shape: 'wide', tone: '#1d6b5a' },
  { id: 'kite-bazaar', name: 'Kite Bazaar', shape: 'wide', tone: '#b3482d' },
  { id: 'bakery-steps', name: 'Bakery Steps', shape: 'classic', tone: '#c8506a' },
  { id: 'northern-rink', name: 'Northern Rink', shape: 'wide', tone: '#4a4aa0' },
  { id: 'glasshouse', name: 'The Glasshouse', shape: 'wide', tone: '#2f7d4a' },
  { id: 'cosmic-rink', name: 'Cosmic Rink', shape: 'classic', tone: '#c41f7c' },
  { id: 'sunset-harbour', name: 'Sunset Harbor', shape: 'wide', tone: '#cf6a4a' },
  { id: 'blossom-bridge', name: 'Blossom Bridge', shape: 'classic', tone: '#a44d6c' },
  { id: 'toymaker', name: 'Toymaker’s Bench', shape: 'wide', tone: '#8a5528' },
  { id: 'owl-hollow', name: 'Owl Hollow', shape: 'classic', tone: '#3e6b3a' },
  { id: 'cat-library', name: 'The Cat Library', shape: 'wide', tone: '#6d3b2a' },
  { id: 'poolside', name: 'Poolside', shape: 'classic', tone: '#0c8e8a' },
  { id: 'neon-rooftops', name: 'Neon Rooftops', shape: 'classic', tone: '#6a2bb8' },
  { id: 'tulip-table', name: 'Tulips and Fruit', shape: 'classic', tone: '#7c2436' },
];
export const picture = (id) => PICTURES.find((p) => p.id === id) || PICTURES[0];
