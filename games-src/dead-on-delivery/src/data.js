// All tuning lives here: weapons, perks, routes, enemies, upgrades and goals. No rendering code, so tests can import it.
export const HP_STEP = 2.15, CASH_STEP = 2.0;

// kind: hit (instant), proj (flying), flame, beam. dmg is before the tier multiplier.
const w = (id, name, line, tier, o) => ({ id, name, line, tier, price: tier === 0 ? o.price : Math.round(900 * 2.3 ** tier * (o.pm || 1) / 50) * 50, dmg: Math.round(o.d * HP_STEP ** tier), auto: true, spread: 0.012, pellets: 1, pierce: 0, range: 70, ...o });
export const WEAPONS = [
  w('pocket', 'Pocket Change', 'Loose change adds up. Click fast.', 0, { price: 0, d: 14, rate: 6, mag: 12, reload: 1.0, kick: 1.1, auto: false, sfx: 'pistol', kind: 'hit' }),
  w('knocker', 'Doorknocker', 'Polite. Once. Eight pellets of hello.', 0, { price: 250, d: 11, rate: 1.5, mag: 6, reload: 1.5, kick: 5, pellets: 8, spread: 0.075, range: 26, push: 5, sfx: 'shotgun', kind: 'hit' }),
  w('receipt', 'Speedy Receipt', 'Prints bullets at checkout speed.', 0, { price: 800, d: 8, rate: 14, mag: 40, reload: 1.3, kick: 0.6, spread: 0.028, sfx: 'smg', kind: 'hit' }),
  w('priority', 'Priority Mail', 'Three-round bursts, straight to the top of the pile.', 1, { d: 15, rate: 3.2, burst: 3, mag: 30, reload: 1.4, kick: 1, spread: 0.008, sfx: 'rifle', kind: 'hit' }),
  w('twin', 'Twin Doors', 'Both barrels. Aim down to leave the ground.', 1, { pm: 1.4, d: 17, rate: 3, mag: 2, reload: 1.15, kick: 13, pellets: 10, spread: 0.11, range: 20, push: 9, sfx: 'shotgun', kind: 'hit' }),
  w('tip', 'Big Tip', 'One heavy gratuity, through two skulls.', 2, { d: 74, rate: 2.2, mag: 6, reload: 1.4, kick: 5, auto: false, spread: 0.002, pierce: 2, crit: 0.12, push: 5, sfx: 'magnum', kind: 'hit' }),
  w('fixit', 'Fix-It', 'Nails them to whatever is behind them.', 2, { pm: 1.35, d: 24, rate: 6.5, mag: 24, reload: 1.3, kick: 1.1, kind: 'proj', proj: 'nail', speed: 70, pierce: 1, pin: 0.9, sfx: 'nail' }),
  w('overnight', 'Overnighter', 'Reliable. Arrives by morning. Every morning.', 3, { d: 17, rate: 9.5, mag: 36, reload: 1.5, kick: 1.1, spread: 0.014, sfx: 'rifle', kind: 'hit' }),
  w('bubble', 'Bubble Wrap', 'Floats them up. Pop them for double damage.', 3, { pm: 1.3, d: 26, rate: 4.5, mag: 18, reload: 1.3, kick: 0.8, kind: 'proj', proj: 'bubble', speed: 20, radius: 1.3, sfx: 'bubble' }),
  w('crispy', 'Extra Crispy', 'Served hot. Keeps burning after you leave.', 4, { d: 7, rate: 18, mag: 90, reload: 1.8, kick: 0.35, kind: 'flame', range: 9.5, burn: 1, sfx: 'flame' }),
  w('fragile', 'Fragile', 'Lobs boxes marked fragile. They were not joking.', 4, { pm: 1.35, d: 74, rate: 1.6, mag: 6, reload: 1.7, kick: 4, kind: 'proj', proj: 'box', speed: 24, grav: 18, radius: 3.6, sfx: 'thump' }),
  w('longd', 'Long Distance', 'One line, any number of recipients.', 5, { d: 185, rate: 1.1, mag: 5, reload: 1.8, kick: 7, spread: 0, pierce: 20, range: 120, crit: 0.2, zoom: 1.8, sfx: 'sniper', kind: 'hit' }),
  w('cling', 'Static Cling', 'Lightning that clings to the whole crowd.', 5, { pm: 1.3, d: 34, rate: 5, mag: 28, reload: 1.5, kick: 0.9, kind: 'chain', chain: 6, range: 26, sfx: 'zap' }),
  w('cold', 'Cold Chain', 'Keep refrigerated. Shatter when frozen.', 6, { d: 8, rate: 16, mag: 80, reload: 1.6, kick: 0.25, kind: 'flame', cold: 1, range: 13, sfx: 'frost' }),
  w('bulk', 'Bulk Order', 'Takes a moment to load. Then nothing is left.', 6, { pm: 1.5, d: 12, rate: 24, mag: 180, reload: 2.6, kick: 1.1, spread: 0.034, spin: 0.55, sfx: 'mini', kind: 'hit' }),
  w('cutter', 'Box Cutter', 'Saw blades that bounce until they are bored.', 7, { d: 50, rate: 2.8, mag: 9, reload: 1.5, kick: 2, kind: 'proj', proj: 'blade', speed: 32, pierce: 30, bounce: 5, sfx: 'blade' }),
  w('airmail', 'Air Mail', 'First class. Arrives with the envelope on fire.', 7, { pm: 1.4, d: 150, rate: 1.3, mag: 4, reload: 2, kick: 7, kind: 'proj', proj: 'rocket', speed: 38, radius: 5, sfx: 'rocket' }),
  w('buzz', 'Buzzkill', 'Bees. They know who has not signed for them.', 8, { d: 22, rate: 9, mag: 45, reload: 1.6, kick: 0.4, kind: 'proj', proj: 'bee', speed: 15, homing: 1, pierce: 2, sfx: 'bee' }),
  w('signature', 'Signature Required', 'Hold for a beam. Sign here, here and here.', 8, { pm: 1.35, d: 13, rate: 20, mag: 100, reload: 1.8, kick: 0.2, kind: 'beam', pierce: 20, range: 60, ramp: 1, sfx: 'laser' }),
  w('friday', 'Black Friday', 'Opens a hole. Everyone rushes in. Nobody leaves.', 9, { d: 210, rate: 0.75, mag: 3, reload: 2.2, kick: 9, kind: 'proj', proj: 'hole', speed: 17, radius: 7, sfx: 'hole' }),
];
export const WMAP = Object.fromEntries(WEAPONS.map((x) => [x.id, x]));
/** Four upgrade tracks per weapon. */
export const TRACKS = [
  { id: 'dmg', name: 'Damage', per: 0.18, max: 10, cost: 1 },
  { id: 'rate', name: 'Fire rate', per: 0.05, max: 8, cost: 0.8 },
  { id: 'mag', name: 'Magazine', per: 0.12, max: 8, cost: 0.55 },
  { id: 'reload', name: 'Reload', per: 0.07, max: 6, cost: 0.55 },
];
export const trackCost = (wp, t, lvl) => Math.round(Math.max(45, wp.price * 0.11 + 45 * 2.1 ** wp.tier) * t.cost * 1.42 ** lvl / 5) * 5;

