import mongoose from "mongoose";
import { createApp } from "./app.js";
import { config, configProblems } from "./config.js";
import { resummarize } from "./jobs/resummarize.js";
import { scheduleRollups } from "./jobs/rollup.js";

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
resummarize()
  .then((n) => n && console.log(`Refreshed the leaderboard numbers of ${n} profiles`))
  .catch((error) => console.error("Refreshing profiles failed:", error));
createApp().listen(config.port, () => console.log(`Backend ready on http://localhost:${config.port}`));
