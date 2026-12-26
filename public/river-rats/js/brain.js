// Runs the rivals' thinking off the main thread, so the table never drops a frame while they work.
import { decide, heroOdds } from './ai.js';
import { fairRandom } from './cards.js';

onmessage = ({ data: m }) => {
  const out = m.kind === 'decide' ? decide(m.table, m.who, m.skill, fairRandom) : heroOdds(m.table, m.i, m.iters, fairRandom);
  postMessage({ id: m.id, out });
};