/** Every uniform in courier.js, for the save. */
export const OUTFIT_IDS = ['dex', 'mina', 'slice', 'postie', 'rider', 'milk', 'nick', 'boxbot', 'cluck', 'knight', 'zero', 'gold'];
export const UPGRADES = [
  { id: 'hp', name: 'Padded Vest', desc: '+12 max health', per: 12, max: 20, base: 80, g: 1.5, icon: 'heart' },
  { id: 'dmg', name: 'Heavy Lifting', desc: '+6% weapon damage', per: 0.06, max: 25, base: 110, g: 1.5, icon: 'fist' },
  { id: 'speed', name: 'Good Sneakers', desc: '+3% move speed', per: 0.03, max: 8, base: 140, g: 1.75, icon: 'shoe' },
  { id: 'crit', name: 'Sharp Eye', desc: '+2% critical chance', per: 0.02, max: 12, base: 160, g: 1.65, icon: 'eye' },
  { id: 'tips', name: 'Customer Service', desc: '+8% tips', per: 0.08, max: 20, base: 130, g: 1.55, icon: 'cash' },
  { id: 'boot', name: 'Steel Toecap', desc: '+25% boot damage', per: 0.25, max: 12, base: 90, g: 1.55, icon: 'boot' },
  { id: 'regen', name: 'Packed Lunch', desc: '+0.4 health per second', per: 0.4, max: 10, base: 200, g: 1.7, icon: 'cup' },
  { id: 'rush', name: 'Overtime Pay', desc: '+8% Express charge', per: 0.08, max: 10, base: 180, g: 1.65, icon: 'bolt' },
];
export const upgradeCost = (u, l) => Math.round(u.base * u.g ** l / 5) * 5;

