// Where the /developer dashboard, the leaderboards and the player pages read from: this server's own database, unless STATS_MONGODB_URI names
// another one. `npm run dev:local` points it at the live database, so localhost shows real players while signing in and
// playing there stay in the local test database. That second connection only ever reads.
import mongoose from "mongoose";
import { config } from "../config.js";
import * as profile from "../models/Profile.js";
import * as telemetry from "../models/telemetry.js";
import * as user from "../models/User.js";

// Reassigned once the other database is connected; importing modules always see the current value.
export let { Attempt, DailyActivity, DailyGameStat, DailySiteStat, LevelHistogram } = telemetry;
export let { Profile } = profile;
export let { User } = user;
export let connection = mongoose.connection;

export const statsAreRemote = () => Boolean(config.statsMongoUri);

const WRITES = ["save", "insertMany", "bulkWrite", "updateOne", "updateMany", "replaceOne", "findOneAndUpdate", "findOneAndReplace", "findOneAndDelete", "deleteOne", "deleteMany"];

function readOnlyModel(conn, model) {
  const schema = model.schema.clone();
  schema.pre(WRITES, () => {
    throw new Error("The live database connection is read-only");
  });
  return conn.model(model.modelName, schema, model.collection.collectionName);
}

async function connect() {
  // autoIndex and autoCreate would change the database just by connecting.
  const conn = mongoose.createConnection(config.statsMongoUri, { autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 6000 });
  try {
    await conn.asPromise();
  } catch (error) {
    await conn.close().catch(() => {});
    throw error;
  }
  const on = (model) => readOnlyModel(conn, model);
  Attempt = on(Attempt);
  DailyActivity = on(DailyActivity);
  DailyGameStat = on(DailyGameStat);
  DailySiteStat = on(DailySiteStat);
  LevelHistogram = on(LevelHistogram);
  Profile = on(Profile);
  User = on(User);
  connection = conn;
}

let opening = null;

/** Connects on the first request that needs it. A failed try is not kept, so "Try again" works once access is fixed. */
export async function statsReady(req, res, next) {
  if (!config.statsMongoUri || connection !== mongoose.connection) return next();
  try {
    opening ??= connect().finally(() => {
      opening = null;
    });
    await opening;
  } catch (error) {
    console.error(`Could not connect to the live database: ${error.message}`);
    const reason = /auth/i.test(error.message)
      ? "The live database refused the password. Check MONGODB_URI in backend/.env.production, then restart the backend"
      : "Can't reach the live database. In MongoDB Atlas, open Network Access and add this computer's IP address, then try again";
    return res.status(503).json({ error: reason });
  }
  next();
}

/** The signed-in account's id in the database being read. The same person has another id there, so it goes by Google account. */
export async function statsUserId(userId) {
  if (!userId || !mongoose.isValidObjectId(userId)) return null;
  if (connection === mongoose.connection) return new mongoose.Types.ObjectId(String(userId));
  const own = await user.User.findById(userId, { googleId: 1 }).lean();
  return own ? ((await User.findOne({ googleId: own.googleId }, { _id: 1 }).lean())?._id ?? null) : null;
}
