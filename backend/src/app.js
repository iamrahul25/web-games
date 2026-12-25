import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { benchRouter } from "./routes/bench.js";
import { eventsRouter } from "./routes/events.js";
import { feedbackRouter } from "./routes/feedback.js";
import { homeLayoutRouter } from "./routes/home-layout.js";
import { leaderboardRouter } from "./routes/leaderboard.js";
import { meRouter } from "./routes/me.js";
import { playersRouter } from "./routes/players.js";
import { ratingsRouter } from "./routes/ratings.js";
import { roomsRouter } from "./routes/rooms.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // one proxy in front in production, so rate limits see the visitor's address
  app.use((req, res, next) => {
    res.set({ "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "DENY" });
    // Answers are data. If a browser is ever talked into showing one as a page, nothing in it may load or run.
    if (req.path.startsWith("/api/")) res.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
    next();
  });
  app.use(cors({ origin: config.corsOrigins, credentials: true }));
  app.use(cookieParser());
  // Profile sync brings its own, larger body limit, so it is mounted before the site-wide 20 kB one.
  app.use("/api/me", meRouter);
  app.use(express.json({ limit: "20kb" }));

  // 503 without the database: nearly every route needs it. Docker asks every 30 seconds (Dockerfile) and calls the
  // container unhealthy after three misses, so a short hiccup changes nothing. Nobody restarts it: mongoose reconnects.
  app.get("/api/health", (req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.set("Cache-Control", "no-store").status(ok ? 200 : 503).json({ ok, database: ok ? "connected" : "disconnected" });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/events", eventsRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/leaderboard", leaderboardRouter);
  app.use("/api/players", playersRouter);
  app.use("/api/bench", benchRouter);
  app.use("/api/ratings", ratingsRouter);
  app.use("/api/feedback", feedbackRouter);
  app.use("/api/home-layout", homeLayoutRouter);
  app.use("/api/rooms", roomsRouter);

  // Local-only page for trying Google sign-in without the website.
  if (!config.isProduction) {
    app.get("/api/public-config", (req, res) => res.json({ googleClientId: config.googleClientId }));
    app.use(express.static(fileURLToPath(new URL("../public", import.meta.url)), {
      setHeaders: (res) => res.setHeader("Referrer-Policy", "no-referrer-when-downgrade"),
    }));
  }

  app.use((req, res) => res.status(404).json({ error: "Not found" }));
  // Express spots error handlers by their four arguments, so "next" stays.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((error, req, res, next) => {
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? "Something went wrong" : "Bad request" });
  });
  return app;
}