// r: 0 common, 1 rare, 2 epic, 3 legendary. m: what each stack adds.
export const RARITY = ['Standard', 'Priority', 'Express', 'Signed For'];
export const PERKS = [
  { id: 'dmg', r: 0, max: 8, name: 'Heavy Load', desc: '+20% damage', m: { dmg: 0.2 }, icon: 'fist' },
  { id: 'reload', r: 0, max: 5, name: 'Fast Hands', desc: '+25% reload speed', m: { reload: 0.25 }, icon: 'reload' },
  { id: 'speed', r: 0, max: 4, name: 'Double Espresso', desc: '+10% move speed', m: { speed: 0.1 }, icon: 'cup' },
  { id: 'mag', r: 0, max: 5, name: 'Bigger Box', desc: '+30% magazine', m: { mag: 0.3 }, icon: 'box' },
  { id: 'rate', r: 0, max: 6, name: 'Trigger Finger', desc: '+14% fire rate', m: { rate: 0.14 }, icon: 'bullet' },
  { id: 'hp', r: 0, max: 5, name: 'Extra Padding', desc: '+25 max health, and heal 25', m: { hp: 25 }, heal: 25, icon: 'heart' },
  { id: 'crit', r: 0, max: 6, name: 'Bullseye Label', desc: '+8% critical chance', m: { crit: 0.08 }, icon: 'eye' },
  { id: 'tips', r: 0, max: 5, name: 'Big Smile', desc: '+25% tips', m: { tips: 0.25 }, icon: 'cash' },
  { id: 'magnet', r: 0, max: 2, name: 'Magnet Gloves', desc: 'Pull drops from much further', m: { magnet: 4 }, icon: 'magnet' },
  { id: 'boot', r: 0, max: 4, name: 'Hobnail Boots', desc: '+60% boot damage and launch', m: { boot: 0.6 }, icon: 'boot' },
  { id: 'pierce', r: 1, max: 4, name: 'Letter Opener', desc: 'Shots pass through 1 more target', m: { pierce: 1 }, icon: 'arrow' },
  { id: 'burn', r: 1, max: 4, name: 'Hot Stamp', desc: '20% chance to set targets alight', m: { burn: 0.2 }, icon: 'flame' },
  { id: 'freeze', r: 1, max: 3, name: 'Cold Pack', desc: '10% chance to freeze solid', m: { freeze: 0.1 }, icon: 'snow' },
  { id: 'shock', r: 1, max: 4, name: 'Static Socks', desc: '15% chance to chain lightning', m: { shock: 0.15 }, icon: 'bolt' },
  { id: 'jump', r: 1, max: 2, name: 'Air Cushions', desc: '+1 jump in mid-air', m: { jumps: 1 }, icon: 'up' },
  { id: 'dash', r: 1, max: 2, name: 'Second Shift', desc: '+1 dash charge', m: { dashes: 1 }, icon: 'shoe' },
  { id: 'head', r: 1, max: 4, name: 'Return Address', desc: '+50% headshot damage', m: { head: 0.5 }, icon: 'skull' },
  { id: 'leech', r: 1, max: 3, name: 'Lunch Break', desc: 'Heal 1 health for every 3 kills', m: { leech: 1 }, icon: 'heart' },
  { id: 'slip', r: 1, max: 3, name: 'Slipstream', desc: '+40% damage for 2s after a dash', m: { slip: 0.4 }, icon: 'arrow' },
  { id: 'armor', r: 1, max: 4, name: 'Bubble Lining', desc: 'Take 12% less damage', m: { armor: 0.12 }, icon: 'shield' },
  { id: 'boom', r: 2, max: 3, name: 'Volatile Contents', desc: '18% of kills explode', m: { boom: 0.18 }, icon: 'bomb' },
  { id: 'drone', r: 2, max: 3, name: 'Drone Buddy', desc: 'A drone that shoots with you', m: { drones: 1 }, icon: 'drone' },
  { id: 'stomp', r: 2, max: 3, name: 'Drop Zone', desc: 'Landing from a height sends a shockwave', m: { stomp: 1 }, icon: 'down' },
  { id: 'multi', r: 2, max: 3, name: 'Two for One', desc: '30% chance to fire twice', m: { multi: 0.3 }, icon: 'bullet' },
  { id: 'thorn', r: 2, max: 2, name: 'Return to Sender', desc: 'Getting hit blasts everyone back', m: { thorn: 1 }, icon: 'shield' },
  { id: 'orbit', r: 2, max: 3, name: 'Loose Tape', desc: 'A tape cutter circles you', m: { orbit: 1 }, icon: 'saw' },
  { id: 'revive', r: 3, max: 1, name: 'Double Shift', desc: 'Get back up once with half health', m: { revive: 1 }, icon: 'heart' },
  { id: 'rush', r: 3, max: 2, name: 'Express Lane', desc: 'Express charges 60% faster and lasts longer', m: { rush: 0.6, rushTime: 3 }, icon: 'bolt' },
  { id: 'glass', r: 3, max: 1, name: 'Handle With Care', desc: '+100% damage, but -35% max health', m: { dmg: 1, hpMul: -0.35 }, icon: 'bomb' },
  { id: 'twin', r: 3, max: 2, name: 'Bulk Discount', desc: 'Every shot fires one more', m: { extra: 1 }, icon: 'bullet' },
  { id: 'gold', r: 3, max: 2, name: 'Golden Hour', desc: 'Every 10th kill bursts into tips', m: { gold: 1 }, icon: 'cash' },
];
export const PMAP = Object.fromEntries(PERKS.map((p) => [p.id, p]));

