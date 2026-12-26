// Keeps the rooms in the database, so that a deploy or a crash doesn't end a game. The server with the room in memory
// owns it. During a deploy two servers run side by side: when a player's connection lands on the new one, that one takes
// the room over, and the old one notices and lets go.
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { OnlineMatch } from "../models/OnlineMatch.js";
import { OnlineRoom } from "../models/OnlineRoom.js";

/** After this long without a change, a room is gone from the database too. */
const KEPT = 2 * 60 * 60_000;

/** @param lost (code) => void: another server has this room now */
export function roomStore({ delay = 1500, lost = () => {} } = {}) {
  const owner = randomUUID();
  const waiting = new Map(); // code → { room, timer }
  const known = new Set(); // codes that are in the database
  const writing = new Map(); // code → the write under way, so that an older state never lands on a newer one
  const removing = new Set(); // codes of closed rooms that are still being taken out of the database
  const online = () => mongoose.connection.readyState === 1;
  let complained = 0;
  const failed = (error) => {
    // The game goes on without the database. One line a minute is enough to notice.
    if (Date.now() - complained > 60_000) { complained = Date.now(); console.error("Could not keep a room:", error.message); }
  };

  async function put(room) {
    const { code } = room, set = { owner, room: JSON.parse(JSON.stringify(room)), expiresAt: new Date(Date.now() + KEPT) };
    if (!known.has(code)) {
      await OnlineRoom.create({ _id: code, ...set });
      known.add(code);
      return;
    }
    const { matchedCount } = await OnlineRoom.updateOne({ _id: code, owner }, { $set: set });
    if (!matchedCount) { known.delete(code); lost(code); }
  }
  /** One write per room at a time, each with the room as it is by then. */
  function write(code) {
    const item = waiting.get(code);
    if (!item) return writing.get(code) ?? Promise.resolve();
    clearTimeout(item.timer);
    waiting.delete(code);
    if (!online()) return Promise.resolve();
    const done = (writing.get(code) ?? Promise.resolve()).then(() => put(item.room)).catch(failed).finally(() => { if (writing.get(code) === done) writing.delete(code); });
    writing.set(code, done);
    return done;
  }

  return {
    owner,
    async load(code) {
      if (!online() || removing.has(code)) return null; // a closed room must not come back
      const doc = await OnlineRoom.findOneAndUpdate({ _id: code, expiresAt: { $gt: new Date() } }, { $set: { owner } }).lean();
      if (!doc) return null;
      known.add(code);
      return doc.room;
    },
    save(room) {
      if (waiting.has(room.code)) return;
      const timer = setTimeout(() => write(room.code), delay);
      timer.unref?.();
      waiting.set(room.code, { room, timer });
    },
    remove(code) {
      clearTimeout(waiting.get(code)?.timer);
      waiting.delete(code);
      const was = known.delete(code) || writing.has(code);
      if (!was || !online()) return;
      removing.add(code);
      (writing.get(code) ?? Promise.resolve()).then(() => OnlineRoom.deleteOne({ _id: code, owner })).then(() => known.delete(code)).catch(failed).finally(() => removing.delete(code));
    },
    result(record) {
      if (online()) OnlineMatch.create(record).catch(failed);
    },
    /** Which rooms another server has by now. Saving finds out too, but in a quiet room nothing is saved. */
    async check() {
      if (!online() || !known.size) return;
      try {
        for (const { _id } of await OnlineRoom.find({ _id: { $in: [...known] }, owner: { $ne: owner } }).select("_id").lean()) if (known.delete(_id)) lost(_id);
      } catch (error) { failed(error); }
    },
    /** Everything that still waits, before the server stops. */
    async flush() {
      await Promise.all([...waiting.keys()].map(write));
      await Promise.all(writing.values());
    },
  };
}
