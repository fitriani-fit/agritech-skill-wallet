const mongoose = require("mongoose");

const CATEGORIES = [
  "seed", "fertilizer", "pesticide", "labor", "fuel", "equipment", "water", "transport", "other_expense",
  "harvest_sale", "other_income",
];

const transactionSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: "Farm", required: true, index: true },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: "Crop", default: null, index: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    quantityKg: { type: Number, min: 0, default: 0 }, // for harvest sales
    date: { type: Date, required: true, default: Date.now },
    note: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true }
);

transactionSchema.statics.CATEGORIES = CATEGORIES;
module.exports = mongoose.model("Transaction", transactionSchema);
