const bcrypt = require("bcryptjs");
const CropInfo = require("../models/CropInfo");
const Product = require("../models/Product");
const User = require("../models/User");
const crops = require("./crops.json");

const PRODUCTS = [
  { name: "Rice seed (certified)", category: "seed", price: 18000, stock: 200, unit: "kg", description: "High-yield certified rice seed." },
  { name: "Maize seed (hybrid)", category: "seed", price: 55000, stock: 120, unit: "kg", description: "Hybrid maize seed." },
  { name: "Tomato seed", category: "seed", price: 85000, stock: 40, unit: "pack", description: "Pack of 10 g." },
  { name: "Urea fertilizer", category: "fertilizer", price: 2800, stock: 1000, unit: "kg", description: "46% nitrogen." },
  { name: "SP-36 fertilizer", category: "fertilizer", price: 3200, stock: 800, unit: "kg", description: "Phosphate fertilizer." },
  { name: "KCl fertilizer", category: "fertilizer", price: 12000, stock: 500, unit: "kg", description: "Potassium fertilizer." },
  { name: "Insecticide 500 ml", category: "pesticide", price: 65000, stock: 60, unit: "bottle", description: "Broad-spectrum insecticide." },
  { name: "Fungicide 250 g", category: "pesticide", price: 48000, stock: 50, unit: "pack", description: "Controls leaf blight and mildew." },
  { name: "Hand sprayer 16 L", category: "equipment", price: 250000, stock: 15, unit: "pcs", description: "Manual knapsack sprayer." },
  { name: "Sickle", category: "equipment", price: 35000, stock: 40, unit: "pcs", description: "Harvesting sickle." },
];

async function ensureCropInfo() {
  if ((await CropInfo.countDocuments()) === 0) {
    await CropInfo.insertMany(crops);
    console.log(`Loaded ${crops.length} crops into CropInfo`);
  }
}

async function ensureProducts() {
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(PRODUCTS);
    console.log(`Loaded ${PRODUCTS.length} sample products`);
  }
}

async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || "admin@agritech.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@123";
  if (!(await User.findOne({ email }))) {
    await User.create({ name: "Administrator", email, password: await bcrypt.hash(password, 10), role: "admin" });
    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }
}

module.exports = { ensureCropInfo, ensureProducts, ensureAdmin };
