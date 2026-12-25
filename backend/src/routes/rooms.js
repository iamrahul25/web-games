// The ticket for playing with friends (lib/live-ticket.js). Everything else about rooms goes over the live connection
// (rooms/live.js).
import { Router } from "express";
import { clientKey } from "../lib/client-key.js";
import { limiter } from "../lib/limiter.js";
import { makeTicket } from "../lib/live-ticket.js";
import { optionalUserId } from "../middleware/session.js";
import { User } from "../models/User.js";

export const roomsRouter = Router();

roomsRouter.use(limiter(15 * 60 * 1000, 300));

/** Also gives a signed-in player's first name, to fill in the name field with. */
roomsRouter.post("/ticket", async (req, res) => {
  const id = optionalUserId(req);
  const user = id ? await User.findById(id).select("name").lean().catch(() => null) : null;
  res.set("Cache-Control", "no-store").json({ ticket: makeTicket({ user: user ? String(user._id) : null, from: clientKey(req) }), name: user?.name?.split(" ")[0] ?? "" });
});
