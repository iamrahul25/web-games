import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { OAuth2Client } from "google-auth-library";
import { config } from "../config.js";
import { isAdminEmail } from "../middleware/admin.js";
import { endSession, requireAuth, startSession } from "../middleware/session.js";
import { User } from "../models/User.js";
import { clientKey } from "../lib/client-key.js";
import { canLink, linkBrowsers } from "../lib/link.js";

const google = new OAuth2Client();

/** What a signed-in person gets about themselves. `admin` only shows the dashboard link: /api/admin checks for itself. */
const ownDetails = (user) => ({ ...user.toPublic(), ...(isAdminEmail(user.email) ? { admin: true } : {}) });

export const authRouter = Router();

authRouter.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, keyGenerator: clientKey, standardHeaders: "draft-8", legacyHeaders: false }));

// The browser sends the ID token ("credential") that the Google button returns.
authRouter.post("/google", async (req, res) => {
  const credential = req.body?.credential;
  const anonId = typeof req.body?.anonId === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(req.body.anonId) && canLink(req.body.anonId) ? req.body.anonId : null;
  if (typeof credential !== "string" || !credential) return res.status(400).json({ error: "Missing credential" });

  let profile;
  try {
    const ticket = await google.verifyIdToken({ idToken: credential, audience: config.googleClientId });
    profile = ticket.getPayload();
  } catch {
    return res.status(401).json({ error: "Google sign-in could not be verified" });
  }
  if (!profile?.email_verified) return res.status(401).json({ error: "Google email is not verified" });

  const user = await User.findOneAndUpdate(
    { googleId: profile.sub },
    {
      $set: { email: profile.email, name: profile.name ?? "", picture: profile.picture ?? "", lastLoginAt: new Date() },
      ...(anonId ? { $addToSet: { anonIds: anonId } } : {}),
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
  // What this browser played before signing in now belongs to the account. The nightly job retries it if this fails.
  await linkBrowsers(user).catch((error) => console.error("Could not link earlier play:", error));
  startSession(res, user.id);
  res.json({ user: ownDetails(user) });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    endSession(res);
    return res.status(401).json({ error: "Not signed in" });
  }
  res.json({ user: ownDetails(user) });
});

authRouter.post("/logout", (req, res) => {
  endSession(res);
  res.status(204).end();
});
