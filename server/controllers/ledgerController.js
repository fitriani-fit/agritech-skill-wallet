const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Farm = require("../models/Farm");
const Crop = require("../models/Crop");
const { AppError, asyncHandler, findOwned, pick, isObjectId } = require("../utils/helpers");
const { summarize } = require("../utils/farmMath");

const FIELDS = ["type", "category", "amount", "quantityKg", "date", "note"];
const INCOME_CATS = ["harvest_sale", "other_income"];

/** Income categories only for type=income, expense categories only for type=expense. */
function checkCategory(type, category) {
  const isIncomeCat = INCOME_CATS.includes(category);
  if ((type === "income") !== isIncomeCat) throw new AppError(`Category "${category}" does not match type "${type}"`);
}

function buildFilter(req) {
  const filter = { owner: req.user._id };
  const { farm, crop, type, from, to } = req.query;
  if (farm && isObjectId(farm)) filter.farm = farm;
  if (crop && isObjectId(crop)) filter.crop = crop;
  if (type === "income" || type === "expense") filter.type = type;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  return filter;
}

// GET /api/ledger?farm=&crop=&type=&from=&to=
exports.list = asyncHandler(async (req, res) => {
  const items = await Transaction.find(buildFilter(req))
    .populate("farm", "name")
    .populate("crop", "name")
    .sort({ date: -1, createdAt: -1 });
  res.json(items);
});

// POST /api/ledger
exports.create = asyncHandler(async (req, res) => {
  const { farm, crop } = req.body;
  await findOwned(Farm, farm, req.user._id);
  if (crop) {
    const c = await findOwned(Crop, crop, req.user._id);
    if (String(c.farm) !== String(farm)) throw new AppError("This crop does not belong to the selected farm");
  }
  checkCategory(req.body.type, req.body.category);
  const tx = await Transaction.create({ ...pick(req.body, FIELDS), farm, crop: crop || null, owner: req.user._id });
  res.status(201).json(tx);
});

exports.update = asyncHandler(async (req, res) => {
  const tx = await findOwned(Transaction, req.params.id, req.user._id);
  Object.assign(tx, pick(req.body, FIELDS));
  checkCategory(tx.type, tx.category);
  await tx.save();
  res.json(tx);
});

exports.remove = asyncHandler(async (req, res) => {
  const tx = await findOwned(Transaction, req.params.id, req.user._id);
  await tx.deleteOne();
  res.json({ message: "Entry deleted" });
});

// GET /api/ledger/summary?farm=&crop=   -> totals, profit/loss and cost per kg
exports.summary = asyncHandler(async (req, res) => {
  const match = buildFilter(req);
  match.owner = new mongoose.Types.ObjectId(req.user._id); // aggregate() does not auto-cast ids
  for (const k of ["farm", "crop"]) if (match[k]) match[k] = new mongoose.Types.ObjectId(match[k]);

  const groups = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: { type: "$type", category: "$category" }, total: { $sum: "$amount" }, qty: { $sum: "$quantityKg" } } },
  ]);

  // Yield used for cost per kg: actual yield of the chosen crop, or of all harvested crops of the farm
  let yieldKg = 0;
  const cropFilter = { owner: req.user._id, status: "harvested" };
  if (match.crop) cropFilter._id = match.crop;
  else if (match.farm) cropFilter.farm = match.farm;
  if (match.crop || match.farm) {
    const crops = await Crop.find(cropFilter, "actualYield");
    yieldKg = crops.reduce((s, c) => s + (c.actualYield || 0), 0);
  }
  res.json(summarize(groups, yieldKg));
});
