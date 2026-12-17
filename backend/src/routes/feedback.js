// The /feedback page: anyone sends a suggestion, bug report or other message; approved ones are listed for everyone,
// with the developer's reply. Admins approve, reply to and delete messages from the /developer dashboard.
//
// A signed-in sender's leaderboard name goes with the message; a guest's message is anonymous.
// Each address can send DAILY_LIMIT messages in any 24 hours, counted in the database so a redeploy doesn't reset it.
import { createHmac } from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { config } from "../config.js";
import { GAME_SLUGS } from "../games.js";
import { clientKey } from "../lib/client-key.js";
import { requireAdmin } from "../middleware/admin.js";
import { optionalUserId } from "../middleware/session.js";
import { Feedback, FEEDBACK_KINDS, MESSAGE_MAX, MESSAGE_MIN, REPLY_MAX } from "../models/Feedback.js";
import { User } from "../models/User.js";
import { displayName } from "./me.js";

export const feedbackRouter = Router();

export const DAILY_LIMIT = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE = 20;
const OBJECT_ID = /^[0-9a-f]{24}$/;

feedbackRouter.use(rateLimit({ windowMs: 60 * 1000, limit: 120, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));
feedbackRouter.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: "Feedback is offline right now. Please try again later." });
  next();
});

/** The address a request counts against, hashed with the server's secret so the stored value can't be turned back into it. */
const ipHashOf = (req) => createHmac("sha256", config.jwtSecret).update(clientKey(req)).digest("hex").slice(0, 32);

const kindOf = (value) => (FEEDBACK_KINDS.includes(value) ? value : null);
/** Newest first, PAGE at a time; `before` is the last id of the page before. */
const pageFilter = (before) => (typeof before === "string" && OBJECT_ID.test(before) ? { _id: { $lt: new mongoose.Types.ObjectId(before) } } : {});

/** What anyone may see of a message. */
const publicItem = (doc) => ({
  id: String(doc._id),
  kind: doc.kind,
  message: doc.message,
  game: doc.game || null,
  name: doc.name || null,
  createdAt: doc.createdAt,
  reply: doc.reply ? { text: doc.reply.text, at: doc.reply.at } : null,
});

/** GET /api/feedback?kind=&before=: approved messages, newest first, and the signed-in player's own (approved or not). */
feedbackRouter.get("/", async (req, res) => {
  const kind = kindOf(req.query.kind);
  const me = optionalUserId(req);
  const filter = { approved: true, ...(kind && { kind }), ...pageFilter(req.query.before) };
  const firstPage = !req.query.before;
  const [docs, own] = await Promise.all([
    Feedback.find(filter).sort({ _id: -1 }).limit(PAGE + 1).lean(),
    me && firstPage && OBJECT_ID.test(me) ? Feedback.find({ userId: me }).sort({ _id: -1 }).limit(PAGE).lean() : [],
  ]);
  res.set("Cache-Control", "private, no-store");
  res.json({
    items: docs.slice(0, PAGE).map(publicItem),
    more: docs.length > PAGE,
    mine: own.map((d) => ({ ...publicItem(d), approved: d.approved })),
  });
});

/** POST /api/feedback { kind, message, game? }: sends one. 429 once this address has sent DAILY_LIMIT in 24 hours. */
feedbackRouter.post("/", async (req, res) => {
  const kind = kindOf(req.body?.kind);
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const game = req.body?.game ?? "";
  if (!kind) return res.status(400).json({ error: "Pick what kind of message this is." });
  if (message.length < MESSAGE_MIN) return res.status(400).json({ error: `Please write at least ${MESSAGE_MIN} characters.` });
  if (message.length > MESSAGE_MAX) return res.status(400).json({ error: `Please keep it under ${MESSAGE_MAX} characters.` });
  if (game !== "" && !(typeof game === "string" && GAME_SLUGS.has(game))) return res.status(400).json({ error: "Unknown game." });

  const ipHash = ipHashOf(req);
  const sent = await Feedback.countDocuments({ ipHash, createdAt: { $gt: new Date(Date.now() - DAY_MS) } });
  if (sent >= DAILY_LIMIT) {
    return res.status(429).json({ error: `You've sent ${DAILY_LIMIT} messages today. Thanks! Please send more tomorrow.` });
  }

  // A signed-in sender is named; a session for an account that no longer exists counts as a guest.
  const me = optionalUserId(req);
  const user = me && OBJECT_ID.test(me) ? await User.findById(me, { name: 1 }).lean() : null;
  const doc = await Feedback.create({ kind, message, game, ipHash, userId: user?._id ?? null, name: user ? displayName(user.name) : "" });
  res.status(201).json({ item: { ...publicItem(doc), approved: false }, left: Math.max(0, DAILY_LIMIT - sent - 1) });
});

