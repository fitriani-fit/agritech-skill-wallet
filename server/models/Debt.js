const mongoose = require("mongoose");

const debtSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    party: { type: String, required: true, trim: true, maxlength: 100 }, // shop, middleman, buyer...
    direction: { type: String, enum: ["owe", "owed"], required: true }, // owe = I must pay, owed = they must pay me
    amount: { type: Number, required: true, min: 0.01 },
    paid: { type: Number, min: 0, default: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["open", "paid"], default: "open" },
    note: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

debtSchema.virtual("remaining").get(function () {
  return Math.max(this.amount - this.paid, 0);
});
debtSchema.virtual("overdue").get(function () {
  // A debt is overdue only after its whole due day has passed (due today is still open)
  const DAY = 24 * 60 * 60 * 1000;
  return this.status === "open" && this.dueDate.getTime() + DAY <= Date.now();
});

module.exports = mongoose.model("Debt", debtSchema);
