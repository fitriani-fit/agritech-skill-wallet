const mongoose = require("mongoose");

const farmSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    size: { type: Number, required: true, min: 0.01 },
    sizeUnit: { type: String, enum: ["ha", "are"], default: "ha" },
    location: {
      name: { type: String, trim: true, default: "" },
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    irrigation: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Farm", farmSchema);
