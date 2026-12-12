import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { eventsRouter } from "./routes/events.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // one proxy in front in production, so rate limits see the visitor's address
  app.use(cors({ origin: config.corsOrigins, credentials: true }));
  app.use(express.json({ limit: "20kb" }));
  app.use(cookieParser());

  app.get("/api/health", (req, res) => {
    res.json({ ok: true, database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/events", eventsRouter);
  app.use("/api/admin", adminRouter);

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
