const Crop = require("../models/Crop");
const Farm = require("../models/Farm");
const CropInfo = require("../models/CropInfo");
const Transaction = require("../models/Transaction");
const { AppError, asyncHandler, findOwned, pick, isObjectId } = require("../utils/helpers");
const { growthProgress } = require("../utils/farmMath");

const FIELDS = ["name", "type", "sowingDate", "harvestDate", "status", "expectedYield", "actualYield"];

const withProgress = (crop) => ({ ...crop.toObject(), progress: growthProgress(crop.sowingDate, crop.harvestDate) });

function checkDates(sowing, harvest) {
  if (sowing && harvest && new Date(harvest) <= new Date(sowing)) {
    throw new AppError("Harvest date must be after sowing date");
  }
}

// GET /api/crops?farm=<farmId>
exports.list = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.farm && isObjectId(req.query.farm)) filter.farm = req.query.farm;
  const crops = await Crop.find(filter).populate("farm", "name").sort({ createdAt: -1 });
  res.json(crops.map(withProgress));
});

exports.create = asyncHandler(async (req, res) => {
  await findOwned(Farm, req.body.farm, req.user._id); // the farm must belong to the user
  checkDates(req.body.sowingDate, req.body.harvestDate);
  const crop = await Crop.create({ ...pick(req.body, FIELDS), farm: req.body.farm, owner: req.user._id });
  res.status(201).json(withProgress(crop));
});

exports.update = asyncHandler(async (req, res) => {
  const crop = await findOwned(Crop, req.params.id, req.user._id);
  Object.assign(crop, pick(req.body, FIELDS));
  checkDates(crop.sowingDate, crop.harvestDate);
  await crop.save();
  res.json(withProgress(crop));
});

exports.remove = asyncHandler(async (req, res) => {
  const crop = await findOwned(Crop, req.params.id, req.user._id);
  await Transaction.updateMany({ crop: crop._id }, { $set: { crop: null } }); // keep the money records
  await crop.deleteOne();
  res.json({ message: "Crop deleted" });
});

// ----- Crop information library (reference data) -----
// GET /api/crops/info?q=rice
exports.infoList = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.q) filter.name = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  res.json(await CropInfo.find(filter).sort({ name: 1 }));
});

exports.infoGet = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new AppError("Invalid id");
  const info = await CropInfo.findById(req.params.id);
  if (!info) throw new AppError("Crop info not found", 404);
  res.json(info);
});
