// Who a request counts against in rate limits. Requests from oolo.live arrive through Vercel's pass-through, so req.ip
// is Vercel's address, shared by many visitors; Vercel puts the visitor's own address in x-vercel-forwarded-for.
//
// Anyone can also call this server directly and write that header themselves. So the site adds a secret that only it and
// this server know (PROXY_SECRET, sent by the site's src/proxy.ts), and only then the header counts. Without a
// secret set, the header is believed, but all requests from one real address together get a ceiling (lib/limiter.js).
import { timingSafeEqual } from "node:crypto";
import { ipKeyGenerator } from "express-rate-limit";
import { config } from "../config.js";

export const PROXY_HEADER = "x-oolo-proxy";

const visitorOf = (req) => req.get("x-vercel-forwarded-for")?.split(",")[0].trim() || null;

/** The request came through the site: it carries the secret. */
export function fromSite(req) {
  if (!config.proxySecret) return false;
  const sent = Buffer.from(req.get(PROXY_HEADER) ?? "");
  const secret = Buffer.from(config.proxySecret);
  return sent.length === secret.length && timingSafeEqual(sent, secret);
}

/** The address the request really came from: the visitor's, or Vercel's. */
export const addressKey = (req) => ipKeyGenerator(req.ip || "");

export function clientKey(req) {
  const believed = !config.proxySecret || fromSite(req);
  return ipKeyGenerator((believed && visitorOf(req)) || req.ip || "");
}

/** The visitor's address is only what the request says. */
export const unproven = (req) => !config.proxySecret && Boolean(visitorOf(req));
