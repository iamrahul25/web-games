// The save, in this browser. Signed in on oolo.live, it follows the player through GS.sync (/shared/gshell.js): bests only go up,
// coins, gems and defeated Oni are counted per copy of the save and added up, and the newest outfit and difficulty win.
import { addUp, bank, readSave, LOOKS, MODES } from './run.mjs';

const KEY = 'ronin-rush-v1';
const STATS = ['coins', 'gems', 'wins'];
const sync = globalThis.GS?.sync ? globalThis.GS.sync('ronin-rush') : null;

const newId = () =>
  (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36))
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 24);
const higher = (list, other) => list.map((n, i) => Math.max(n, other[i] || 0));

function stored() {
  try {
    return readSave(localStorage.getItem(KEY));
  } catch {
    return readSave(null);
  }
}

/** Takes in another copy of the progress: from another tab, or from the player's account. */
function merge(save, other) {
  save.bests = higher(save.bests, other.bests);
  save.rushBests = higher(save.rushBests, other.rushBests);
  save.chain = Math.max(save.chain, other.chain);
  for (const [id, theirs] of Object.entries(other.earned)) {
    const mine = (save.earned[id] ||= { coins: 0, gems: 0, wins: 0 });
    for (const stat of STATS) mine[stat] = Math.max(mine[stat], theirs[stat]);
  }
  addUp(save);
  if (other.chose > save.chose) {
    save.chose = other.chose;
    save.mode = other.mode;
    const look = LOOKS[other.look];
    if (look && save[look.stat] >= look.target) save.look = other.look;
  }
}

const toAccount = (save) => ({
  max: Object.fromEntries(
    [
      ...save.bests.map((n, i) => ['best.' + i, n]),
      ...save.rushBests.map((n, i) => ['rush.' + i, n]),
      ['chain', save.chain],
    ].filter(([, n]) => n),
  ),
  cnt: structuredClone(save.earned),
  pick: save.chose ? { at: save.chose, v: { look: save.look, mode: save.mode } } : undefined,
});
const fromAccount = ({ max = {}, cnt = {}, pick }) =>
  // readSave leaves out whatever makes no sense
  readSave(
    JSON.stringify({
      bests: MODES.map((_, i) => max['best.' + i]),
      rushBests: MODES.map((_, i) => max['rush.' + i]),
      chain: max.chain,
      earned: cnt,
      chose: pick?.at,
      ...pick?.v,
    }),
  );

export class Store {
  constructor(changed = () => {}) {
    this.save = stored();
    if (!this.save.me) {
      // Also a save from before there were accounts: all of it was earned here.
      this.save.me = newId();
      this.save.earned = { [this.save.me]: Object.fromEntries(STATS.map((stat) => [stat, this.save[stat]])) };
    }
    const account = sync?.get();
    if (account) merge(this.save, fromAccount(account));
    sync?.on((form) => {
      merge(this.save, fromAccount(form));
      this.keep();
      changed();
    });
  }
  /** chose: the player just picked something, so this device's choices are the newest. */
  keep(chose) {
    if (chose) this.save.chose = Date.now();
    const before = stored();
    merge(this.save, before);
    this.save.attempts = Math.max(this.save.attempts, before.attempts);
    try {
      localStorage.setItem(KEY, JSON.stringify(this.save));
    } catch {
      /* session-only play */
    }
    sync?.put(toAccount(this.save));
  }
  bank(run) {
    bank(this.save, run);
    this.keep();
  }
}