export const BASE_STATS = { hp: 100, dmg: 1, rate: 1, mag: 1, reload: 1, crit: 0.05, critDmg: 2, speed: 1, tips: 1, boot: 1, regen: 0, rush: 1, rushTime: 0, xp: 1, armor: 0, pierce: 0, burn: 0, freeze: 0, shock: 0, jumps: 1, dashes: 1, head: 2, leech: 0, slip: 0, boom: 0, drones: 0, stomp: 0, multi: 0, extra: 0, thorn: 0, orbit: 0, revive: 0, gold: 0, magnet: 3.2, hpMul: 1 };
/** Folds permanent upgrades, outfit bonus, rank and perks into one stat block. */
export function computeStats({ upgrades = {}, outfit = {}, rank = 1, perks = {} } = {}) {
  const s = { ...BASE_STATS };
  for (const u of UPGRADES) s[u.id] += u.per * (upgrades[u.id] || 0);
  for (const k in outfit) s[k] += k === 'hp' ? 100 * outfit[k] : outfit[k];
  s.dmg += (rank - 1) * 0.02; s.hp += (rank - 1) * 2;
  for (const id in perks) { const p = PMAP[id]; for (const k in p.m) s[k] += p.m[k] * perks[id]; }
  s.hp = Math.round(s.hp * s.hpMul); s.armor = Math.min(0.65, s.armor); s.crit = Math.min(0.9, s.crit);
  return s;
}

