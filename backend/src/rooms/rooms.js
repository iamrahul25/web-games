// Rooms where friends play together: who is in one, whose turn it is, the clocks, and who takes over for a player who
// is gone. No network and no database here: live.js brings the messages, store.js keeps the rooms over a restart, and
// games/ has what is special to each game. Everything a player sends is checked here or by the game's own rules.
import { randomBytes, randomInt } from "node:crypto";
import { Clockwork } from "./clockwork.js";
import { randomName } from "./names.js";

export const TIMES = {
  /** How long a player who lost the connection keeps playing for themselves. After that a bot plays, until they are back. */
  grace: 60_000,
  /** A player who is gone from a waiting room this long loses the place in it. */
  lobbyGrace: 90_000,
  /** A room without anyone in it is closed. */
  empty: 15 * 60_000,
  /** A room where nothing happens is closed, also with people in it. */
  idle: 2 * 60 * 60_000,
  /** How long a bot seems to think. A game with its own times (`think`) is scaled by this. */
  think: 700,
  /** How long an open table waits until the next free seat is taken by a computer player, at most. Then it starts. */
  gather: 3200,
  /** When enough people want to play again, the next game waits this long for the others to say so too. */
  again: 20_000,
  /** In a match in real time a bot steers for a player who has sent nothing for this long: they are in another app. */
  silent: 3000,
};
/** After the start, or coming in, a page gets this much longer before a bot steers for it. */
const LOADING = 1500;
/** Matches in real time that run at once. Each takes about 0.3% of a processor. */
const MAX_LIVE = 80;
/** How often a running match is saved, in case the server stops without a word. */
const SAVE_EVERY = 10_000;
const THINK = TIMES.think;
/** Turns a player may let pass before a bot plays for them. */
const MISSES = 2;
const MAX_ROOMS = 2000;
// No 0 and O, 1, I and L: codes are read out loud and typed.
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 5;

