const CropInfo = require("../models/CropInfo");
const { AppError, asyncHandler, isObjectId } = require("../utils/helpers");
const { calculateInputs } = require("../utils/farmMath");

// POST /api/calculator   body: { crop: <CropInfo id>, area: 0.5, unit: "ha" | "are" | "m2" }
exports.calculate = asyncHandler(async (req, res) => {
  const { crop, area, unit = "ha" } = req.body;
  if (!isObjectId(crop)) throw new AppError("Please choose a crop");
  const info = await CropInfo.findById(crop);
  if (!info) throw new AppError("Crop not found", 404);

  let result;
  try {
    result = calculateInputs(info.inputsPerHa, area, unit);
  } catch (e) {
    throw new AppError(e.message);
  }
  res.json({
    crop: info.name,
    area: Number(area),
    unit,
    ...result,
    note: "Indicative reference values. Confirm with your local agricultural extension officer and your soil conditions.",
  });
});
