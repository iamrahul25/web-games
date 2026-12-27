// Phones as controllers of a game on a big screen (Handset). The game runs on the screen; this only brings the two together and
// passes on what they say, without reading it. The screen opens a room with a code of four letters, and phones join it with that
// code. After that the two connect to each other directly where the network allows it (public/handset/js/wire.js), because the way
// through this server takes too long for a swing. Uses the live connection of the rooms (live.js), in a part of its own: "/phone".
import { randomBytes, randomInt } from "node:crypto";
import { RoomError } from "./rooms.js";

const LETTERS = "ABCDEFGHJKMNPRTUVWXY", MAX_PHONES = 8;
/** `text`: bytes at once on one connection, which then may send 30,000 a second. `samples`: where a phone points, a second. */
const LIMITS = { rooms: 2000, text: 150_000, samples: 60 };
/** The longest message. The largest one the game sends has about 2,500 characters, an offer for a direct connection included. */
const LONGEST = 7000;

const token = () => randomBytes(12).toString("hex");
const isCode = (s) => typeof s === "string" && /^[A-Z]{4}$/.test(s), isKey = (s) => typeof s === "string" && /^[0-9a-f]{24}$/.test(s);
const cleanName = (s) => (typeof s === "string" ? s : "").slice(0, 60).replace(/[^\p{L}\p{N} '.-]/gu, "").trim().slice(0, 12);

/**
 * @param guard, count the checks that every live connection has to pass (live.js)
 * @param grace how long a screen or a phone that lost its connection keeps its place, in ms
 */
export function attachPhones(io, { guard, arrived, count, grace = 45_000, limits = {} }) {
  const max = { ...LIMITS, ...limits }, rooms = new Map(), all = io.of("/phone");
  const later = (fn) => { const t = setTimeout(fn, grace); t.unref(); return t; };

  function close(room) {
    rooms.delete(room.code);
    for (const p of room.phones) { clearTimeout(p.bye); if (p.socket) { p.socket.data.room = null; p.socket.emit("closed"); } }
  }
  /** The newest page has the place; the one before is told. */
  function replace(before, socket) {
    if (!before || before === socket) return;
    before.data.room = null;
    before.emit("moved");
  }

  function openRoom(socket, { code, key, from }) {
    let room = rooms.get(code);
    if (!room || room.key !== key) {
      // After a deploy this server knows no rooms: a screen that had one gets it back with the same code, so its phones find it.
      const again = !room && isCode(code) && isKey(key);
      if (!again) count("screens", from);
      if (rooms.size >= max.rooms) throw new RoomError("busy");
      if (!again) do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join(""); while (rooms.has(code));
      room = { code, key: again ? key : token(), phones: [], screen: null };
      rooms.set(code, room);
    }
    clearTimeout(room.bye);
    replace(room.screen, socket);
    room.screen = socket;
    Object.assign(socket.data, { room, me: null });
    for (const p of room.phones) p.socket?.emit("screen", true);
    return { code: room.code, key: room.key, phones: room.phones.map((p) => ({ id: p.id, name: p.name, on: !!p.socket })) };
  }

  function joinRoom(socket, { code, key, id, name, from }) {
    if (!isKey(key)) count("join", from);
    const room = rooms.get(typeof code === "string" ? code.toUpperCase() : "");
    if (!room) { if (isKey(key)) count("join", from); throw new RoomError("gone"); }
    let p = isKey(key) ? room.phones.find((q) => q.key === key) : null;
    if (p) {
      clearTimeout(p.bye);
      replace(p.socket, socket);
      p.name = cleanName(name) || p.name;
    } else {
      if (room.phones.length >= MAX_PHONES) throw new RoomError("full");
      const free = Array.from({ length: MAX_PHONES }, (_, i) => i + 1).filter((n) => !room.phones.some((q) => q.id === n));
      // Its number from before a deploy, when it is still free: then the screen knows it is the same player.
      const back = isKey(key) && free.includes(id);
      p = { id: back ? id : free[0], key: back ? key : token(), name: cleanName(name) };
      room.phones.push(p);
    }
    p.socket = socket;
    Object.assign(socket.data, { room, me: p });
    room.screen?.emit("join", p.id, p.name);
    return { id: p.id, key: p.key, code: room.code, on: !!room.screen };
  }

  function gone(socket) {
    const { room, me } = socket.data;
    socket.data.room = null;
    if (!room) return;
    if (!me) {
      if (room.screen !== socket) return;
      room.screen = null;
      for (const p of room.phones) p.socket?.emit("screen", false);
      room.bye = later(() => close(room));
    } else if (me.socket === socket) {
      me.socket = null;
      room.screen?.emit("away", me.id);
      me.bye = later(() => { room.phones = room.phones.filter((q) => q !== me); room.screen?.emit("left", me.id); });
    }
  }

  all.use(guard);
  all.on("connection", (socket) => {
    const { from } = socket.data;
    let text = max.text, samples = max.samples, last = Date.now();
    arrived(socket);
    const refill = () => {
      const now = Date.now();
      text = Math.min(max.text, text + (now - last) * 30);
      samples = Math.min(max.samples, samples + ((now - last) * max.samples) / 1000);
      last = now;
    };
    const mayPass = (d) => { if (typeof d !== "string" || d.length > LONGEST) return false; refill(); text -= d.length + 200; if (text < 0) { text = 0; return false; } return true; };
    const enter = (name, fn) => socket.on(name, (data, answer) => {
      if (typeof answer !== "function") return;
      try {
        if (socket.data.room) throw new RoomError("failed");
        answer({ ok: true, ...fn(socket, { ...(data && typeof data === "object" ? data : {}), from }) });
      } catch (error) {
        if (!(error instanceof RoomError)) console.error(`Phones "${name}":`, error);
        answer({ error: error instanceof RoomError ? error.message : "failed" });
      }
    });
    enter("screen", openRoom);
    enter("phone", joinRoom);
    /** From the screen to one phone, and from a phone to its screen. */
    socket.on("to", (id, d) => { const { room, me } = socket.data; if (room && !me && mayPass(d)) room.phones.find((p) => p.id === id)?.socket?.emit("m", d); });
    socket.on("m", (d) => { const { room, me } = socket.data; if (room && me && mayPass(d)) room.screen?.emit("m", me.id, d); });
    socket.on("s", (v) => {
      const { room, me } = socket.data;
      if (!room || !me || !Array.isArray(v) || v.length !== 6 || !v.every(Number.isFinite)) return;
      refill();
      if (samples < 1) return;
      samples--;
      room.screen?.volatile.emit("s", me.id, v);
    });
    socket.on("disconnect", () => gone(socket));
  });
  return { rooms };
}
