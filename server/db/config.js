const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the connection string in .env (MONGO_URI).
 * The server only starts listening after this succeeds.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not set. Copy .env.example to .env first.");
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
