const User = require("../models/User");
const Farm = require("../models/Farm");
const Crop = require("../models/Crop");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Transaction = require("../models/Transaction");
const Debt = require("../models/Debt");
const { AppError, asyncHandler, isObjectId } = require("../utils/helpers");

exports.users = asyncHandler(async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

// PUT /api/admin/users/:id/status   body: { status: "active" | "disabled" }
exports.setStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["active", "disabled"].includes(status)) throw new AppError("Invalid status");
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  if (String(req.params.id) === String(req.user._id)) throw new AppError("You cannot change your own status");
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) throw new AppError("User not found", 404);
  res.json(user);
});

// DELETE /api/admin/users/:id  (removes the user and their farms, crops, ledger and debts)
exports.removeUser = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  if (String(req.params.id) === String(req.user._id)) throw new AppError("You cannot delete yourself");
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  await Promise.all([
    Farm.deleteMany({ owner: user._id }),
    Crop.deleteMany({ owner: user._id }),
    Transaction.deleteMany({ owner: user._id }),
    Debt.deleteMany({ owner: user._id }),
    user.deleteOne(),
  ]);
  res.json({ message: "User deleted" });
});

// GET /api/admin/stats
exports.stats = asyncHandler(async (req, res) => {
  const [users, farms, crops, products, orders, revenue, byStatus] = await Promise.all([
    User.countDocuments({ role: "farmer" }),
    Farm.countDocuments(),
    Crop.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: "cancelled" } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);
  res.json({
    farmers: users, farms, crops, products, orders,
    revenue: revenue[0]?.total || 0,
    ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
  });
});
