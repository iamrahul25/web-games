import mongoose from "mongoose";
import { createApp } from "./app.js";
import { config, configProblems } from "./config.js";
import { scheduleRollups } from "./jobs/rollup.js";
import { attachLive } from "./rooms/live.js";

const problems = configProblems();
if (problems.length) {
  console.error(`Fix backend/.env first:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10_000 });
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.message}`);
  console.error("Check the password in MONGODB_URI and the IP access list in Atlas.");
  process.exit(1);
}

scheduleRollups();
const server = createApp().listen(config.port, () => console.log(`Backend ready on http://localhost:${config.port}`));
const live = attachLive(server);

// A deploy stops this server. First keep the games of friends who are playing, and finish the requests under way.
let stopping = false;
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, async () => {
    if (stopping) return;
    stopping = true;
    setTimeout(() => process.exit(1), 8000).unref(); // Docker waits ten seconds
    const closed = new Promise((resolve) => server.close(resolve));
    await live.stop().catch((error) => console.error("Could not stop the rooms:", error));
    server.closeIdleConnections();
    await closed;
    await mongoose.disconnect();
    process.exit(0);
  });
}
