import { Store } from './store.js';
import { Sound } from './audio.js';
import { Game } from './game.js';
import { UI } from './ui.js';

function boot() {
  const store = new Store(), sound = new Sound(store.d.set), ui = new UI(store, sound);
  let game;
  try { game = new Game(document.getElementById('view'), store, sound, ui.hooks()); } catch (e) {
    console.error(e);
    document.querySelector('#load p').textContent = 'This game needs WebGL. Turn on hardware acceleration in your browser, then reload.';
    return;
  }
  ui.attach(game);
  let last = performance.now(), acc = 0;
  const frame = (now) => {
    const raw = (now - last) / 1000; last = now;
    if (!ui.paused) {
      // fixed small steps keep hops and collisions identical at 30, 60 or 144 Hz
      acc = Math.min(acc + raw, 0.12);
      if (acc > 0) { const n = Math.max(1, Math.ceil(acc / 0.017)); for (let i = 0; i < n; i++) game.update(acc / n); acc = 0; }
    }
    game.render(); game.watchFps(raw); requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  if (location.hash === '#test') window.lumo = { game, store, ui, sound };
}
setTimeout(boot, 30);
