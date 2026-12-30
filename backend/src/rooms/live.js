// The live connection of the rooms (Socket.IO at /api/live). Browsers connect here directly, not through oolo.live:
// Vercel doesn't keep connections open. Every message is an event with an answer: { ok: true, ... } or { error: "word" }.
import { Server } from "socket.io";
import { config } from "../config.js";
import { readTicket } from "../lib/live-ticket.js";
import { ONLINE_GAMES } from "./games/index.js";
import { attachPhones } from "./phones.js";
import { RoomError, Rooms } from "./rooms.js";
import { roomStore } from "./store.js";

/** Goes up when an older page can't talk to this server any more. Such a page is asked to load again. */
const VERSION = 1;
/**
 * Connections, new rooms and tries at a code per visitor: whole schools share an address, so not too few. And messages at
 * once on one connection, which then may send five a second. In a match in real time also 40 times a second where the player
 * steers to; what is above that is dropped. `screens`: new rooms for phones as controllers (phones.js), one for every page.
 */
const LIMITS = { connections: 60, create: 40, screens: 120, join: 120, messages: 30, steers: 60 };
const LIMIT_TIME = 10 * 60_000;

export function attachLive(server, { games = ONLINE_GAMES, times, storeDelay, limits = {}, phones = {} } = {}) {
  const max = { ...LIMITS, ...limits };
  const io = new Server(server, {
    path: "/api/live",
    transports: ["websocket"], // long polling would need every request of a player to reach the same server
    serveClient: false,
    maxHttpBufferSize: 8_000,
    pingInterval: 20_000,
    pingTimeout: 15_000,
    // A browser always says which site a connection comes from, and CORS doesn't cover this kind.
    allowRequest: (req, done) => done(null, config.corsOrigins.includes(req.headers.origin)),
  });
  const seats = new Map(); // player id → their connection
  const store = roomStore({ delay: storeDelay, lost: (code) => rooms.handOver(code) });
  const rooms = new Rooms({
    games, store, times,
    send: (id, name, data) => seats.get(id)?.emit(name, data),
    moved: (ids) => { for (const id of ids) seats.get(id)?.disconnect(true); },
  });
  const sweeping = setInterval(() => { rooms.sweep(); store.check(); }, 15_000);
  sweeping.unref();

  // ---------- limits ----------
  const connected = new Map(); // visitor → open connections
  let used = new Map(); // "what visitor" → times in the current window
  const forget = setInterval(() => { used = new Map(); }, LIMIT_TIME);
  forget.unref();
  const count = (what, from) => {
    const key = `${what} ${from}`, n = (used.get(key) ?? 0) + 1;
    used.set(key, n);
    if (n > max[what]) throw new RoomError("too-many");
  };

  const guard = (socket, next) => {
    const { ticket, v } = socket.handshake.auth ?? {}, who = readTicket(ticket);
    if (v !== VERSION) return next(new Error("old-page"));
    if (!who) return next(new Error("ticket"));
    if ((connected.get(who.from) ?? 0) >= max.connections) return next(new Error("too-many"));
    Object.assign(socket.data, who);
    next();
  };
  /** Counts a connection for as long as it is there. */
  const arrived = (socket) => {
    const { from } = socket.data;
    connected.set(from, (connected.get(from) ?? 0) + 1);
    socket.on("disconnect", () => { const n = connected.get(from) - 1; if (n) connected.set(from, n); else connected.delete(from); });
  };
  io.use(guard);
  const pads = attachPhones(io, { guard, arrived, count, ...phones });

  io.on("connection", (socket) => {
    const { from, user } = socket.data;
    let at = null; // { code, id }: the seat this connection has
    let tokens = max.messages, last = Date.now(), steers = max.steers, steered = last;
    arrived(socket);

    /** The connection gives its seat back, without the player leaving the room. */
    const letGo = () => {
      if (!at) return;
      const { code, id } = at;
      at = null;
      if (seats.get(id) !== socket) return;
      seats.delete(id);
      rooms.offline(code, id);
    };
    const sit = (room, player) => {
      if (at && at.id !== player.id) letGo();
      const before = seats.get(player.id);
      seats.set(player.id, socket);
      at = { code: room.code, id: player.id };
      if (before && before !== socket) { before.emit("replaced", {}); before.disconnect(true); }
      return { seat: player.id, secret: player.secret, room: rooms.roomFor(room, player.id) };
    };
    const mine = async () => {
      if (!at) throw new RoomError("no-seat");
      return rooms.find(at.code);
    };

    const on = (name, fn) => socket.on(name, async (data, answer) => {
      const reply = typeof answer === "function" ? answer : () => {};
      const now = Date.now();
      tokens = Math.min(max.messages, tokens + (now - last) / 200);
      last = now;
      if (--tokens < 0) return reply({ error: "too-many" });
      try {
        reply({ ok: true, ...(await fn(data && typeof data === "object" ? data : {})) });
      } catch (error) {
        if (!(error instanceof RoomError)) console.error(`Live "${name}":`, error);
        reply({ error: error instanceof RoomError ? error.message : "failed" });
      }
    });

    // Lines and emoji: three at once, then one every two and a half seconds.
    let words = 3, spoke = last;

    on("create", ({ game, name, options, look }) => {
      count("create", from);
      if (typeof game !== "string" || !Object.hasOwn(games, game)) throw new RoomError("no-game");
      const { room, player } = rooms.create({ game, name, options, user, from, look });
      return sit(room, player);
    });
    // A table with whoever is there. It may have begun already: then the game as it stands comes along.
    on("quick", ({ game, name, look }) => {
      count("create", from);
      if (typeof game !== "string" || !Object.hasOwn(games, game)) throw new RoomError("no-game");
      const { room, player } = rooms.quick({ game, name, user, from, look });
      return { ...sit(room, player), match: room.state === "playing" ? rooms.matchFor(room, player.id) : null };
    });
    on("peek", async (data) => {
      count("join", from);
      return { room: await rooms.peek(data) };
    });
    on("join", async (data) => {
      if (!data.secret) count("join", from);
      const { room, player } = await rooms.join({ ...data, user, from });
      // They left or lost the connection while the room was looked up.
      if (!socket.connected) { if (!seats.has(player.id)) rooms.offline(room.code, player.id); return {}; }
      const seat = sit(room, player), behind = room.match && data.seen !== undefined && data.seen < room.match.n;
      const inMatch = room.match?.chairs.some((c) => c.pid === player.id);
      return { ...seat, match: inMatch && (room.state === "playing" || (room.state === "over" && behind)) ? rooms.matchFor(room, player.id) : null };
    });
    on("sync", async () => {
      const room = await mine();
      if (!room.match?.chairs.some((c) => c.pid === at.id)) throw new RoomError("not-playing");
      return { match: rooms.matchFor(room, at.id) };
    });
    on("options", async ({ options }) => rooms.settings(await mine(), at.id, options && typeof options === "object" ? options : {}));
    on("start", async () => rooms.start(await mine(), at.id));
    on("again", async () => rooms.again(await mine(), at.id));
    on("look", async ({ look }) => rooms.look(await mine(), at.id, look));
    on("more", async () => rooms.more(await mine(), at.id));
    on("say", async ({ what }) => {
      const now = Date.now();
      words = Math.min(3, words + (now - spoke) / 2500);
      spoke = now;
      if (words < 1) throw new RoomError("too-many");
      words--;
      rooms.say(await mine(), at.id, what);
    });
    on("kick", async ({ id }) => {
      if (typeof id !== "string") throw new RoomError("no-seat");
      rooms.kick(await mine(), at.id, id);
      const gone = seats.get(id);
      seats.delete(id);
      gone?.emit("removed", {});
    });
    on("act", async (data) => rooms.act(await mine(), at.id, data));
    socket.on("steer", (seq, value) => {
      const now = Date.now();
      steers = Math.min(max.steers, steers + (now - steered) / 25);
      steered = now;
      if (steers < 1 || !at) return;
      steers--;
      rooms.steer(at.code, at.id, seq, value);
    });
    on("here", async () => rooms.back(await mine(), at.id));
    on("leave", () => {
      if (!at) return;
      const { code, id } = at;
      at = null;
      seats.delete(id);
      rooms.leave(code, id);
    });
    socket.on("disconnect", letGo);
  });

  return {
    io, rooms, store, pads,
    /** Saves every game, then ends the connections. The players' pages connect again by themselves, to the next server. */
    async stop() {
      clearInterval(sweeping);
      clearInterval(forget);
      for (const room of rooms.rooms.values()) store.save(room);
      rooms.stop();
      await store.flush();
      rooms.rooms.clear(); // what the closing connections would still change is not saved any more
      await io.close();
    },
  };
}
