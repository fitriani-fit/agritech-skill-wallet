const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: "Farm", required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, trim: true, default: "other" },
    sowingDate: { type: Date, required: true },
    harvestDate: { type: Date, required: true },
    status: { type: String, enum: ["growing", "harvested"], default: "growing" },
    expectedYield: { type: Number, min: 0, default: 0 }, // kg
    actualYield: { type: Number, min: 0, default: 0 }, // kg
  },
  { timestamps: true }
);

module.exports = mongoose.model("Crop", cropSchema);
