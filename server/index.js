require("dotenv").config();
const connectDB = require("./db/config");
const app = require("./app");
const { ensureCropInfo } = require("./db/seedData");

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set. Copy .env.example to .env first.");
    await connectDB();
    await ensureCropInfo(); // loads db/crops.json the first time
    app.listen(PORT, () => console.log(`AgriTech API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
})();
