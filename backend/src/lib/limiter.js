// The rate limit every route uses: `limit` requests per visitor in each `windowMs`.
import { rateLimit } from "express-rate-limit";
import { addressKey, clientKey, unproven } from "./client-key.js";

/** How many visitors' worth of requests one address may send while nothing proves whose they are (lib/client-key.js). */
const VISITORS_PER_ADDRESS = 20;
const shared = { standardHeaders: "draft-8", legacyHeaders: false };

export const limiter = (windowMs, limit) => [
  // First, so that made-up visitors do not each get an entry in the second one's memory.
  rateLimit({ ...shared, windowMs, limit: limit * VISITORS_PER_ADDRESS, keyGenerator: addressKey, skip: (req) => !unproven(req), standardHeaders: false }),
  rateLimit({ ...shared, windowMs, limit, keyGenerator: clientKey }),
];
