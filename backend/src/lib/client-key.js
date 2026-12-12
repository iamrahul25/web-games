// Who a request counts against in rate limits. Requests from oolo.live arrive through Vercel's pass-through, so req.ip
// is Vercel's address, shared by many visitors; Vercel puts the visitor's own address in x-vercel-forwarded-for.
// A caller that skips Vercel could fake the header, which only loosens a rate limit, never access.
import { ipKeyGenerator } from "express-rate-limit";

export function clientKey(req) {
  const visitor = req.get("x-vercel-forwarded-for")?.split(",")[0].trim();
  return ipKeyGenerator(visitor || req.ip || "");
}
