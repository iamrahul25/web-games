// Reads backend/.env (if present) and checks that every required value is filled in.
import { fileURLToPath } from "node:url";

try {
  process.loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch (error) {
  if (error.code !== "ENOENT") throw error; // hosts such as Render set real env vars instead
}

const list = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);

export const config = {
  port: Number(process.env.PORT) || 4000,
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI ?? "",
  /** The /developer dashboard, the leaderboards and the player pages read from this database instead, when set (see lib/stats-source.js). Leave empty in production. */
  statsMongoUri: process.env.STATS_MONGODB_URI ?? "",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "",
  /** Proves that a request came through the site, which has the same value (lib/client-key.js). */
  proxySecret: process.env.PROXY_SECRET ?? "",
  corsOrigins: list(process.env.CORS_ORIGINS ?? "http://localhost:3000"),
  adminEmails: list((process.env.ADMIN_EMAILS ?? "").toLowerCase()),
};

export function configProblems() {
  const problems = [];
  if (!config.mongoUri) problems.push("MONGODB_URI is empty");
  else if (config.mongoUri.includes("<db_password>")) problems.push("MONGODB_URI still contains <db_password>: put your database password there");
  if (!config.googleClientId) problems.push("GOOGLE_CLIENT_ID is empty");
  if (config.jwtSecret.length < 32) problems.push("JWT_SECRET must be at least 32 characters");
  if (config.proxySecret && config.proxySecret.length < 32) problems.push("PROXY_SECRET must be at least 32 characters");
  return problems;
}