export const cleanCode = (code) => (typeof code === "string" ? code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) : "");
/** A name for others to see. The games write names into their pages, so nothing in it may be markup. */
export function cleanName(name) {
  const text = typeof name === "string" ? name.normalize("NFC").replace(/[<>&"`\\]|\p{C}/gu, "").replace(/\s+/g, " ").trim() : "";
  return [...text].slice(0, 14).join("").trim() || "Guest";
}
const token = (bytes) => randomBytes(bytes).toString("base64url");

/** What went wrong, as a short word that the page turns into a sentence. */
export class RoomError extends Error {}

export class Rooms {
  /**
   * @param games  the rules by slug (games/index.js)
   * @param store  { load(code), save(room), remove(code), result(record) }, or null to keep rooms in memory only
   * @param send   (playerId, name, data) => void: a message to one player, if they are connected
   * @param moved  (playerIds) => void: another server has these players' room now
   */
  constructor({ games, store = null, send = () => {}, moved = () => {}, times = {}, now = Date.now, random = Math.random }) {
    Object.assign(this, { games, store, send, moved, now, random });
    this.times = { ...TIMES, ...times };
    this.rooms = new Map();
    this.timers = new Map();
    this.loading = new Map();
    this.clockwork = new Clockwork((room) => this.beat(room), now);
    this.clockwork.failed = (room) => this.close(room, true);
  }

  // ---------- finding ----------
  /** The room with this code, from memory or, after a restart, from the store. */
  async find(code) {
    code = cleanCode(code);
    if (code.length !== CODE_LENGTH) throw new RoomError("gone");
    if (!this.rooms.has(code) && this.store) {
      if (!this.loading.has(code)) this.loading.set(code, this.load(code).finally(() => this.loading.delete(code)));
      await this.loading.get(code);
    }
    const room = this.rooms.get(code);
    if (!room) throw new RoomError("gone");
    return room;
  }
  async load(code) {
    const room = await this.store.load(code);
    if (!room || !this.games[room.game] || this.rooms.has(code)) return;
    const now = this.now();
    for (const p of room.players) { p.online = false; p.since = now; }
    room.touched = now;
    const rules = this.games[room.game];
    if (room.match && rules.revive) room.match.g = rules.revive(room.match.g, this.random);
    if (room.state === "playing") this.clock(room, rules.live ? 0 : 1000);
    this.recall(room);
    this.rooms.set(code, room);
    this.gather(room);
  }
  newCode() {
    for (;;) {
      const code = Array.from({ length: CODE_LENGTH }, () => LETTERS[randomInt(LETTERS.length)]).join("");
      if (!this.rooms.has(code)) return code;
    }
  }

  // ---------- coming and going ----------
  create({ game, name, options, user = null, from = null, look, quick = false }) {
    const rules = this.games[game];
    if (!rules) throw new RoomError("no-game");
    if (this.rooms.size >= MAX_ROOMS) throw new RoomError("busy");
    const room = { code: this.newCode(), game, state: "lobby", options: rules.options(options ?? {}), host: "", players: [], match: null, rounds: 0, touched: this.now(), ...(quick && { quick, guests: [], came: 0 }) };
    this.rooms.set(room.code, room);
    const player = this.addPlayer(room, { name, user, from, look });
    room.host = player.id;
    this.changed(room);
    return { room, player };
  }
  addPlayer(room, { name, user = null, from = null, look }) {
    const clean = cleanName(name);
    let own = clean;
    for (let n = 2; room.players.some((p) => p.name === own); n++) own = `${[...clean].slice(0, 12).join("").trim()} ${n}`;
    const player = { id: token(6), secret: token(18), name: own, user, from, online: true, since: this.now(), ...(room.quick && { came: room.came++ }) };
    if (this.games[room.game].looks) player.look = this.freeLook(room, look);
    room.players.push(player);
    return player;
  }
  // ---------- avatars, where a game has them (`looks`) ----------
  /** The one asked for if nobody has it, or else the first that is free. */
  freeLook(room, wanted, among = [...room.players, ...(room.guests ?? [])]) {
    const taken = new Set(among.map((p) => p.look)), free = Array.from({ length: this.games[room.game].looks }, (_, i) => i).filter((i) => !taken.has(i));
    return free.includes(wanted) ? wanted : free[0] ?? 0;
  }
  look(room, id, look) {
    const p = room.players.find((x) => x.id === id), { looks } = this.games[room.game];
    if (!p) throw new RoomError("no-seat");
    if (room.state === "playing") throw new RoomError("playing");
    if (!Number.isInteger(look) || !(look >= 0 && look < looks) || (p.look !== look && this.freeLook(room, look) !== look)) throw new RoomError("taken");
    p.look = look;
    this.changed(room);
  }

  // ---------- an open table: playing without knowing anyone ----------
  /**
   * A seat at a table with whoever wants to play right now: one that is still filling up, or one that has just begun, in
   * the chair of a computer player. If there is none, a new one opens, and others find it.
   */
  quick({ game, name, user = null, from = null, look }) {
    const rules = this.games[game];
    if (!rules?.quick) throw new RoomError("no-game");
    const tables = [...this.rooms.values()].filter((r) => r.quick && r.game === game && r.players.length < rules.max && r.players.some((p) => p.online));
    const most = (list) => list.sort((a, b) => b.players.length - a.players.length)[0];
    const room = most(tables.filter((r) => r.state === "lobby")) ?? most(tables.filter((r) => this.open(r) && rules.early(r.match.g)));
    if (!room) {
      const made = this.create({ game, name, options: rules.quick(), user, from, look, quick: true });
      this.gather(made.room);
      return made;
    }
    return { room, player: this.enter(room, { name, user, from, look }) };
  }
  /** Fills the seats of an open table one after another, and starts the game when all are taken. */
  gather(room) {
    if (!room.quick || room.state !== "lobby") return;
    clearTimeout(this.timers.get(room.code));
    this.timers.delete(room.code);
    if (!room.players.some((p) => p.online)) return; // it goes on when someone is back
    const { max } = this.games[room.game], full = () => room.players.length + room.guests.length >= max, { gather } = this.times;
    // The first seat stays free a little longer: people who come at the same time should meet.
    const wait = full() ? gather * 0.45 : gather * ((room.guests.length ? 0.2 : 0.55) + this.random() * 0.45);
    const timer = setTimeout(() => {
      if (this.rooms.get(room.code) !== room || room.state !== "lobby") return;
      if (full()) {
        // Someone whose connection is gone gets a moment to come back, then the seat is free again.
        const gone = room.players.filter((p) => !p.online);
        if (!gone.length) return this.begin(room, room.players);
        for (const p of gone) if (this.now() - p.since >= gather) this.leave(room.code, p.id);
        return this.gather(room);
      }
      const { looks, kinds } = this.games[room.game], look = looks ? this.freeLook(room, -1) : undefined;
      room.guests.push({ name: randomName([...room.players, ...room.guests].map((p) => p.name), this.random, kinds?.[look]), came: room.came++, ...(looks && { look }) });
      this.changed(room);
      this.gather(room);
    }, wait);
    timer.unref?.();
    this.timers.set(room.code, timer);
  }
  /** Everyone at an open table, in the order they came. */
  seated(room, people = room.players) {
    return [...people, ...room.guests].sort((a, b) => a.came - b.came);
  }
  /** What someone with the link may know before they join. */
  async peek({ code }) {
    const room = await this.find(code);
    return { code: room.code, game: room.game, state: room.state, host: room.players.find((p) => p.id === room.host)?.name ?? "", players: room.players.length, max: this.games[room.game].max, open: this.open(room) };
  }
  /** A running match that has a place for one more: a bot's, or that of someone who left. */
  open(room) {
    const { join, max, live } = this.games[room.game];
    if (room.state !== "playing" || !join) return false;
    return live ? room.match.chairs.length < max || room.match.chairs.some((c) => c.left) : this.chairFor(room) >= 0;
  }
  /** Turn by turn, someone who comes in takes over from a bot, best from one that plays for somebody who left. */
  chairFor(room) {
    const { chairs, g } = room.match, { free } = this.games[room.game], can = (c, i) => c.bot && free(g, i);
    const left = chairs.findIndex((c, i) => c.left && can(c, i));
    return left >= 0 ? left : chairs.findIndex(can);
  }
  /** Gives a player who just came in a chair in the running match. */
  sitIn(room, player) {
    const { chairs, g } = room.match, rules = this.games[room.game], chair = { pid: player.id, name: player.name, user: player.user, bot: false, left: false, misses: 0, heard: this.now() + LOADING, ...(player.look !== undefined && { look: player.look }) };
    let i = rules.live ? chairs.findIndex((c) => c.left) : this.chairFor(room);
    if (i < 0) i = chairs.length;
    // Everything on the board has the colour of the chair, so its avatar stays.
    else if (chairs[i].look !== undefined) player.look = chair.look = chairs[i].look;
    chairs[i] = chair;
    rules.join(g, i);
    // The bot may have been about to move. Now it is this person's move, and they have only just sat down.
    if (!rules.live && rules.turn(g).includes(i)) this.clock(room, Math.max(LOADING, room.match.readyAt - this.now()));
  }
  /** Someone new comes into a room, whatever goes on there. */
  enter(room, who) {
    if (room.state === "lobby" && room.guests && room.players.length + room.guests.length >= this.games[room.game].max) room.guests.pop();
    const player = this.addPlayer(room, who);
    if (room.state === "playing") this.sitIn(room, player);
    this.changed(room);
    if (room.state === "playing") this.schedule(room); else this.gather(room);
    return player;
  }
  /**
   * Takes a place in a room, or the player's own place again with its `secret`. `soft`: only when nobody sits there right
   * now, so a second tab with the same link becomes a second player.
   */
  async join({ code, name, secret, soft, user = null, from = null, look }) {
    const room = await this.find(code);
    const own = typeof secret === "string" && room.players.find((p) => p.secret === secret);
    if (own && !(soft && own.online)) {
      own.online = true;
      own.since = this.now();
      this.back(room, own.id);
      this.changed(room);
      if (room.state === "playing") this.schedule(room); else this.gather(room);
      this.recall(room);
      return { room, player: own };
    }
    if (typeof name !== "string") throw new RoomError("no-seat");
    if (this.barred(room, user, from)) throw new RoomError("removed");
    if (room.state === "playing" && !this.open(room)) throw new RoomError("playing");
    if (room.players.length >= this.games[room.game].max) throw new RoomError("full");
    return { room, player: this.enter(room, { name, user, from, look }) };
  }
  /** The connection is gone, the place stays. */
  offline(code, id) {
    const room = this.rooms.get(code), player = room?.players.find((p) => p.id === id);
    if (!player) return;
    player.online = false;
    player.since = this.now();
    this.changed(room);
    if (room.state === "playing") this.schedule(room); else this.gather(room);
    this.recall(room);
  }
  /** The player gives up the place for good. In a game, a bot plays on for them. */
  leave(code, id) {
    const room = this.rooms.get(code);
    if (!room?.players.some((p) => p.id === id)) return;
    room.players = room.players.filter((p) => p.id !== id);
    if (!room.players.length) return this.close(room);
    if (room.host === id) room.host = (room.players.find((p) => p.online) ?? room.players[0]).id;
    const chair = room.state === "playing" && room.match.chairs.find((c) => c.pid === id);
    if (chair) Object.assign(chair, { pid: null, bot: true, left: true });
    this.changed(room);
    if (chair) this.schedule(room); else this.gather(room);
    this.recall(room);
  }
  /**
   * The host sends somebody away, in the waiting room or in a game, where a bot takes over. They can't come back into this
   * room: known by their account, or by where they connect from, unless somebody else in the room shares that.
   */
  kick(room, host, id) {
    if (room.host !== host || room.quick) throw new RoomError("not-host");
    const p = room.players.find((x) => x.id === id);
    if (!p || id === host) throw new RoomError("no-seat");
    room.barred = [...(room.barred ?? []), { user: p.user, from: p.from }].slice(-20);
    this.leave(room.code, id);
  }
  barred(room, user, from) {
    return (room.barred ?? []).some((b) => (b.user && b.user === user) || (b.from && b.from === from && !room.players.some((p) => p.from === from)));
  }
  close(room, tell = false) {
    clearTimeout(this.timers.get(room.code));
    this.timers.delete(room.code);
    this.clockwork.remove(room);
    this.rooms.delete(room.code);
    if (tell) for (const p of room.players) this.send(p.id, "gone", {});
    this.store?.remove(room.code);
  }

  // ---------- the waiting room ----------
  settings(room, id, options) {
    if (room.host !== id || room.quick) throw new RoomError("not-host");
    if (room.state === "playing") throw new RoomError("playing");
    room.options = this.games[room.game].options({ ...room.options, ...options });
    this.changed(room);
  }
  start(room, id) {
    if (room.host !== id || room.quick) throw new RoomError("not-host");
    if (room.state === "playing") throw new RoomError("playing");
    this.go(room);
  }
  go(room) {
    const rules = this.games[room.game];
    // Whoever is not here now would only hold up the others.
    const here = room.players.filter((p) => p.online);
    if (here.length < (rules.min ?? 2)) throw new RoomError("alone");
    if (rules.live && this.clockwork.size >= MAX_LIVE) throw new RoomError("busy");
    this.begin(room, here);
  }
  /** After a game: this player wants another one. It starts when everyone does, or a little after enough of them do. */
  again(room, id) {
    const p = room.players.find((x) => x.id === id);
    if (!p) throw new RoomError("no-seat");
    if (room.state !== "over" || room.quick) throw new RoomError("playing");
    p.again = true;
    this.recall(room);
    if (room.state === "over") this.changed(room);
  }
  /** Looks at who wants the next game, after anything that may change the answer. */
  recall(room) {
    if (room.state !== "over" || room.quick) return;
    const here = room.players.filter((p) => p.online), yes = here.filter((p) => p.again), least = this.games[room.game].min ?? 2;
    const stop = () => { clearTimeout(this.timers.get(room.code)); this.timers.delete(room.code); };
    if (yes.length < least) { if (room.againAt) { stop(); room.againAt = 0; this.changed(room); } return; }
    const begin = () => { stop(); room.againAt = 0; try { this.go(room); } catch (error) { if (!(error instanceof RoomError)) throw error; for (const p of room.players) p.again = false; this.changed(room); } };
    if (yes.length === here.length) return begin();
    if (room.againAt && this.timers.has(room.code)) return;
    room.againAt = this.now() + this.times.again;
    const timer = setTimeout(() => { if (this.rooms.get(room.code) === room && room.state === "over") begin(); }, this.times.again);
    timer.unref?.();
    this.timers.set(room.code, timer);
    this.changed(room);
  }
  /** A line or an emoji from the game's list, for everyone in the room. */
  say(room, id, what) {
    if (!room.players.some((p) => p.id === id)) throw new RoomError("no-seat");
    if (!Number.isInteger(what) || !(what >= 0 && what < (this.games[room.game].phrases ?? 0))) throw new RoomError("illegal");
    const chair = room.state === "lobby" ? -1 : room.match.chairs.findIndex((c) => c.pid === id);
    for (const p of room.players) this.send(p.id, "said", { id, chair, what });
  }
  /** Starts the game with these people. Bots take the other chairs: as many as the settings say, or all of an open table. */
  begin(room, here) {
    const rules = this.games[room.game];
    room.players = here;
    room.againAt = 0;
    for (const p of here) p.again = false;
    if (!here.some((p) => p.id === room.host)) room.host = here[0].id;
    // Everyone has an avatar of their own, also in a room from before there were any.
    if (rules.looks) here.forEach((p, i) => { p.look = this.freeLook(room, p.look, [...here.slice(0, i), ...(room.guests ?? [])]); });
    const people = here.map((p) => ({ pid: p.id, name: p.name, user: p.user, bot: false, left: false, misses: 0, ...(rules.looks && { look: p.look }), ...(rules.live && { heard: this.now() + LOADING }) }));
    const bots = Math.max(0, Math.min(room.options.bots ?? 0, rules.max - people.length));
    const bot = (name, look) => ({ pid: null, name, user: null, bot: true, left: false, misses: 0, ...(rules.looks && { look }) });
    const chairs = room.quick
      ? this.seated(room, here).map((p) => people.find((c) => c.pid === p.id) ?? bot(p.name, p.look))
      : [...people];
    if (!room.quick) for (let k = 0; k < bots; k++) chairs.push(bot("", rules.looks && this.freeLook(room, -1, chairs)));
    room.match = { chairs, g: rules.start({ chairs: chairs.length, people: chairs.map((c) => !c.bot), options: room.options, open: Boolean(room.quick), round: room.rounds, random: this.random }), n: 0, startedAt: this.now(), readyAt: 0, deadline: 0 };
    room.rounds++;
    room.state = "playing";
    this.clock(room, rules.intro ?? 1500);
    this.changed(room);
    for (const p of room.players) this.send(p.id, "match", this.matchFor(room, p.id, true));
    this.schedule(room);
  }

  // ---------- the game ----------
  /** A bot plays this chair right now. */
  auto(room, chair) {
    if (chair.bot || chair.misses >= MISSES) return true;
    const p = room.players.find((x) => x.id === chair.pid);
    // A match in real time doesn't wait for anyone.
    if (this.games[room.game].live) return !p?.online || this.now() - chair.heard > this.times.silent;
    return !p || (!p.online && this.now() - p.since >= this.times.grace);
  }
  /** Sets the clock for whoever is to act now. `pause` is how long the last step takes on the screens. */
  clock(room, pause) {
    const m = room.match, rules = this.games[room.game];
    m.readyAt = this.now() + pause;
    m.deadline = m.readyAt + (this.times.turn ?? rules.time(m.g));
    m.busy = false;
    m.think = rules.think ? (rules.think(m.g, this.random) * this.times.think) / THINK : this.times.think;
  }
  act(room, id, { n, move } = {}) {
    const m = room.match;
    if (room.state !== "playing") throw new RoomError("not-playing");
    const who = m.chairs.findIndex((c) => c.pid === id);
    if (who < 0) throw new RoomError("no-seat");
    this.back(room, id);
    // Something else happened meanwhile, such as a bot that played when the time was up.
    if (n !== m.n) throw new RoomError("late");
    if (!this.games[room.game].turn(m.g).includes(who) || !this.play(room, who, move)) throw new RoomError("illegal");
  }
  /** The player whose turn it is needs longer, to put a trade together. The game says whether that is all right, and how long. */
  more(room, id) {
    const m = room.match, rules = this.games[room.game];
    if (room.state !== "playing") throw new RoomError("not-playing");
    const who = m.chairs.findIndex((c) => c.pid === id);
    if (who < 0) throw new RoomError("no-seat");
    this.back(room, id);
    const ms = rules.turn(m.g).includes(who) ? rules.more?.(m.g, who) ?? 0 : 0;
    if (!ms) return;
    m.deadline = Math.max(m.deadline, this.now() + ms);
    m.busy = true;
    this.changed(room);
    this.schedule(room);
  }
  /** One step of the game, from a player or a bot. False when the rules don't allow it. */
  play(room, who, move) {
    const m = room.match, rules = this.games[room.game];
    const step = rules.act(m.g, who, move, { person: (i) => !m.chairs[i].bot, random: this.random });
    if (!step) return false;
    m.n++;
    this.clock(room, rules.pause(step));
    const over = rules.over(m.g);
    if (over) this.finish(room, over);
    for (const p of room.players) {
      const me = m.chairs.findIndex((c) => c.pid === p.id);
      this.send(p.id, "step", { n: m.n, step: rules.seen ? rules.seen(m.g, step, me) : step, ...this.turnOf(room) });
    }
    if (over) this.changed(room);
    else { this.touch(room); this.schedule(room); }
    return true;
  }
  /** The player is there again, so the bot stops playing for them. */
  back(room, id) {
    const chair = room.state === "playing" && room.match.chairs.find((c) => c.pid === id);
    if (!chair || !chair.misses) return;
    const was = this.auto(room, chair);
    chair.misses = 0;
    if (!was) return;
    this.clock(room, 0);
    this.changed(room);
    this.schedule(room);
  }
  /** Waits for the next thing that happens without a message: a bot's move, or the end of someone's time. */
  schedule(room) {
    clearTimeout(this.timers.get(room.code));
    this.timers.delete(room.code);
    const { live } = this.games[room.game];
    // With nobody watching, the game waits.
    if (room.state !== "playing" || !room.players.some((p) => p.online)) return void this.clockwork.remove(room);
    if (live) return void this.clockwork.add(room, live.tick);
    const m = room.match, now = this.now();
    let next = Infinity;
    for (const who of this.games[room.game].turn(m.g)) {
      const chair = m.chairs[who], p = room.players.find((x) => x.id === chair.pid);
      let at = m.deadline;
      if (this.auto(room, chair)) at = m.readyAt + (m.think ?? this.times.think);
      else if (p && !p.online) at = Math.min(at, Math.max(m.readyAt, p.since + this.times.grace));
      next = Math.min(next, at);
    }
    if (next === Infinity) return;
    const timer = setTimeout(() => this.wake(room), Math.max(0, next - now));
    timer.unref?.();
    this.timers.set(room.code, timer);
  }
  wake(room) {
    if (this.rooms.get(room.code) !== room || room.state !== "playing") return;
    const m = room.match, rules = this.games[room.game], now = this.now(), late = now >= m.deadline;
    for (const who of rules.turn(m.g)) {
      const chair = m.chairs[who], auto = this.auto(room, chair);
      if (!auto && !late) continue;
      if (!auto && ++chair.misses >= MISSES) this.changed(room);
      if (auto && !late && now < m.readyAt + (m.think ?? this.times.think)) continue;
      if (this.play(room, who, rules.auto(m.g, who, this.random, !auto))) return;
      console.error(`${room.game}: the bot's move was refused in room ${room.code}`);
      return this.close(room, true);
    }
    this.changed(room); // someone was gone for too long: the others see that a bot plays now
    this.schedule(room);
  }
  // ---------- a match in real time ----------
  /** One tick for everyone. Every few of them the pages hear about it. */
  beat(room) {
    const m = room.match, rules = this.games[room.game];
    let flipped = false;
    for (const c of m.chairs) { const auto = this.auto(room, c); flipped ||= auto !== Boolean(c.auto); c.auto = auto; }
    rules.tick(m.g, (i) => m.chairs[i].auto);
    m.ticks = (m.ticks ?? 0) + 1;
    const over = rules.over(m.g);
    if (over || m.ticks % rules.live.every === 0) this.news(room, over);
    if (over) { this.finish(room, over); this.changed(room); }
    else if (flipped) this.changed(room);
    else if (this.now() - room.touched > SAVE_EVERY) this.touch(room);
  }
  news(room, over = null) {
    const news = { n: ++room.match.n, f: this.games[room.game].frame(room.match.g), over };
    for (const p of room.players) this.send(p.id, "live", news);
  }
  /** Where a player steers to. There is no answer: the next frame shows it. */
  steer(code, id, seq, value) {
    const room = this.rooms.get(code), rules = room && this.games[room.game];
    if (room?.state !== "playing" || !rules.live) return;
    const i = room.match.chairs.findIndex((c) => c.pid === id), chair = room.match.chairs[i];
    if (!chair) return;
    if (value === null) chair.heard = 0; // they opened a menu or went to another app: a bot steers from now on
    else if (rules.steer(room.match.g, i, seq, value)) chair.heard = Math.max(chair.heard, this.now());
  }
  finish(room, places) {
    const m = room.match;
    m.over = places;
    room.state = "over";
    // Who won how often in this room.
    if (!room.quick) for (const p of room.players) if (places[m.chairs.findIndex((c) => c.pid === p.id)] === 0) p.wins = (p.wins ?? 0) + 1;
    clearTimeout(this.timers.get(room.code));
    this.clockwork.remove(room);
    this.store?.result({
      game: room.game, at: new Date(this.now()), ms: this.now() - m.startedAt, steps: m.n,
      players: m.chairs.map((c, i) => ({ user: c.user, bot: c.bot && !c.left, left: c.left, place: places[i] })),
    });
  }

  // ---------- what the players see ----------
  /** Everyone sees the room as it is now. */
  changed(room) {
    this.touch(room);
    for (const p of room.players) this.send(p.id, "room", this.roomFor(room, p.id));
  }
  touch(room) {
    room.touched = this.now();
    if (this.rooms.get(room.code) === room) this.store?.save(room);
  }
  roomFor(room, id) {
    const rules = this.games[room.game];
    return {
      code: room.code, game: room.game, state: room.state, options: room.options, min: rules.min ?? 2, max: rules.max, host: room.host, you: id, open: this.open(room),
      players: room.players.map((p) => ({ id: p.id, name: p.name, online: p.online, look: p.look, wins: p.wins ?? 0, again: Boolean(p.again) })),
      rounds: room.rounds, again: room.state === "over" && room.againAt ? Math.max(0, room.againAt - this.now()) : null, ...(rules.looks && { looks: rules.looks }),
      chairs: room.match && room.state === "playing" ? this.chairs(room) : null,
      // Somebody's clock may start again without a step, when they come back or take over from a bot.
      ...(room.match && room.state === "playing" && !rules.live && { clock: { n: room.match.n, ...this.turnOf(room) } }),
      ...(room.quick && { quick: true, table: room.state === "lobby" ? this.seated(room).map((p) => ({ id: p.id ?? null, name: p.name, look: p.look })) : [] }),
    };
  }
  chairs(room) {
    return room.match.chairs.map((c) => ({ id: c.pid, look: c.look, name: c.name, bot: c.bot, left: c.left, away: !c.bot && this.auto(room, c), online: c.bot || !!room.players.find((p) => p.id === c.pid)?.online }));
  }
  /** Whose turn it is, and the milliseconds until they can act and until their time is up. */
  turnOf(room) {
    const m = room.match, now = this.now();
    return { turn: m.over ? [] : this.games[room.game].turn(m.g), ready: Math.max(0, m.readyAt - now), left: Math.max(0, m.deadline - now), busy: Boolean(m.busy), over: m.over ?? null };
  }
  /** The whole game as one player may see it. `fresh`: it starts right now. */
  matchFor(room, id, fresh = false) {
    // Whoever gets the game as it is now must not hear about the same things again with the next frame.
    if (!fresh && room.state === "playing" && this.games[room.game].live) this.news(room);
    const m = room.match, me = m.chairs.findIndex((c) => c.pid === id);
    return { n: m.n, me, fresh, options: room.options, chairs: this.chairs(room), state: this.games[room.game].view(m.g, me), ...this.turnOf(room) };
  }

  // ---------- keeping house ----------
  /** Every now and then: who waits for nobody, and which rooms are empty. */
  sweep() {
    const now = this.now();
    for (const room of [...this.rooms.values()]) {
      if (room.state !== "playing") {
        for (const p of room.players.filter((x) => !x.online && now - x.since > this.times.lobbyGrace)) {
          if (room.players.some((x) => x.online)) this.leave(room.code, p.id);
        }
      }
      const empty = !room.players.some((p) => p.online) && room.players.every((p) => now - p.since > this.times.empty);
      if (empty || now - room.touched > this.times.idle) this.close(room, true);
    }
  }
  /** Another server has taken this room over: its players connect again and land there. */
  handOver(code) {
    const room = this.rooms.get(code);
    if (!room) return;
    clearTimeout(this.timers.get(code));
    this.timers.delete(code);
    this.clockwork.remove(room);
    this.rooms.delete(code);
    this.moved(room.players.map((p) => p.id));
  }
  stop() {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    this.clockwork.stop();
  }
}
