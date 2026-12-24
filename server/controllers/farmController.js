const Farm = require("../models/Farm");
const Crop = require("../models/Crop");
const Transaction = require("../models/Transaction");
const { asyncHandler, findOwned, pick } = require("../utils/helpers");

const FIELDS = ["name", "size", "sizeUnit", "location", "irrigation"];

exports.list = asyncHandler(async (req, res) => {
  const farms = await Farm.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(farms);
});

exports.create = asyncHandler(async (req, res) => {
  const farm = await Farm.create({ ...pick(req.body, FIELDS), owner: req.user._id });
  res.status(201).json(farm);
});

exports.get = asyncHandler(async (req, res) => {
  res.json(await findOwned(Farm, req.params.id, req.user._id));
});

exports.update = asyncHandler(async (req, res) => {
  const farm = await findOwned(Farm, req.params.id, req.user._id);
  Object.assign(farm, pick(req.body, FIELDS));
  await farm.save();
  res.json(farm);
});

// Deleting a farm also deletes its crops and ledger entries.
exports.remove = asyncHandler(async (req, res) => {
  const farm = await findOwned(Farm, req.params.id, req.user._id);
  await Promise.all([
    Crop.deleteMany({ farm: farm._id }),
    Transaction.deleteMany({ farm: farm._id }),
    farm.deleteOne(),
  ]);
  res.json({ message: "Farm deleted" });
});
