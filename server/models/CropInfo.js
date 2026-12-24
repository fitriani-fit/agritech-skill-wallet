const mongoose = require("mongoose");

// Reference data loaded from db/crops.json (read-only for farmers).
const cropInfoSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  type: { type: String, default: "other" },
  durationDays: { type: Number, required: true },
  plantingGuide: { type: String, default: "" },
  care: { type: String, default: "" },
  pests: [String],
  inputsPerHa: {
    seedKg: { type: Number, default: 0 },
    ureaKg: { type: Number, default: 0 },
    spKg: { type: Number, default: 0 },
    kclKg: { type: Number, default: 0 },
  },
});

module.exports = mongoose.model("CropInfo", cropInfoSchema);