// hp/speed/dmg relative to route 1. at: seconds between swings. v: threat cost for the wave budget.
export const ENEMIES = {
  walker: { name: 'Shambler', hp: 34, speed: 1.9, dmg: 9, r: 0.42, v: 1, cash: 2, xp: 4 },
  hand: { name: 'Loose Hand', hp: 13, speed: 4.4, dmg: 5, r: 0.32, v: 0.5, cash: 1, xp: 2, low: true, hop: true },
  runner: { name: 'Jogger', hp: 26, speed: 4.9, dmg: 8, r: 0.4, v: 1.3, cash: 3, xp: 5 },
  crow: { name: 'Carrion Crow', hp: 18, speed: 5, dmg: 7, r: 0.42, v: 1.2, cash: 3, xp: 5, fly: true },
  bloater: { name: 'Bloater', hp: 130, speed: 1.4, dmg: 26, r: 0.8, v: 3.2, cash: 8, xp: 12, burst: true },
  spitter: { name: 'Spitter', hp: 48, speed: 2.1, dmg: 11, r: 0.42, v: 2, cash: 5, xp: 8, range: 16 },
  bomber: { name: 'Bad Parcel', hp: 40, speed: 4.2, dmg: 30, r: 0.42, v: 2.2, cash: 5, xp: 8, fuse: true },
  riot: { name: 'Riot Guard', hp: 95, speed: 1.9, dmg: 13, r: 0.5, v: 3, cash: 8, xp: 11, shield: 160 },
  leaper: { name: 'Skater', hp: 58, speed: 3.6, dmg: 14, r: 0.42, v: 2.3, cash: 6, xp: 9, leap: true },
  screamer: { name: 'Referee', hp: 80, speed: 2.4, dmg: 9, r: 0.42, v: 2.8, cash: 9, xp: 12, buff: true },
  medic: { name: 'Night Nurse', hp: 88, speed: 2.3, dmg: 9, r: 0.42, v: 2.8, cash: 9, xp: 12, heal: true },
  brute: { name: 'Linebacker', hp: 420, speed: 2.3, dmg: 27, r: 0.85, v: 7, cash: 24, xp: 32, charge: true },
  tipper: { name: 'Golden Tipper', hp: 110, speed: 5.4, dmg: 0, r: 0.42, v: 0, cash: 60, xp: 25, flee: true },
};
export const BOSS_INFO = {
  gary: { name: 'Grill Dad Gary', hp: 3000, moves: ['slam', 'flame', 'barrage', 'charge'] },
  chuck: { name: 'Checkout Chuck', hp: 3300, moves: ['beam', 'charge', 'slam', 'summon'] },
  diesel: { name: 'Diesel', hp: 3500, moves: ['flame', 'charge', 'barrage', 'slam'] },
  larry: { name: 'Lifeguard Larry', hp: 3700, moves: ['leap', 'rings', 'barrage', 'summon'] },
  conductor: { name: 'The Conductor', hp: 3800, moves: ['lanes', 'beam', 'slam', 'summon'] },
  giggles: { name: 'Giggles', hp: 4000, moves: ['slam', 'spin', 'barrage', 'leap'] },
  yeti: { name: 'Big Frosty', hp: 4300, moves: ['leap', 'slam', 'rings', 'charge'] },
  stitches: { name: 'Dr. Stitches', hp: 4300, moves: ['barrage', 'summon', 'lanes', 'slam'] },
  barnacle: { name: 'Captain Barnacle', hp: 4600, moves: ['spin', 'charge', 'rings', 'barrage'] },
  manager: { name: 'The Regional Manager', hp: 6200, moves: ['beam', 'lanes', 'rings', 'leap', 'barrage', 'summon'] },
};
// pool: [enemy, first wave it may appear on]
export const ROUTES = [
  { id: 'suburb', name: 'Maple Street', line: 'Nice neighborhood. Terrible neighbors.', waves: 8, boss: 'gary', pool: [['hand', 2], ['runner', 3], ['bloater', 5], ['crow', 6]], hint: 'Red propane tanks go bang.' },
  { id: 'market', name: 'MegaSaver', line: 'Everything must go. Especially them.', waves: 9, boss: 'chuck', pool: [['hand', 1], ['runner', 2], ['spitter', 4], ['bloater', 5]], hint: 'Shake the soda pallets.' },
  { id: 'desert', name: 'Last Gas', line: 'Next fuel: 200 miles. Next zombie: now.', waves: 10, boss: 'diesel', pool: [['crow', 1], ['bomber', 3], ['runner', 2], ['brute', 7]], hint: 'Fuel pumps burn for a while.' },
  { id: 'splash', name: 'Splash Valley', line: 'No running by the pool. Except for your life.', waves: 10, boss: 'larry', pool: [['hand', 1], ['leaper', 3], ['spitter', 2], ['bloater', 4]], hint: 'Bounce pads throw you sky high.' },
  { id: 'metro', name: 'Night Metro', line: 'Mind the gap. Mind the everything.', waves: 11, boss: 'conductor', pool: [['runner', 1], ['riot', 3], ['bomber', 4], ['screamer', 6]], hint: 'The express does not stop. Lure them onto the tracks.' },
  { id: 'fair', name: 'Funland', line: 'Every ride has a body count requirement.', waves: 11, boss: 'giggles', pool: [['leaper', 1], ['crow', 2], ['screamer', 4], ['brute', 5]], hint: 'Shoot the firework crates.' },
  { id: 'frost', name: 'Pine Ridge', line: 'Snowed in with several hundred guests.', waves: 12, boss: 'yeti', pool: [['runner', 1], ['riot', 2], ['brute', 4], ['spitter', 3]], hint: 'Coolant tanks freeze everyone nearby.' },
  { id: 'hospital', name: 'St. Mortis', line: 'Visiting hours are over.', waves: 12, boss: 'stitches', pool: [['medic', 2], ['bloater', 1], ['leaper', 3], ['screamer', 5]], hint: 'Oxygen tanks explode wide.' },
  { id: 'harbor', name: 'Pier 13', line: 'Lost in transit. Found. Hungry.', waves: 13, boss: 'barnacle', pool: [['crow', 1], ['riot', 2], ['brute', 3], ['bomber', 3], ['spitter', 5]], hint: 'Look up. The crane is still working.' },
  { id: 'hub', name: 'The Sorting Hub', line: 'Where it all started. Return everything to sender.', waves: 15, boss: 'manager', pool: [['runner', 1], ['bomber', 2], ['medic', 3], ['riot', 4], ['brute', 5], ['leaper', 6], ['screamer', 7]], hint: 'The belts move you and them.' },
];

