// Admin-only routes: a signed-in user whose email is listed in ADMIN_EMAILS.
import { config } from "../config.js";
import { User } from "../models/User.js";
import { requireAuth } from "./session.js";

export function requireAdmin(req, res, next) {
  requireAuth(req, res, async () => {
    try {
      const user = await User.findById(req.userId).lean();
      if (!user || !config.adminEmails.includes(user.email.toLowerCase())) {
        return res.status(403).json({ error: "Admins only" });
      }
      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  });
}
