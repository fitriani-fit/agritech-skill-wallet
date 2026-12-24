const Order = require("../models/Order");
const Product = require("../models/Product");
const { AppError, asyncHandler, isObjectId } = require("../utils/helpers");

const STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

// POST /api/orders   body: { items: [{ product, qty }] }
exports.create = asyncHandler(async (req, res) => {
  const requested = Array.isArray(req.body.items) ? req.body.items : [];
  if (requested.length === 0) throw new AppError("Order must contain at least one item");

  const reserved = []; // items whose stock was already reduced (for rollback)
  const items = [];
  try {
    for (const it of requested) {
      const qty = Number(it.qty);
      if (!isObjectId(it.product) || !Number.isFinite(qty) || qty < 1) throw new AppError("Invalid order item");
      // Atomic: only reduces stock if enough is available
      const product = await Product.findOneAndUpdate(
        { _id: it.product, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!product) throw new AppError("A product is out of stock or does not exist", 409);
      reserved.push({ id: product._id, qty });
      items.push({ product: product._id, name: product.name, price: product.price, qty });
    }
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const order = await Order.create({ user: req.user._id, items, total });
    res.status(201).json(order);
  } catch (err) {
    // Put reserved stock back if anything failed
    await Promise.all(reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } })));
    throw err;
  }
});

// GET /api/orders/my
exports.my = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ orderDate: -1 }));
});

// PUT /api/orders/:id/cancel  (farmer cancels own pending order, stock is restored)
exports.cancel = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "pending") throw new AppError("Only pending orders can be cancelled");
  order.status = "cancelled";
  await order.save();
  await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
  res.json(order);
});

// GET /api/orders  (admin)
exports.all = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Order.find(filter).populate("user", "name email").sort({ orderDate: -1 }));
});

// PUT /api/orders/:id/status  (admin)
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw new AppError("Invalid status");
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.status === "cancelled") throw new AppError("A cancelled order cannot be changed");
  if (status === "cancelled") {
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
  }
  order.status = status;
  await order.save();
  res.json(order);
});
