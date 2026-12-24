// Run with:  npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config");
const { ensureCropInfo, ensureProducts, ensureAdmin } = require("./seedData");

(async () => {
  try {
    await connectDB();
    await ensureCropInfo();
    await ensureProducts();
    await ensureAdmin();
    console.log("Seed finished.");
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