// ---- Admins ------------------------------------------------------------------------------------------------------

const admin = Router();
feedbackRouter.use("/admin", requireAdmin, admin);

const STATUSES = { pending: { approved: false }, approved: { approved: true }, all: {} };

/** GET /api/feedback/admin?status=pending|approved|all&kind=&before=: every message, with the sender's email. */
admin.get("/", async (req, res) => {
  const status = Object.hasOwn(STATUSES, req.query.status) ? req.query.status : "pending";
  const kind = kindOf(req.query.kind);
  const filter = { ...STATUSES[status], ...(kind && { kind }), ...pageFilter(req.query.before) };
  const [docs, pending, approved] = await Promise.all([
    Feedback.find(filter).sort({ _id: -1 }).limit(PAGE + 1).lean(),
    Feedback.countDocuments({ approved: false }),
    Feedback.countDocuments({ approved: true }),
  ]);
  const page = docs.slice(0, PAGE);
  const users = await User.find({ _id: { $in: page.map((d) => d.userId).filter(Boolean) } }, { email: 1, name: 1 }).lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));
  res.set("Cache-Control", "private, no-store");
  res.json({
    items: page.map((d) => adminItem(d, byId.get(String(d.userId)))),
    more: docs.length > PAGE,
    counts: { pending, approved },
  });
});

function adminItem(doc, user) {
  return {
    ...publicItem(doc),
    approved: doc.approved,
    approvedAt: doc.approvedAt,
    userId: doc.userId ? String(doc.userId) : null,
    email: user?.email ?? null,
    fullName: user?.name ?? null,
  };
}

/** PATCH /api/feedback/admin/:id { approved?: boolean, reply?: string }: approves or hides it, and sets or (with "") removes the reply. */
admin.patch("/:id", async (req, res) => {
  if (!OBJECT_ID.test(req.params.id)) return res.status(404).json({ error: "Not found" });
  const { approved, reply } = req.body ?? {};
  const set = {};
  if (approved !== undefined) {
    if (typeof approved !== "boolean") return res.status(400).json({ error: "approved is true or false" });
    set.approved = approved;
    set.approvedAt = approved ? new Date() : null;
  }
  if (reply !== undefined) {
    if (typeof reply !== "string") return res.status(400).json({ error: "reply is text" });
    const text = reply.trim();
    if (text.length > REPLY_MAX) return res.status(400).json({ error: `A reply is at most ${REPLY_MAX} characters` });
    set.reply = text ? { text, at: new Date() } : null;
  }
  if (!Object.keys(set).length) return res.status(400).json({ error: "Nothing to change" });

  const doc = await Feedback.findByIdAndUpdate(req.params.id, { $set: set }, { returnDocument: "after", runValidators: true }).lean();
  if (!doc) return res.status(404).json({ error: "Not found" });
  const user = doc.userId ? await User.findById(doc.userId, { email: 1, name: 1 }).lean() : null;
  res.json({ item: adminItem(doc, user) });
});

/** DELETE /api/feedback/admin/:id: removes it for good (spam). */
admin.delete("/:id", async (req, res) => {
  if (!OBJECT_ID.test(req.params.id)) return res.status(404).json({ error: "Not found" });
  const { deletedCount } = await Feedback.deleteOne({ _id: req.params.id });
  if (!deletedCount) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});
