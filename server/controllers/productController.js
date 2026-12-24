const Product = require("../models/Product");
const { AppError, asyncHandler, isObjectId, pick } = require("../utils/helpers");

const FIELDS = ["name", "category", "price", "stock", "unit", "description"];

// GET /api/products?category=seed&q=urea
exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.q) filter.name = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  res.json(await Product.find(filter).sort({ name: 1 }));
});

exports.get = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  res.json(product);
});

// Admin only (see routes)
exports.create = asyncHandler(async (req, res) => {
  res.status(201).json(await Product.create(pick(req.body, FIELDS)));
});

exports.update = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  Object.assign(product, pick(req.body, FIELDS));
  await product.save();
  res.json(product);
});

exports.remove = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  res.json({ message: "Product deleted" });
});
