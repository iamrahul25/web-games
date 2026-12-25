// The way in to the live connection. The browser opens that one straight to this server, past oolo.live, so the sign-in
// cookie doesn't come along and the visitor's address can't be proven. A page therefore first asks for a ticket through
// the site, which says who it is, and shows it when it connects. It is good for two minutes and for nothing else.
import { createHmac } from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

const secret = () => `${config.jwtSecret}:live`; // never the sessions' own secret: a ticket is no sign-in cookie

/** @param user the account's id or null; `from` is what the visitor is counted by (lib/client-key.js) */
export const makeTicket = ({ user, from }) => jwt.sign({ user, from: createHmac("sha256", secret()).update(from).digest("base64url").slice(0, 16) }, secret(), { algorithm: "HS256", expiresIn: 120 });

export function readTicket(ticket) {
  try {
    const { user, from } = jwt.verify(String(ticket ?? ""), secret(), { algorithms: ["HS256"] });
    return { user: user ?? null, from: String(from) };
  } catch {
    return null;
  }
}
