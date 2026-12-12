// Our own login session: a signed token in an httpOnly cookie, so page scripts cannot read it.
import jwt from "jsonwebtoken";
import { config } from "../config.js";

export const COOKIE_NAME = "oolo_session";
const MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

const cookieOptions = () => ({
  httpOnly: true,
  secure: config.isProduction,
  // oolo.live and a subdomain such as api.oolo.live count as the same site, so "lax" works there.
  sameSite: "lax",
  path: "/",
});

export function startSession(res, userId) {
  const token = jwt.sign({ sub: userId }, config.jwtSecret, { algorithm: "HS256", expiresIn: MAX_AGE_SECONDS });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: MAX_AGE_SECONDS * 1000 });
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

export function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies?.[COOKIE_NAME] ?? "", config.jwtSecret, { algorithms: ["HS256"] });
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: "Not signed in" });
  }
}

/** The signed-in user id, or null. For routes that work for everyone but remember who it was. */
export function optionalUserId(req) {
  try {
    return jwt.verify(req.cookies?.[COOKIE_NAME] ?? "", config.jwtSecret, { algorithms: ["HS256"] }).sub ?? null;
  } catch {
    return null;
  }
}