export const BOSS_HP = 0.88;
export const hpScale = (route, wave) => HP_STEP ** route * (1 + 0.09 * (wave - 1));
export const dmgScale = (route, wave) => 1.23 ** route * (1 + 0.035 * (wave - 1));
export const cashScale = (route) => CASH_STEP ** route;
export const waveBudget = (route, wave) => 9 + wave * 4.2 + route * 1.8;
export const maxAlive = (route, wave) => Math.min(52, 14 + wave * 2.2 + route * 1.5) | 0;
/** Enemy list for one wave. rnd: 0..1 generator. */
export function planWave(route, wave, rnd = Math.random) {
  const R = ROUTES[route], out = [];
  let budget = waveBudget(route, wave);
  const open = R.pool.filter(([, at]) => wave >= at).map(([k]) => k);
  const fresh = R.pool.filter(([, at]) => at === wave).map(([k]) => k);
  for (const f of fresh) { const n = ENEMIES[f].v > 5 ? 1 : ENEMIES[f].v < 1 ? 5 : 2; for (let i = 0; i < n; i++) { out.push(f); budget -= ENEMIES[f].v; } }
  while (budget > 0) {
    let k = 'walker';
    if (open.length && rnd() < 0.42 + wave * 0.01) k = open[(rnd() * open.length) | 0];
    if (ENEMIES[k].v > 5 && out.filter((e) => e === k).length > wave / 4) k = 'walker';
    if (k === 'hand') for (let i = 0; i < 3; i++) out.push(k);
    out.push(k); budget -= ENEMIES[k].v * (k === 'hand' ? 4 : 1);
  }
  for (let i = out.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export const xpFor = (lvl) => Math.round(34 + lvl * 24 + lvl * lvl * 2.2);
export const rankXp = (rank) => Math.round(80 * 1.32 ** (rank - 1));

export const GOALS = [
  { id: 'kills', name: 'Clear the Doorstep', unit: 'zombies returned', steps: [50, 250, 1000, 4000, 15000], icon: 'skull' },
  { id: 'heads', name: 'Off the Top', unit: 'headshot kills', steps: [15, 100, 400, 1500, 6000], icon: 'eye' },
  { id: 'boots', name: 'Given the Boot', unit: 'zombies kicked', steps: [10, 80, 300, 1200, 4000], icon: 'boot' },
  { id: 'strikes', name: 'Strike!', unit: 'zombies bowled over by zombies', steps: [5, 40, 150, 600, 2000], icon: 'skull' },
  { id: 'booms', name: 'Volatile Shipping', unit: 'explosion kills', steps: [15, 120, 500, 2000, 8000], icon: 'bomb' },
  { id: 'orders', name: 'On Time', unit: 'express orders delivered', steps: [1, 8, 30, 100, 300], icon: 'box' },
  { id: 'bosses', name: 'Speak to the Manager', unit: 'bosses beaten', steps: [1, 5, 15, 40, 100], icon: 'trophy' },
  { id: 'waves', name: 'Long Shift', unit: 'waves cleared', steps: [5, 30, 120, 400, 1200], icon: 'clock' },
  { id: 'perfect', name: 'Quick Hands', unit: 'perfect reloads', steps: [5, 40, 200, 800, 3000], icon: 'reload' },
  { id: 'rushes', name: 'Express Service', unit: 'Express modes used', steps: [1, 10, 40, 150, 500], icon: 'bolt' },
  { id: 'cash', name: 'Tip Jar', unit: 'tips earned', steps: [500, 10000, 200000, 5000000, 100000000], icon: 'cash' },
  { id: 'tippers', name: 'Big Spender', unit: 'Golden Tippers caught', steps: [1, 5, 20, 60, 200], icon: 'cash' },
  { id: 'air', name: 'Air Freight', unit: 'kills while airborne', steps: [10, 80, 300, 1200, 5000], icon: 'up' },
  { id: 'combo', name: 'Chain Mail', unit: 'best combo', steps: [10, 25, 50, 100, 200], icon: 'flame', best: true },
];
export const goalReward = (step, top) => Math.round([120, 400, 1200, 3500, 9000][step] * CASH_STEP ** Math.min(9, top) / 10) * 10;
export const dailyReward = (top, streak) => Math.round(250 * CASH_STEP ** top * (1 + Math.min(6, streak) * 0.25) / 10) * 10;
/** Stars for a cleared route, from the lowest share of health during it. */
export const LOW = [0.25, 0.5];
export const starsFor = (low) => 1 + LOW.filter((l) => low >= l).length;
